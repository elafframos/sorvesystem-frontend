export function ResumoVenda({
  totalGeral,
  metodoPagamento,
  valorEntregue,
  trocoCalculado,
  onChangeMetodo,
  onChangeValorEntregue,
  onFinalizar,
}) {
  return (
    <div className="pdv-summary-card">
      <div className="pdv-total-label">Total da Venda</div>
      <h2 className="pdv-total-value">R$ {totalGeral.toFixed(2)}</h2>

      <div className="pdv-field">
        <label className="pdv-label">Forma de Pagamento</label>
        <select
          value={metodoPagamento}
          onChange={(e) => onChangeMetodo(e.target.value)}
          className="pdv-select"
        >
          <option value="PIX">PIX</option>
          <option value="DIN">Dinheiro (Cédulas)</option>
          <option value="DEB">Cartão de Débito</option>
          <option value="CRE">Cartão de Crédito</option>
        </select>
      </div>

      {metodoPagamento === 'DIN' && (
        <div className="pdv-field">
          <label className="pdv-label">Valor Recebido (R$)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Quanto o cliente deu?"
            value={valorEntregue}
            onChange={(e) => onChangeValorEntregue(Number(e.target.value))}
            className="pdv-input"
          />

          {valorEntregue > 0 && (
            <div className="pdv-change-box">
              TROCO: R$ {trocoCalculado.toFixed(2)}
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onFinalizar}
        className="pdv-btn-finish"
      >
        Finalizar Venda
      </button>
    </div>
  );
}