import { useState, useEffect, useRef } from 'react';
import './vendas.css';
import { loginOperador, registrarItensVenda } from '../../services/api';
import { calcularTotaisTurno, montarResumoFechamento } from './caixaUtils';
import { LoginCaixa } from './LoginCaixa';
import { CarrinhoPdv } from './CarrinhoPdv';
import { ResumoVenda } from './ResumoVenda';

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

  const [vendasDoTurno, setVendasDoTurno] = useState(() => {
    const salvo = localStorage.getItem('vendasDoTurno');
    return salvo ? JSON.parse(salvo) : [];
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
      alert(`Picolé com código "${codigoLimpo}" não encontrado!`);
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
    if (carrinho.length === 0) return alert('Carrinho vazio!');

    const itensPayload = carrinho.map((item) => ({
      produto: item.id,
      quantidade_vendida: item.qtd,
      metodo: metodoPagamento,
      operador: operadorAtual,
      valor_recebido: metodoPagamento === 'DIN' ? valorEntregue : totalGeral,
      troco: metodoPagamento === 'DIN' ? trocoCalculado : 0,
    }));

    try {
      await registrarItensVenda(itensPayload);
      alert('Venda finalizada e estoque atualizado.');

      const novaVenda = { metodo: metodoPagamento, total: totalGeral };
      const novaLista = [...vendasDoTurno, novaVenda];
      setVendasDoTurno(novaLista);
      localStorage.setItem('vendasDoTurno', JSON.stringify(novaLista));

      setCarrinho([]);
      setValorEntregue(0);
      if (aoVender) aoVender();
    } catch (err) {
      alert(err.message || 'Erro crítico na venda.');
    }
  };

  const validarLoginNoDjango = async (e) => {
    if (e) e.preventDefault();
    setErroLogin('');

    try {
      const data = await loginOperador(operadorAtual, senhaInput);
      localStorage.setItem('token', data.token);
      localStorage.setItem('operador', operadorAtual);
      localStorage.setItem('fundo', String(fundoCaixa));
      setCaixaAberto(true);
      if (onLoginSuccess) onLoginSuccess();
    } catch (err) {
      setErroLogin(err.message);
    }
  };

  const fecharCaixa = () => {
    const resumo = montarResumoFechamento({
      operadorAtual,
      fundoCaixa,
      vendasDoTurno,
    });

    alert(resumo);
    localStorage.clear();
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