import { useState } from 'react';
import './Produtos.css';

const FORM_INICIAL = {
  nome: '',
  codigo: '',
  preco: 0,
  quantidade: 0,
};

function Produtos({ produtos = [], aoAlterar }) {
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);

  const formatarMoeda = (valor) => {
    return Number(valor || 0).toFixed(2).replace('.', ',');
  };

  const cancelarEdicao = () => {
    setEditandoId(null);
    setForm(FORM_INICIAL);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    const metodo = editandoId ? 'PUT' : 'POST';
    const url = editandoId
      ? `${import.meta.env.VITE_API_URL}/api/produtos/${editandoId}/`
      : `${import.meta.env.VITE_API_URL}/api/produtos/`;

    fetch(url, {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`,
      },
      body: JSON.stringify(form),
    })
      .then((res) => {
        if (res.ok) {
          alert('Sucesso!');
          setForm(FORM_INICIAL);
          setEditandoId(null);
          if (aoAlterar) aoAlterar();
        } else {
          alert('Erro ao salvar. Verifique os dados.');
        }
      })
      .catch(() => {
        alert('Erro de conexão ao salvar produto.');
      });
  };

  const deletarProduto = (id) => {
    if (!window.confirm('Deseja excluir?')) return;
    const token = localStorage.getItem('token');

    fetch(`${import.meta.env.VITE_API_URL}/api/produtos/${id}/`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Token ${token}`,
      },
    })
      .then((res) => {
        if (res.ok && aoAlterar) {
          aoAlterar();
        }
      });
  };

  return (
    <div className="est-page">
      <div className="est-container">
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

          <form onSubmit={handleSubmit} className="est-form-grid">
            <div className="est-field">
              <label className="est-label">Código</label>
              <input
                placeholder="Ex.: PIC-01"
                value={form.codigo}
                onChange={(e) => setForm({ ...form, codigo: e.target.value })}
                className="est-input"
                required
              />
            </div>

            <div className="est-field">
              <label className="est-label">Sabor / Descrição</label>
              <input
                placeholder="Ex.: Morango"
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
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
                onChange={(e) => setForm({ ...form, preco: Number(e.target.value) })}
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
                onChange={(e) => setForm({ ...form, quantidade: Number(e.target.value) })}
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
                  onClick={cancelarEdicao}
                  className="est-btn-cancel"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="est-card">
          <div className="est-header">
            <div>
              <h3 className="est-title">Produtos em Estoque</h3>
              <p className="est-subtitle">
                {produtos.length} {produtos.length === 1 ? 'item cadastrado' : 'itens cadastrados'}
              </p>
            </div>
          </div>

          <div className="est-table-wrap">
            <table className="est-table">
              <thead>
                <tr>
                  <th className="est-th">Cód</th>
                  <th className="est-th">Sabor</th>
                  <th className="est-th">Preço</th>
                  <th className="est-th">Estoque</th>
                  <th className="est-th">Ações</th>
                </tr>
              </thead>
              <tbody>
                {produtos.length > 0 ? (
                  produtos.map((p) => {
                    const estoqueBaixo = Number(p.quantidade || 0) <= 10;
                    return (
                      <tr key={p.id}>
                        <td className="est-td">{p.codigo}</td>
                        <td className="est-td"><strong>{p.nome}</strong></td>
                        <td className="est-td">R$ {formatarMoeda(p.preco)}</td>
                        <td className="est-td">
                          <span className={estoqueBaixo ? 'est-stock-low' : 'est-stock-ok'}>
                            {p.quantidade} un
                          </span>
                        </td>
                        <td className="est-td">
                          <button
                            type="button"
                            onClick={() => {
                              setForm({
                                nome: p.nome ?? '',
                                codigo: p.codigo ?? '',
                                preco: Number(p.preco ?? 0),
                                quantidade: Number(p.quantidade ?? 0),
                              });
                              setEditandoId(p.id);
                            }}
                            className="est-link-edit"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => deletarProduto(p.id)}
                            className="est-link-delete"
                          >
                            Excluir
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="est-empty">
                      Nenhum produto cadastrado no estoque.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Produtos;