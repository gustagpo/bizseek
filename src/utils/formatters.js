// Centralized value formatting helpers.
// Each CNPJ can return slightly different data, so the helpers are defensive
// and always fall back gracefully when a value is missing.

const onlyDigits = (value) => String(value ?? '').replace(/\D/g, '')

/** 00000000000000 -> 00.000.000/0000-00 (only when it really is a 14-digit CNPJ) */
export function formatCnpj(value) {
  const digits = onlyDigits(value)
  if (digits.length !== 14) return String(value ?? '')
  return digits.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    '$1.$2.$3/$4-$5',
  )
}

/** Applies the progressive CNPJ mask while typing. */
export function maskCnpj(value) {
  const digits = onlyDigits(value).slice(0, 14)
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
}

/** 00000000 -> 00000-000 */
export function formatCep(value) {
  const digits = onlyDigits(value)
  if (digits.length !== 8) return String(value ?? '')
  return digits.replace(/^(\d{5})(\d{3})$/, '$1-$2')
}

/** Formats a phone given a DDD + number. */
export function formatPhone(ddd, number) {
  const d = onlyDigits(ddd)
  const n = onlyDigits(number)
  if (!n) return ''
  const local =
    n.length === 9
      ? n.replace(/^(\d{5})(\d{4})$/, '$1-$2')
      : n.length === 8
        ? n.replace(/^(\d{4})(\d{4})$/, '$1-$2')
        : n
  return d ? `(${d}) ${local}` : local
}

const MONTHS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
]

/** Detects ISO / yyyy-mm-dd style dates and renders dd/mm/yyyy. */
export function formatDate(value) {
  if (value == null) return ''
  const str = String(value)
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return str
  const [, y, m, d] = match
  return `${d}/${m}/${y}`
}

export function isDateLike(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)
}

/** Currency in BRL. Accepts string or number. */
export function formatCurrency(value) {
  if (value == null || value === '') return ''
  const num = typeof value === 'number' ? value : Number(String(value).replace(',', '.'))
  if (Number.isNaN(num)) return String(value)
  return num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

export function formatBoolean(value) {
  return value ? 'Sim' : 'Não'
}

/** Turns snake_case / camelCase keys into a readable Title Case label. */
export function humanizeKey(key) {
  return String(key)
    .replace(/_/g, ' ')
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

// Keys whose values should be formatted in a specific way when rendered
// dynamically. Matching is done on the (lowercased) key name.
const FIELD_HINTS = [
  { test: /cnpj/, format: formatCnpj },
  { test: /(cep|codigo_postal)/, format: formatCep },
  { test: /capital_social|valor|faturamento/, format: formatCurrency },
]

/**
 * Formats a scalar value taking the key name into account so the dynamic
 * renderer can apply CNPJ / CEP / date / currency / boolean formatting
 * automatically.
 */
export function formatScalar(key, value) {
  if (value == null || value === '') return '—'
  if (typeof value === 'boolean') return formatBoolean(value)

  const keyName = String(key ?? '').toLowerCase()

  for (const hint of FIELD_HINTS) {
    if (hint.test.test(keyName)) {
      const formatted = hint.format(value)
      if (formatted) return formatted
    }
  }

  if (isDateLike(value)) return formatDate(value)

  return String(value)
}

const EMPTY_VALUES = new Set(['', null, undefined])

/** Recursively counts every filled (non-empty) scalar leaf in the payload. */
export function countFilledFields(data) {
  let count = 0
  const walk = (node) => {
    if (Array.isArray(node)) {
      node.forEach(walk)
    } else if (node && typeof node === 'object') {
      Object.values(node).forEach(walk)
    } else if (!EMPTY_VALUES.has(node)) {
      count += 1
    }
  }
  walk(data)
  return count
}

/** Validates the check digits of a CNPJ. */
export function isValidCnpj(value) {
  const cnpj = onlyDigits(value)
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false

  const calc = (length) => {
    let sum = 0
    let pos = length - 7
    for (let i = length; i >= 1; i--) {
      sum += Number(cnpj[length - i]) * pos--
      if (pos < 2) pos = 9
    }
    const result = sum % 11
    return result < 2 ? 0 : 11 - result
  }

  return calc(12) === Number(cnpj[12]) && calc(13) === Number(cnpj[13])
}
