import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export function gerarPdfDanfe(venda, nomeCliente = '', cpfCliente = '') {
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
          content: 'EMITENTE\nPICOLÉ SUPER +\nCNPJ: 57.911.930/0001-14',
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

  const nomeLimpo = String(nomeCliente || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const sufixoCliente = nomeLimpo ? `_${nomeLimpo}` : '';
  doc.save(`comprovante_venda_${venda.id}${sufixoCliente}.pdf`);
}