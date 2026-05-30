import { getJson } from '../http'

// IBGE — official CNAE class description. CORS-friendly. Used to add the
// human-readable description of the main activity when it's missing.
// The IBGE "classes" endpoint expects the 5-digit class code (e.g. 9430-8).
export default {
  id: 'ibge',
  label: 'IBGE (CNAE)',
  role: 'enrich-cnae',
  async fetch(cnaeCode, signal) {
    const cls = String(cnaeCode ?? '').replace(/\D/g, '').slice(0, 5)
    if (cls.length < 5) return null
    const formatted = `${cls.slice(0, 4)}-${cls.slice(4, 5)}`
    const r = await getJson(
      `https://servicodados.ibge.gov.br/api/v2/cnae/classes/${formatted}`,
      { signal },
    )
    const item = Array.isArray(r) ? r[0] : r
    if (!item || !item.descricao) return null
    return {
      codigo: formatted,
      descricao: item.descricao,
      grupo: item.grupo?.descricao,
      divisao: item.grupo?.divisao?.descricao,
      secao: item.grupo?.divisao?.secao?.descricao,
    }
  },
}
