import { useMemo } from 'react';
import { formatarMoeda } from '@/utils/formatters';

export function GraficosVendas({ vendas = [] }) {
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
  );
}