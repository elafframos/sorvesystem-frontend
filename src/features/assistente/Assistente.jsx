import { useState } from 'react';
import './assistente.css';
import { perguntarAssistente } from '../../services/api';

const SUGESTOES = [
  'Quais produtos estão com estoque baixo?',
  'Qual o produto mais vendido?',
  'Quanto vendemos hoje?',
  'Resumo por forma de pagamento',
];

function Assistente() {
  const [mensagens, setMensagens] = useState([
    {
      autor: 'assistente',
      texto:
        'Olá! Sou o assistente do SorveSystem. Pergunte sobre vendas de hoje, faturamento, formas de pagamento, estoque baixo ou algum sabor específico.',
    },
  ]);
  const [pergunta, setPergunta] = useState('');
  const [carregando, setCarregando] = useState(false);

  const enviarPergunta = async (textoPergunta) => {
    const limpa = String(textoPergunta || '').trim();
    if (!limpa || carregando) return;

    setMensagens((prev) => [...prev, { autor: 'usuario', texto: limpa }]);
    setPergunta('');
    setCarregando(true);

    try {
      const data = await perguntarAssistente(limpa);
      setMensagens((prev) => [
        ...prev,
        {
          autor: 'assistente',
          texto: data?.resposta || 'Não recebi uma resposta válida.',
        },
      ]);
    } catch (err) {
      setMensagens((prev) => [
        ...prev,
        {
          autor: 'erro',
          texto: err.message || 'Erro ao consultar o assistente.',
        },
      ]);
    } finally {
      setCarregando(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    enviarPergunta(pergunta);
  };

  return (
    <div className="ia-page">
      <div className="ia-card">
        <header className="ia-header">
          <h2 className="ia-title">Assistente IA — Vendas e Estoque</h2>
          <p className="ia-subtitle">
            Consulte rapidamente dados de produtos, estoque e faturamento
          </p>
        </header>

        <div className="ia-sugestoes">
          {SUGESTOES.map((sugestao) => (
            <button
              key={sugestao}
              type="button"
              className="ia-chip"
              disabled={carregando}
              onClick={() => enviarPergunta(sugestao)}
            >
              {sugestao}
            </button>
          ))}
        </div>

        <div className="ia-mensagens">
          {mensagens.map((msg, idx) => (
            <div key={idx} className={`ia-bolha ia-bolha--${msg.autor}`}>
              {msg.texto}
            </div>
          ))}
          {carregando && (
            <div className="ia-bolha ia-bolha--assistente">Analisando dados...</div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="ia-form">
          <input
            type="text"
            className="ia-input"
            placeholder="Digite sua pergunta sobre vendas ou produtos..."
            maxLength={500}
            value={pergunta}
            onChange={(e) => setPergunta(e.target.value)}
            disabled={carregando}
          />
          <button type="submit" className="ia-btn" disabled={carregando || !pergunta.trim()}>
            Perguntar
          </button>
        </form>
      </div>
    </div>
  );
}

export default Assistente;
