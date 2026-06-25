import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
} from 'docx'
import { saveAs } from 'file-saver'

// ---- paleta / estilos ----
const BRAND = '4F46E5' // indigo-600
const DARK = '1E293B' // slate-800
const GRAY = '475569' // slate-600
const LIGHT = 'F1F5F9' // slate-100
const WHITE = 'FFFFFF'

const FONT = 'Calibri'

function run(text, opts = {}) {
  return new TextRun({
    text,
    font: FONT,
    size: opts.size ?? 22, // half-points (22 = 11pt)
    color: opts.color ?? GRAY,
    bold: opts.bold,
    italics: opts.italics,
  })
}

function title(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 80 },
    children: [run(text, { size: 40, bold: true, color: BRAND })],
  })
}

function subtitle(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 280 },
    children: [run(text, { size: 30, bold: true, color: DARK })],
  })
}

function sectionHeading(text) {
  return new Paragraph({
    spacing: { before: 320, after: 140 },
    border: {
      bottom: { color: BRAND, space: 4, style: BorderStyle.SINGLE, size: 8 },
    },
    children: [run(text, { size: 26, bold: true, color: DARK })],
  })
}

function subHeading(text) {
  return new Paragraph({
    spacing: { before: 160, after: 80 },
    children: [run(text, { size: 24, bold: true, color: BRAND })],
  })
}

function para(text, opts = {}) {
  return new Paragraph({
    spacing: { after: opts.after ?? 120 },
    alignment: opts.align ?? AlignmentType.JUSTIFIED,
    children: [run(text, opts)],
  })
}

function bullet(text) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 40 },
    children: [run(text, { size: 22 })],
  })
}

function label(text, value) {
  return new Paragraph({
    spacing: { after: 40 },
    children: [run(`${text} `, { bold: true, color: DARK }), run(value || '—')],
  })
}

// ---- tabela de investimento ----
function cell(text, opts = {}) {
  return new TableCell({
    shading: opts.fill
      ? { fill: opts.fill, color: 'auto', val: 'clear' }
      : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [
      new Paragraph({
        alignment: opts.align ?? AlignmentType.LEFT,
        children: [
          run(text, {
            bold: opts.bold,
            color: opts.color ?? GRAY,
            size: opts.size ?? 22,
          }),
        ],
      }),
    ],
  })
}

function investmentTable(inv) {
  const periodo = inv.tipo === 'mensal' ? ' (MENSAL)' : ''
  const rows = [
    new TableRow({
      tableHeader: true,
      children: [
        cell('PRODUTO', { bold: true, fill: BRAND, color: WHITE }),
        cell(`VALOR (R$)${periodo}`, {
          bold: true,
          fill: BRAND,
          color: WHITE,
          align: AlignmentType.RIGHT,
        }),
      ],
    }),
  ]

  inv.itens.forEach((it) => {
    rows.push(
      new TableRow({
        children: [
          cell(it.produto || '—'),
          cell(it.valor || '—', { align: AlignmentType.RIGHT }),
        ],
      }),
    )
  })

  rows.push(
    new TableRow({
      children: [
        cell('TOTAL C/ IMPOSTOS', { bold: true, fill: LIGHT, color: DARK }),
        cell(inv.total || '—', {
          bold: true,
          fill: LIGHT,
          color: DARK,
          align: AlignmentType.RIGHT,
        }),
      ],
    }),
  )

  const border = { style: BorderStyle.SINGLE, size: 2, color: 'CBD5E1' }
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: border,
      bottom: border,
      left: border,
      right: border,
      insideHorizontal: border,
      insideVertical: border,
    },
    rows,
  })
}

// ---- documento ----
export function buildProposalDoc(p) {
  const emp = p.empresa
  const desp = p.despesas
  const children = []

  // Capa
  children.push(title('PROPOSTA COMERCIAL'))
  children.push(subtitle((p.cliente.nome || '').toUpperCase()))

  // Escopo
  children.push(sectionHeading('1. ESCOPO DA ATIVIDADE'))
  if (p.categoriaEscopo) {
    children.push(
      new Paragraph({
        spacing: { after: 160 },
        children: [run(p.categoriaEscopo.toUpperCase(), { bold: true, color: BRAND, size: 24 })],
      }),
    )
  }

  p.servicos.forEach((s, i) => {
    children.push(subHeading(`${i + 1}. ${s.titulo}`))
    if (s.descricao) children.push(para(s.descricao))
    if (s.entregas && s.entregas.length) {
      children.push(para('Entregas', { bold: true, color: DARK, after: 40 }))
      s.entregas.forEach((e) => children.push(bullet(e)))
    }
    if (s.observacao) {
      children.push(para(`Observação: ${s.observacao}`, { italics: true, after: 160 }))
    }
  })

  if (p.consideracoesFinais) {
    children.push(subHeading('Considerações Finais'))
    children.push(para(p.consideracoesFinais))
  }

  // Investimento
  const tituloInv =
    p.investimento.tipo === 'mensal'
      ? '2. PROPOSTA DE INVESTIMENTO (MENSAL)'
      : '2. PROPOSTA DE INVESTIMENTO'
  children.push(sectionHeading(tituloInv))
  children.push(investmentTable(p.investimento))
  if (p.investimento.observacao) {
    children.push(
      new Paragraph({
        spacing: { before: 120, after: 80 },
        children: [run(p.investimento.observacao, { italics: true })],
      }),
    )
  }
  children.push(
    para(
      'Os valores acima são totais e estão com impostos calculados. ' +
        `Condições comerciais válidas para assinatura de contrato até o dia ${p.investimento.validadeAssinatura}.`,
      { italics: true, after: 160 },
    ),
  )

  // Pagamento
  children.push(sectionHeading('3. CONDIÇÕES DE PAGAMENTO'))
  children.push(para(p.condicoesPagamento))
  children.push(
    para(
      'As partes poderão renunciar o presente contrato mediante notificação formal e por escrito à outra parte, comprovadamente entregue, com antecedência mínima de 30 (trinta) dias. Caso a CONTRATANTE venha a rescindir, desistir ou cancelar os serviços contratados após o início da prestação do serviço, terá que pagar à CONTRATADA multa de 10% (dez por cento) do valor remanescente do contrato.',
    ),
  )

  // Despesas
  children.push(sectionHeading('4. DESPESAS'))
  children.push(
    para(
      'Todas as despesas de deslocamento (passagens aéreas, terrestres ou marítimas), pedágios, estacionamento, estadia e alimentação para a realização de todo o serviço correrão por conta do cliente.',
    ),
  )
  children.push(
    para(
      `Valor de alimentação: Região Metropolitana de Goiânia – ${desp.refeicaoMetropolitana}/diário; demais regiões do Brasil – ${desp.refeicaoDemaisRegioes}/diário; viagens internacionais – ${desp.refeicaoInternacional}/diário.`,
    ),
  )
  children.push(
    para(
      `Valor do quilômetro rodado de ${desp.valorKm} (para visitas dentro de Goiânia ou locais que necessitem deslocamento próprio).`,
    ),
  )
  children.push(
    para('As reservas e aquisições de passagens e estadia ficarão sob responsabilidade:'),
  )
  children.push(
    bullet(
      desp.responsavelViagens === 'cliente'
        ? '( X ) do cliente.'
        : '( ) do cliente.',
    ),
  )
  children.push(
    bullet(
      desp.responsavelViagens === 'empresa'
        ? `( X ) do ${emp.nomeCurto}, onde será cobrado o percentual de 10% (dez por cento) a título de taxa de administração de viagens.`
        : `( ) do ${emp.nomeCurto}, onde será cobrado o percentual de 10% (dez por cento) a título de taxa de administração de viagens.`,
    ),
  )

  // Condições gerais
  children.push(sectionHeading('5. CONDIÇÕES GERAIS'))
  ;[
    'Todos os valores contemplados nesta proposta contêm impostos.',
    'Todos os itens customizados têm garantia de 90 dias após a execução.',
    'Reajuste: os valores relativos aos serviços prestados mensalmente serão reajustados anualmente pelo INPC/IBGE acumulado no período, tendo como data base a data de assinatura da proposta.',
    'Na hipótese de rescisão contratual/cancelamento dos serviços, caso o cliente manifeste o desejo de realizar nova contratação, deverá assinar nova proposta comercial.',
    `As condições expressas neste documento são válidas até o dia ${p.validadeDocumento}.`,
  ].forEach((t) => children.push(bullet(t)))

  // Prazo
  children.push(sectionHeading('6. PRAZO DE EXECUÇÃO'))
  children.push(
    para(
      'O prazo estimado para a execução dos serviços objeto deste contrato será alinhado no escopo, contados a partir do último evento entre a data de aprovação pelo CONTRATANTE e o recebimento integral, pela CONTRATADA, de todas as informações e recursos necessários para o início dos trabalhos.',
    ),
  )

  // Suporte
  children.push(sectionHeading('7. ATUALIZAÇÃO E SUPORTE TÉCNICO'))
  children.push(
    para(
      'O serviço de suporte técnico consiste no esclarecimento de dúvidas pontuais quanto às funcionalidades e utilização dos produtos entregues, bem como na correção de falhas mediante disponibilização de versão corrigida. O suporte será prestado em dias úteis, de segunda a sexta-feira, em horário comercial, exceto feriados nacionais.',
    ),
  )

  // LGPD
  children.push(sectionHeading('8. PROTEÇÃO DE DADOS'))
  children.push(
    para(
      'As Partes reconhecem e declaram que, havendo qualquer hipótese de tratamento de dados em decorrência da presente relação contratual, comprometem-se a cumprir as disposições da Lei nº 13.709/2018 (LGPD - Lei Geral de Proteção de Dados), bem como as demais regras de proteção de dados aplicáveis ao caso, tratando os dados pessoais unicamente para os fins e pelo tempo necessários à execução do objeto deste instrumento.',
    ),
  )

  // Aprovação
  children.push(sectionHeading('9. APROVAÇÃO DA PROPOSTA'))
  children.push(
    para(
      `Cientes do escopo e das condições apresentadas na Proposta Comercial datada de ${p.dataProposta}, declaramos que estamos de acordo com o Contrato de Prestação de Serviços da ${emp.nome}, e autorizamos a realização dos serviços previstos.`,
    ),
  )
  children.push(
    new Paragraph({
      spacing: { before: 240, after: 240 },
      alignment: AlignmentType.CENTER,
      children: [run(`${p.cidadeAssinatura}, ${p.dataProposta}`, { bold: true, color: DARK })],
    }),
  )

  // Assinatura cliente
  children.push(
    new Paragraph({
      spacing: { before: 320, after: 40 },
      alignment: AlignmentType.CENTER,
      children: [run('____________________________________________________')],
    }),
  )
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [run((p.cliente.nome || '').toUpperCase(), { bold: true, color: DARK })],
    }),
  )
  children.push(label('Nome:', p.cliente.nome))
  children.push(label('Razão Social:', p.cliente.razaoSocial))
  children.push(label('CNPJ:', p.cliente.cnpj))
  children.push(label('Contato:', p.cliente.contato || p.cliente.nome))
  children.push(label('Telefone:', p.cliente.telefone))
  children.push(label('E-mail:', p.cliente.email))

  // Empresa
  children.push(
    new Paragraph({
      spacing: { before: 320, after: 40 },
      children: [run(emp.nome, { bold: true, color: DARK })],
    }),
  )
  children.push(label('CNPJ/MF:', emp.cnpj))
  children.push(label('Endereço:', emp.endereco))
  children.push(label('Cidade:', `${emp.cidade}  CEP: ${emp.cep}`))

  const doc = new Document({
    creator: emp.nome,
    title: `Proposta Comercial - ${p.cliente.nome}`,
    sections: [
      {
        properties: {
          page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } },
        },
        children,
      },
    ],
  })

  return doc
}

function slugify(text) {
  return (text || 'proposta')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase()
}

export async function gerarProposta(p) {
  const doc = buildProposalDoc(p)
  const blob = await Packer.toBlob(doc)
  saveAs(blob, `Proposta_Comercial_${slugify(p.cliente.nome)}.docx`)
}
