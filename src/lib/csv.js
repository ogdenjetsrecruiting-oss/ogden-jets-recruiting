// Hand-rolled CSV encode/decode — no external/hosted parsing service, no npm dependency.
// Handles quoted fields, embedded commas, embedded newlines, and doubled-quote escaping
// per RFC 4180 (the common Excel/Sheets dialect).

/**
 * Serialize an array of row objects to a CSV string using the given column order.
 * @param {object[]} rows
 * @param {string[]} columns - object keys, in the order they should appear as columns.
 * @returns {string} CSV text with a header row, CRLF line endings.
 */
export function toCSV(rows, columns) {
  const lines = [columns.map(escapeCell).join(',')]
  for (const row of rows) {
    lines.push(columns.map((col) => escapeCell(row[col])).join(','))
  }
  return lines.join('\r\n')
}

function escapeCell(value) {
  if (value === null || value === undefined) return ''
  let str = String(value)
  // CSV/formula injection guard: neutralize leading =, +, -, @, or tab/CR so spreadsheet
  // apps (Excel, Sheets) don't interpret the cell as a formula when opened.
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`
  }
  // Quote any field containing a comma, quote, or newline; double up embedded quotes.
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

/**
 * Parse CSV text (RFC 4180-ish: quoted fields, embedded commas/newlines, "" escaping)
 * into an array of row objects keyed by the header row.
 * @param {string} text
 * @returns {object[]} one object per data row, keys from the header row.
 */
export function parseCSV(text) {
  // Excel's "CSV UTF-8" export prepends a UTF-8 byte-order-mark, which otherwise
  // corrupts the first header cell (e.g. "﻿first_name") and breaks every row.
  text = text.replace(/^﻿/, '')
  const rows = parseRows(text)
  if (rows.length === 0) return []
  const header = rows[0].map((key) => key.trim())
  const dataRows = rows.slice(1).filter((r) => !(r.length === 1 && r[0] === ''))
  return dataRows.map((cells) => {
    const obj = {}
    header.forEach((key, i) => {
      obj[key] = cells[i] ?? ''
    })
    return obj
  })
}

// Character-by-character state machine, so embedded commas/newlines inside quoted
// fields don't get mistaken for row/field delimiters.
function parseRows(text) {
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false
  // Normalize CRLF/CR to LF up front is unsafe inside quoted fields (would lose
  // intentional \r\n content), so we scan raw and only treat \r\n / \n as row breaks
  // when not inside quotes.
  let i = 0
  const len = text.length

  while (i < len) {
    const char = text[i]

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i += 2
          continue
        }
        inQuotes = false
        i += 1
        continue
      }
      field += char
      i += 1
      continue
    }

    if (char === '"') {
      inQuotes = true
      i += 1
      continue
    }
    if (char === ',') {
      row.push(field)
      field = ''
      i += 1
      continue
    }
    if (char === '\r' && text[i + 1] === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
      i += 2
      continue
    }
    if (char === '\n' || char === '\r') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
      i += 1
      continue
    }
    field += char
    i += 1
  }

  // Flush the final field/row (files may or may not end with a trailing newline).
  if (field !== '' || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  return rows
}
