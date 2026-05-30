import { getJson, digitsOnly } from '../http'

// ViaCEP — CORS-friendly address lookup by CEP. Used only to fill address
// gaps when the base source is missing street/district/city.
export default {
  id: 'viacep',
  label: 'ViaCEP (endereço)',
  role: 'enrich-cep',
  async fetch(cep, signal) {
    const digits = digitsOnly(cep)
    if (digits.length !== 8) return null
    const r = await getJson(`https://viacep.com.br/ws/${digits}/json/`, { signal })
    if (!r || r.erro) return null
    return {
      cep: r.cep,
      logradouro: r.logradouro,
      complemento: r.complemento,
      bairro: r.bairro,
      cidade: r.localidade,
      uf: r.uf,
      ddd: r.ddd,
      ibge: r.ibge,
    }
  },
}
