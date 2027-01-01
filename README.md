# 🍦 SorveSystem — Frontend

> **Point of Sale, Inventory Management & AI Assistant** | Sistema de PDV, Gestão de Estoque e Assistente IA
<<<<<<< HEAD

### Login
![Tela de Vendas](./screenshots/login.png)
=======
>>>>>>> c1312d69363554f55ea75309d5bbcfdbd896eb53

### PDV (Ponto de Venda)
![Tela de Vendas](./screenshots/venda.png)

### Gestão de Estoque e Preços
![Estoque](./screenshots/estoque.png)

### Relatórios de Vendas
![Relatórios](./screenshots/relatórios.png)
<<<<<<< HEAD

### Assistente do ERP
![Relatórios](./screenshots/assistente.png)
=======
>>>>>>> c1312d69363554f55ea75309d5bbcfdbd896eb53

---

## 🌐 Demo ao vivo | Live Demo

🔗 **[sorvesystem-frontend.vercel.app](https://sorvesystem-frontend.vercel.app/)**

> Backend (API REST em Django): [ERP-Sorveteria](https://github.com/elafframos/ERP-Sorveteria)

---

## 📋 Sobre o projeto | About

**PT-BR:** Sistema completo de ponto de venda (PDV), gestão de estoque, relatórios e **Assistente de IA** desenvolvido para a **Picolé Super +**, substituindo 100% dos controles manuais em papel por uma plataforma digital customizada. O sistema gerencia mais de **3.000 itens** com consulta de saldo instantânea, controle de permissões (Operador vs. Administrador), emissão de comprovantes em PDF e reduziu o tempo de fechamento de caixa e auditoria de estoque em **80%–90%**.

**EN:** Full point-of-sale (POS), inventory management, reporting, and **AI Assistant** platform built for **Picolé Super +**, replacing 100% of manual paper-based controls with a custom digital solution. Manages over **3,000 items** with instant balance queries, role-based access (Operator vs. Admin), PDF receipt generation, and reduced cash closing and stock audit time by **80%–90%**.

---

## ⚡ Destaques técnicos | Technical Highlights

- **Sessão Segura & Rotas Protegidas** — integração com cookies `HttpOnly` (`credentials: 'include'`) e `X-CSRFToken`, sem armazenar tokens no `localStorage`, com logout real no backend (`POST /api/logout/`) e guarda de rotas para `/produtos`, `/dashboard` e `/assistente`
- **Separação de Permissões (Operador vs. Admin)** — operadores visualizam o estoque em modo leitura e registram vendas; administradores (`is_staff`) têm acesso completo ao cadastro, edição e exclusão de produtos
- **Envio Atômico de Vendas** — o carrinho inteiro é enviado em um único `POST /api/vendas/` atômico, com validação de pagamento em dinheiro no frontend e cálculo oficial de troco e operador no servidor
- **Assistente de IA Integrado (`/assistente`)** — interface de chat com sugestões rápidas para consultar estoque baixo, produtos mais vendidos, vendas de hoje e resumo por forma de pagamento
- **Comprovante PDF (DANFE simplificado)** — geração de comprovante via `jsPDF` com sanitização segura do nome do arquivo exportado
- **Proxy *same-origin* na Vercel** — rewrites de `/api/(.*)` no `vercel.json` para comunicação segura entre frontend e API no Render

---

## 🛠️ Tecnologias | Tech Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React.js, JavaScript ES6+, Vite, React Router |
| Estilização | CSS |
| Autenticação & Segurança | Session Cookies `HttpOnly`, CSRF (`X-CSRFToken`), Route Guards |
| Relatórios / PDF | jsPDF + jsPDF AutoTable |
| Deploy | Vercel (proxy *same-origin* via `vercel.json`) |
| Versionamento | Git & GitHub |
| Variáveis de ambiente | Dotenv (`.env`) |

---

## 🔗 Repositório do Backend

Este projeto é o frontend da aplicação. O backend (API REST em Django) está disponível em:
👉 [ERP-Sorveteria](https://github.com/elafframos/ERP-Sorveteria)

---

## 🚀 Como rodar localmente | How to run locally

```bash
# Clone o repositório
git clone https://github.com/elafframos/sorvesystem-frontend.git

# Entre na pasta
cd sorvesystem-frontend

# Instale as dependências
npm install

# Rode o projeto
npm run dev
```

> **Dica para desenvolvimento local:** com `VITE_API_URL=` vazio no `.env`, configure um `server.proxy` para `/api` no `vite.config.js` apontando para o seu backend Django (`http://127.0.0.1:8000`). Em produção na Vercel, o arquivo `vercel.json` já faz o proxy de `/api/(.*)` para o Render.

---

## 👨‍💻 Autor | Author

**Élaff Ramos** — [LinkedIn](https://linkedin.com/in/elaff-ramos) · [GitHub](https://github.com/elafframos) · [Portfólio](https://portifolio-elafframos.vercel.app)
