import { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const styles = {
  container: { padding: '30px', maxWidth: '1100px', margin: '0 auto', fontFamily: 'Segoe UI, sans-serif' },
  card: { background: 'white', padding: '25px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
  table: { width: '100%', borderCollapse: 'separate', borderSpacing: '0 10px' },
  th: { padding: '15px', textAlign: 'left', color: '#636e72', borderBottom: '2px solid #f1f3f5' },
  td: { padding: '15px', backgroundColor: '#fff', borderBottom: '1px solid #f1f3f5' },
  badge: { padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold' },
  btnDetalhes: {
    backgroundColor: '#0984e3',
    color: 'white',
    border: 'none',
    padding: '7px 14px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '16px',
  },
  modal: {
    backgroundColor: 'white',
    color: '#2d3436',
    padding: '24px',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '440px',
    boxShadow: '0 12px 32px rgba(0,0,0,0.2)',
  },
};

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
              // Guarda o valor recebido da venda (sem somar repetido por cada item do carrinho)
              valor_recebido: valorRecebidoVenda,
              valor_total_venda: totalProdutosVenda,
              troco: trocoVenda,
              itens: [],
            };
          } else {
            // Garante o maior valor caso algum registro venha zerado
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

          acc[chaveVenda].itens = acc[chaveVenda].itens.map((prod) => ({
            ...prod,
            preco: precoUnitItem > 0 ? precoUnitItem : (prod.preco ?? valorUnitarioFallback),
          }));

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

    // Gera chave de 44 dígitos e protocolo 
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

    // 4. Destinatário / Cliente (AQUI ENTRAM O NOME E CPF DIGITADOS NO MODAL)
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

    // 5. Tabela de picolés vendidos (usando venda.itens que já agrupou no reduce)
    const itensVenda = venda.itens || [];
    let subtotalGeral = 0;

    const linhasProdutos = itensVenda.map((item) => {
      const qtd = Number(item.qtd || 1);
      const subtotalItem = Number(item.subtotal || 0);
      const precoUnit = item.preco != null ? Number(item.preco) : subtotalItem / (qtd || 1);
      subtotalGeral += subtotalItem;

      return [
        item.nome || 'Picolé',
        String(qtd),
        `R$ ${precoUnit.toFixed(2).replace('.', ',')}`,
        `R$ ${subtotalItem.toFixed(2).replace('.', ',')}`,
      ];
    });

    if (subtotalGeral === 0 && venda.valor_recebido) {
      subtotalGeral = Number(venda.valor_recebido);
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

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0 }}>📊 Histórico de Vendas</h2>
          <button
            onClick={() => window.print()}
            style={{ backgroundColor: '#6c5ce7', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer' }}
          >
            Imprimir Relatório
          </button>
        </div>

        {erro ? (
          <p style={{ color: '#ff7675' }}>{erro}</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Data e Hora</th>
                <th style={styles.th}>Método</th>
                <th style={styles.th}>Qtd</th>
                <th style={styles.th}>Valor Total</th>
                <th style={styles.th}>Operador</th>
                <th style={styles.th}>Detalhes</th>
              </tr>
            </thead>
            <tbody>
              {vendas.length > 0 ? (
                vendas.map((venda) => {
                  const style = getStyleMetodo(venda.metodo);
                  return (
                    <tr key={venda.id}>
                      <td style={styles.td}>{formatarData(venda.data_venda)}</td>
                      <td style={styles.td}>
                        <span style={{ ...styles.badge, backgroundColor: style.bg, color: style.color }}>
                          {venda.metodo}
                        </span>
                      </td>
                      <td style={styles.td}>{venda.quantidade_vendida} un</td>
                      <td style={styles.td}><strong>R$ {formatarMoeda(venda.valor_recebido)}</strong></td>
                      <td style={styles.td}>{venda.operador}</td>
                      <td style={styles.td}>
                        <button
                          style={styles.btnDetalhes}
                          onClick={() => setVendaSelecionada(venda)}
                        >
                          Detalhes
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#b2bec3' }}>
                    Nenhuma venda registrada até o momento.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {vendaSelecionada && (
        <div style={styles.overlay} onClick={() => setVendaSelecionada(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0 }}>🧾 Detalhes da Venda</h3>
              <button
                onClick={() => setVendaSelecionada(null)}
                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#636e72' }}
              >
                ✕
              </button>
            </div>

            <p style={{ margin: '6px 0' }}><strong>Data e Hora:</strong> {formatarData(vendaSelecionada.data_venda)}</p>
            <p style={{ margin: '6px 0' }}><strong>Operador:</strong> {vendaSelecionada.operador || '-'}</p>
            <p style={{ margin: '6px 0 14px' }}><strong>Método:</strong> {vendaSelecionada.metodo || '-'}</p>

            <div style={{ borderTop: '1px solid #eceff1', paddingTop: '12px', marginBottom: '14px' }}>
              <strong>Picolés vendidos ({vendaSelecionada.quantidade_vendida} un):</strong>
              <ul style={{ margin: '8px 0 0', paddingLeft: '20px' }}>
                {(vendaSelecionada.itens || []).map((item, idx) => (
                  <li key={idx} style={{ marginBottom: '6px' }}>
                    <strong>{item.qtd}x</strong> {item.nome} — R$ {formatarMoeda(item.preco)}
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ borderTop: '1px solid #eceff1', paddingTop: '12px', display: 'flex', justifyContent: 'space-between' }}>
              <span><strong>Total:</strong> R$ {formatarMoeda(vendaSelecionada.valor_recebido)}</span>
              <span><strong>Troco:</strong> R$ {formatarMoeda(vendaSelecionada.troco)}</span>
            </div>

            <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid #eceff1' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>
                    Nome do Cliente
                  </label>
                  <input
                    type="text"
                    value={nomeCliente}
                    onChange={(e) => setNomeCliente(e.target.value)}
                    placeholder="Digite o nome..."
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: '8px',
                      border: '1px solid #dfe6e9',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', marginBottom: '4px' }}>
                    CPF
                  </label>
                  <input
                    type="text"
                    value={cpfCliente}
                    onChange={(e) => setCpfCliente(e.target.value)}
                    placeholder="000.000.000-00"
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: '8px',
                      border: '1px solid #dfe6e9',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => gerarPdfDanfe(vendaSelecionada, nomeCliente, cpfCliente)}
                style={{
                  width: '100%',
                  backgroundColor: '#00b894',
                  color: 'white',
                  border: 'none',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                }}
              >
                📄 Gerar Comprovante (PDF)
              </button>
            </div>
          </div>
        </div>
                  )}
    </div>
  );
}

export default Dashboard;