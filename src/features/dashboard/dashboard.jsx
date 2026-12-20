import { useState, useEffect } from 'react';
import './dashboard.css';

//Importação dos componentes e paginas, para melhorar a leitura do código e manutenção 
import { buscarVendas } from '../../services/api';
import { agruparVendas } from '../../utils/vendasUtils';
import { gerarPdfDanfe } from '../../utils/pdfDanfe';
import { GraficosVendas } from './GraficosVendas';
import { TabelaVendas } from './TabelaVendas';
import { ModalDetalhes } from './ModalDetalhes';

function Dashboard() {
  const [vendas, setVendas] = useState([]);
  const [erro, setErro] = useState(null);
  const [vendaSelecionada, setVendaSelecionada] = useState(null);
  const [nomeCliente, setNomeCliente] = useState('');
  const [cpfCliente, setCpfCliente] = useState('');

  useEffect(() => {
    let ativo = true;

    buscarVendas()
      .then((listaVendas) => {
        if (ativo) {
          setVendas(agruparVendas(listaVendas));
        }
      })
      .catch((err) => {
        if (ativo) {
          setErro(err.message);
        }
      });

    return () => {
      ativo = false;
    };
  }, []);

  const abrirModalDetalhes = (venda) => {
    setVendaSelecionada(venda);
    setNomeCliente('');
    setCpfCliente('');
  };

  return (
    <div className="erp-shell">
      <div className="erp-main">
        <div className="erp-container">
          <GraficosVendas vendas={vendas} />

          <TabelaVendas
            vendas={vendas}
            erro={erro}
            onAbrirDetalhes={abrirModalDetalhes}
            onImprimir={() => window.print()}
          />
        </div>
      </div>

      <ModalDetalhes
        venda={vendaSelecionada}
        nomeCliente={nomeCliente}
        cpfCliente={cpfCliente}
        onChangeNome={setNomeCliente}
        onChangeCpf={setCpfCliente}
        onClose={() => setVendaSelecionada(null)}
        onGerarPdf={() => gerarPdfDanfe(vendaSelecionada, nomeCliente, cpfCliente)}
      />
    </div>
  );
}

export default Dashboard;