import { formatDistanceToNow, parseISO } from 'date-fns'
import { id } from 'date-fns/locale'

export function formatSavedAt(iso: string): string {
  const date = parseISO(iso)
  if (Number.isNaN(date.getTime())) return ''
  return formatDistanceToNow(date, { addSuffix: true, locale: id })
}
