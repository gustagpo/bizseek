import { digitsOnly } from './http'
import publicaCnpjWs from './providers/publicaCnpjWs'
import brasilApi from './providers/brasilApi'
import openCnpj from './providers/openCnpj'
import openCnpja from './providers/openCnpja'
import viaCep from './providers/viaCep'
import ibgeCnae from './providers/ibgeCnae'

// Ordered chain of base sources. The first that responds wins and its (already
// normalised) payload becomes the object that buildSummary understands.
const BASE_CHAIN = [publicaCnpjWs, brasilApi, openCnpj]

// In-memory cache to respect the tight rate limits (3–5 req/min) and make
// re-opening a recent CNPJ instant.
const cache = new Map()

const get = (obj, path) =>
  path.split('.').reduce((acc, k) => (acc == null ? acc : acc[k]), obj)

/**
 * Consults several public sources, picks a base (with fallback) and enriches
 * it in parallel. Never throws on partial failures — only when no base source
 * answers at all.
 *
 * @returns {Promise<object>} merged payload with `enriquecimento` and `_fontes`.
 */
export async function consultarCNPJ(cnpj, { signal } = {}) {
  const key = digitsOnly(cnpj)
  if (cache.has(key)) return cache.get(key)

  const fontes = []

  // 1) Base source with fallback chain.
  let base = null
  let baseProvider = null
  for (const provider of BASE_CHAIN) {
    try {
      const data = await provider.fetch(key, signal)
      if (data) {
        base = data
        baseProvider = provider
        fontes.push({ id: provider.id, label: provider.label, ok: true, papel: 'base' })
        break
      }
    } catch (err) {
      if (err?.name === 'AbortError') throw err
      fontes.push({ id: provider.id, label: provider.label, ok: false, papel: 'base' })
    }
  }

  // 2) Enrichers run in parallel; partial failures are tolerated.
  const cep = get(base, 'estabelecimento.cep')
  const cnaeCode = get(base, 'estabelecimento.atividade_principal.subclasse')
  const needsAddress =
    !get(base, 'estabelecimento.logradouro') || !get(base, 'estabelecimento.cidade.nome')
  const needsCnaeDesc = !get(base, 'estabelecimento.atividade_principal.descricao')

  const tasks = [
    { provider: openCnpja, run: () => openCnpja.fetch(key, signal) },
    cep && needsAddress
      ? { provider: viaCep, run: () => viaCep.fetch(cep, signal) }
      : null,
    cnaeCode && needsCnaeDesc
      ? { provider: ibgeCnae, run: () => ibgeCnae.fetch(cnaeCode, signal) }
      : null,
  ].filter(Boolean)

  const settled = await Promise.allSettled(tasks.map((t) => t.run()))

  const enriquecimento = {}
  settled.forEach((res, i) => {
    const { provider } = tasks[i]
    const ok = res.status === 'fulfilled' && res.value
    fontes.push({ id: provider.id, label: provider.label, ok: !!ok, papel: 'enriquecimento' })
    if (!ok) {
      if (res.status === 'rejected' && res.reason?.name === 'AbortError') throw res.reason
      return
    }
    if (provider.id === 'cnpja') {
      const block = openCnpja.enrich(res.value)
      if (block) Object.assign(enriquecimento, block)
      // Use CNPJá as the base only if every base source failed.
      if (!base) {
        base = openCnpja.toBase(res.value)
        baseProvider = openCnpja
      }
    } else if (provider.id === 'viacep') {
      enriquecimento.endereco_viacep = res.value
    } else if (provider.id === 'ibge') {
      enriquecimento.cnae_descricao = res.value
    }
  })

  if (!base) {
    const err = new Error(
      'Nenhuma das fontes públicas respondeu. Tente novamente em instantes.',
    )
    err.allSourcesFailed = true
    err.fontes = fontes
    throw err
  }

  const merged = {
    ...base,
    ...(Object.keys(enriquecimento).length ? { enriquecimento } : {}),
    _fontes: fontes,
    _fonte_base: baseProvider?.label,
  }

  cache.set(key, merged)
  return merged
}

/** Builds a deep-link to the official CEIS/CNEP sanctions search for a CNPJ. */
export function buildSancoesUrl(cnpj) {
  const digits = digitsOnly(cnpj)
  return `https://portaldatransparencia.gov.br/sancoes/consulta?cadastro=2&cpfCnpj=${digits}`
}
