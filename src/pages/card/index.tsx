import { Text, View } from '@tarojs/components'
import { useDidShow } from '@tarojs/taro'
import { useState } from 'react'

import Disclaimer from '../../components/Disclaimer'
import MemberPicker from '../../components/MemberPicker'
import { encounterLabel, genderLabel, relationLabel } from '../../constants/copy'
import { isOutOfRange, rangeText } from '../../services/format'
import { emptyStore, loadStore } from '../../services/storage'
import type { HealthStore } from '../../types/models'

export default function CardPage () {
  const [store, setStore] = useState<HealthStore>(emptyStore())
  const [memberId, setMemberId] = useState('')

  useDidShow(() => {
    loadStore().then((next) => {
      setStore(next)
      setMemberId((current) => current || next.members[0]?.id || '')
    }).catch(() => setStore(emptyStore()))
  })

  const member = store.members.find((item) => item.id === memberId)
  const encounters = store.encounters
    .filter((item) => item.memberId === memberId)
    .sort((left, right) => right.startDate.localeCompare(left.startDate))
    .slice(0, 3)
  const observations = store.observations
    .filter((item) => item.memberId === memberId)
    .sort((left, right) => right.observedAt.localeCompare(left.observedAt))
    .slice(0, 5)

  return (
    <View className='page'>
      <Text className='note'>看病时可以把这一页翻给对方看。请以原始单据为准，这里只是你自己整理的记录。</Text>
      <View className='field'>
        <Text className='label'>成员</Text>
        <MemberPicker members={store.members} memberId={memberId} onChange={setMemberId} />
      </View>
      {!member ? (
        <View className='card'><Text className='empty'>先添加一位家庭成员。</Text></View>
      ) : (
        <View>
          <View className='card'>
            <Text className='list-title'>{member.name}</Text>
            <Text className='list-meta'>
              {relationLabel(member.relation)} · {genderLabel(member.gender)}
              {member.birthDate ? ` · ${member.birthDate}` : ''}
              {member.bloodType && member.bloodType !== '未填写' ? ` · ${member.bloodType} 型` : ''}
            </Text>
          </View>
          <View className='card'>
            <Text className='label'>过敏</Text>
            <Text className='paragraph'>{member.allergies || '未填写'}</Text>
            <Text className='label'>既往病史</Text>
            <Text className='paragraph'>{member.pastHistory || '未填写'}</Text>
            <Text className='label'>家族病史</Text>
            <Text className='paragraph'>{member.familyHistory || '未填写'}</Text>
            <Text className='label'>长期用药</Text>
            <Text className='paragraph'>{member.medications || '未填写'}</Text>
          </View>
          <View className='card'>
            <Text className='list-title'>最近的看病和住院</Text>
            {encounters.length === 0 ? <Text className='empty'>还没有记录。</Text> : encounters.map((item) => (
              <View key={item.id} className='attach'>
                <View>
                  <Text className='list-title'>{item.diseaseName || '未写病名'}</Text>
                  <Text className='note'>{encounterLabel(item.type)} · {item.startDate} · {item.hospital || '未填医院'}</Text>
                  {item.attachments.some((file) => file.localPath) ? <Text className='note'>含本机图片 {item.attachments.filter((file) => file.localPath).length} 张</Text> : null}
                </View>
              </View>
            ))}
          </View>
          <View className='card'>
            <Text className='list-title'>最近的指标</Text>
            {observations.length === 0 ? <Text className='empty'>还没有指标。</Text> : observations.map((item) => {
              const out = isOutOfRange(item.value, item.refLow, item.refHigh)
              return (
                <View key={item.id} className='attach'>
                  <View>
                    <Text className='list-title'>{item.indicatorName} {item.value}{item.unit ? ` ${item.unit}` : ''}</Text>
                    <Text className='note'>{item.observedAt} · {rangeText(item.refLow, item.refHigh, item.unit)}</Text>
                    {out ? <Text className='tag tag-out'>超出报告参考范围</Text> : null}
                  </View>
                </View>
              )
            })}
          </View>
        </View>
      )}
      <Disclaimer />
    </View>
  )
}
