import { buildSummary, situacaoTheme } from '../utils/summary'
import { buildSancoesUrl } from '../services/consolidate'
import {
  BuildingIcon,
  MapPinIcon,
  PhoneIcon,
  MailIcon,
  TagIcon,
  HashIcon,
  CalendarIcon,
  ShieldIcon,
  DatabaseIcon,
  ExternalLinkIcon,
} from './Icons'

function Field({ icon, label, children, full = false }) {
  if (!children) return null
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
        <span className="text-indigo-400">{icon}</span>
        {label}
      </div>
      <div className="text-sm font-medium leading-snug text-slate-800">
        {children}
      </div>
    </div>
  )
}

export default function SummaryCard({ data }) {
  const s = buildSummary(data)
  if (!s) return null

  return (
    <section className="animate-fade-in overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-slate-100 bg-gradient-to-br from-indigo-600 to-violet-600 px-6 py-5 text-white">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold sm:text-xl">
              {s.razaoSocial || 'Razão social não informada'}
            </h2>
            {s.fantasia && (
              <p className="mt-0.5 text-sm text-indigo-100">{s.fantasia}</p>
            )}
            <p className="mt-1 font-mono text-sm text-indigo-200">{s.cnpj}</p>
          </div>
          {s.situacao && (
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${situacaoTheme(
                s.situacao,
              )}`}
            >
              {s.situacao}
              {s.situacaoData ? ` · ${s.situacaoData}` : ''}
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 px-6 py-6 sm:grid-cols-2">
        <Field icon={<BuildingIcon className="h-4 w-4" />} label="Natureza Jurídica">
          {s.naturezaJuridica}
        </Field>
        <Field icon={<TagIcon className="h-4 w-4" />} label="Porte / Tipo">
          {[s.porte, s.tipo].filter(Boolean).join(' · ')}
        </Field>

        <Field icon={<CalendarIcon className="h-4 w-4" />} label="Início de Atividade">
          {s.abertura}
        </Field>
        <Field icon={<HashIcon className="h-4 w-4" />} label="Capital Social">
          {s.capitalSocial}
        </Field>

        <Field icon={<MapPinIcon className="h-4 w-4" />} label="Endereço" full>
          {[s.endereco, s.cep && `CEP ${s.cep}`].filter(Boolean).join(' — ')}
        </Field>

        <Field icon={<MapPinIcon className="h-4 w-4" />} label="Cidade / UF">
          {s.cidadeUf}
        </Field>
        <Field icon={<PhoneIcon className="h-4 w-4" />} label="Telefone">
          {s.telefone}
        </Field>

        <Field icon={<MailIcon className="h-4 w-4" />} label="E-mail">
          {s.email && (
            <a
              href={`mailto:${s.email}`}
              className="text-indigo-600 hover:underline break-all"
            >
              {s.email}
            </a>
          )}
        </Field>
        <Field icon={<HashIcon className="h-4 w-4" />} label="Inscrições Estaduais">
          {s.inscricoes.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {s.inscricoes.map((ie, i) => (
                <span
                  key={i}
                  className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700"
                >
                  {ie}
                </span>
              ))}
            </div>
          )}
        </Field>

        <Field icon={<TagIcon className="h-4 w-4" />} label="Simples Nacional">
          {s.simplesNacional}
        </Field>
        <Field icon={<TagIcon className="h-4 w-4" />} label="MEI">
          {s.mei}
        </Field>

        {s.suframa.length > 0 && (
          <Field icon={<HashIcon className="h-4 w-4" />} label="SUFRAMA" full>
            <div className="flex flex-wrap gap-1.5">
              {s.suframa.map((n, i) => (
                <span
                  key={i}
                  className="rounded-md bg-amber-50 px-2 py-0.5 font-mono text-xs text-amber-700"
                >
                  {n}
                </span>
              ))}
            </div>
          </Field>
        )}

        <Field icon={<TagIcon className="h-4 w-4" />} label="CNAE Principal" full>
          {s.cnae}
        </Field>

        {s.atividadesSecundarias.length > 0 && (
          <Field
            icon={<TagIcon className="h-4 w-4" />}
            label="Atividades Secundárias"
            full
          >
            <ul className="mt-1 space-y-1">
              {s.atividadesSecundarias.map((a, i) => (
                <li key={i} className="text-slate-600">
                  • {a}
                </li>
              ))}
            </ul>
          </Field>
        )}
      </div>

      {/* Footer: external checks + sources consulted */}
      <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <a
          href={buildSancoesUrl(data?.estabelecimento?.cnpj ?? s.cnpj)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-indigo-300 hover:text-indigo-700"
        >
          <ShieldIcon className="h-4 w-4 text-indigo-500" />
          Verificar sanções (CEIS/CNEP)
          <ExternalLinkIcon className="h-3.5 w-3.5 text-slate-400" />
        </a>

        {s.fontes.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-0.5 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <DatabaseIcon className="h-3.5 w-3.5" />
              Fontes
            </span>
            {s.fontes.map((f) => (
              <span
                key={`${f.id}-${f.papel}`}
                title={f.ok ? 'Respondeu' : 'Indisponível'}
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                  f.ok
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-200 text-slate-400 line-through'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    f.ok ? 'bg-emerald-500' : 'bg-slate-400'
                  }`}
                />
                {f.label}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
