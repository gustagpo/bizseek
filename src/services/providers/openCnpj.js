import { getJson, digitsOnly } from '../http'

// OpenCNPJ (api.opencnpj.org) — open-source, fast, no auth (~50 req/s).
// Flat shape normalised to the nested base shape; original kept under
// `_opencnpj`. Used as an additional base fallback.
export default {
  id: 'opencnpj',
  label: 'OpenCNPJ',
  role: 'base',
  async fetch(cnpj, signal) {
    const r = await getJson(`https://api.opencnpj.org/${digitsOnly(cnpj)}`, {
      signal,
    })
    return normalize(r)
  },
}

function normalize(r) {
  const tel = Array.isArray(r.telefones) && r.telefones[0]
  return {
    razao_social: r.razao_social,
    capital_social: r.capital_social,
    porte: { descricao: r.porte_empresa || r.porte },
    natureza_juridica: { descricao: r.natureza_juridica },
    estabelecimento: {
      cnpj: r.cnpj,
      nome_fantasia: r.nome_fantasia,
      situacao_cadastral: r.situacao_cadastral,
      data_situacao_cadastral: r.data_situacao_cadastral,
      data_inicio_atividade: r.data_inicio_atividade,
      tipo: r.matriz_filial,
      logradouro: r.logradouro,
      numero: r.numero,
      complemento: r.complemento,
      bairro: r.bairro,
      cep: r.cep,
      ddd1: tel ? tel.ddd : undefined,
      telefone1: tel ? tel.numero : undefined,
      email: r.email,
      cidade: { nome: r.municipio },
      estado: { sigla: r.uf },
      atividade_principal: r.cnae_principal
        ? { subclasse: String(r.cnae_principal), descricao: r.cnae_principal_descricao }
        : undefined,
      atividades_secundarias: Array.isArray(r.cnaes_secundarios)
        ? r.cnaes_secundarios.map((c) => ({
            subclasse: String(c.codigo ?? c),
            descricao: c.descricao,
          }))
        : [],
    },
    _opencnpj: r,
  }
}
