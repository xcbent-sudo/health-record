import { Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState } from 'react'

import { relationLabel } from '../../constants/copy'
import { emptyStore, loadStore } from '../../services/storage'
import type { HealthStore } from '../../types/models'

export default function MembersPage () {
  const [store, setStore] = useState<HealthStore>(emptyStore())

  useDidShow(() => {
    loadStore().then(setStore).catch(() => setStore(emptyStore()))
  })

  return (
    <View className='page'>
      <Text className='note'>一位成员一份档案。给家人建档前，请先确认已获本人同意，或你是其监护人。</Text>
      {store.members.length === 0 ? (
        <View className='card'>
          <Text className='empty'>还没有家庭成员。</Text>
        </View>
      ) : store.members.map((member) => (
        <View
          key={member.id}
          className='card'
          onClick={() => Taro.navigateTo({ url: `/pages/members/edit?id=${member.id}` })}
        >
          <Text className='list-title'>{member.name}</Text>
          <Text className='list-meta'>{relationLabel(member.relation)}{member.birthDate ? ` · ${member.birthDate}` : ''}</Text>
          {member.allergies ? <Text className='note'>过敏：{member.allergies}</Text> : null}
        </View>
      ))}
      <View className='btn btn-primary' onClick={() => Taro.navigateTo({ url: '/pages/members/edit' })}>
        添加成员
      </View>
    </View>
  )
}
