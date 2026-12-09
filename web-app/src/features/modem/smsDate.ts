/** Format a firmware SMS timestamp for the browser's current time zone. */
export function formatSmsDate(raw: string | undefined, language?: string): string {
  if (!raw) return ''
  try {
    const received = /^(\d{2}),(\d{1,2}),(\d{1,2}),(\d{1,2}),(\d{1,2}),(\d{1,2})(?:,([+-]\d{1,2}))?$/.exec(raw.trim())
    let value: Date
    if (received) {
      const [year, month, day, hour, minute, second] = received.slice(1, 7).map(Number)
      const fullYear = 2000 + year
      const wallTime = new Date(Date.UTC(fullYear, month - 1, day, hour, minute, second))
      if (hour > 23 || minute > 59 || second > 59 ||
          wallTime.getUTCFullYear() !== fullYear || wallTime.getUTCMonth() !== month - 1 ||
          wallTime.getUTCDate() !== day) return raw

      // B31 inbox records use signed quarter-hours for the GSM time zone.
      const quarters = received[7]
      value = quarters === undefined
        ? new Date(fullYear, month - 1, day, hour, minute, second)
        : new Date(wallTime.getTime() - Number(quarters) * 15 * 60_000)
    } else {
      const legacy = raw.match(/^(\d{2});(\d{2});(\d{2});(\d{2});(\d{2});(\d{2})/)
      value = legacy
        ? new Date(2000 + Number(legacy[1]), Number(legacy[2]) - 1, Number(legacy[3]), Number(legacy[4]), Number(legacy[5]), Number(legacy[6]))
        : new Date(raw)
    }
    return Number.isNaN(value.getTime()) ? raw : value.toLocaleString(language)
  } catch {
    return raw
  }
}
