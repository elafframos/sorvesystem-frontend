import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Vendas from './features/vendas/vendas';
import Produtos from './features/produtos/produtos';
import Dashboard from './features/dashboard/dashboard';
import './App.css';

const ROTAS_ATIVAS = [
  { to: '/', label: 'Vendas (PDV)' },
  { to: '/produtos', label: 'Estoque' },
  { to: '/dashboard', label: 'Relatórios' },
];

const FUNCOES_EM_BREVE = [
  'Sabores e Preços',
  'Fechamento de Caixa',
  'Clientes / CPF',
  'Operadores',
  'Configurações',
];

function LayoutComSidebar({ autenticado, aoSair, children }) {
  const { pathname } = useLocation();

  if (!autenticado) {
    return <div className="app-content-unauth">{children}</div>;
  }

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div>
          <div className="app-brand">SorveSystem ERP</div>

          <div className="app-nav-label">Principal</div>
          {ROTAS_ATIVAS.map((rota) => {
            const isActive = pathname === rota.to;
            return (
              <Link
                key={rota.to}
                to={rota.to}
                className={`app-nav-link ${isActive ? 'active' : ''}`}
              >
                <span>{rota.label}</span>
              </Link>
            );
          })}

          <div className="app-nav-label" style={{ marginTop: '18px' }}>
            Módulos
          </div>
          {FUNCOES_EM_BREVE.map((nome) => (
            <button
              key={nome}
              type="button"
              disabled
              className="app-nav-item-disabled"
            >
              <span>{nome}</span>
              <span className="app-badge-soon">Em breve</span>
            </button>
          ))}
        </div>

        <div className="app-sidebar-footer">
          <button
            type="button"
            onClick={aoSair}
            className="app-btn-logout"
          >
            Sair
          </button>
        </div>
      </aside>

      <main className="app-content">{children}</main>
    </div>
  );
}

function App() {
  const [listaProdutos, setListaProdutos] = useState([]);
  const [autenticado, setAutenticado] = useState(!!localStorage.getItem('operador'));

  const carregarDados = () => {
    const token = localStorage.getItem('token');

    if (!token) return;
    fetch(`${import.meta.env.VITE_API_URL}/api/produtos/`, {
      method: 'GET',
      headers: {
        'Authorization': `Token ${token}`,
        'Content-Type': 'application/json',
      },
    })
      .then((res) => {
        if (res.ok) return res.json();
        if (res.status === 401 || res.status === 403) {
          localStorage.clear();
          setAutenticado(false);
        }
        throw new Error('Erro na requisição');
      })
      .then((data) => setListaProdutos(data.results || data))
      .catch(() => console.warn('Aguardando login ou erro de conexão...'));
  };

  useEffect(() => {
    if (autenticado) {
      carregarDados();
    }
  }, [autenticado]);

  const handleSair = () => {
    localStorage.clear();
    setAutenticado(false);
    window.location.href = '/';
  };

  return (
    <Router>
      <LayoutComSidebar autenticado={autenticado} aoSair={handleSair}>
        <Routes>
          <Route
            path="/"
            element={
              <Vendas
                produtos={listaProdutos}
                aoVender={carregarDados}
                onLoginSuccess={() => setAutenticado(true)}
              />
            }
          />

          <Route
            path="/produtos"
            element={
              <Produtos
                produtos={listaProdutos}
                aoAlterar={carregarDados}
              />
            }
          />

          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </LayoutComSidebar>
    </Router>
  );
}

export default App;