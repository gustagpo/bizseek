import { getJson, digitsOnly } from '../http'

// CNPJá Open API (open.cnpja.com) — limit 5 req/min per IP.
// This is the main *enricher*: it reliably returns Simples Nacional / MEI
// status (with dates), state registrations with status, and SUFRAMA — data
// often missing or incomplete in the base sources. It can also serve as a
// last-resort base fallback via `toBase`.
export default {
  id: 'cnpja',
  label: 'CNPJá Open (Simples · SUFRAMA · Inscrições)',
  role: 'enrich',
  fetch(cnpj, signal) {
    return getJson(`https://open.cnpja.com/office/${digitsOnly(cnpj)}`, { signal })
  },
  enrich,
  toBase,
}

/** Extracts the enrichment block from a CNPJá "office" payload. */
function enrich(r) {
  if (!r || typeof r !== 'object') return null
  const c = r.company ?? {}
  const out = {}

  if (c.simples) {
    out.simples_nacional = {
      optante: !!c.simples.optant,
      desde: c.simples.since ?? null,
    }
  }
  if (c.simei) {
    out.mei = {
      optante: !!c.simei.optant,
      desde: c.simei.since ?? null,
    }
  }
  if (Array.isArray(r.registrations) && r.registrations.length) {
    out.inscricoes_estaduais = r.registrations.map((reg) => ({
      inscricao_estadual: reg.number,
      estado: { sigla: reg.state },
      ativo: reg.enabled,
      status: reg.status?.text ?? reg.status,
      tipo: reg.type?.text ?? reg.type,
    }))
  }
  if (Array.isArray(r.suframa) && r.suframa.length) {
    out.suframa = r.suframa.map((s) => ({
      numero: s.number,
      desde: s.since ?? null,
      aprovado: s.approved,
      incentivos: Array.isArray(s.incentives)
        ? s.incentives.map((i) => i.tribute?.text ?? i.tribute ?? i).filter(Boolean)
        : undefined,
    }))
  }

  return Object.keys(out).length ? out : null
}

/** Maps a CNPJá "office" payload onto the nested base shape (last resort). */
function toBase(r) {
  const c = r.company ?? {}
  const addr = r.address ?? {}
  const phone = Array.isArray(r.phones) && r.phones[0]
  const email = Array.isArray(r.emails) && r.emails[0]
  return {
    razao_social: c.name,
    capital_social: c.equity,
    porte: { descricao: c.size?.text },
    natureza_juridica: { descricao: c.nature?.text },
    estabelecimento: {
      cnpj: r.taxId,
      nome_fantasia: r.alias,
      situacao_cadastral: r.status?.text,
      data_situacao_cadastral: r.statusDate,
      data_inicio_atividade: r.founded,
      tipo: r.head ? 'Matriz' : 'Filial',
      logradouro: addr.street,
      numero: addr.number,
      complemento: addr.details,
      bairro: addr.district,
      cep: addr.zip,
      ddd1: phone ? phone.area : undefined,
      telefone1: phone ? phone.number : undefined,
      email: email ? email.address : undefined,
      cidade: { nome: addr.city },
      estado: { sigla: addr.state },
      atividade_principal: r.mainActivity
        ? { subclasse: String(r.mainActivity.id), descricao: r.mainActivity.text }
        : undefined,
      atividades_secundarias: Array.isArray(r.sideActivities)
        ? r.sideActivities.map((a) => ({
            subclasse: String(a.id),
            descricao: a.text,
          }))
        : [],
    },
    _cnpja: r,
  }
}
