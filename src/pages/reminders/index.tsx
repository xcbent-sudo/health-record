import { Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState } from 'react'

import Disclaimer from '../../components/Disclaimer'
import SubscribePlaceholder from '../../components/SubscribePlaceholder'
import { dueLabel, memberName, todayISO } from '../../services/format'
import { addReminderToCalendar, errorText } from '../../services/localFiles'
import { emptyStore, loadStore } from '../../services/storage'
import type { HealthStore, Reminder } from '../../types/models'

export default function RemindersPage () {
  const [store, setStore] = useState<HealthStore>(emptyStore())
  const today = todayISO()

  function reload () {
    loadStore().then(setStore).catch(() => setStore(emptyStore()))
  }

  useDidShow(() => {
    reload()
  })

  async function addToCalendar (item: Reminder) {
    try {
      await addReminderToCalendar({
        title: item.title,
        dueDate: item.dueDate,
        items: item.items,
        note: item.note,
      })
      Taro.showToast({ title: '已交给手机日历', icon: 'none' })
    } catch (error) {
      const message = errorText(error)
      Taro.showToast({
        title: message.toLowerCase().includes('cancel') ? '已取消' : '没有写入日历，请用手机预览后再试',
        icon: 'none',
      })
    }
  }

  const reminders = [...store.reminders].sort((left, right) => left.dueDate.localeCompare(right.dueDate))

  return (
    <View className='page'>
      <Text className='note'>按医生交代或你自己的安排记下复查日期。首页待办会一直显示未完成的项目。</Text>
      <SubscribePlaceholder
        grantedCount={store.subscribePlaceholder.grantedCount}
        lastRequestedAt={store.subscribePlaceholder.lastRequestedAt}
        onChange={reload}
      />
      {reminders.length === 0 ? (
        <View className='card'>
          <Text className='empty'>还没有复查提醒。</Text>
        </View>
      ) : reminders.map((item) => (
        <View key={item.id} className='card' onClick={() => Taro.navigateTo({ url: `/pages/reminders/edit?id=${item.id}` })}>
          <View className='between'>
            <Text className='list-title'>{item.title}</Text>
            <Text className={item.status === 'done' ? 'tag' : 'tag tag-due'}>
              {item.status === 'done' ? '已完成' : dueLabel(item.dueDate, today)}
            </Text>
          </View>
          <Text className='tag' onClick={(event) => { event.stopPropagation(); void addToCalendar(item) }}>加入手机日历</Text>
          <Text className='list-meta'>{memberName(store.members, item.memberId)} · {item.dueDate}</Text>
          {item.items ? <Text className='note'>{item.items}</Text> : null}
        </View>
      ))}
      <View className='btn btn-primary' onClick={() => Taro.navigateTo({ url: '/pages/reminders/edit' })}>新建复查提醒</View>
      <Disclaimer />
    </View>
  )
}
