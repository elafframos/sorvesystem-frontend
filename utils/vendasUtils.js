export function agruparVendas(listaVendas = []) {
  if (!Array.isArray(listaVendas) || listaVendas.length === 0) {
    return [];
  }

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

  return Object.values(vendasAgrupadas).sort(
    (a, b) => new Date(b.data_venda) - new Date(a.data_venda)
  );
}