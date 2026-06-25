import { useState } from 'react'
import { propostaPadrao } from '../proposal/template'
import { gerarProposta } from '../proposal/buildDocx'
import { SpinnerIcon, CheckIcon, AlertIcon } from '../components/Icons'

// ---- pequenos componentes de formulário ----
function Field({ label, value, onChange, placeholder, hint, type = 'text' }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
      />
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  )
}

function TextArea({ label, value, onChange, placeholder, rows = 3, hint }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
      />
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  )
}

function Card({ title, subtitle, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-base font-semibold text-slate-800">{title}</h2>
      {subtitle && <p className="mb-4 text-sm text-slate-500">{subtitle}</p>}
      <div className="mt-3 space-y-4">{children}</div>
    </section>
  )
}

function SmallBtn({ children, onClick, tone = 'default' }) {
  const tones = {
    default: 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
    danger: 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100',
    add: 'border-indigo-200 bg-indigo-50 text-indigo-600 hover:bg-indigo-100',
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${tones[tone]}`}
    >
      {children}
    </button>
  )
}

export default function ProposalApp() {
  const [p, setP] = useState(propostaPadrao)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  // helpers de atualização imutável
  const set = (patch) => setP((prev) => ({ ...prev, ...patch }))
  const setCliente = (patch) =>
    setP((prev) => ({ ...prev, cliente: { ...prev.cliente, ...patch } }))
  const setInv = (patch) =>
    setP((prev) => ({ ...prev, investimento: { ...prev.investimento, ...patch } }))
  const setDesp = (patch) =>
    setP((prev) => ({ ...prev, despesas: { ...prev.despesas, ...patch } }))
  const setEmp = (patch) =>
    setP((prev) => ({ ...prev, empresa: { ...prev.empresa, ...patch } }))

  // serviços
  const updateServico = (i, patch) =>
    setP((prev) => {
      const servicos = prev.servicos.map((s, idx) =>
        idx === i ? { ...s, ...patch } : s,
      )
      return { ...prev, servicos }
    })
  const addServico = () =>
    setP((prev) => ({
      ...prev,
      servicos: [
        ...prev.servicos,
        { titulo: '', descricao: '', entregas: [], observacao: '' },
      ],
    }))
  const removeServico = (i) =>
    setP((prev) => ({
      ...prev,
      servicos: prev.servicos.filter((_, idx) => idx !== i),
    }))

  // itens de investimento
  const updateItem = (i, patch) =>
    setP((prev) => {
      const itens = prev.investimento.itens.map((it, idx) =>
        idx === i ? { ...it, ...patch } : it,
      )
      return { ...prev, investimento: { ...prev.investimento, itens } }
    })
  const addItem = () =>
    setInv({ itens: [...p.investimento.itens, { produto: '', valor: '' }] })
  const removeItem = (i) =>
    setInv({ itens: p.investimento.itens.filter((_, idx) => idx !== i) })

  async function handleGenerate() {
    setBusy(true)
    setError('')
    setDone(false)
    try {
      // entregas chegam como texto (uma por linha) — normaliza
      const normalized = {
        ...p,
        servicos: p.servicos.map((s) => ({
          ...s,
          entregas: Array.isArray(s.entregas)
            ? s.entregas
            : String(s.entregas || '')
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean),
        })),
      }
      await gerarProposta(normalized)
      setDone(true)
      setTimeout(() => setDone(false), 4000)
    } catch (err) {
      setError(err?.message || 'Não foi possível gerar o documento.')
    } finally {
      setBusy(false)
    }
  }

  function entregasText(s) {
    return Array.isArray(s.entregas) ? s.entregas.join('\n') : s.entregas || ''
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="space-y-5">
        {/* 1. Cliente */}
        <Card
          title="1. Dados do cliente"
          subtitle="Identificação que aparece no topo e no bloco de assinatura."
        >
          <Field
            label="Nome do cliente (título da proposta)"
            value={p.cliente.nome}
            onChange={(v) => setCliente({ nome: v })}
            placeholder="Ex.: Valentina Athayde"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Razão social (opcional)"
              value={p.cliente.razaoSocial}
              onChange={(v) => setCliente({ razaoSocial: v })}
            />
            <Field
              label="CNPJ (opcional)"
              value={p.cliente.cnpj}
              onChange={(v) => setCliente({ cnpj: v })}
              placeholder="00.000.000/0000-00"
            />
            <Field
              label="Contato"
              value={p.cliente.contato}
              onChange={(v) => setCliente({ contato: v })}
            />
            <Field
              label="Telefone"
              value={p.cliente.telefone}
              onChange={(v) => setCliente({ telefone: v })}
              placeholder="(00) 0 0000-0000"
            />
          </div>
          <Field
            label="E-mail"
            value={p.cliente.email}
            onChange={(v) => setCliente({ email: v })}
            placeholder="cliente@email.com"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Cidade da assinatura"
              value={p.cidadeAssinatura}
              onChange={(v) => set({ cidadeAssinatura: v })}
              placeholder="GOIÂNIA, GO"
            />
            <Field
              label="Data da proposta (por extenso)"
              value={p.dataProposta}
              onChange={(v) => set({ dataProposta: v })}
              placeholder="19 de junho de 2026"
            />
          </div>
        </Card>

        {/* 2. Escopo */}
        <Card
          title="2. Escopo dos serviços"
          subtitle="Cada serviço vira um item numerado com descrição e lista de entregas."
        >
          <Field
            label="Categoria do escopo"
            value={p.categoriaEscopo}
            onChange={(v) => set({ categoriaEscopo: v })}
            placeholder="POSICIONAMENTO DIGITAL"
          />

          {p.servicos.map((s, i) => (
            <div
              key={i}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-indigo-600">
                  Serviço {i + 1}
                </span>
                <SmallBtn tone="danger" onClick={() => removeServico(i)}>
                  Remover
                </SmallBtn>
              </div>
              <div className="space-y-3">
                <Field
                  label="Título"
                  value={s.titulo}
                  onChange={(v) => updateServico(i, { titulo: v })}
                  placeholder="Ex.: Criação de Landing Page (WordPress)"
                />
                <TextArea
                  label="Descrição"
                  value={s.descricao}
                  onChange={(v) => updateServico(i, { descricao: v })}
                  rows={2}
                />
                <TextArea
                  label="Entregas (uma por linha)"
                  value={entregasText(s)}
                  onChange={(v) => updateServico(i, { entregas: v.split('\n') })}
                  rows={4}
                  hint="Cada linha vira um item com marcador no documento."
                />
                <Field
                  label="Observação (opcional)"
                  value={s.observacao}
                  onChange={(v) => updateServico(i, { observacao: v })}
                  placeholder="Ex.: investimento em mídia não incluso."
                />
              </div>
            </div>
          ))}

          <SmallBtn tone="add" onClick={addServico}>
            + Adicionar serviço
          </SmallBtn>

          <TextArea
            label="Considerações finais"
            value={p.consideracoesFinais}
            onChange={(v) => set({ consideracoesFinais: v })}
            rows={3}
          />
        </Card>

        {/* 3. Investimento */}
        <Card
          title="3. Proposta de investimento"
          subtitle="Tabela de produtos e valores, total e validade comercial."
        >
          <div>
            <span className="mb-1 block text-sm font-medium text-slate-700">
              Tipo de cobrança
            </span>
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
              {[
                ['mensal', 'Mensal'],
                ['unico', 'Pagamento único'],
              ].map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setInv({ tipo: val })}
                  className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                    p.investimento.tipo === val
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-slate-700">
              Produtos / serviços
            </span>
            {p.investimento.itens.map((it, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={it.produto}
                  onChange={(e) => updateItem(i, { produto: e.target.value })}
                  placeholder="Produto"
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
                <input
                  value={it.valor}
                  onChange={(e) => updateItem(i, { valor: e.target.value })}
                  placeholder="R$ 0,00"
                  className="w-32 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
                <SmallBtn tone="danger" onClick={() => removeItem(i)}>
                  ✕
                </SmallBtn>
              </div>
            ))}
            <SmallBtn tone="add" onClick={addItem}>
              + Adicionar produto
            </SmallBtn>
          </div>

          <TextArea
            label="Observação de investimento (opcional)"
            value={p.investimento.observacao}
            onChange={(v) => setInv({ observacao: v })}
            rows={2}
            placeholder="Ex.: Tráfego pago: investimento à parte (mínimo R$ 800/mês)."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Total c/ impostos"
              value={p.investimento.total}
              onChange={(v) => setInv({ total: v })}
              placeholder="R$ 2.500,00"
            />
            <Field
              label="Válida para assinatura até"
              value={p.investimento.validadeAssinatura}
              onChange={(v) => setInv({ validadeAssinatura: v })}
              placeholder="20/05/2026"
            />
          </div>
        </Card>

        {/* 4. Pagamento e validade */}
        <Card title="4. Pagamento e validade">
          <TextArea
            label="Condições de pagamento"
            value={p.condicoesPagamento}
            onChange={(v) => set({ condicoesPagamento: v })}
            rows={3}
          />
          <Field
            label="Documento válido até"
            value={p.validadeDocumento}
            onChange={(v) => set({ validadeDocumento: v })}
            placeholder="10/04/2026"
          />
        </Card>

        {/* 5. Avançado: despesas e empresa */}
        <details className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <summary className="cursor-pointer text-base font-semibold text-slate-800">
            5. Despesas e dados da empresa (avançado)
          </summary>
          <div className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Alimentação - Região Metrop. Goiânia"
                value={p.despesas.refeicaoMetropolitana}
                onChange={(v) => setDesp({ refeicaoMetropolitana: v })}
              />
              <Field
                label="Alimentação - Demais regiões"
                value={p.despesas.refeicaoDemaisRegioes}
                onChange={(v) => setDesp({ refeicaoDemaisRegioes: v })}
              />
              <Field
                label="Alimentação - Internacional"
                value={p.despesas.refeicaoInternacional}
                onChange={(v) => setDesp({ refeicaoInternacional: v })}
              />
              <Field
                label="Valor por km rodado"
                value={p.despesas.valorKm}
                onChange={(v) => setDesp({ valorKm: v })}
              />
            </div>
            <div>
              <span className="mb-1 block text-sm font-medium text-slate-700">
                Responsável por viagens/estadia
              </span>
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                {[
                  ['cliente', 'Cliente'],
                  ['empresa', 'Empresa (taxa 10%)'],
                ].map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDesp({ responsavelViagens: val })}
                    className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                      p.despesas.responsavelViagens === val
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            <hr className="border-slate-200" />
            <Field
              label="Nome da empresa (CONTRATADA)"
              value={p.empresa.nome}
              onChange={(v) => setEmp({ nome: v })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="CNPJ da empresa"
                value={p.empresa.cnpj}
                onChange={(v) => setEmp({ cnpj: v })}
              />
              <Field
                label="Nome curto (usado nas cláusulas)"
                value={p.empresa.nomeCurto}
                onChange={(v) => setEmp({ nomeCurto: v })}
              />
            </div>
            <Field
              label="Endereço"
              value={p.empresa.endereco}
              onChange={(v) => setEmp({ endereco: v })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Cidade/UF"
                value={p.empresa.cidade}
                onChange={(v) => setEmp({ cidade: v })}
              />
              <Field
                label="CEP"
                value={p.empresa.cep}
                onChange={(v) => setEmp({ cep: v })}
              />
            </div>
          </div>
        </details>

        {/* Ações */}
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="sticky bottom-4 z-10">
          <button
            type="button"
            onClick={handleGenerate}
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 font-semibold text-white shadow-lg transition hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (
              <>
                <SpinnerIcon className="h-5 w-5" />
                Gerando…
              </>
            ) : done ? (
              <>
                <CheckIcon className="h-5 w-5" />
                Documento gerado!
              </>
            ) : (
              <>Gerar proposta (.docx)</>
            )}
          </button>
        </div>
      </div>
    </main>
  )
}
