// CSV building for the admin exports.
//
// Every file starts with a UTF-8 BOM so Excel reads the Arabic headers and
// cells instead of turning them into symbols. Values are quoted, so a comma,
// a quote or a newline inside a description cannot break the table. Dates go
// out as ISO 8601 with a time zone, which no spreadsheet can misread.

export type CsvValue = string | number | null | undefined

const BOM = '\uFEFF'

function cell(value: CsvValue): string {
  if (value === null || value === undefined) return '""'
  return `"${String(value).replace(/"/g, '""')}"`
}

/** A date or timestamp as ISO 8601 in UTC, e.g. 2026-12-08T01:15:00.000Z. */
export function csvDate(value: Date | null | undefined): string {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString()
}

/** A date with no time, e.g. 2026-12-08. */
export function csvDay(value: Date | null | undefined): string {
  return csvDate(value).slice(0, 10)
}

export function toCsv(header: string[], rows: CsvValue[][]): string {
  const lines = [header.map(cell).join(',')]
  for (const row of rows) lines.push(row.map(cell).join(','))
  // CRLF is what Excel expects, and every other reader accepts it.
  return `${BOM}${lines.join('\r\n')}\r\n`
}

/** Today's date in the cohort's timezone, for the file name. */
export function todayStamp(timeZone = 'Africa/Cairo'): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date())
}

export function csvResponse(csv: string, filename: string): Response {
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  })
}
