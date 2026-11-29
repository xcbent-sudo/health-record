import type { MemberProfile } from '../types/models'

function pad (value: number): string {
  return `${value}`.padStart(2, '0')
}

export function todayISO (): string {
  const date = new Date()
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function shiftISO (days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function nowISO (): string {
  return new Date().toISOString()
}

export function formatStamp (iso: string): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function dueLabel (dueDate: string, today: string): string {
  if (dueDate < today) return '已到日期'
  if (dueDate === today) return '今天'
  const due = Date.parse(`${dueDate}T00:00:00`)
  const current = Date.parse(`${today}T00:00:00`)
  if (Number.isNaN(due) || Number.isNaN(current)) return dueDate
  const diff = Math.round((due - current) / 86400000)
  if (diff > 0 && diff <= 7) return `${diff} 天后`
  return dueDate
}

export function ageYears (birthDate: string, today: string): number | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || !/^\d{4}-\d{2}-\d{2}$/.test(today)) return undefined
  let age = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4))
  if (today.slice(5) < birthDate.slice(5)) age -= 1
  return age
}

export function isOutOfRange (value: number, refLow?: number, refHigh?: number): boolean {
  if (typeof refLow === 'number' && value < refLow) return true
  if (typeof refHigh === 'number' && value > refHigh) return true
  return false
}

export function rangeText (refLow?: number, refHigh?: number, unit = ''): string {
  const suffix = unit ? ` ${unit}` : ''
  if (typeof refLow === 'number' && typeof refHigh === 'number') return `${refLow}–${refHigh}${suffix}`
  if (typeof refLow === 'number') return `不低于 ${refLow}${suffix}`
  if (typeof refHigh === 'number') return `不高于 ${refHigh}${suffix}`
  return '未填写参考范围'
}

export function parseOptionalNumber (input: string): number | undefined {
  const trimmed = input.trim()
  if (!trimmed) return undefined
  const value = Number(trimmed)
  if (!Number.isFinite(value)) return undefined
  return value
}

export function memberName (members: MemberProfile[], memberId: string): string {
  return members.find((item) => item.id === memberId)?.name || '未指定成员'
}

export function createId (prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
