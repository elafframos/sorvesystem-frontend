export function calcularTotaisTurno(vendasDoTurno = [], fundoCaixa = 0) {
  const porMetodo = { PIX: 0, DIN: 0, DEB: 0, CRE: 0 };

  vendasDoTurno.forEach((venda) => {
    const metodo = venda.metodo;
    if (Object.prototype.hasOwnProperty.call(porMetodo, metodo)) {
      porMetodo[metodo] += Number(venda.total || 0);
    }
  });

  const totalVendasTurno =
    porMetodo.PIX + porMetodo.DIN + porMetodo.DEB + porMetodo.CRE;
  const saldoEmEspecie = Number(fundoCaixa || 0) + porMetodo.DIN;

  return {
    porMetodo,
    totalVendasTurno,
    saldoEmEspecie,
  };
}

export function montarResumoFechamento({ operadorAtual, fundoCaixa, vendasDoTurno }) {
  const { porMetodo, totalVendasTurno, saldoEmEspecie } = calcularTotaisTurno(
    vendasDoTurno,
    fundoCaixa
  );

  return `
--- RELATÓRIO FINAL DE FECHAMENTO ---
Operador: ${operadorAtual}
Fundo Inicial: R$ ${Number(fundoCaixa || 0).toFixed(2)}

Vendas PIX: R$ ${porMetodo.PIX.toFixed(2)}
Vendas Débito: R$ ${porMetodo.DEB.toFixed(2)}
Vendas Crédito: R$ ${porMetodo.CRE.toFixed(2)}
Vendas Dinheiro: R$ ${porMetodo.DIN.toFixed(2)}

===============================
TOTAL DE VENDAS (BRUTO): R$ ${totalVendasTurno.toFixed(2)}
TOTAL EM DINHEIRO NO CAIXA: R$ ${saldoEmEspecie.toFixed(2)}
===============================
  `;
}