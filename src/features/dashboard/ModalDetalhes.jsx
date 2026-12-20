import { formatarData, formatarMoeda } from '@/utils/formatters';

export function ModalDetalhes({
  venda,
  nomeCliente,
  cpfCliente,
  onChangeNome,
  onChangeCpf,
  onClose,
  onGerarPdf,
}) {
  if (!venda) return null;

  return (
    <div className="erp-overlay" onClick={onClose}>
      <div className="erp-modal" onClick={(e) => e.stopPropagation()}>
        <div className="erp-modal-header">
          <h3 className="erp-modal-title">Detalhes da Venda</h3>
          <button
            type="button"
            onClick={onClose}
            className="erp-modal-close"
          >
            ✕
          </button>
        </div>

        <p className="erp-modal-line">
          <strong>Data e Hora:</strong> {formatarData(venda.data_venda)}
        </p>
        <p className="erp-modal-line">
          <strong>Operador:</strong> {venda.operador || '-'}
        </p>
        <p className="erp-modal-line">
          <strong>Método:</strong> {venda.metodo || '-'}
        </p>

        <div className="erp-modal-section">
          <strong>Picolés vendidos ({venda.quantidade_vendida} un):</strong>
          <ul className="erp-modal-list">
            {(venda.itens || []).map((item, idx) => (
              <li key={idx} className="erp-modal-list-item">
                <strong>{item.qtd}x</strong> {item.nome} — R$ {formatarMoeda(item.preco)}
              </li>
            ))}
          </ul>
        </div>

        <div className="erp-modal-totals">
          <span>
            <strong>Total:</strong> R$ {formatarMoeda(venda.valor_recebido)}
          </span>
          <span>
            <strong>Troco:</strong> R$ {formatarMoeda(venda.troco)}
          </span>
        </div>

        <div className="erp-modal-form-box">
          <div className="erp-modal-grid">
            <div>
              <label className="erp-modal-label">Nome do Cliente</label>
              <input
                type="text"
                value={nomeCliente}
                onChange={(e) => onChangeNome(e.target.value)}
                placeholder="Digite o nome..."
                className="erp-modal-input"
              />
            </div>

            <div>
              <label className="erp-modal-label">CPF</label>
              <input
                type="text"
                value={cpfCliente}
                onChange={(e) => onChangeCpf(e.target.value)}
                placeholder="000.000.000-00"
                className="erp-modal-input"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onGerarPdf}
            className="erp-btn-pdf"
          >
            Gerar Comprovante (PDF)
          </button>
        </div>
      </div>
    </div>
  );
}