import { Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState } from 'react'

import Disclaimer from '../../components/Disclaimer'
import { dueLabel, memberName, todayISO } from '../../services/format'
import { emptyStore, loadStore } from '../../services/storage'
import type { HealthStore } from '../../types/models'

export default function HomePage () {
  const [store, setStore] = useState<HealthStore>(emptyStore())
  const today = todayISO()

  useDidShow(() => {
    loadStore().then(setStore).catch(() => setStore(emptyStore()))
  })

  const todos = store.reminders
    .filter((item) => item.status === 'pending')
    .sort((left, right) => left.dueDate.localeCompare(right.dueDate))

  return (
    <View className='page'>
      <View className='hero'>
        <Text className='hero__title'>家庭健康记录本</Text>
        <Text className='hero__desc'>给自己和家人记下看病、住院、复查和体检指标。内容都由你填写。</Text>
      </View>

      <View className='section-head'>
        <Text className='section-title'>待办复查</Text>
        <Text className='note'>不依赖订阅消息</Text>
      </View>

      {todos.length === 0 ? (
        <View className='card'>
          <Text className='empty'>还没有待办。可以按医生交代自己设一个复查日期。</Text>
        </View>
      ) : todos.map((item) => (
        <View
          key={item.id}
          className='card'
          onClick={() => Taro.navigateTo({ url: `/pages/reminders/edit?id=${item.id}` })}
        >
          <View className='between'>
            <Text className='list-title'>{item.title}</Text>
            <Text className={item.dueDate <= today ? 'tag tag-due' : 'tag'}>{dueLabel(item.dueDate, today)}</Text>
          </View>
          <Text className='list-meta'>{memberName(store.members, item.memberId)} · {item.dueDate}</Text>
          {item.items ? <Text className='note'>{item.items}</Text> : null}
        </View>
      ))}

      <View className='btn btn-primary' onClick={() => Taro.navigateTo({ url: '/pages/reminders/edit' })}>
        新建复查提醒
      </View>

      <View className='section-head'>
        <Text className='section-title'>去记录</Text>
      </View>
      <View className='shortcut-grid'>
        <View className='shortcut' onClick={() => Taro.navigateTo({ url: '/pages/members/index' })}>
          <Text className='shortcut__name'>家庭成员</Text>
          <Text className='shortcut__desc'>档案、过敏、长期用药</Text>
        </View>
        <View className='shortcut' onClick={() => Taro.switchTab({ url: '/pages/records/index' })}>
          <Text className='shortcut__name'>看病记录</Text>
          <Text className='shortcut__desc'>看病和住院，附件先占位</Text>
        </View>
        <View className='shortcut' onClick={() => Taro.switchTab({ url: '/pages/indicators/index' })}>
          <Text className='shortcut__name'>体检指标</Text>
          <Text className='shortcut__desc'>自己录入，看简单变化</Text>
        </View>
        <View className='shortcut' onClick={() => Taro.navigateTo({ url: '/pages/card/index' })}>
          <Text className='shortcut__name'>我的健康卡片</Text>
          <Text className='shortcut__desc'>看病时翻给对方看</Text>
        </View>
      </View>
      <Disclaimer />
    </View>
  )
}
