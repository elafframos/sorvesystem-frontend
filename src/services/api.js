const BASE_URL = import.meta.env.VITE_API_URL || '';

function getHeaders(comJson = true) {
  const token = localStorage.getItem('token');
  const headers = {};
  if (comJson) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Token ${token}`;
  return headers;
}

export async function buscarVendas() {
  const res = await fetch(`${BASE_URL}/api/vendas/`, {
    headers: getHeaders(false),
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
    headers: getHeaders(true),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Erro ao salvar. Verifique os dados.');
  return res.json().catch(() => null);
}

export async function excluirProduto(produtoId) {
  const res = await fetch(`${BASE_URL}/api/produtos/${produtoId}/`, {
    method: 'DELETE',
    headers: getHeaders(false),
  });
  if (!res.ok) throw new Error('Erro ao excluir produto.');
}

export async function loginOperador(username, password) {
  const res = await fetch(`${BASE_URL}/api/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error('Usuário ou senha incorretos.');
  return res.json();
}

export async function registrarItensVenda(itensPayload) {
  const requisicoes = itensPayload.map((item) =>
    fetch(`${BASE_URL}/api/vendas/`, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(item),
    })
  );

  const respostas = await Promise.all(requisicoes);
  if (!respostas.every((res) => res.ok)) {
    throw new Error('Ocorreu um erro ao dar baixa em algum item. Verifique o estoque.');
  }
}