import { useState } from 'react';
import './produtos.css';
import { salvarProduto, excluirProduto } from '../../services/api';
import { FormProduto } from './FormProduto';
import { TabelaProdutos } from './TabelaProdutos';

const FORM_INICIAL = {
  nome: '',
  codigo: '',
  preco: 0,
  quantidade: 0,
};

function Produtos({ produtos = [], aoAlterar }) {
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);

  const cancelarEdicao = () => {
    setEditandoId(null);
    setForm(FORM_INICIAL);
  };

  const iniciarEdicao = (produto) => {
    setForm({
      nome: produto.nome ?? '',
      codigo: produto.codigo ?? '',
      preco: Number(produto.preco ?? 0),
      quantidade: Number(produto.quantidade ?? 0),
    });
    setEditandoId(produto.id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await salvarProduto(form, editandoId);
      alert('Sucesso!');
      cancelarEdicao();
      if (aoAlterar) aoAlterar();
    } catch (err) {
      alert(err.message || 'Erro de conexão ao salvar produto.');
    }
  };

  const deletarProduto = async (id) => {
    if (!window.confirm('Deseja excluir?')) return;

    try {
      await excluirProduto(id);
      if (aoAlterar) aoAlterar();
    } catch (err) {
      alert(err.message || 'Erro ao excluir produto.');
    }
  };

  return (
    <div className="est-page">
      <div className="est-container">
        <FormProduto
          form={form}
          editandoId={editandoId}
          onChange={setForm}
          onSubmit={handleSubmit}
          onCancelar={cancelarEdicao}
        />

        <TabelaProdutos
          produtos={produtos}
          onEditar={iniciarEdicao}
          onExcluir={deletarProduto}
        />
      </div>
    </div>
  );
}

export default Produtos;