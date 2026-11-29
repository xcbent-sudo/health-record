import { Input, Picker, Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useEffect, useState } from 'react'

import Disclaimer from '../../components/Disclaimer'
import MemberPicker from '../../components/MemberPicker'
import { INDICATOR_OPTIONS, findIndicator } from '../../constants/indicators'
import { createId, isOutOfRange, memberName, nowISO, parseOptionalNumber, rangeText, todayISO } from '../../services/format'
import { emptyStore, loadStore, updateStore } from '../../services/storage'
import type { HealthStore } from '../../types/models'

export default function IndicatorsPage () {
  const [store, setStore] = useState<HealthStore>(emptyStore())
  const [memberId, setMemberId] = useState('')
  const [indicatorCode, setIndicatorCode] = useState(INDICATOR_OPTIONS[0].code)
  const [indicatorName, setIndicatorName] = useState(INDICATOR_OPTIONS[0].name)
  const [unit, setUnit] = useState(INDICATOR_OPTIONS[0].unit)
  const [valueText, setValueText] = useState('')
  const [refLowText, setRefLowText] = useState('')
  const [refHighText, setRefHighText] = useState('')
  const [observedAt, setObservedAt] = useState(todayISO())
  const [institution, setInstitution] = useState('')
  const [trendCode, setTrendCode] = useState('')

  useDidShow(() => {
    loadStore().then((next) => {
      setStore(next)
      setMemberId((current) => current || next.members[0]?.id || '')
    }).catch(() => setStore(emptyStore()))
  })

  const memberPoints = store.observations.filter((item) => item.memberId === memberId)
  const series = Array.from(new Map(memberPoints.map((item) => [item.indicatorCode, item.indicatorName])).entries())

  useEffect(() => {
    const codes = Array.from(new Set(
      store.observations.filter((item) => item.memberId === memberId).map((item) => item.indicatorCode),
    ))
    if (!codes.length) return
    setTrendCode((current) => codes.includes(current) ? current : codes[0])
  }, [memberId, store])

  const optionIndex = Math.max(0, INDICATOR_OPTIONS.findIndex((item) => item.code === indicatorCode))
  const trendIndex = Math.max(0, series.findIndex(([code]) => code === trendCode))
  const points = memberPoints
    .filter((item) => item.indicatorCode === trendCode)
    .sort((left, right) => left.observedAt.localeCompare(right.observedAt))
    .slice(-8)
  const maxValue = Math.max(...points.map((item) => item.value), 0.0001)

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
      await updateStore((draft) => {
        draft.observations.push({
          id: createId('lab'),
          memberId,
          indicatorCode: code,
          indicatorName: name,
          value,
          unit: unit.trim(),
          refLow,
          refHigh,
          observedAt,
          institution: institution.trim(),
          createdAt: nowISO(),
        })
      })
      setValueText('')
      setTrendCode(code)
      const next = await loadStore()
      setStore(next)
      Taro.showToast({ title: '已记下', icon: 'none' })
    } catch {
      Taro.showToast({ title: '保存失败，请重试', icon: 'none' })
    }
  }

  async function removePoint (id: string) {
    const result = await Taro.showModal({
      title: '删除这条指标',
      content: '只删除本机的这一条。',
      confirmText: '删除',
      confirmColor: '#A33B3B',
    })
    if (!result.confirm) return
    try {
      await updateStore((draft) => {
        draft.observations = draft.observations.filter((item) => item.id !== id)
      })
      setStore(await loadStore())
    } catch {
      Taro.showToast({ title: '删除失败，请重试', icon: 'none' })
    }
  }

  const recent = [...memberPoints].sort((left, right) => right.observedAt.localeCompare(left.observedAt)).slice(0, 12)

  return (
    <View className='page'>
      <Text className='note'>参考范围按报告上的数字填写。这里只比较大小，标出超出报告参考范围的值，不做解释。</Text>
      <View className='card'>
        <View className='field'>
          <Text className='label'>成员</Text>
          <MemberPicker members={store.members} memberId={memberId} onChange={setMemberId} />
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
        <View className='btn btn-primary' onClick={save}>记下这条指标</View>
      </View>

      <View className='section-head'>
        <Text className='section-title'>简单变化</Text>
      </View>
      <View className='card'>
        {series.length === 0 ? <Text className='empty'>记下至少一条，这里会按日期画出高低。</Text> : (
          <View>
            <Picker mode='selector' range={series.map(([, name]) => name)} value={trendIndex} onChange={(event) => {
              const next = series[Number(event.detail.value)]
              if (next) setTrendCode(next[0])
            }}
            >
              <View className='picker-value'>{series[trendIndex] ? series[trendIndex][1] : '选择指标'}</View>
            </Picker>
            <View className='trend'>
              {points.map((item) => {
                const out = isOutOfRange(item.value, item.refLow, item.refHigh)
                const ratio = item.value <= 0 ? 8 : Math.max(8, Math.round((item.value / maxValue) * 100))
                return (
                  <View key={item.id} className='trend__col'>
                    <View className='trend__track'>
                      <View className={out ? 'trend__bar trend__bar--out' : 'trend__bar'} style={{ height: `${ratio}%` }} />
                    </View>
                    <Text className='trend__label'>{item.observedAt.slice(5)}</Text>
                  </View>
                )
              })}
            </View>
            <Text className='note'>最近 {points.length} 次。琥珀色表示超出报告参考范围。</Text>
          </View>
        )}
      </View>

      <View className='section-head'>
        <Text className='section-title'>已记下的指标</Text>
      </View>
      <Text className='note'>点一条可以修改。保存或删除后，上面的变化图会马上重画。</Text>
      {recent.length === 0 ? <View className='card'><Text className='empty'>这位成员还没有指标。</Text></View> : recent.map((item) => {
        const out = isOutOfRange(item.value, item.refLow, item.refHigh)
        return (
          <View key={item.id} className='card' onClick={() => Taro.navigateTo({ url: `/pages/indicators/edit?id=${item.id}` })}>
            <View className='between'>
              <Text className='list-title'>{item.indicatorName} {item.value}{item.unit ? ` ${item.unit}` : ''}</Text>
              <Text className='tag' onClick={(event) => { event.stopPropagation(); void removePoint(item.id) }}>删除</Text>
            </View>
            <Text className='list-meta'>{memberName(store.members, item.memberId)} · {item.observedAt}</Text>
            <Text className='note'>参考范围：{rangeText(item.refLow, item.refHigh, item.unit)}</Text>
            {out ? <Text className='tag tag-out'>超出报告参考范围</Text> : null}
          </View>
        )
      })}
      <Disclaimer />
    </View>
  )
}
