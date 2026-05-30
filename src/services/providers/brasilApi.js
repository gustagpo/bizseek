import { getJson, digitsOnly } from '../http'

// BrasilAPI — created specifically to be CORS-friendly. Used as a fallback
// for the base data and as a cross-source for CNAE descriptions / QSA.
// Its flat shape is normalised to the CNPJ.ws-like shape used by buildSummary.
export default {
  id: 'brasilapi',
  label: 'BrasilAPI',
  role: 'base',
  async fetch(cnpj, signal) {
    const raw = await getJson(
      `https://brasilapi.com.br/api/cnpj/v1/${digitsOnly(cnpj)}`,
      { signal },
    )
    return normalize(raw)
  },
}

// BrasilAPI returns a flat object. Map it onto the nested shape that
// buildSummary (src/utils/summary.js) understands, keeping the original
// payload under `_brasilapi` so nothing is lost in the dynamic view.
function normalize(r) {
  return {
    razao_social: r.razao_social,
    capital_social: r.capital_social,
    porte: { descricao: r.porte || r.descricao_porte },
    natureza_juridica: { descricao: r.natureza_juridica },
    estabelecimento: {
      cnpj: r.cnpj,
      nome_fantasia: r.nome_fantasia,
      situacao_cadastral: r.descricao_situacao_cadastral,
      data_situacao_cadastral: r.data_situacao_cadastral,
      data_inicio_atividade: r.data_inicio_atividade,
      tipo: r.identificador_matriz_filial === 1 ? 'Matriz' : 'Filial',
      tipo_logradouro: r.descricao_tipo_de_logradouro,
      logradouro: r.logradouro,
      numero: r.numero,
      complemento: r.complemento,
      bairro: r.bairro,
      cep: r.cep,
      ddd1: r.ddd_telefone_1?.slice(0, 2),
      telefone1: r.ddd_telefone_1?.slice(2),
      email: r.email,
      cidade: { nome: r.municipio },
      estado: { sigla: r.uf },
      atividade_principal: r.cnae_fiscal
        ? { subclasse: String(r.cnae_fiscal), descricao: r.cnae_fiscal_descricao }
        : undefined,
      atividades_secundarias: Array.isArray(r.cnaes_secundarios)
        ? r.cnaes_secundarios
            .filter((c) => c && c.codigo)
            .map((c) => ({ subclasse: String(c.codigo), descricao: c.descricao }))
        : [],
    },
    socios: Array.isArray(r.qsa)
      ? r.qsa.map((s) => ({
          nome: s.nome_socio,
          qualificacao_socio: { descricao: s.qualificacao_socio },
          data_entrada: s.data_entrada_sociedade,
          faixa_etaria: s.faixa_etaria,
        }))
      : [],
    _brasilapi: r,
  }
}
