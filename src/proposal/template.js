// Default proposal data, pre-filled from the model "Proposta Comercial".
// Everything here is editable in the form — change only what varies per client.

export const EMPRESA_PADRAO = {
  nome: 'GP SOLUÇÕES E CONSULTORIA LTDA (DTEC DIGITAL)',
  cnpj: '38.304.679/0001-85',
  endereco: 'AVENIDA T 9, SALA 1401 A, Nº 2310, JARDIM AMÉRICA',
  cidade: 'GOIÂNIA - GO',
  cep: '74255220',
  // Nome curto usado no corpo das cláusulas (ex.: "do DTEC DIGITAL").
  nomeCurto: 'DTEC DIGITAL',
}

export const DESPESAS_PADRAO = {
  refeicaoMetropolitana: 'R$ 70,00',
  refeicaoDemaisRegioes: 'R$ 90,00',
  refeicaoInternacional: 'USD 60,00',
  valorKm: 'R$ 2,55',
  // 'cliente' | 'empresa'
  responsavelViagens: 'cliente',
}

export function propostaPadrao() {
  return {
    // 1. Identificação
    cliente: {
      nome: 'NOME DO CLIENTE',
      razaoSocial: '',
      cnpj: '',
      contato: '',
      telefone: '',
      email: '',
    },
    cidadeAssinatura: 'GOIÂNIA, GO',
    dataProposta: '19 de junho de 2026', // por extenso, como aparece na assinatura

    // 2. Escopo
    categoriaEscopo: 'POSICIONAMENTO DIGITAL',
    servicos: [
      {
        titulo: 'Criação e Desenvolvimento de Landing Page (WordPress)',
        descricao:
          'Desenvolvimento de uma Landing Page profissional com foco em apresentação institucional, autoridade e conversão.',
        entregas: [
          'Estrutura estratégica da página',
          'Desenvolvimento em WordPress',
          'Layout responsivo (desktop e mobile)',
          'Página otimizada para experiência do usuário',
          'Integração com WhatsApp',
          'Formulário de contato',
          'Configuração de Domínio',
          'Publicação da página',
        ],
        observacao: '',
      },
      {
        titulo: 'Configuração de Campanhas no Google Ads',
        descricao:
          'Estrutura inicial para captação de clientes através de tráfego pago.',
        entregas: [
          'Criação da conta Google Ads',
          'Configuração de campanha inicial',
          'Estruturação de anúncios',
          'Configuração de conversões',
          'Acompanhamento e otimização durante 60 dias',
        ],
        observacao: 'Investimento em mídia não incluso.',
      },
    ],
    consideracoesFinais:
      'O objetivo desta estrutura é criar uma presença profissional, funcional e preparada para fortalecer a autoridade do cliente no ambiente online, facilitando o contato com novos clientes e ampliando seu posicionamento digital.',

    // 3. Investimento
    investimento: {
      // 'mensal' | 'unico'
      tipo: 'mensal',
      itens: [{ produto: 'Gestão de Growth', valor: '' }],
      observacao:
        'Tráfego pago: investimento à parte (mínimo sugerido R$ 800/mês).',
      total: 'R$ 2.500,00',
      validadeAssinatura: '20/05/2026', // condições válidas para assinatura até
    },

    // 4. Pagamento
    condicoesPagamento:
      'O pagamento ocorrerá em 02 (duas) parcelas de igual valor, sendo a primeira parcela paga no ato da assinatura do contrato e a segunda 30 dias após o início do projeto.',

    // 5. Validade geral do documento
    validadeDocumento: '10/04/2026',

    // 6. Despesas e empresa (defaults da empresa)
    despesas: { ...DESPESAS_PADRAO },
    empresa: { ...EMPRESA_PADRAO },
  }
}
