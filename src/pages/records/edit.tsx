import { Image, Input, Picker, Text, Textarea, View } from '@tarojs/components'
import Taro, { useLoad, useRouter, useUnload } from '@tarojs/taro'
import { useEffect, useRef, useState } from 'react'

import Disclaimer from '../../components/Disclaimer'
import MemberPicker from '../../components/MemberPicker'
import { ENCOUNTER_TYPES } from '../../constants/copy'
import { createId, nowISO, todayISO } from '../../services/format'
import { isUserCancel, removeLocalFiles, saveAlbumImage } from '../../services/localFiles'
import { loadStore, updateStore } from '../../services/storage'
import type { AttachmentPlaceholder, EncounterType, MemberProfile } from '../../types/models'

interface RecordForm {
  memberId: string
  type: EncounterType
  hospital: string
  department: string
  diseaseName: string
  doctorNote: string
  medicines: string
  startDate: string
  endDate: string
  surgeryName: string
  dischargeNote: string
  notes: string
  attachments: AttachmentPlaceholder[]
}

function emptyForm (memberId = ''): RecordForm {
  return {
    memberId,
    type: 'visit',
    hospital: '',
    department: '',
    diseaseName: '',
    doctorNote: '',
    medicines: '',
    startDate: todayISO(),
    endDate: '',
    surgeryName: '',
    dischargeNote: '',
    notes: '',
    attachments: [],
  }
}

export default function RecordEditPage () {
  const editingId = useRouter().params.id || ''
  const [members, setMembers] = useState<MemberProfile[]>([])
  const [form, setForm] = useState<RecordForm>(emptyForm())
  const originalPaths = useRef<string[]>([])
  const sessionAdded = useRef<string[]>([])
  const currentPaths = useRef<string[]>([])
  const committed = useRef(false)

  useEffect(() => {
    currentPaths.current = form.attachments.map((item) => item.localPath || '').filter(Boolean)
  }, [form.attachments])

  useUnload(() => {
    if (committed.current) return
    void removeLocalFiles(sessionAdded.current)
  })

  useLoad(() => {
    Taro.setNavigationBarTitle({ title: editingId ? '编辑记录' : '记一笔' })
    loadStore().then((store) => {
      setMembers(store.members)
      if (!editingId) {
        setForm(emptyForm(store.members[0]?.id || ''))
        return
      }
      const found = store.encounters.find((item) => item.id === editingId)
      if (!found) {
        Taro.showToast({ title: '没有找到这条记录', icon: 'none' })
        return
      }
      originalPaths.current = found.attachments.map((item) => item.localPath || '').filter(Boolean)
      setForm({
        memberId: found.memberId,
        type: found.type,
        hospital: found.hospital,
        department: found.department,
        diseaseName: found.diseaseName,
        doctorNote: found.doctorNote,
        medicines: found.medicines,
        startDate: found.startDate,
        endDate: found.endDate,
        surgeryName: found.surgeryName,
        dischargeNote: found.dischargeNote,
        notes: found.notes,
        attachments: found.attachments,
      })
    }).catch(() => {
      Taro.showToast({ title: '读取失败', icon: 'none' })
    })
  })

  function patch<K extends keyof RecordForm> (key: K, value: RecordForm[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function pathsToDrop (): string[] {
    const kept = new Set(currentPaths.current)
    return [
      ...originalPaths.current.filter((path) => !kept.has(path)),
      ...sessionAdded.current.filter((path) => !kept.has(path)),
    ]
  }

  async function chooseFromAlbum () {
    const photoCount = form.attachments.filter((item) => item.localPath).length
    const room = 9 - photoCount
    if (room <= 0) {
      Taro.showToast({ title: '一条记录最多 9 张图片', icon: 'none' })
      return
    }
    try {
      const picked = await Taro.chooseImage({
        count: room,
        sizeType: ['compressed'],
        sourceType: ['album'],
      })
      const added: AttachmentPlaceholder[] = []
      for (const file of picked.tempFiles) {
        try {
          const localPath = await saveAlbumImage(file.path)
          sessionAdded.current.push(localPath)
          added.push({
            id: createId('photo'),
            name: `相册图片 ${photoCount + added.length + 1}`,
            kind: 'photo',
            note: '只保存在本机，没有上传',
            localPath,
          })
        } catch {
          // 单张失败时继续保存其余图片
        }
      }
      if (added.length === 0) {
        Taro.showToast({ title: '没有保存到本机', icon: 'none' })
        return
      }
      patch('attachments', [...form.attachments, ...added])
    } catch (error) {
      if (isUserCancel(error)) return
      Taro.showToast({ title: '没有从相册选到图片', icon: 'none' })
    }
  }

  function preview (path: string) {
    const urls = form.attachments.map((item) => item.localPath || '').filter(Boolean)
    void Taro.previewImage({ current: path, urls })
  }

  async function save () {
    if (!form.memberId) {
      Taro.showToast({ title: '请先添加家庭成员', icon: 'none' })
      return
    }
    if (!form.startDate) {
      Taro.showToast({ title: '请选择日期', icon: 'none' })
      return
    }
    const stamp = nowISO()
    const dropped = pathsToDrop()
    try {
      await updateStore((store) => {
        const current = store.encounters.find((item) => item.id === editingId)
        const next = {
          id: current?.id || createId('visit'),
          memberId: form.memberId,
          type: form.type,
          hospital: form.hospital.trim(),
          department: form.department.trim(),
          diseaseName: form.diseaseName.trim(),
          doctorNote: form.doctorNote.trim(),
          medicines: form.medicines.trim(),
          startDate: form.startDate,
          endDate: form.type === 'inpatient' ? form.endDate : '',
          surgeryName: form.type === 'inpatient' ? form.surgeryName.trim() : '',
          dischargeNote: form.type === 'inpatient' ? form.dischargeNote.trim() : '',
          notes: form.notes.trim(),
          attachments: form.attachments,
          createdAt: current?.createdAt || stamp,
          updatedAt: stamp,
        }
        if (current) {
          store.encounters = store.encounters.map((item) => item.id === current.id ? next : item)
        } else {
          store.encounters.push(next)
        }
      })
      committed.current = true
      await removeLocalFiles(dropped)
      Taro.navigateBack()
    } catch {
      Taro.showToast({ title: '保存失败，请重试', icon: 'none' })
    }
  }

  async function remove () {
    const result = await Taro.showModal({
      title: '删除这条记录',
      content: '只删除本机的这一条，本机图片会一起去掉，不会上传。',
      confirmText: '删除',
      confirmColor: '#A33B3B',
    })
    if (!result.confirm || !editingId) return
    const paths = Array.from(new Set([...originalPaths.current, ...sessionAdded.current]))
    try {
      await updateStore((store) => {
        store.encounters = store.encounters.filter((item) => item.id !== editingId)
      })
      committed.current = true
      await removeLocalFiles(paths)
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
      <View className='chips'>
        {ENCOUNTER_TYPES.map((item) => (
          <Text key={item.value} className={form.type === item.value ? 'chip chip--on' : 'chip'} onClick={() => patch('type', item.value)}>
            {item.label}
          </Text>
        ))}
      </View>
      <View className='field'>
        <Text className='label'>{form.type === 'inpatient' ? '入院日期' : '日期'}</Text>
        <Picker mode='date' value={form.startDate} onChange={(event) => patch('startDate', event.detail.value)}>
          <View className='picker-value'>{form.startDate}</View>
        </Picker>
      </View>
      {form.type === 'inpatient' ? (
        <View className='field'>
          <Text className='label'>出院日期（可留空）</Text>
          <Picker mode='date' value={form.endDate || form.startDate} onChange={(event) => patch('endDate', event.detail.value)}>
            <View className='picker-value'>{form.endDate || '未填写'}</View>
          </Picker>
        </View>
      ) : null}
      <View className='field'>
        <Text className='label'>医院（自己填写）</Text>
        <Input className='input' value={form.hospital} maxlength={40} placeholder='不对接医院系统' placeholderClass='placeholder' onInput={(event) => patch('hospital', event.detail.value)} />
      </View>
      <View className='field'>
        <Text className='label'>科室</Text>
        <Input className='input' value={form.department} maxlength={20} placeholder='可留空' placeholderClass='placeholder' onInput={(event) => patch('department', event.detail.value)} />
      </View>
      <View className='field'>
        <Text className='label'>病名（医生写的）</Text>
        <Input className='input' value={form.diseaseName} maxlength={40} placeholder='照着单据抄，这里不判断' placeholderClass='placeholder' onInput={(event) => patch('diseaseName', event.detail.value)} />
      </View>
      <View className='field'>
        <Text className='label'>医生说明</Text>
        <Textarea className='textarea' value={form.doctorNote} maxlength={300} placeholder='可留空' placeholderClass='placeholder' onInput={(event) => patch('doctorNote', event.detail.value)} />
      </View>
      <View className='field'>
        <Text className='label'>开的药</Text>
        <Textarea className='textarea' value={form.medicines} maxlength={300} placeholder='药名自己填写' placeholderClass='placeholder' onInput={(event) => patch('medicines', event.detail.value)} />
      </View>
      {form.type === 'inpatient' ? (
        <View>
          <View className='field'>
            <Text className='label'>手术名称</Text>
            <Input className='input' value={form.surgeryName} maxlength={40} placeholder='没有就留空' placeholderClass='placeholder' onInput={(event) => patch('surgeryName', event.detail.value)} />
          </View>
          <View className='field'>
            <Text className='label'>医生交代</Text>
            <Textarea className='textarea' value={form.dischargeNote} maxlength={300} placeholder='例如复查时间，可据此去建复查提醒' placeholderClass='placeholder' onInput={(event) => patch('dischargeNote', event.detail.value)} />
          </View>
        </View>
      ) : null}
      <View className='field'>
        <Text className='label'>备注</Text>
        <Textarea className='textarea' value={form.notes} maxlength={300} placeholder='可留空' placeholderClass='placeholder' onInput={(event) => patch('notes', event.detail.value)} />
      </View>
      <View className='card'>
        <Text className='list-title'>本机图片</Text>
        <Text className='note'>从相册选择后只保存在这台设备，不会上传。离开本页且不保存时，刚选的图片会被删掉。</Text>
        {form.attachments.length === 0 ? <Text className='empty'>还没有图片。</Text> : (
          <View className='photo-grid'>
            {form.attachments.map((item) => (
              <View key={item.id} className='photo-item'>
                {item.localPath ? (
                  <Image className='photo' mode='aspectFill' src={item.localPath} onClick={() => preview(item.localPath || '')} />
                ) : (
                  <View className='photo photo--empty' onClick={() => Taro.showToast({ title: '这是以前的名称占位', icon: 'none' })}>
                    <Text className='note'>{item.name}</Text>
                  </View>
                )}
                <Text className='tag' onClick={() => patch('attachments', form.attachments.filter((file) => file.id !== item.id))}>移除</Text>
              </View>
            ))}
          </View>
        )}
        <View className='btn btn-ghost' onClick={chooseFromAlbum}>从相册选择</View>
      </View>
      <Disclaimer />
      <View className='btn btn-primary' onClick={save}>保存</View>
      {editingId ? <View className='btn btn-warn' onClick={remove}>删除这条记录</View> : null}
    </View>
  )
}
