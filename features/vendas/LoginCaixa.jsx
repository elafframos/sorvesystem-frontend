export function LoginCaixa({
  operadorAtual,
  senhaInput,
  fundoCaixa,
  erroLogin,
  onChangeOperador,
  onChangeSenha,
  onChangeFundo,
  onSubmit,
}) {
  return (
    <div className="pdv-login-page">
      <div className="pdv-login-card">
        <h2 className="pdv-login-title">SorveSystem PDV</h2>
        <p className="pdv-login-subtitle">Autentique-se para abrir o caixa do turno</p>

        <form onSubmit={onSubmit}>
          <div className="pdv-field">
            <label className="pdv-label">Usuário</label>
            <input
              type="text"
              placeholder="Digite seu usuário"
              value={operadorAtual}
              onChange={(e) => onChangeOperador(e.target.value)}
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
              onChange={(e) => onChangeSenha(e.target.value)}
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
              onChange={(e) => onChangeFundo(Number(e.target.value))}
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