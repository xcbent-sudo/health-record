import { Input, Picker, Text, Textarea, View } from '@tarojs/components'
import Taro, { useLoad, useRouter } from '@tarojs/taro'
import { useState } from 'react'

import Disclaimer from '../../components/Disclaimer'
import { BLOOD_TYPES, GENDERS, RELATIONS } from '../../constants/copy'
import { ageYears, createId, nowISO, todayISO } from '../../services/format'
import { removeLocalFiles } from '../../services/localFiles'
import { loadStore, updateStore } from '../../services/storage'
import type { Gender, Relation } from '../../types/models'

interface MemberForm {
  name: string
  gender: Gender
  birthDate: string
  relation: Relation
  bloodType: string
  allergies: string
  pastHistory: string
  familyHistory: string
  medications: string
  consent: boolean
}

function emptyForm (): MemberForm {
  return {
    name: '',
    gender: 'unspecified',
    birthDate: '',
    relation: 'self',
    bloodType: '未填写',
    allergies: '',
    pastHistory: '',
    familyHistory: '',
    medications: '',
    consent: false,
  }
}

export default function MemberEditPage () {
  const editingId = useRouter().params.id || ''
  const [form, setForm] = useState<MemberForm>(emptyForm())

  useLoad(() => {
    Taro.setNavigationBarTitle({ title: editingId ? '编辑成员' : '新建成员' })
    if (!editingId) return
    loadStore().then((store) => {
      const found = store.members.find((item) => item.id === editingId)
      if (!found) {
        Taro.showToast({ title: '没有找到这位成员', icon: 'none' })
        return
      }
      setForm({
        name: found.name,
        gender: found.gender,
        birthDate: found.birthDate,
        relation: found.relation,
        bloodType: found.bloodType || '未填写',
        allergies: found.allergies,
        pastHistory: found.pastHistory,
        familyHistory: found.familyHistory,
        medications: found.medications,
        consent: found.consent,
      })
    }).catch(() => {
      Taro.showToast({ title: '读取失败', icon: 'none' })
    })
  })

  function patch<K extends keyof MemberForm> (key: K, value: MemberForm[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const relationIndex = Math.max(0, RELATIONS.findIndex((item) => item.value === form.relation))
  const genderIndex = Math.max(0, GENDERS.findIndex((item) => item.value === form.gender))
  const bloodIndex = Math.max(0, BLOOD_TYPES.indexOf(form.bloodType))
  const age = form.birthDate ? ageYears(form.birthDate, todayISO()) : undefined

  async function save () {
    const name = form.name.trim()
    if (!name) {
      Taro.showToast({ title: '请填写称呼', icon: 'none' })
      return
    }
    if (!form.consent) {
      Taro.showToast({ title: '请先确认同意或监护关系', icon: 'none' })
      return
    }
    const stamp = nowISO()
    try {
      await updateStore((store) => {
        const current = store.members.find((item) => item.id === editingId)
        const next = {
          id: current?.id || createId('member'),
          name,
          gender: form.gender,
          birthDate: form.birthDate,
          relation: form.relation,
          bloodType: form.bloodType,
          allergies: form.allergies.trim(),
          pastHistory: form.pastHistory.trim(),
          familyHistory: form.familyHistory.trim(),
          medications: form.medications.trim(),
          consent: true,
          createdAt: current?.createdAt || stamp,
          updatedAt: stamp,
        }
        if (current) {
          store.members = store.members.map((item) => item.id === current.id ? next : item)
        } else {
          store.members.push(next)
        }
      })
      Taro.navigateBack()
    } catch {
      Taro.showToast({ title: '保存失败，请重试', icon: 'none' })
    }
  }

  async function remove () {
    const result = await Taro.showModal({
      title: '删除这位成员',
      content: '会同时删除该成员在本机的看病记录、指标、复查提醒和图片。',
      confirmText: '删除',
      confirmColor: '#A33B3B',
    })
    if (!result.confirm || !editingId) return
    const imagePaths: string[] = []
    try {
      await updateStore((store) => {
        store.encounters.filter((item) => item.memberId === editingId).forEach((item) => {
          item.attachments.forEach((file) => {
            if (file.localPath) imagePaths.push(file.localPath)
          })
        })
        store.members = store.members.filter((item) => item.id !== editingId)
        store.encounters = store.encounters.filter((item) => item.memberId !== editingId)
        store.observations = store.observations.filter((item) => item.memberId !== editingId)
        store.reminders = store.reminders.filter((item) => item.memberId !== editingId)
      })
      await removeLocalFiles(imagePaths)
      Taro.navigateBack()
    } catch {
      Taro.showToast({ title: '删除失败，请重试', icon: 'none' })
    }
  }

  return (
    <View className='page'>
      <View className='field'>
        <Text className='label'>称呼</Text>
        <Input className='input' value={form.name} maxlength={20} placeholder='例如：妈妈' placeholderClass='placeholder' onInput={(event) => patch('name', event.detail.value)} />
      </View>
      <View className='field'>
        <Text className='label'>和你的关系</Text>
        <Picker mode='selector' range={RELATIONS.map((item) => item.label)} value={relationIndex} onChange={(event) => {
          const next = RELATIONS[Number(event.detail.value)]
          if (next) patch('relation', next.value)
        }}
        >
          <View className='picker-value'>{RELATIONS[relationIndex].label}</View>
        </Picker>
      </View>
      <View className='field'>
        <Text className='label'>性别</Text>
        <Picker mode='selector' range={GENDERS.map((item) => item.label)} value={genderIndex} onChange={(event) => {
          const next = GENDERS[Number(event.detail.value)]
          if (next) patch('gender', next.value)
        }}
        >
          <View className='picker-value'>{GENDERS[genderIndex].label}</View>
        </Picker>
      </View>
      <View className='field'>
        <Text className='label'>出生日期（可留空）</Text>
        <Picker mode='date' value={form.birthDate || todayISO()} onChange={(event) => patch('birthDate', event.detail.value)}>
          <View className='picker-value'>{form.birthDate || '未填写'}</View>
        </Picker>
        {typeof age === 'number' && age < 14 ? <Text className='note'>不满 14 周岁的信息只应由监护人记录。</Text> : null}
      </View>
      <View className='field'>
        <Text className='label'>血型</Text>
        <Picker mode='selector' range={BLOOD_TYPES} value={bloodIndex} onChange={(event) => patch('bloodType', BLOOD_TYPES[Number(event.detail.value)] || '未填写')}>
          <View className='picker-value'>{form.bloodType}</View>
        </Picker>
      </View>
      <View className='field'>
        <Text className='label'>过敏</Text>
        <Textarea className='textarea' value={form.allergies} maxlength={200} placeholder='没有就留空' placeholderClass='placeholder' onInput={(event) => patch('allergies', event.detail.value)} />
      </View>
      <View className='field'>
        <Text className='label'>既往病史</Text>
        <Textarea className='textarea' value={form.pastHistory} maxlength={300} placeholder='按你知道的情况自己写' placeholderClass='placeholder' onInput={(event) => patch('pastHistory', event.detail.value)} />
      </View>
      <View className='field'>
        <Text className='label'>家族病史</Text>
        <Textarea className='textarea' value={form.familyHistory} maxlength={300} placeholder='可留空' placeholderClass='placeholder' onInput={(event) => patch('familyHistory', event.detail.value)} />
      </View>
      <View className='field'>
        <Text className='label'>长期用药</Text>
        <Textarea className='textarea' value={form.medications} maxlength={300} placeholder='药名和用法，自己填写' placeholderClass='placeholder' onInput={(event) => patch('medications', event.detail.value)} />
      </View>
      <View className='check-row' onClick={() => patch('consent', !form.consent)}>
        <View className={form.consent ? 'check-box check-box--on' : 'check-box'} />
        <Text className='check-text'>已获本人同意，或我是其监护人</Text>
      </View>
      <Disclaimer />
      <View className='btn btn-primary' onClick={save}>保存</View>
      {editingId ? <View className='btn btn-warn' onClick={remove}>删除这位成员</View> : null}
    </View>
  )
}
