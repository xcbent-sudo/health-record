import Taro from '@tarojs/taro'

import type { HealthStore } from '../types/models'

export function errorText (error: unknown): string {
  if (typeof error === 'string') return error
  if (error && typeof error === 'object' && 'errMsg' in error) {
    const message = (error as { errMsg?: unknown }).errMsg
    return typeof message === 'string' ? message : ''
  }
  return ''
}

export function isUserCancel (error: unknown): boolean {
  return errorText(error).toLowerCase().includes('cancel')
}

export async function saveAlbumImage (tempFilePath: string): Promise<string> {
  const saved = await Taro.saveFile({ tempFilePath })
  if ('savedFilePath' in saved && saved.savedFilePath) return saved.savedFilePath
  throw new Error('save failed')
}

export async function removeLocalFile (path: string): Promise<void> {
  if (!path) return
  try {
    await Taro.removeSavedFile({ filePath: path })
  } catch {
    // 文件可能已经不在本机
  }
}

export async function removeLocalFiles (paths: string[]): Promise<void> {
  const unique = Array.from(new Set(paths.filter(Boolean)))
  await Promise.all(unique.map((path) => removeLocalFile(path)))
}

export function storeImagePaths (store: HealthStore): string[] {
  return store.encounters.flatMap((item) => item.attachments.map((file) => file.localPath || ''))
}

export async function addReminderToCalendar (input: {
  title: string
  dueDate: string
  items: string
  note: string
}): Promise<void> {
  const start = new Date(`${input.dueDate}T09:00:00`)
  if (Number.isNaN(start.getTime())) throw new Error('bad date')
  const description = [input.items.trim(), input.note.trim(), '个人记录的复查日期。'].filter(Boolean).join('\n')
  await Taro.addPhoneCalendar({
    title: input.title.trim(),
    startTime: Math.floor(start.getTime() / 1000),
    allDay: false,
    description,
    alarm: true,
    alarmOffset: 0,
  })
}
