import { formatarData, formatarMoeda } from '@/utils/formatters';

const ESTILOS_METODO = {
  PIX: { bg: '#e3f2fd', color: '#1976d2' },
  DIN: { bg: '#e8f5e9', color: '#2e7d32' },
  DEB: { bg: '#fff3e0', color: '#ef6c00' },
  CRE: { bg: '#f3e5f5', color: '#7b1fa2' },
};

export function TabelaVendas({ vendas = [], erro, onAbrirDetalhes, onImprimir }) {
  return (
    <div className="erp-card">
      <div className="erp-header">
        <h2 className="erp-title">Histórico de Vendas</h2>
        <button
          type="button"
          className="erp-btn-print"
          onClick={onImprimir}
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
                  const metodoStyle = ESTILOS_METODO[venda.metodo] || {
                    bg: '#eee',
                    color: '#333',
                  };

                  return (
                    <tr key={venda.id}>
                      <td className="erp-td">{formatarData(venda.data_venda)}</td>
                      <td className="erp-td">
                        <span
                          className="erp-badge"
                          style={{
                            backgroundColor: metodoStyle.bg,
                            color: metodoStyle.color,
                          }}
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
                          onClick={() => onAbrirDetalhes(venda)}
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
  );
}