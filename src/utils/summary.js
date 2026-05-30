import {
  formatCnpj,
  formatCep,
  formatPhone,
  formatDate,
  formatCurrency,
} from './formatters'

// Reads a nested property safely: get(obj, 'a.b.c').
const get = (obj, path) =>
  path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), obj)

/**
 * Builds the "pretty summary" model from the publica.cnpj.ws payload.
 * The API nests most establishment data under `estabelecimento`, so we
 * normalise it here. Everything is defensive — missing fields just become
 * empty strings and are hidden by the UI.
 */
export function buildSummary(data) {
  if (!data || typeof data !== 'object') return null

  const est = data.estabelecimento ?? {}

  const enderecoParts = [
    [est.tipo_logradouro, est.logradouro].filter(Boolean).join(' '),
    est.numero,
    est.complemento,
    est.bairro,
  ].filter(Boolean)

  const cidade = get(est, 'cidade.nome') ?? ''
  const uf = get(est, 'estado.sigla') ?? ''

  const atividadePrincipal = est.atividade_principal
  const cnae = atividadePrincipal
    ? [atividadePrincipal.subclasse, atividadePrincipal.descricao]
        .filter(Boolean)
        .join(' · ')
    : ''

  const inscricoes = Array.isArray(est.inscricoes_estaduais)
    ? est.inscricoes_estaduais
        .map((ie) => {
          const numero = ie?.inscricao_estadual
          const sigla = get(ie, 'estado.sigla')
          if (!numero) return null
          const ativo = ie?.ativo === false ? ' (inativa)' : ''
          return sigla ? `${numero}/${sigla}${ativo}` : `${numero}${ativo}`
        })
        .filter(Boolean)
    : []

  const phone = formatPhone(est.ddd1, est.telefone1)
  const phone2 = formatPhone(est.ddd2, est.telefone2)

  return {
    razaoSocial: data.razao_social ?? '',
    fantasia: est.nome_fantasia ?? '',
    cnpj: formatCnpj(est.cnpj ?? data.cnpj ?? data.cnpj_raiz ?? ''),
    situacao: est.situacao_cadastral ?? '',
    situacaoData: formatDate(est.data_situacao_cadastral),
    tipo: est.tipo ?? '',
    abertura: formatDate(est.data_inicio_atividade),
    porte: get(data, 'porte.descricao') ?? '',
    naturezaJuridica: get(data, 'natureza_juridica.descricao') ?? '',
    capitalSocial: data.capital_social ? formatCurrency(data.capital_social) : '',
    endereco: enderecoParts.join(', '),
    cep: formatCep(est.cep),
    cidadeUf: [cidade, uf].filter(Boolean).join(' / '),
    cnae,
    atividadesSecundarias: Array.isArray(est.atividades_secundarias)
      ? est.atividades_secundarias
          .map((a) => [a.subclasse, a.descricao].filter(Boolean).join(' · '))
          .filter(Boolean)
      : [],
    telefone: [phone, phone2].filter(Boolean).join(' · '),
    email: est.email ?? '',
    inscricoes,
  }
}

/** Maps a situacao_cadastral string to a colour theme for the badge. */
export function situacaoTheme(situacao) {
  const s = String(situacao ?? '').toLowerCase()
  if (s.includes('ativ')) return 'bg-emerald-100 text-emerald-700 ring-emerald-600/20'
  if (s.includes('baix')) return 'bg-slate-200 text-slate-600 ring-slate-500/20'
  if (s.includes('suspens')) return 'bg-amber-100 text-amber-700 ring-amber-600/20'
  if (s.includes('inapt') || s.includes('inabil'))
    return 'bg-rose-100 text-rose-700 ring-rose-600/20'
  return 'bg-indigo-100 text-indigo-700 ring-indigo-600/20'
}
