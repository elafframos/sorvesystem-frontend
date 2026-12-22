import { useState } from 'react';
import './produtos.css';
import { salvarProduto, excluirProduto } from '../../services/api';
import { FormProduto } from './FormProduto';
import { TabelaProdutos } from './TabelaProdutos';
import { AlertaFeedback } from '@/components/AlertaFeedback';

const FORM_INICIAL = {
  nome: '',
  codigo: '',
  preco: 0,
  quantidade: 0,
};

function Produtos({ produtos = [], aoAlterar, isAdmin: isAdminProp }) {
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [excluindoId, setExcluindoId] = useState(null);
  const isAdmin =
    typeof isAdminProp === 'boolean'
      ? isAdminProp
      : localStorage.getItem('is_staff') === 'true';

  console.log('4) PRODUTOS RENDER ->', {
    isAdminProp,
    localStorageStaff: localStorage.getItem('is_staff'),
    isAdminFinal: isAdmin,
  });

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
    setSalvando(true);
    setFeedback(null);

    try {
      await salvarProduto(form, editandoId);
      setFeedback({
        tipo: 'sucesso',
        texto: editandoId ? 'Produto atualizado com sucesso!' : 'Produto cadastrado com sucesso!',
      });
      cancelarEdicao();
      if (aoAlterar) aoAlterar();
    } catch (err) {
      setFeedback({
        tipo: 'erro',
        texto: err.message || 'Erro de conexão ao salvar produto.',
      });
    } finally {
      setSalvando(false);
    }
  };

  const deletarProduto = async (id) => {
    if (!window.confirm('Deseja excluir?')) return;
    setExcluindoId(id);
    setFeedback(null);

    try {
      await excluirProduto(id);
      setFeedback({ tipo: 'sucesso', texto: 'Produto excluído com sucesso!' });
      if (aoAlterar) aoAlterar();
    } catch (err) {
      setFeedback({
        tipo: 'erro',
        texto: err.message || 'Erro ao excluir produto.',
      });
    } finally {
      setExcluindoId(null);
    }
  };

  return (
    <div className="est-page">
      <div className="est-container">
        <AlertaFeedback feedback={feedback} onFechar={() => setFeedback(null)} />

        {isAdmin ? (
          <FormProduto
            form={form}
            editandoId={editandoId}
            salvando={salvando}
            onChange={setForm}
            onSubmit={handleSubmit}
            onCancelar={cancelarEdicao}
          />
        ) : (
          <div className="alerta-feedback alerta-feedback--erro">
            Modo leitura: apenas administradores podem cadastrar, editar ou excluir produtos.
          </div>
        )}

        <TabelaProdutos
          produtos={produtos}
          excluindoId={excluindoId}
          isAdmin={isAdmin}
          onEditar={iniciarEdicao}
          onExcluir={deletarProduto}
        />
      </div>
    </div>
  );
}

export default Produtos;