import { Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState } from 'react'

import MemberPicker from '../../components/MemberPicker'
import { encounterLabel } from '../../constants/copy'
import { memberName } from '../../services/format'
import { emptyStore, loadStore } from '../../services/storage'
import type { EncounterType, HealthStore } from '../../types/models'

const FILTERS: { value: 'all' | EncounterType, label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'visit', label: '看病记录' },
  { value: 'inpatient', label: '住院记录' },
]

export default function RecordsPage () {
  const [store, setStore] = useState<HealthStore>(emptyStore())
  const [kind, setKind] = useState<'all' | EncounterType>('all')
  const [memberId, setMemberId] = useState('')

  useDidShow(() => {
    loadStore().then(setStore).catch(() => setStore(emptyStore()))
  })

  const records = store.encounters
    .filter((item) => kind === 'all' || item.type === kind)
    .filter((item) => !memberId || item.memberId === memberId)
    .sort((left, right) => right.startDate.localeCompare(left.startDate))

  return (
    <View className='page'>
      <Text className='note'>看病和住院都记在这里。医院、病名和开的药由你自己填写，这里不做判断。</Text>
      <View className='field'>
        <Text className='label'>成员</Text>
        <MemberPicker members={store.members} memberId={memberId} allowAll onChange={setMemberId} />
      </View>
      <View className='chips'>
        {FILTERS.map((item) => (
          <Text key={item.value} className={kind === item.value ? 'chip chip--on' : 'chip'} onClick={() => setKind(item.value)}>
            {item.label}
          </Text>
        ))}
      </View>
      {records.length === 0 ? (
        <View className='card'>
          <Text className='empty'>还没有记录。</Text>
        </View>
      ) : records.map((item) => (
        <View key={item.id} className='card' onClick={() => Taro.navigateTo({ url: `/pages/records/edit?id=${item.id}` })}>
          <View className='between'>
            <Text className='list-title'>{item.diseaseName || item.hospital || '未命名记录'}</Text>
            <Text className='tag'>{encounterLabel(item.type)}</Text>
          </View>
          <Text className='list-meta'>
            {memberName(store.members, item.memberId)} · {item.startDate}{item.endDate ? ` 至 ${item.endDate}` : ''}
          </Text>
          <Text className='note'>{[item.hospital, item.department].filter(Boolean).join(' ') || '未填医院'}</Text>
          {item.attachments.some((file) => file.localPath) ? (
            <Text className='note'>本机图片 {item.attachments.filter((file) => file.localPath).length} 张</Text>
          ) : null}
        </View>
      ))}
      <View className='btn btn-primary' onClick={() => Taro.navigateTo({ url: '/pages/records/edit' })}>记一笔</View>
    </View>
  )
}
