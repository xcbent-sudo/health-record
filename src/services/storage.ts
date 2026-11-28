import Taro from '@tarojs/taro'

import type { HealthStore } from '../types/models'

export const STORAGE_KEY = 'health-record:v1'

export function emptyStore (): HealthStore {
  return {
    version: 1,
    members: [],
    encounters: [],
    observations: [],
    reminders: [],
    subscribePlaceholder: {
      grantedCount: 0,
      lastRequestedAt: '',
    },
  }
}

function isStore (value: unknown): value is HealthStore {
  if (!value || typeof value !== 'object') return false
  const record = value as Partial<HealthStore>
  return Array.isArray(record.members)
    && Array.isArray(record.encounters)
    && Array.isArray(record.observations)
    && Array.isArray(record.reminders)
}

export async function loadStore (): Promise<HealthStore> {
  try {
    const result = await Taro.getStorage({ key: STORAGE_KEY })
    if (!isStore(result.data)) return emptyStore()
    const placeholder = result.data.subscribePlaceholder
    return {
      ...emptyStore(),
      ...result.data,
      version: 1,
      subscribePlaceholder: {
        grantedCount: typeof placeholder?.grantedCount === 'number' ? placeholder.grantedCount : 0,
        lastRequestedAt: typeof placeholder?.lastRequestedAt === 'string' ? placeholder.lastRequestedAt : '',
      },
    }
  } catch {
    return emptyStore()
  }
}

export async function saveStore (store: HealthStore): Promise<void> {
  await Taro.setStorage({ key: STORAGE_KEY, data: store })
}

export async function updateStore (mutate: (store: HealthStore) => void): Promise<HealthStore> {
  const store = await loadStore()
  mutate(store)
  await saveStore(store)
  return store
}
