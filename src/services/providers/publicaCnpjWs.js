import { getJson, digitsOnly } from '../http'

// CNPJ.ws public API — the rich Receita Federal base used as the primary
// source. Limit ~3 requests/min per IP.
export default {
  id: 'cnpj.ws',
  label: 'CNPJ.ws (Receita Federal)',
  role: 'base',
  fetch(cnpj, signal) {
    return getJson(`https://publica.cnpj.ws/cnpj/${digitsOnly(cnpj)}`, { signal })
  },
}
