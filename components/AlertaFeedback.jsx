import { useEffect } from 'react';
import './AlertaFeedback.css';

export function AlertaFeedback({ feedback, onFechar, autoFecharMs = 4000 }) {
  useEffect(() => {
    if (!feedback || !onFechar || !autoFecharMs) return;

    const timer = setTimeout(() => {
      onFechar();
    }, autoFecharMs);

    return () => clearTimeout(timer);
  }, [feedback, onFechar, autoFecharMs]);

  if (!feedback || !feedback.texto) return null;

  const classeTipo =
    feedback.tipo === 'sucesso'
      ? 'alerta-feedback--sucesso'
      : 'alerta-feedback--erro';

  return (
    <div
      role={feedback.tipo === 'erro' ? 'alert' : 'status'}
      className={`alerta-feedback ${classeTipo}`}
    >
      <span>{feedback.texto}</span>
      {onFechar && (
        <button
          type="button"
          onClick={onFechar}
          className="alerta-feedback__fechar"
          aria-label="Fechar aviso"
        >
          ×
        </button>
      )}
    </div>
  );
}