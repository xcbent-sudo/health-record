import { Input, Picker, Text, View } from '@tarojs/components'
import Taro, { useLoad, useRouter } from '@tarojs/taro'
import { useState } from 'react'

import Disclaimer from '../../components/Disclaimer'
import MemberPicker from '../../components/MemberPicker'
import { INDICATOR_OPTIONS, findIndicator } from '../../constants/indicators'
import { parseOptionalNumber, todayISO } from '../../services/format'
import { loadStore, updateStore } from '../../services/storage'
import type { MemberProfile } from '../../types/models'

export default function IndicatorEditPage () {
  const editingId = useRouter().params.id || ''
  const [members, setMembers] = useState<MemberProfile[]>([])
  const [ready, setReady] = useState(false)
  const [memberId, setMemberId] = useState('')
  const [indicatorCode, setIndicatorCode] = useState(INDICATOR_OPTIONS[0].code)
  const [indicatorName, setIndicatorName] = useState(INDICATOR_OPTIONS[0].name)
  const [unit, setUnit] = useState(INDICATOR_OPTIONS[0].unit)
  const [valueText, setValueText] = useState('')
  const [refLowText, setRefLowText] = useState('')
  const [refHighText, setRefHighText] = useState('')
  const [observedAt, setObservedAt] = useState(todayISO())
  const [institution, setInstitution] = useState('')
  const [createdAt, setCreatedAt] = useState('')

  useLoad(() => {
    if (!editingId) {
      Taro.showToast({ title: '没有找到这条指标', icon: 'none' })
      return
    }
    loadStore().then((store) => {
      setMembers(store.members)
      const found = store.observations.find((item) => item.id === editingId)
      if (!found) {
        Taro.showToast({ title: '没有找到这条指标', icon: 'none' })
        return
      }
      const known = INDICATOR_OPTIONS.find((item) => item.code === found.indicatorCode)
      setMemberId(found.memberId)
      setIndicatorCode(known ? known.code : 'custom')
      setIndicatorName(found.indicatorName)
      setUnit(found.unit)
      setValueText(String(found.value))
      setRefLowText(typeof found.refLow === 'number' ? String(found.refLow) : '')
      setRefHighText(typeof found.refHigh === 'number' ? String(found.refHigh) : '')
      setObservedAt(found.observedAt)
      setInstitution(found.institution)
      setCreatedAt(found.createdAt)
      setReady(true)
    }).catch(() => {
      Taro.showToast({ title: '读取失败', icon: 'none' })
    })
  })

  const optionIndex = Math.max(0, INDICATOR_OPTIONS.findIndex((item) => item.code === indicatorCode))

  function chooseIndicator (index: number) {
    const option = INDICATOR_OPTIONS[index] || findIndicator('custom')
    setIndicatorCode(option.code)
    if (option.code === 'custom') {
      setIndicatorName('')
      setUnit('')
      return
    }
    setIndicatorName(option.name)
    setUnit(option.unit)
  }

  async function save () {
    if (!memberId) {
      Taro.showToast({ title: '请先添加家庭成员', icon: 'none' })
      return
    }
    const name = indicatorName.trim()
    if (!name) {
      Taro.showToast({ title: '请填写指标名称', icon: 'none' })
      return
    }
    const value = Number(valueText)
    if (!Number.isFinite(value)) {
      Taro.showToast({ title: '请填写数值', icon: 'none' })
      return
    }
    const refLow = parseOptionalNumber(refLowText)
    const refHigh = parseOptionalNumber(refHighText)
    if (refLowText.trim() && refLow === undefined) {
      Taro.showToast({ title: '参考下限请填数字', icon: 'none' })
      return
    }
    if (refHighText.trim() && refHigh === undefined) {
      Taro.showToast({ title: '参考上限请填数字', icon: 'none' })
      return
    }
    if (typeof refLow === 'number' && typeof refHigh === 'number' && refLow > refHigh) {
      Taro.showToast({ title: '下限不能高于上限', icon: 'none' })
      return
    }
    const code = indicatorCode === 'custom' ? `custom:${name}` : indicatorCode
    try {
      await updateStore((store) => {
        store.observations = store.observations.map((item) => item.id === editingId ? {
          ...item,
          memberId,
          indicatorCode: code,
          indicatorName: name,
          value,
          unit: unit.trim(),
          refLow,
          refHigh,
          observedAt,
          institution: institution.trim(),
          createdAt: createdAt || item.createdAt,
        } : item)
      })
      Taro.navigateBack()
    } catch {
      Taro.showToast({ title: '保存失败，请重试', icon: 'none' })
    }
  }

  async function remove () {
    const result = await Taro.showModal({
      title: '删除这条指标',
      content: '只删除本机的这一条。首页和变化图会在回到对应页面后更新。',
      confirmText: '删除',
      confirmColor: '#A33B3B',
    })
    if (!result.confirm) return
    try {
      await updateStore((store) => {
        store.observations = store.observations.filter((item) => item.id !== editingId)
      })
      Taro.navigateBack()
    } catch {
      Taro.showToast({ title: '删除失败，请重试', icon: 'none' })
    }
  }

  if (!ready) {
    return <View className='page'><Text className='empty'>正在读取</Text></View>
  }

  return (
    <View className='page'>
      <Text className='note'>改完返回后，变化图会按最新的数值重画。这里只比较你填的参考范围。</Text>
      <View className='field'>
        <Text className='label'>成员</Text>
        <MemberPicker members={members} memberId={memberId} onChange={setMemberId} />
      </View>
      <View className='field'>
        <Text className='label'>指标</Text>
        <Picker mode='selector' range={INDICATOR_OPTIONS.map((item) => item.name)} value={optionIndex} onChange={(event) => chooseIndicator(Number(event.detail.value))}>
          <View className='picker-value'>{INDICATOR_OPTIONS[optionIndex].name}</View>
        </Picker>
      </View>
      {indicatorCode === 'custom' ? (
        <View className='field'>
          <Text className='label'>指标名称</Text>
          <Input className='input' value={indicatorName} maxlength={20} placeholder='自己填写' placeholderClass='placeholder' onInput={(event) => setIndicatorName(event.detail.value)} />
        </View>
      ) : null}
      <View className='field'>
        <Text className='label'>数值</Text>
        <Input className='input' type='digit' value={valueText} placeholder='例如 5.4' placeholderClass='placeholder' onInput={(event) => setValueText(event.detail.value)} />
      </View>
      <View className='field'>
        <Text className='label'>单位</Text>
        <Input className='input' value={unit} maxlength={16} placeholder='按报告填写' placeholderClass='placeholder' onInput={(event) => setUnit(event.detail.value)} />
      </View>
      <View className='field'>
        <Text className='label'>参考下限（可留空）</Text>
        <Input className='input' type='digit' value={refLowText} placeholder='报告上的下限' placeholderClass='placeholder' onInput={(event) => setRefLowText(event.detail.value)} />
      </View>
      <View className='field'>
        <Text className='label'>参考上限（可留空）</Text>
        <Input className='input' type='digit' value={refHighText} placeholder='报告上的上限' placeholderClass='placeholder' onInput={(event) => setRefHighText(event.detail.value)} />
      </View>
      <View className='field'>
        <Text className='label'>日期</Text>
        <Picker mode='date' value={observedAt} onChange={(event) => setObservedAt(event.detail.value)}>
          <View className='picker-value'>{observedAt}</View>
        </Picker>
      </View>
      <View className='field'>
        <Text className='label'>体检机构（自己填写）</Text>
        <Input className='input' value={institution} maxlength={40} placeholder='可留空' placeholderClass='placeholder' onInput={(event) => setInstitution(event.detail.value)} />
      </View>
      <Disclaimer />
      <View className='btn btn-primary' onClick={save}>保存</View>
      <View className='btn btn-warn' onClick={remove}>删除这条指标</View>
    </View>
  )
}
