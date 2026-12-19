import { useState, useEffect, useRef } from 'react';
import './Vendas.css';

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

    if (produto) {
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
    } else {
      alert(`Picolé com código "${codigoLimpo}" não encontrado!`);
    }
  };

  const totalGeral = carrinho.reduce((acc, item) => acc + item.preco * item.qtd, 0);
  const trocoCalculado = valorEntregue > totalGeral ? valorEntregue - totalGeral : 0;
  const saldoEmDinheiro =
    fundoCaixa +
    vendasDoTurno.filter((v) => v.metodo === 'DIN').reduce((acc, v) => acc + v.total, 0);

  const finalizarVenda = () => {
    if (carrinho.length === 0) return alert('Carrinho vazio!');

    const token = localStorage.getItem('token');

    const requisicoes = carrinho.map((item) => {
      const itemParaVenda = {
        produto: item.id,
        quantidade_vendida: item.qtd,
        metodo: metodoPagamento,
        operador: operadorAtual,
        valor_recebido: metodoPagamento === 'DIN' ? valorEntregue : totalGeral,
        troco: metodoPagamento === 'DIN' ? trocoCalculado : 0,
      };

      return fetch(`${import.meta.env.VITE_API_URL}/api/vendas/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`,
        },
        body: JSON.stringify(itemParaVenda),
      });
    });

    Promise.all(requisicoes)
      .then((respostas) => {
        if (respostas.every((res) => res.ok)) {
          alert('Venda finalizada e estoque atualizado.');

          const novaVenda = { metodo: metodoPagamento, total: totalGeral };
          const novaLista = [...vendasDoTurno, novaVenda];
          setVendasDoTurno(novaLista);
          localStorage.setItem('vendasDoTurno', JSON.stringify(novaLista));

          setCarrinho([]);
          setValorEntregue(0);
          if (aoVender) aoVender();
        } else {
          alert('Ocorreu um erro ao dar baixa em algum item. Verifique o estoque.');
        }
      })
      .catch((err) => alert('Erro crítico na venda: ' + err));
  };

  const validarLoginNoDjango = (e) => {
    if (e) e.preventDefault();
    setErroLogin('');

    fetch(`${import.meta.env.VITE_API_URL}/api/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: operadorAtual, password: senhaInput }),
    })
      .then((res) => {
        if (res.ok) return res.json();
        throw new Error('Usuário ou senha incorretos.');
      })
      .then((data) => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('operador', operadorAtual);
        localStorage.setItem('fundo', String(fundoCaixa));
        setCaixaAberto(true);
        if (onLoginSuccess) onLoginSuccess();
      })
      .catch((err) => {
        setErroLogin(err.message);
      });
  };

  const fecharCaixa = () => {
    const totalPix = vendasDoTurno.filter((v) => v.metodo === 'PIX').reduce((acc, v) => acc + v.total, 0);
    const totalDinheiro = vendasDoTurno.filter((v) => v.metodo === 'DIN').reduce((acc, v) => acc + v.total, 0);
    const totalDebito = vendasDoTurno.filter((v) => v.metodo === 'DEB').reduce((acc, v) => acc + v.total, 0);
    const totalCredito = vendasDoTurno.filter((v) => v.metodo === 'CRE').reduce((acc, v) => acc + v.total, 0);

    const totalVendasTurno = totalPix + totalDinheiro + totalDebito + totalCredito;
    const saldoEmEspecie = fundoCaixa + totalDinheiro;

    const resumo = `
--- RELATÓRIO FINAL DE FECHAMENTO ---
Operador: ${operadorAtual}
Fundo Inicial: R$ ${fundoCaixa.toFixed(2)}

Vendas PIX: R$ ${totalPix.toFixed(2)}
Vendas Débito: R$ ${totalDebito.toFixed(2)}
Vendas Crédito: R$ ${totalCredito.toFixed(2)}
Vendas Dinheiro: R$ ${totalDinheiro.toFixed(2)}

===============================
TOTAL DE VENDAS (BRUTO): R$ ${totalVendasTurno.toFixed(2)}
TOTAL EM DINHEIRO NO CAIXA: R$ ${saldoEmEspecie.toFixed(2)}
===============================
    `;

    alert(resumo);
    localStorage.clear();
    window.location.href = '/';
  };

  if (!caixaAberto) {
    return (
      <div className="pdv-login-page">
        <div className="pdv-login-card">
          <h2 className="pdv-login-title">SorveSystem PDV</h2>
          <p className="pdv-login-subtitle">Autentique-se para abrir o caixa do turno</p>

          <form onSubmit={validarLoginNoDjango}>
            <div className="pdv-field">
              <label className="pdv-label">Usuário</label>
              <input
                type="text"
                placeholder="Digite seu usuário"
                value={operadorAtual}
                onChange={(e) => setOperadorAtual(e.target.value)}
                className="pdv-input"
                required
              />
            </div>

            <div className="pdv-field">
              <label className="pdv-label">Senha</label>
              <input
                type="password"
                placeholder="Digite sua senha"
                value={senhaInput}
                onChange={(e) => setSenhaInput(e.target.value)}
                className="pdv-input"
                required
              />
            </div>

            <div className="pdv-field">
              <label className="pdv-label">Fundo de Caixa (R$)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={fundoCaixa}
                onChange={(e) => setFundoCaixa(Number(e.target.value))}
                className="pdv-input"
              />
            </div>

            <button type="submit" className="pdv-btn-login">
              Entrar e Abrir Caixa
            </button>
          </form>

          {erroLogin && <p className="pdv-login-error">{erroLogin}</p>}
        </div>
      </div>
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
          <div className="pdv-card">
            <div className="pdv-shortcuts">
              <button
                type="button"
                onClick={() => inserirValor('609963522248-')}
                className="pdv-btn-shortcut"
              >
                Tradicional
              </button>
              <button
                type="button"
                onClick={() => inserirValor('0618341945937-')}
                className="pdv-btn-shortcut"
              >
                Skimo
              </button>
              <button
                type="button"
                onClick={() => inserirValor('0618341945920-')}
                className="pdv-btn-shortcut"
              >
                Sorvete no Palito
              </button>
            </div>

            <form onSubmit={adicionarAoCarrinho} className="pdv-scan-form">
              <input
                type="number"
                min="1"
                value={quantidadeDesejada}
                onChange={(e) => setQuantidadeDesejada(Number(e.target.value))}
                className="pdv-input-qtd"
              />
              <input
                ref={inputCodigoRef}
                type="text"
                placeholder="Digite ou bipar código e pressione Enter..."
                value={codigoInput}
                onChange={(e) => setCodigoInput(e.target.value)}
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
                          onClick={() => removerItemCarrinho(item.id)}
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

          <div className="pdv-summary-card">
            <div className="pdv-total-label">Total da Venda</div>
            <h2 className="pdv-total-value">R$ {totalGeral.toFixed(2)}</h2>

            <div className="pdv-field">
              <label className="pdv-label">Forma de Pagamento</label>
              <select
                value={metodoPagamento}
                onChange={(e) => setMetodoPagamento(e.target.value)}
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
                  onChange={(e) => setValorEntregue(Number(e.target.value))}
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
              onClick={finalizarVenda}
              className="pdv-btn-finish"
            >
              Finalizar Venda
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Vendas;