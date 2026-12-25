export function FormProduto({
  form,
  editandoId,
  onChange,
  onSubmit,
  onCancelar,
}) {
  return (
    <div className="est-card">
      <div className="est-header">
        <div>
          <h3 className="est-title">
            {editandoId ? 'Editar Produto / Picolé' : 'Novo Produto'}
          </h3>
          <p className="est-subtitle">
            Gerencie códigos, sabores, preços unitários e quantidades em estoque.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="est-form-grid">
        <div className="est-field">
          <label className="est-label">Código</label>
          <input
            placeholder="Ex.: PIC-01"
            value={form.codigo}
            onChange={(e) => onChange({ ...form, codigo: e.target.value })}
            className="est-input"
            required
          />
        </div>

        <div className="est-field">
          <label className="est-label">Sabor / Descrição</label>
          <input
            placeholder="Ex.: Morango"
            value={form.nome}
            onChange={(e) => onChange({ ...form, nome: e.target.value })}
            className="est-input"
            required
          />
        </div>

        <div className="est-field">
          <label className="est-label">Preço (R$)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.preco}
            onChange={(e) => onChange({ ...form, preco: Number(e.target.value) })}
            className="est-input"
            required
          />
        </div>

        <div className="est-field">
          <label className="est-label">Estoque (un)</label>
          <input
            type="number"
            min="0"
            value={form.quantidade}
            onChange={(e) => onChange({ ...form, quantidade: Number(e.target.value) })}
            className="est-input"
            required
          />
        </div>

        <div className="est-actions">
          <button type="submit" className="est-btn-primary">
            {editandoId ? 'Atualizar' : 'Cadastrar'}
          </button>
          {editandoId && (
            <button
              type="button"
              onClick={onCancelar}
              className="est-btn-cancel"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
    </div>
  );
}