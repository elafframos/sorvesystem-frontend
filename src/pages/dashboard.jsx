import { useState, useEffect, useMemo } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import './Dashboard.css';

function Dashboard() {
  const [vendas, setVendas] = useState([]);
  const [erro, setErro] = useState(null);
  const [vendaSelecionada, setVendaSelecionada] = useState(null);
  const [nomeCliente, setNomeCliente] = useState('');
  const [cpfCliente, setCpfCliente] = useState('');

  const abrirModalDetalhes = (venda) => {
    setVendaSelecionada(venda);
    setNomeCliente('');
    setCpfCliente('');
  };

  const formatarData = (dataISO) => {
    if (!dataISO) return '';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(new Date(dataISO));
  };

  const formatarMoeda = (valor) => {
    return Number(valor || 0).toFixed(2).replace('.', ',');
  };

  // Estilização dinâmica por método
  const getStyleMetodo = (metodo) => {
    const config = {
      'PIX': { bg: '#e3f2fd', color: '#1976d2' },
      'DIN': { bg: '#e8f5e9', color: '#2e7d32' },
      'DEB': { bg: '#fff3e0', color: '#ef6c00' },
      'CRE': { bg: '#f3e5f5', color: '#7b1fa2' }
    };
    return config[metodo] || { bg: '#eee', color: '#333' };
  };

  useEffect(() => {
    const token = localStorage.getItem('token');

    fetch(`${import.meta.env.VITE_API_URL}/api/vendas/`, {
      headers: {
        'Authorization': `Token ${token}`
      }
    })
      .then(res => {
        if (!res.ok) throw new Error('Acesso negado. Faça login novamente.');
        return res.json();
      })
      .then(data => {
        const listaVendas = Array.isArray(data) ? data : (data.results || []);

        const vendasAgrupadas = listaVendas.reduce((acc, item) => {
          const timestampBase = item.data_venda ? item.data_venda.slice(0, 19) : String(item.id);
          const metodoAtual = item.metodo || item.forma_pagamento || '';
          const operadorAtual = item.operador || item.cliente || '';
          const chaveVenda = `${timestampBase}_${metodoAtual}_${operadorAtual}`;

          const qtd = Number(item.quantidade_vendida ?? item.quantidade ?? item.qtd ?? 1);
          const valorRecebidoVenda = Number(item.valor_recebido || 0);
          const trocoVenda = Number(item.troco || 0);

          // Valor líquido dos produtos na venda (desconta o troco quando pago em dinheiro)
          const totalProdutosVenda = Math.max(valorRecebidoVenda - trocoVenda, 0);

          const nomeProduto =
            item.produto_nome ||
            item.sabor ||
            item.nome ||
            (typeof item.produto === 'object' ? item.produto?.nome : null) ||
            `Picolé #${item.produto ?? item.id}`;

          if (!acc[chaveVenda]) {
            acc[chaveVenda] = {
              ...item,
              metodo: metodoAtual,
              operador: operadorAtual,
              quantidade_vendida: 0,
              valor_recebido: valorRecebidoVenda,
              valor_total_venda: totalProdutosVenda,
              troco: trocoVenda,
              itens: [],
            };
          } else {
            acc[chaveVenda].valor_recebido = Math.max(acc[chaveVenda].valor_recebido, valorRecebidoVenda);
            acc[chaveVenda].troco = Math.max(acc[chaveVenda].troco, trocoVenda);
            acc[chaveVenda].valor_total_venda = Math.max(
              acc[chaveVenda].valor_total_venda,
              totalProdutosVenda
            );
          }

          acc[chaveVenda].quantidade_vendida += qtd;

          const itemExistente = acc[chaveVenda].itens.find((p) => p.nome === nomeProduto);
          if (itemExistente) {
            itemExistente.qtd += qtd;
          } else {
            acc[chaveVenda].itens.push({
              id: typeof item.produto === 'object' ? item.produto?.id : (item.produto ?? item.id),
              nome: nomeProduto,
              qtd,
            });
          }

          const precoUnitItem = Number(
            item.preco ??
            item.preco_unitario ??
            item.produto?.preco ??
            0
          );

          const totalQtdVenda = acc[chaveVenda].quantidade_vendida || 1;
          const valorUnitarioFallback = acc[chaveVenda].valor_total_venda / totalQtdVenda;

          acc[chaveVenda].itens = acc[chaveVenda].itens.map((prod) => {
            const precoUnit = precoUnitItem > 0 ? precoUnitItem : (prod.preco ?? valorUnitarioFallback);
            return {
              ...prod,
              preco: precoUnit,
              subtotal: precoUnit * prod.qtd,
            };
          });

          return acc;
        }, {});

        const vendasOrdenadas = Object.values(vendasAgrupadas).sort((a, b) => {
          return new Date(b.data_venda) - new Date(a.data_venda);
        });

        setVendas(vendasOrdenadas);
      })
      .catch(err => setErro(err.message));
  }, []);

  const gerarPdfDanfe = (venda, nomeCliente, cpfCliente) => {
    if (!venda) return;

    const doc = new jsPDF({ unit: 'pt', format: 'a4' });

    const chaveRaw = Array.from({ length: 44 }, () => Math.floor(Math.random() * 10)).join('');
    const chaveFormatada = chaveRaw.match(/.{1,4}/g).join(' ');
    const anoAtual = new Date().getFullYear();
    const protocolo = `13524${Math.floor(10000000 + Math.random() * 90000000)} (${anoAtual})`;
    const numNota = `000.${Math.floor(100000 + Math.random() * 900000)}`;
    const dataEmissao = new Date().toLocaleString('pt-BR');

    // 1. Cabeçalho
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('DOCUMENTO AUXILIAR DA NOTA FISCAL ELETRÔNICA', 297.5, 45, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('(EMISSÃO DE COMPROVANTE - SEM VALOR FISCAL)', 297.5, 58, { align: 'center' });
    doc.setTextColor(15, 23, 42);

    // 2. Emitente e Dados da Nota
    autoTable(doc, {
      startY: 72,
      theme: 'grid',
      styles: { fontSize: 8.5, cellPadding: 6, textColor: [15, 23, 42], lineColor: [30, 41, 59], lineWidth: 0.7 },
      body: [
        [
          {
            content: `EMITENTE\nPICOLÉ SUPER +\nCNPJ: 57.911.930/0001-14`,
            styles: { fontStyle: 'bold' },
          },
          {
            content: `SÉRIE / NÚMERO\nNF-e Nº ${numNota}\nSérie: 1\nData: ${dataEmissao}`,
          },
        ],
      ],
      columnStyles: {
        0: { cellWidth: 330 },
        1: { cellWidth: 192 },
      },
    });

    // 3. Chave de acesso e protocolo
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 6, textColor: [15, 23, 42], lineColor: [30, 41, 59], lineWidth: 0.7 },
      body: [
        [
          {
            content: `CHAVE DE ACESSO (44 DÍGITOS)\n${chaveFormatada}`,
            styles: { font: 'courier', fontStyle: 'bold', fillColor: [248, 250, 252] },
          },
          {
            content: `PROTOCOLO DE AUTORIZAÇÃO / STATUS\nProtocolo: ${protocolo}\nStatus: AUTORIZADA`,
          },
        ],
      ],
      columnStyles: {
        0: { cellWidth: 310 },
        1: { cellWidth: 212 },
      },
    });

    // 4. Destinatário / Cliente
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      theme: 'grid',
      styles: { fontSize: 8.5, cellPadding: 6, textColor: [15, 23, 42], lineColor: [30, 41, 59], lineWidth: 0.7 },
      body: [
        [
          {
            content: `DESTINATÁRIO / CONSUMIDOR\n${(nomeCliente || 'CONSUMIDOR NÃO IDENTIFICADO').toUpperCase()}`,
            styles: { fontStyle: 'bold' },
          },
          {
            content: `CPF / CNPJ\n${cpfCliente || 'Não informado'}`,
          },
        ],
      ],
      columnStyles: {
        0: { cellWidth: 330 },
        1: { cellWidth: 192 },
      },
    });

    // 5. Tabela de picolés vendidos
    const itensVenda = venda.itens || [];
    let subtotalGeral = 0;

    const linhasProdutos = itensVenda.map((item) => {
      const qtd = Number(item.qtd || 1);
      const precoUnit = Number(item.preco || 0);
      const subtotalItem = item.subtotal != null ? Number(item.subtotal) : precoUnit * qtd;
      subtotalGeral += subtotalItem;

      return [
        item.nome || 'Picolé',
        String(qtd),
        `R$ ${precoUnit.toFixed(2).replace('.', ',')}`,
        `R$ ${subtotalItem.toFixed(2).replace('.', ',')}`,
      ];
    });

    if (subtotalGeral === 0 && venda.valor_total_venda) {
      subtotalGeral = Number(venda.valor_total_venda);
    }

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 10,
      theme: 'grid',
      head: [['DESCRIÇÃO DO PRODUTO / SERVIÇO', 'QTD', 'VALOR UNIT.', 'TOTAL']],
      body: linhasProdutos,
      headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontSize: 8, fontStyle: 'bold' },
      styles: { fontSize: 8.5, cellPadding: 5, textColor: [15, 23, 42], lineColor: [30, 41, 59], lineWidth: 0.6 },
      columnStyles: {
        0: { cellWidth: 272 },
        1: { cellWidth: 55, halign: 'center' },
        2: { cellWidth: 95, halign: 'right' },
        3: { cellWidth: 100, halign: 'right', fontStyle: 'bold' },
      },
    });

    // 6. Pagamento, Troco e Totais
    const aliquota = 6.0;
    const tributosEstimados = subtotalGeral * (aliquota / 100);
    const trocoValor = Number(venda.troco || 0);

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 10,
      theme: 'grid',
      styles: { fontSize: 8.5, cellPadding: 6, textColor: [15, 23, 42], lineColor: [30, 41, 59], lineWidth: 0.7 },
      body: [
        [
          {
            content: `FORMA DE PAGAMENTO\n${venda.metodo || 'Não informado'}\nTroco: R$ ${trocoValor.toFixed(2).replace('.', ',')}`,
            styles: { fontStyle: 'bold' },
          },
          {
            content:
              `VALOR TOTAL DOS PRODUTOS: R$ ${subtotalGeral.toFixed(2).replace('.', ',')}\n` +
              `TRIBUTOS ESTIMADOS (${aliquota.toFixed(1)}%): R$ ${tributosEstimados.toFixed(2).replace('.', ',')}\n` +
              `VALOR TOTAL DA NOTA: R$ ${subtotalGeral.toFixed(2).replace('.', ',')}`,
          },
        ],
      ],
      columnStyles: {
        0: { cellWidth: 230 },
        1: { cellWidth: 292 },
      },
    });

    // 7. Observação
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 10,
      theme: 'grid',
      styles: {
        fontSize: 8,
        fontStyle: 'italic',
        cellPadding: 6,
        fillColor: [248, 250, 252],
        textColor: [71, 85, 105],
        lineColor: [148, 163, 184],
        lineWidth: 0.6,
      },
      body: [
        [
          'INFORMAÇÕES COMPLEMENTARES\nDocumento gerado para fins exclusivamente de comprovação de sistema. Não possui valor fiscal perante a Secretaria de Estado da Fazenda (SEFAZ).',
        ],
      ],
      columnStyles: { 0: { cellWidth: 522 } },
    });

    const sufixoCliente = nomeCliente.trim()
      ? `_${nomeCliente.trim().toLowerCase().replace(/\s+/g, '_')}`
      : '';
    doc.save(`comprovante_venda_${venda.id}${sufixoCliente}.pdf`);
  };


  const resumoGraficos = useMemo(() => {
  const porMetodo = { PIX: 0, DIN: 0, DEB: 0, CRE: 0 };
  const porDiaMap = {};
  let totalGeral = 0;

  vendas.forEach((venda) => {
    const valor = Number(venda.valor_total_venda ?? venda.valor_recebido ?? 0);
    const metodo = venda.metodo || 'OUTROS';
    totalGeral += valor;
    porMetodo[metodo] = (porMetodo[metodo] || 0) + valor;

    const dataObj = venda.data_venda ? new Date(venda.data_venda) : null;
    if (dataObj && !Number.isNaN(dataObj.getTime())) {
      const chaveDia = dataObj.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
      });
      porDiaMap[chaveDia] = (porDiaMap[chaveDia] || 0) + valor;
    }
  });

  const metodoLista = Object.entries(porMetodo).map(([metodo, total]) => ({
    metodo,
    total,
  }));

  const maxMetodo = Math.max(...metodoLista.map((m) => m.total), 1);

  const diasLista = Object.entries(porDiaMap)
    .reverse()
    .slice(-7)
    .map(([dia, total]) => ({ dia, total }));

  const maxDia = Math.max(...diasLista.map((d) => d.total), 1);

  return { totalGeral, metodoLista, maxMetodo, diasLista, maxDia };
  }, [vendas]);


  return (
    <div className="erp-shell">
  <main className="erp-main">
    <div className="erp-container">
      <div className="erp-overview-section">
        <div className="erp-summary-banner">
          <span className="erp-summary-label">Valor Total (líquido)</span>
          <strong className="erp-summary-value">
            R$ {formatarMoeda(resumoGraficos.totalGeral)}
          </strong>
        </div>

        <div className="erp-charts-grid">
          <div className="erp-chart-box">
            <div className="erp-chart-title">Faturamento por Método</div>
              {resumoGraficos.metodoLista.map(({ metodo, total }) => {
                const largura = Math.round((total / resumoGraficos.maxMetodo) * 100);
                return (
                  <div key={metodo} className="erp-bar-row">
                    <span className="erp-bar-label">{metodo}</span>
                    <div className="erp-bar-track">
                      <div className="erp-bar-fill" style={{ width: `${largura}%` }} />
                    </div>
                    <span className="erp-bar-value">R$ {formatarMoeda(total)}</span>
                  </div>
                );
              })}
            </div>

            <div className="erp-chart-box">
              <div className="erp-chart-title">Últimos Dias (R$)</div>
              <div className="erp-columns">
                {resumoGraficos.diasLista.map(({ dia, total }) => {
                  const altura = Math.max(
                    Math.round((total / resumoGraficos.maxDia) * 100),
                    total > 0 ? 8 : 0
                  );
                  return (
                    <div key={dia} className="erp-col-item">
                      <span className="erp-col-value">{formatarMoeda(total)}</span>
                      <div className="erp-col-track">
                        <div className="erp-col-fill" style={{ height: `${altura}%` }} />
                      </div>
                      <span className="erp-col-label">{dia}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="erp-card">
          <div className="erp-header">
            <h2 className="erp-title">Histórico de Vendas</h2>
            <button
              type="button"
              className="erp-btn-print"
              onClick={() => window.print()}
            >
              Imprimir Relatório
            </button>
          </div>

          {erro ? (
            <p className="erp-error">{erro}</p>
          ) : (
            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th className="erp-th">Data e Hora</th>
                    <th className="erp-th">Método</th>
                    <th className="erp-th">Qtd</th>
                    <th className="erp-th">Valor Total</th>
                    <th className="erp-th">Operador</th>
                    <th className="erp-th">Detalhes</th>
                  </tr>
                </thead>
                <tbody>
                  {vendas.length > 0 ? (
                    vendas.map((venda) => {
                      const metodoStyle = getStyleMetodo(venda.metodo);
                      return (
                        <tr key={venda.id}>
                          <td className="erp-td">{formatarData(venda.data_venda)}</td>
                          <td className="erp-td">
                            <span
                              className="erp-badge"
                              style={{ backgroundColor: metodoStyle.bg, color: metodoStyle.color }}
                            >
                              {venda.metodo}
                            </span>
                          </td>
                          <td className="erp-td">{venda.quantidade_vendida} un</td>
                          <td className="erp-td">
                            <strong>R$ {formatarMoeda(venda.valor_recebido)}</strong>
                          </td>
                          <td className="erp-td">{venda.operador}</td>
                          <td className="erp-td">
                            <button
                              type="button"
                              className="erp-btn-details"
                              onClick={() => abrirModalDetalhes(venda)}
                            >
                              Detalhes
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="erp-empty">
                        Nenhuma venda registrada até o momento.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>

      {vendaSelecionada && (
        <div className="erp-overlay" onClick={() => setVendaSelecionada(null)}>
          <div className="erp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="erp-modal-header">
              <h3 className="erp-modal-title">Detalhes da Venda</h3>
              <button
                type="button"
                onClick={() => setVendaSelecionada(null)}
                className="erp-modal-close"
              >
                ✕
              </button>
            </div>

            <p className="erp-modal-line"><strong>Data e Hora:</strong> {formatarData(vendaSelecionada.data_venda)}</p>
            <p className="erp-modal-line"><strong>Operador:</strong> {vendaSelecionada.operador || '-'}</p>
            <p className="erp-modal-line"><strong>Método:</strong> {vendaSelecionada.metodo || '-'}</p>

            <div className="erp-modal-section">
              <strong>Picolés vendidos ({vendaSelecionada.quantidade_vendida} un):</strong>
              <ul className="erp-modal-list">
                {(vendaSelecionada.itens || []).map((item, idx) => (
                  <li key={idx} className="erp-modal-list-item">
                    <strong>{item.qtd}x</strong> {item.nome} — R$ {formatarMoeda(item.preco)}
                  </li>
                ))}
              </ul>
            </div>

            <div className="erp-modal-totals">
              <span><strong>Total:</strong> R$ {formatarMoeda(vendaSelecionada.valor_recebido)}</span>
              <span><strong>Troco:</strong> R$ {formatarMoeda(vendaSelecionada.troco)}</span>
            </div>

            <div className="erp-modal-form-box">
              <div className="erp-modal-grid">
                <div>
                  <label className="erp-modal-label">Nome do Cliente</label>
                  <input
                    type="text"
                    value={nomeCliente}
                    onChange={(e) => setNomeCliente(e.target.value)}
                    placeholder="Digite o nome..."
                    className="erp-modal-input"
                  />
                </div>

                <div>
                  <label className="erp-modal-label">CPF</label>
                  <input
                    type="text"
                    value={cpfCliente}
                    onChange={(e) => setCpfCliente(e.target.value)}
                    placeholder="000.000.000-00"
                    className="erp-modal-input"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => gerarPdfDanfe(vendaSelecionada, nomeCliente, cpfCliente)}
                className="erp-btn-pdf"
              >
                Gerar Comprovante (PDF)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;