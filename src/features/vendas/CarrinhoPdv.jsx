const ATALHOS_CODIGO = [
  { label: 'Tradicional', codigo: '609963522248-' },
  { label: 'Skimo', codigo: '0618341945937-' },
  { label: 'Sorvete no Palito', codigo: '0618341945920-' },
];

export function CarrinhoPdv({
  inputCodigoRef,
  carrinho = [],
  quantidadeDesejada,
  codigoInput,
  onChangeQuantidade,
  onChangeCodigo,
  onAtalho,
  onAdicionar,
  onRemoverItem,
}) {
  return (
    <div className="pdv-card">
      <div className="pdv-shortcuts">
        {ATALHOS_CODIGO.map((atalho) => (
          <button
            key={atalho.codigo}
            type="button"
            onClick={() => onAtalho(atalho.codigo)}
            className="pdv-btn-shortcut"
          >
            {atalho.label}
          </button>
        ))}
      </div>

      <form onSubmit={onAdicionar} className="pdv-scan-form">
        <input
          type="number"
          min="1"
          value={quantidadeDesejada}
          onChange={(e) => onChangeQuantidade(Number(e.target.value))}
          className="pdv-input-qtd"
        />
        <input
          ref={inputCodigoRef}
          type="text"
          placeholder="Digite ou bipar código e pressione Enter..."
          value={codigoInput}
          onChange={(e) => onChangeCodigo(e.target.value)}
          autoFocus
          className="pdv-input-code"
        />
        <button type="submit" style={{ display: 'none' }}>Adicionar</button>
      </form>

      {carrinho.length > 0 ? (
        <table className="pdv-table">
          <thead>
            <tr>
              <th className="pdv-th">Produto</th>
              <th className="pdv-th">Qtd</th>
              <th className="pdv-th">Subtotal</th>
              <th className="pdv-th">Ação</th>
            </tr>
          </thead>
          <tbody>
            {carrinho.map((item) => (
              <tr key={item.id}>
                <td className="pdv-td"><strong>{item.nome}</strong></td>
                <td className="pdv-td">{item.qtd}x</td>
                <td className="pdv-td">R$ {(item.qtd * item.preco).toFixed(2)}</td>
                <td className="pdv-td">
                  <button
                    type="button"
                    onClick={() => onRemoverItem(item.id)}
                    className="pdv-btn-remove"
                  >
                    Remover
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="pdv-cart-empty">
          Nenhum item no carrinho. Bipe ou digite um código para iniciar a venda.
        </div>
      )}
    </div>
  );
}