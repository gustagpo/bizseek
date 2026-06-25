import { useState } from 'react'
import CnpjApp from './views/CnpjApp'
import ProposalApp from './views/ProposalApp'
import { SearchIcon, ListIcon } from './components/Icons'

export default function App() {
  const [view, setView] = useState('proposta') // 'proposta' | 'cnpj'

  return (
    <div className="min-h-full bg-gradient-to-b from-slate-50 to-slate-100">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <ListIcon className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-lg font-extrabold leading-none text-slate-900">
                BizSeek
              </h1>
              <p className="text-xs text-slate-500">
                Propostas comerciais & consulta de CNPJ
              </p>
            </div>
          </div>

          <nav className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            <NavButton
              active={view === 'proposta'}
              onClick={() => setView('proposta')}
            >
              <ListIcon className="mr-1.5 inline h-4 w-4" />
              Gerar proposta
            </NavButton>
            <NavButton active={view === 'cnpj'} onClick={() => setView('cnpj')}>
              <SearchIcon className="mr-1.5 inline h-4 w-4" />
              Consultar CNPJ
            </NavButton>
          </nav>
        </div>
      </header>

      {view === 'proposta' ? <ProposalApp /> : <CnpjApp embedded />}
    </div>
  )
}

function NavButton({ active, onClick, children }) {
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
