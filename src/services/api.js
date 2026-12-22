const BASE_URL = import.meta.env.VITE_API_URL || '';

function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : '';
}

function getHeaders(comJson = true, incluirCsrf = false) {
  const token = localStorage.getItem('token');
  const headers = {};

  if (comJson) headers['Content-Type'] = 'application/json';
  if (token && token !== 'undefined') headers.Authorization = `Token ${token}`;
  if (incluirCsrf) {
    const csrfToken = getCookie('csrftoken');
    if (csrfToken) headers['X-CSRFToken'] = csrfToken;
  }

  return headers;
}

export function normalizarIsStaff(valor) {
  if (typeof valor === 'boolean') return valor;
  if (typeof valor === 'string') {
    const limpo = valor.trim().toLowerCase();
    return limpo === 'true' || limpo === '1';
  }
  return Boolean(valor);
}

export function lerIsStaffStorage() {
  return normalizarIsStaff(localStorage.getItem('is_staff'));
}

export function salvarSessaoOperador(dadosLogin = {}) {
  const userObj = dadosLogin.user || dadosLogin;
  const isStaff = normalizarIsStaff(
    dadosLogin.is_staff ?? userObj?.is_staff ?? false
  );
  const operador =
    dadosLogin.operador ||
    userObj?.username ||
    dadosLogin.username ||
    '';

  if (dadosLogin.token) {
    localStorage.setItem('token', dadosLogin.token);
  }
  if (operador) {
    localStorage.setItem('operador', operador);
  }
  localStorage.setItem('is_staff', String(isStaff));

  return isStaff;
}

async function extrairMensagemErro(res, fallback) {
  if (res.status === 403) {
    return 'Acesso negado: apenas administradores podem alterar o estoque.';
  }
  const data = await res.json().catch(() => null);
  return data?.detail || data?.erro || fallback;
}

export async function buscarVendas() {
  const res = await fetch(`${BASE_URL}/api/vendas/`, {
    headers: getHeaders(false),
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Acesso negado. Faça login novamente.');
  const data = await res.json();
  return Array.isArray(data) ? data : (data.results || []);
}

export async function salvarProduto(payload, produtoId = null) {
  const url = produtoId
    ? `${BASE_URL}/api/produtos/${produtoId}/`
    : `${BASE_URL}/api/produtos/`;
  const method = produtoId ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: getHeaders(true, true),
    credentials: 'include',
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(await extrairMensagemErro(res, 'Erro ao salvar. Verifique os dados.'));
  }
  return res.json().catch(() => null);
}

export async function excluirProduto(produtoId) {
  const res = await fetch(`${BASE_URL}/api/produtos/${produtoId}/`, {
    method: 'DELETE',
    headers: getHeaders(false, true),
    credentials: 'include',
  });

  if (!res.ok) {
    throw new Error(await extrairMensagemErro(res, 'Erro ao excluir produto.'));
  }
}

export async function loginOperador(username, password) {
  const res = await fetch(`${BASE_URL}/api/login/`, {
    method: 'POST',
    headers: getHeaders(true, true),
    credentials: 'include',
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error('Usuário ou senha incorretos.');

  const data = await res.json();
  salvarSessaoOperador({ ...data, operador: data.operador || data.username || username });
  return data;
}

export async function registrarItensVenda(itensPayload) {
  const requisicoes = itensPayload.map((item) =>
    fetch(`${BASE_URL}/api/vendas/`, {
      method: 'POST',
      headers: getHeaders(true, true),
      credentials: 'include',
      body: JSON.stringify(item),
    })
  );

  const respostas = await Promise.all(requisicoes);
  if (!respostas.every((res) => res.ok)) {
    const primeiraFalha = respostas.find((res) => !res.ok);
    const msg = primeiraFalha
      ? await extrairMensagemErro(
          primeiraFalha,
          'Ocorreu um erro ao dar baixa em algum item. Verifique o estoque.'
        )
      : 'Ocorreu um erro ao dar baixa em algum item. Verifique o estoque.';
    throw new Error(msg);
  }
}