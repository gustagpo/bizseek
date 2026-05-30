import { useState } from 'react'
import { formatScalar, humanizeKey } from '../utils/formatters'
import { ChevronIcon, LayersIcon, ListIcon } from './Icons'

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const isScalar = (v) => v === null || typeof v !== 'object'

/** True when every item of the array is a plain object — render as a table. */
function isArrayOfObjects(arr) {
  return arr.length > 0 && arr.every((item) => isObject(item))
}

/** Renders a single scalar value with key-aware formatting. */
function ScalarValue({ name, value }) {
  const formatted = formatScalar(name, value)
  const empty = formatted === '—'
  return (
    <span
      className={
        empty
          ? 'text-slate-400'
          : 'font-medium text-slate-800 break-words'
      }
    >
      {formatted}
    </span>
  )
}

/** A flat key/value pair row. */
function ScalarRow({ name, value }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-slate-100 py-2 sm:flex-row sm:items-baseline sm:gap-3 last:border-b-0">
      <dt className="shrink-0 text-xs font-medium uppercase tracking-wide text-slate-500 sm:w-56">
        {humanizeKey(name)}
      </dt>
      <dd className="text-sm">
        <ScalarValue name={name} value={value} />
      </dd>
    </div>
  )
}

/** Renders an array of objects as a responsive table. */
function ObjectTable({ name, rows }) {
  // Union of all keys across the rows (CNPJs may differ between items).
  const columns = []
  const seen = new Set()
  rows.forEach((row) => {
    Object.keys(row).forEach((k) => {
      if (!seen.has(k)) {
        seen.add(k)
        columns.push(k)
      }
    })
  })

  // If any cell is itself a nested object/array, fall back to per-item cards
  // so we never lose data.
  const hasNested = rows.some((row) =>
    columns.some((c) => !isScalar(row[c])),
  )

  if (hasNested) {
    return (
      <div className="space-y-3">
        {rows.map((row, i) => (
          <div
            key={i}
            className="rounded-lg border border-slate-200 bg-slate-50/60 p-3"
          >
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-600">
              {humanizeKey(name)} #{i + 1}
            </div>
            <NodeRenderer value={row} name={name} depth={1} />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="scroll-thin overflow-x-auto rounded-lg border border-slate-200">
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50">
          <tr>
            {columns.map((c) => (
              <th
                key={c}
                className="whitespace-nowrap px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                {humanizeKey(c)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-slate-50/70">
              {columns.map((c) => (
                <td key={c} className="whitespace-nowrap px-3 py-2">
                  <ScalarValue name={c} value={row[c]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Collapsible section for nested objects / arrays. */
function CollapsibleSection({ name, value, depth, icon }) {
  const [open, setOpen] = useState(depth < 1)
  const count = Array.isArray(value)
    ? value.length
    : Object.keys(value).length

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left transition hover:bg-slate-50"
      >
        <ChevronIcon className="h-4 w-4 text-slate-400" open={open} />
        <span className="text-indigo-500">{icon}</span>
        <span className="text-sm font-semibold text-slate-700">
          {humanizeKey(name)}
        </span>
        <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
          {Array.isArray(value) ? `${count} ${count === 1 ? 'item' : 'itens'}` : `${count} campos`}
        </span>
      </button>
      {open && (
        <div className="border-t border-slate-100 px-3 py-3">
          <NodeRenderer value={value} name={name} depth={depth + 1} />
        </div>
      )}
    </div>
  )
}

/**
 * Core recursive renderer. Handles:
 *  - scalars
 *  - objects (key/value rows + nested collapsibles)
 *  - arrays of scalars (chips)
 *  - arrays of objects (table or cards)
 */
function NodeRenderer({ value, name, depth = 0 }) {
  // Array handling
  if (Array.isArray(value)) {
    if (value.length === 0) {
      return <span className="text-sm text-slate-400">Lista vazia</span>
    }
    if (isArrayOfObjects(value)) {
      return <ObjectTable name={name} rows={value} />
    }
    // Array of scalars -> chips
    return (
      <div className="flex flex-wrap gap-2">
        {value.map((item, i) => (
          <span
            key={i}
            className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700"
          >
            {formatScalar(name, item)}
          </span>
        ))}
      </div>
    )
  }

  // Object handling — split scalars from nested structures.
  if (isObject(value)) {
    const entries = Object.entries(value)
    const scalars = entries.filter(([, v]) => isScalar(v))
    const nested = entries.filter(([, v]) => !isScalar(v))

    return (
      <div className="space-y-3">
        {scalars.length > 0 && (
          <dl className="rounded-lg border border-slate-200 bg-white px-3 py-1">
            {scalars.map(([k, v]) => (
              <ScalarRow key={k} name={k} value={v} />
            ))}
          </dl>
        )}
        {nested.map(([k, v]) => (
          <CollapsibleSection
            key={k}
            name={k}
            value={v}
            depth={depth}
            icon={Array.isArray(v) ? <ListIcon className="h-4 w-4" /> : <LayersIcon className="h-4 w-4" />}
          />
        ))}
      </div>
    )
  }

  // Scalar at the root.
  return <ScalarValue name={name} value={value} />
}

export default function DynamicData({ data }) {
  if (!data || typeof data !== 'object') return null
  return <NodeRenderer value={data} name="root" depth={0} />
}
