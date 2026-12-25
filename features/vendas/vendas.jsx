import { useState, useEffect, useRef } from 'react';
import './vendas.css';
import { loginOperador, logoutOperador, registrarItensVenda } from '../../services/api';
import { calcularTotaisTurno, montarResumoFechamento } from './caixaUtils';
import { LoginCaixa } from './LoginCaixa';
import { CarrinhoPdv } from './CarrinhoPdv';
import { ResumoVenda } from './ResumoVenda';
import { AlertaFeedback } from '@/components/AlertaFeedback';

function Vendas({ produtos = [], aoVender, onLoginSuccess }) {
  const inputCodigoRef = useRef(null);

  const [carrinho, setCarrinho] = useState([]);
  const [quantidadeDesejada, setQuantidadeDesejada] = useState(1);
  const [metodoPagamento, setMetodoPagamento] = useState('PIX');
  const [valorEntregue, setValorEntregue] = useState(0);
  const [operadorAtual, setOperadorAtual] = useState(localStorage.getItem('operador') || '');
  const [fundoCaixa, setFundoCaixa] = useState(Number(localStorage.getItem('fundo')) || 0);
  const [caixaAberto, setCaixaAberto] = useState(!!localStorage.getItem('operador'));
  const [senhaInput, setSenhaInput] = useState('');
  const [erroLogin, setErroLogin] = useState('');
  const [codigoInput, setCodigoInput] = useState('');
  const [feedback, setFeedback] = useState(null);

  const [vendasDoTurno, setVendasDoTurno] = useState(() => {
    try {
      const salvo = localStorage.getItem('vendasDoTurno');
      const parsed = salvo ? JSON.parse(salvo) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (caixaAberto && inputCodigoRef.current) {
      inputCodigoRef.current.focus();
    }
  }, [caixaAberto]);

  const inserirValor = (valor) => {
    setCodigoInput(valor);
    setTimeout(() => {
      if (inputCodigoRef.current) {
        inputCodigoRef.current.focus();
        const comprimento = inputCodigoRef.current.value.length;
        inputCodigoRef.current.setSelectionRange(comprimento, comprimento);
      }
    }, 0);
  };

  const removerItemCarrinho = (id) => {
    setCarrinho((prev) => prev.filter((item) => item.id !== id));
  };

  const adicionarAoCarrinho = (e) => {
    if (e) e.preventDefault();

    const codigoLimpo = String(codigoInput).trim();
    if (!codigoLimpo) return;

    const produto = produtos.find((p) => String(p.codigo).trim() === codigoLimpo);

    if (!produto) {
      setFeedback({
        tipo: 'erro',
        texto: `Picolé com código "${codigoLimpo}" não encontrado!`,
      });
      return;
    }

    const qtdAdicionar = Number(quantidadeDesejada) > 0 ? Number(quantidadeDesejada) : 1;
    const itemExistente = carrinho.find((item) => item.id === produto.id);

    if (itemExistente) {
      setCarrinho(
        carrinho.map((item) =>
          item.id === produto.id
            ? { ...item, qtd: item.qtd + qtdAdicionar }
            : item
        )
      );
    } else {
      setCarrinho([
        ...carrinho,
        {
          id: produto.id,
          nome: produto.nome,
          preco: Number(produto.preco),
          qtd: qtdAdicionar,
        },
      ]);
    }

    setQuantidadeDesejada(1);
    setCodigoInput('');
  };

  const totalGeral = carrinho.reduce((acc, item) => acc + item.preco * item.qtd, 0);
  const trocoCalculado = valorEntregue > totalGeral ? valorEntregue - totalGeral : 0;
  const { saldoEmEspecie: saldoEmDinheiro } = calcularTotaisTurno(vendasDoTurno, fundoCaixa);

  const finalizarVenda = async () => {
    if (carrinho.length === 0) {
      setFeedback({ tipo: 'erro', texto: 'Carrinho vazio!' });
      return;
    }

    const entregueNum = Number(valorEntregue) || 0;
    if (metodoPagamento === 'DIN' && entregueNum < totalGeral) {
      setFeedback({
        tipo: 'erro',
        texto: `Valor recebido (R$ ${entregueNum.toFixed(2)}) é menor que o total (R$ ${totalGeral.toFixed(2)}).`,
      });
      return;
    }

    const trocoTotal = metodoPagamento === 'DIN' ? Math.max(0, entregueNum - totalGeral) : 0;

    const itensPayload = carrinho.map((item, idx) => {
      const subtotalItem = Number((item.preco * item.qtd).toFixed(2));
      const valorRecebidoItem =
        metodoPagamento === 'DIN' && idx === carrinho.length - 1
          ? Number((subtotalItem + trocoTotal).toFixed(2))
          : subtotalItem;

      return {
        produto: item.id,
        quantidade_vendida: item.qtd,
        metodo: metodoPagamento,
        valor_recebido: valorRecebidoItem,
      };
    });

    try {
      await registrarItensVenda(itensPayload);
      setFeedback({
        tipo: 'sucesso',
        texto: 'Venda finalizada e estoque atualizado.',
      });

      const novaVenda = { metodo: metodoPagamento, total: totalGeral };
      const novaLista = [...vendasDoTurno, novaVenda];
      setVendasDoTurno(novaLista);
      localStorage.setItem('vendasDoTurno', JSON.stringify(novaLista));

      setCarrinho([]);
      setValorEntregue(0);
      if (aoVender) aoVender();
    } catch (err) {
      setFeedback({
        tipo: 'erro',
        texto: err.message || 'Erro crítico na venda.',
      });
    }
  };

  const validarLoginNoDjango = async (e) => {
    if (e) e.preventDefault();
    setErroLogin('');

    try {
      const data = await loginOperador(operadorAtual, senhaInput);

      localStorage.setItem('operador', data.username || operadorAtual);
      localStorage.setItem('fundo', String(fundoCaixa));
      localStorage.setItem('is_staff', String(Boolean(data.is_staff)));

      setSenhaInput('');
      setCaixaAberto(true);
      if (onLoginSuccess) onLoginSuccess();
    } catch (err) {
      setErroLogin(err.message);
    }
  };

  const fecharCaixa = async () => {
    const resumo = montarResumoFechamento({
      operadorAtual,
      fundoCaixa,
      vendasDoTurno,
    });

    alert(resumo);
    await logoutOperador();
    window.location.href = '/';
  };

  if (!caixaAberto) {
    return (
      <LoginCaixa
        operadorAtual={operadorAtual}
        senhaInput={senhaInput}
        fundoCaixa={fundoCaixa}
        erroLogin={erroLogin}
        onChangeOperador={setOperadorAtual}
        onChangeSenha={setSenhaInput}
        onChangeFundo={setFundoCaixa}
        onSubmit={validarLoginNoDjango}
      />
    );
  }

  return (
    <div className="pdv-page">
      <div className="pdv-container">
        <AlertaFeedback feedback={feedback} onFechar={() => setFeedback(null)} />
        <header className="pdv-header">
          <div>
            <h3 className="pdv-header-title">Frente de Caixa (PDV)</h3>
            <p className="pdv-header-sub">Operador ativo: <strong>{operadorAtual}</strong></p>
          </div>

          <div className="pdv-header-right">
            <div className="pdv-cash-box">
              Caixa em espécie: R$ {saldoEmDinheiro.toFixed(2)}
            </div>
            <button
              type="button"
              onClick={fecharCaixa}
              className="pdv-btn-close-cash"
            >
              Fechar Caixa
            </button>
          </div>
        </header>

        <div className="pdv-grid">
          <CarrinhoPdv
            inputCodigoRef={inputCodigoRef}
            carrinho={carrinho}
            quantidadeDesejada={quantidadeDesejada}
            codigoInput={codigoInput}
            onChangeQuantidade={setQuantidadeDesejada}
            onChangeCodigo={setCodigoInput}
            onAtalho={inserirValor}
            onAdicionar={adicionarAoCarrinho}
            onRemoverItem={removerItemCarrinho}
          />

          <ResumoVenda
            totalGeral={totalGeral}
            metodoPagamento={metodoPagamento}
            valorEntregue={valorEntregue}
            trocoCalculado={trocoCalculado}
            onChangeMetodo={setMetodoPagamento}
            onChangeValorEntregue={setValorEntregue}
            onFinalizar={finalizarVenda}
          />
        </div>
      </div>
    </div>
  );
}

export default Vendas;