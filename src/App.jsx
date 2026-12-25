import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import Vendas from './features/vendas/vendas';
import Produtos from './features/produtos/produtos';
import Dashboard from './features/dashboard/dashboard';
import Assistente from './features/assistente/Assistente';
import { lerIsStaffStorage, limparSessaoLocal, logoutOperador } from './services/api';
import './App.css';

const ROTAS_ATIVAS = [
  { to: '/', label: 'Vendas (PDV)' },
  { to: '/produtos', label: 'Estoque' },
  { to: '/dashboard', label: 'Relatórios' },
  { to: '/assistente', label: 'Assistente IA' },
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
  const [isAdmin, setIsAdmin] = useState(() => lerIsStaffStorage());

  const carregarDados = useCallback(() => {
    const baseUrl = import.meta.env.VITE_API_URL || '';
    const headers = { 'Content-Type': 'application/json' };

    fetch(`${baseUrl}/api/produtos/`, {
      method: 'GET',
      headers,
      credentials: 'include',
    })
      .then((res) => {
        if (res.ok) return res.json();
        if (res.status === 401) {
          limparSessaoLocal();
          setAutenticado(false);
          setIsAdmin(false);
        } else if (res.status === 403) {
          setIsAdmin(false);
        }
        throw new Error(`Erro na requisição: HTTP ${res.status}`);
      })
      .then((data) => {
        setListaProdutos(Array.isArray(data) ? data : (data.results || []));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (autenticado) {
      setIsAdmin(lerIsStaffStorage());
      carregarDados();
    } else {
      setIsAdmin(false);
    }
  }, [autenticado, carregarDados]);

  const handleLoginSuccess = () => {
    const staffSalvo = localStorage.getItem('is_staff') === 'true';
    setAutenticado(true);
    setIsAdmin(staffSalvo);
  };

  const handleSair = async () => {
    await logoutOperador();
    setAutenticado(false);
    setIsAdmin(false);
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
                onLoginSuccess={handleLoginSuccess}
              />
            }
          />

          <Route
            path="/produtos"
            element={
              autenticado ? (
                <Produtos
                  produtos={listaProdutos}
                  isAdmin={isAdmin}
                  aoAlterar={carregarDados}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          <Route
            path="/dashboard"
            element={autenticado ? <Dashboard /> : <Navigate to="/" replace />}
          />

          <Route
            path="/assistente"
            element={autenticado ? <Assistente /> : <Navigate to="/" replace />}
          />
        </Routes>
      </LayoutComSidebar>
    </Router>
  );
}

export default App;