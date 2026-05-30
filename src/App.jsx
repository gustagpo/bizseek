import { useMemo, useState } from 'react'
import SummaryCard from './components/SummaryCard'
import DynamicData from './components/DynamicData'
import {
  SearchIcon,
  SpinnerIcon,
  CopyIcon,
  CheckIcon,
  CodeIcon,
  AlertIcon,
  LayersIcon,
} from './components/Icons'
import { maskCnpj, isValidCnpj, countFilledFields } from './utils/formatters'

const API_BASE = 'https://publica.cnpj.ws/cnpj'

// Friendly messages per HTTP status returned by the public API.
const STATUS_MESSAGES = {
  400: 'CNPJ inválido. Verifique os números digitados.',
  404: 'CNPJ não encontrado na base da Receita Federal.',
  429: 'Muitas consultas em pouco tempo. Aguarde alguns segundos e tente novamente.',
  500: 'O serviço da Receita está instável no momento. Tente novamente em instantes.',
}

export default function App() {
  const [cnpj, setCnpj] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState(null)
  const [tab, setTab] = useState('resumo') // resumo | completo | json
  const [copied, setCopied] = useState(false)

  const digits = cnpj.replace(/\D/g, '')
  const canSearch = digits.length === 14 && !loading

  const fieldCount = useMemo(
    () => (data ? countFilledFields(data) : 0),
    [data],
  )
  const prettyJson = useMemo(
    () => (data ? JSON.stringify(data, null, 2) : ''),
    [data],
  )

  function handleChange(e) {
    setCnpj(maskCnpj(e.target.value))
  }

  async function consultar(e) {
    e?.preventDefault()
    if (digits.length !== 14) {
      setError('Digite os 14 dígitos do CNPJ.')
      return
    }
    if (!isValidCnpj(digits)) {
      setError('CNPJ inválido — os dígitos verificadores não conferem.')
      return
    }

    setLoading(true)
    setError('')
    setData(null)

    try {
      const res = await fetch(`${API_BASE}/${digits}`, {
        headers: { Accept: 'application/json' },
      })

      if (!res.ok) {
        const msg =
          STATUS_MESSAGES[res.status] ??
          `Não foi possível consultar (erro ${res.status}).`
        throw new Error(msg)
      }

      const json = await res.json()
      setData(json)
      setTab('resumo')
    } catch (err) {
      if (err.name === 'TypeError') {
        setError(
          'Falha de conexão. Verifique sua internet e tente novamente.',
        )
      } else {
        setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  async function copyJson() {
    try {
      await navigator.clipboard.writeText(prettyJson)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setError('Não foi possível copiar o JSON.')
    }
  }

  return (
    <div className="min-h-full bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Top bar */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-4 sm:px-6">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <SearchIcon className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold leading-none text-slate-900">
              BizSeek
            </h1>
            <p className="text-xs text-slate-500">Consulta pública de CNPJ</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Search */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-semibold text-slate-800">
            Consultar empresa
          </h2>
          <p className="mb-4 text-sm text-slate-500">
            Informe o CNPJ para buscar os dados cadastrais na base da Receita
            Federal.
          </p>
          <form
            onSubmit={consultar}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                <SearchIcon className="h-5 w-5" />
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={cnpj}
                onChange={handleChange}
                placeholder="00.000.000/0000-00"
                maxLength={18}
                aria-label="CNPJ"
                className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-3 font-mono text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
              />
            </div>
            <button
              type="submit"
              disabled={!canSearch}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <SpinnerIcon className="h-5 w-5" />
                  Consultando…
                </>
              ) : (
                <>
                  <SearchIcon className="h-5 w-5" />
                  Consultar
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="animate-fade-in mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </section>

        {/* Loading skeleton */}
        {loading && <LoadingSkeleton />}

        {/* Results */}
        {data && !loading && (
          <div className="mt-6 space-y-5">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
                <TabButton active={tab === 'resumo'} onClick={() => setTab('resumo')}>
                  Resumo
                </TabButton>
                <TabButton
                  active={tab === 'completo'}
                  onClick={() => setTab('completo')}
                >
                  Dados completos
                </TabButton>
                <TabButton active={tab === 'json'} onClick={() => setTab('json')}>
                  <CodeIcon className="mr-1 inline h-4 w-4" />
                  JSON bruto
                </TabButton>
              </div>

              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                  <LayersIcon className="h-4 w-4" />
                  {fieldCount} campos preenchidos
                </span>
                <button
                  type="button"
                  onClick={copyJson}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50"
                >
                  {copied ? (
                    <>
                      <CheckIcon className="h-4 w-4 text-emerald-600" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <CopyIcon className="h-4 w-4" />
                      Copiar JSON
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Tab content */}
            {tab === 'resumo' && <SummaryCard data={data} />}

            {tab === 'completo' && (
              <section className="animate-fade-in rounded-2xl border border-slate-200 bg-slate-50/50 p-4 shadow-sm sm:p-5">
                <h3 className="mb-3 text-sm font-semibold text-slate-700">
                  Todos os dados retornados pela API
                </h3>
                <DynamicData data={data} />
              </section>
            )}

            {tab === 'json' && (
              <section className="animate-fade-in overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-700 px-4 py-2 text-xs text-slate-400">
                  <span className="font-mono">resposta.json</span>
                  <span>{prettyJson.length.toLocaleString('pt-BR')} caracteres</span>
                </div>
                <pre className="scroll-thin max-h-[32rem] overflow-auto p-4 text-xs leading-relaxed text-slate-100">
                  <code>{prettyJson}</code>
                </pre>
              </section>
            )}
          </div>
        )}

        {/* Empty state */}
        {!data && !loading && !error && <EmptyState />}
      </main>

      <footer className="mx-auto max-w-5xl px-4 pb-8 pt-2 text-center text-xs text-slate-400 sm:px-6">
        Dados fornecidos pela API pública{' '}
        <a
          href="https://publica.cnpj.ws"
          target="_blank"
          rel="noreferrer"
          className="text-indigo-500 hover:underline"
        >
          publica.cnpj.ws
        </a>{' '}
        · Fonte: Receita Federal do Brasil.
      </footer>
    </div>
  )
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
        active
          ? 'bg-indigo-600 text-white shadow-sm'
          : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      {children}
    </button>
  )
}

function LoadingSkeleton() {
  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="space-y-4">
        <div className="relative h-6 w-1/2 overflow-hidden rounded bg-slate-200">
          <Shimmer />
        </div>
        <div className="relative h-4 w-1/3 overflow-hidden rounded bg-slate-200">
          <Shimmer />
        </div>
        <div className="grid grid-cols-1 gap-4 pt-3 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="relative h-12 overflow-hidden rounded-lg bg-slate-100"
            >
              <Shimmer />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Shimmer() {
  return (
    <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />
  )
}

function EmptyState() {
  return (
    <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/50 px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
        <SearchIcon className="h-7 w-7" />
      </span>
      <h3 className="mt-4 text-base font-semibold text-slate-700">
        Nenhuma consulta ainda
      </h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        Digite um CNPJ acima e clique em <strong>Consultar</strong> para ver o
        resumo cadastral e todos os dados disponíveis.
      </p>
    </div>
  )
}
