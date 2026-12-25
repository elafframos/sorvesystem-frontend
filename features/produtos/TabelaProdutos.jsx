import { formatarMoeda } from '../../utils/formatters';

export function TabelaProdutos({
  produtos = [],
  excluindoId = null,
  isAdmin = false,
  onEditar,
  onExcluir,
}) {
  return (
    <div className="est-card">
      <div className="est-header">
        <div>
          <h3 className="est-title">Produtos em Estoque</h3>
          <p className="est-subtitle">
            {produtos.length} {produtos.length === 1 ? 'item cadastrado' : 'itens cadastrados'}
          </p>
        </div>
      </div>

      <div className="est-table-wrap">
        <table className="est-table">
          <thead>
            <tr>
              <th className="est-th">Cód</th>
              <th className="est-th">Sabor</th>
              <th className="est-th">Preço</th>
              <th className="est-th">Estoque</th>
              {isAdmin && <th className="est-th">Ações</th>}
            </tr>
          </thead>
          <tbody>
            {produtos.length > 0 ? (
              produtos.map((p) => {
                const estoqueBaixo = Number(p.quantidade || 0) <= 10;
                const excluindoEste = excluindoId === p.id;

                return (
                  <tr key={p.id}>
                    <td className="est-td">{p.codigo}</td>
                    <td className="est-td"><strong>{p.nome}</strong></td>
                    <td className="est-td">R$ {formatarMoeda(p.preco)}</td>
                    <td className="est-td">
                      <span className={estoqueBaixo ? 'est-stock-low' : 'est-stock-ok'}>
                        {p.quantidade} un
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="est-td">
                        <button
                          type="button"
                          onClick={() => onEditar(p)}
                          className="est-link-edit"
                          disabled={excluindoEste}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => onExcluir(p.id)}
                          className="est-link-delete"
                          disabled={excluindoEste}
                        >
                          {excluindoEste ? 'Excluindo...' : 'Excluir'}
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={isAdmin ? 5 : 4} className="est-empty">
                  Nenhum produto cadastrado no estoque.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}