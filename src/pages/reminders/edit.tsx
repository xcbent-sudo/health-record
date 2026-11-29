import { Input, Picker, Text, Textarea, View } from '@tarojs/components'
import Taro, { useLoad, useRouter } from '@tarojs/taro'
import { useState } from 'react'

import Disclaimer from '../../components/Disclaimer'
import MemberPicker from '../../components/MemberPicker'
import { createId, nowISO, todayISO } from '../../services/format'
import { addReminderToCalendar, errorText } from '../../services/localFiles'
import { loadStore, updateStore } from '../../services/storage'
import type { MemberProfile, ReminderStatus } from '../../types/models'

interface ReminderForm {
  memberId: string
  title: string
  dueDate: string
  items: string
  note: string
  status: ReminderStatus
}

function emptyForm (memberId = ''): ReminderForm {
  return {
    memberId,
    title: '',
    dueDate: todayISO(),
    items: '',
    note: '',
    status: 'pending',
  }
}

export default function ReminderEditPage () {
  const editingId = useRouter().params.id || ''
  const [members, setMembers] = useState<MemberProfile[]>([])
  const [form, setForm] = useState<ReminderForm>(emptyForm())

  useLoad(() => {
    Taro.setNavigationBarTitle({ title: editingId ? '编辑复查提醒' : '新建复查提醒' })
    loadStore().then((store) => {
      setMembers(store.members)
      if (!editingId) {
        setForm(emptyForm(store.members[0]?.id || ''))
        return
      }
      const found = store.reminders.find((item) => item.id === editingId)
      if (!found) {
        Taro.showToast({ title: '没有找到这条提醒', icon: 'none' })
        return
      }
      setForm({
        memberId: found.memberId,
        title: found.title,
        dueDate: found.dueDate,
        items: found.items,
        note: found.note,
        status: found.status,
      })
    }).catch(() => {
      Taro.showToast({ title: '读取失败', icon: 'none' })
    })
  })

  async function addToCalendar () {
    const title = form.title.trim()
    if (!title || !form.dueDate) {
      Taro.showToast({ title: '请先填写标题和日期', icon: 'none' })
      return
    }
    try {
      await addReminderToCalendar({
        title,
        dueDate: form.dueDate,
        items: form.items,
        note: form.note,
      })
      Taro.showToast({ title: '已交给手机日历', icon: 'none' })
    } catch (error) {
      const message = errorText(error)
      Taro.showToast({
        title: message.includes('cancel') ? '已取消' : '没有写入日历，请用手机预览后再试',
        icon: 'none',
      })
    }
  }

  function patch<K extends keyof ReminderForm> (key: K, value: ReminderForm[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function save () {
    if (!form.memberId) {
      Taro.showToast({ title: '请先添加家庭成员', icon: 'none' })
      return
    }
    const title = form.title.trim()
    if (!title) {
      Taro.showToast({ title: '请填写提醒标题', icon: 'none' })
      return
    }
    if (!form.dueDate) {
      Taro.showToast({ title: '请选择日期', icon: 'none' })
      return
    }
    const stamp = nowISO()
    try {
      await updateStore((store) => {
        const current = store.reminders.find((item) => item.id === editingId)
        const next = {
          id: current?.id || createId('remind'),
          memberId: form.memberId,
          title,
          dueDate: form.dueDate,
          items: form.items.trim(),
          note: form.note.trim(),
          status: form.status,
          createdAt: current?.createdAt || stamp,
          updatedAt: stamp,
        }
        if (current) {
          store.reminders = store.reminders.map((item) => item.id === current.id ? next : item)
        } else {
          store.reminders.push(next)
        }
      })
      Taro.navigateBack()
    } catch {
      Taro.showToast({ title: '保存失败，请重试', icon: 'none' })
    }
  }

  async function remove () {
    const result = await Taro.showModal({
      title: '删除这条提醒',
      content: '只从本机删除。',
      confirmText: '删除',
      confirmColor: '#A33B3B',
    })
    if (!result.confirm || !editingId) return
    try {
      await updateStore((store) => {
        store.reminders = store.reminders.filter((item) => item.id !== editingId)
      })
      Taro.navigateBack()
    } catch {
      Taro.showToast({ title: '删除失败，请重试', icon: 'none' })
    }
  }

  return (
    <View className='page'>
      <View className='field'>
        <Text className='label'>成员</Text>
        <MemberPicker members={members} memberId={form.memberId} onChange={(id) => patch('memberId', id)} />
      </View>
      <View className='field'>
        <Text className='label'>标题</Text>
        <Input className='input' value={form.title} maxlength={30} placeholder='例如：三个月后复查' placeholderClass='placeholder' onInput={(event) => patch('title', event.detail.value)} />
      </View>
      <View className='field'>
        <Text className='label'>日期</Text>
        <Picker mode='date' value={form.dueDate} onChange={(event) => patch('dueDate', event.detail.value)}>
          <View className='picker-value'>{form.dueDate}</View>
        </Picker>
      </View>
      <View className='field'>
        <Text className='label'>复查事项</Text>
        <Textarea className='textarea' value={form.items} maxlength={200} placeholder='自己写要做的事，可留空' placeholderClass='placeholder' onInput={(event) => patch('items', event.detail.value)} />
      </View>
      <View className='field'>
        <Text className='label'>备注</Text>
        <Textarea className='textarea' value={form.note} maxlength={200} placeholder='可留空' placeholderClass='placeholder' onInput={(event) => patch('note', event.detail.value)} />
      </View>
      <View className='chips'>
        <Text className={form.status === 'pending' ? 'chip chip--on' : 'chip'} onClick={() => patch('status', 'pending')}>未完成</Text>
        <Text className={form.status === 'done' ? 'chip chip--on' : 'chip'} onClick={() => patch('status', 'done')}>已完成</Text>
      </View>
      <Text className='note'>订阅消息是一次性的，余量用完后仍然靠首页待办提醒你。日历只写入你填写的标题、日期和事项。</Text>
      <View className='btn btn-ghost' onClick={addToCalendar}>加入手机日历</View>
      <Disclaimer />
      <View className='btn btn-primary' onClick={save}>保存</View>
      {editingId ? <View className='btn btn-warn' onClick={remove}>删除这条提醒</View> : null}
    </View>
  )
}
