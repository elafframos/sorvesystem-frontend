# 🍦 SorveSystem — Frontend

> **Point of Sale and Inventory Management System** | Sistema de PDV e Gestão de Estoque

### PDV (Ponto de Venda)
![Tela de Vendas](./screenshots/venda.png)

### Gestão de Estoque e Preços
![Estoque](./screenshots/estoque.png)

### Relatórios de Vendas
![Estoque](./screenshots/relatórios.png)

---

## 🌐 Demo ao vivo | Live Demo

🔗 **[sorvesystem-frontend.vercel.app](https://sorvesystem-frontend.vercel.app/)**

> Credenciais de teste disponíveis no README do backend: [ERP-Sorveteria](https://github.com/elafframos/ERP-Sorveteria)

---

## 📋 Sobre o projeto | About

**PT-BR:** Sistema completo de ponto de venda (PDV) e gestão de estoque desenvolvido para a **Picolé Super +**, substituindo 100% dos controles manuais em papel por uma plataforma digital customizada. O sistema gerencia mais de **3.000 itens** com consulta de saldo instantânea e reduziu o tempo de fechamento de caixa e auditoria de estoque em **90%**.

**EN:** Full point-of-sale (POS) and inventory management system built for **Picolé Super +**, replacing 100% of manual paper-based controls with a custom digital platform. The system manages over **3,000 items** with instant balance queries and reduced cash closing and stock audit time by **90%**.

---

## ⚡ Destaques técnicos | Technical Highlights

- **PDV otimizado para velocidade** — interface pensada para operação rápida em caixa
- **Persistência local de dados** — nenhuma venda é perdida em caso de instabilidade de conexão ou recarregamento de página
- **Identificadores Únicos Compostos** — solução criada para resolver conflito de códigos de barras duplicados nos produtos
- **Autenticação via Token** — integração segura com o backend Django via Django Token Auth
- **SPA integrada com API REST** — comunicação via Fetch API com o backend ERP-Sorveteria

---

## 🛠️ Tecnologias | Tech Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React.js, JavaScript ES6+, Vite |
| Estilização | CSS |
| Autenticação | Django Token Auth (via API) |
| Deploy | Vercel |
| Versionamento | Git & GitHub |
| Variáveis de ambiente | Dotenv (.env) |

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

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com a URL do seu backend

# Rode o projeto
npm run dev
```

---

## 👨‍💻 Autor | Author

**Élaff Ramos** — [LinkedIn](https://linkedin.com/in/elaff-ramos) · [GitHub](https://github.com/elafframos) · [Portfólio](https://portifolio-elafframos.vercel.app)
