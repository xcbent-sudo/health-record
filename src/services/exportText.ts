import { DISCLAIMER, encounterLabel, genderLabel, relationLabel } from '../constants/copy'
import type { HealthStore } from '../types/models'
import { formatStamp, isOutOfRange, memberName, rangeText } from './format'

function blank (value: string): string {
  return value.trim() || '未填写'
}

export function exportStoreText (store: HealthStore, exportedAt: string): string {
  const lines: string[] = [
    '家庭健康记录本',
    `导出时间：${formatStamp(exportedAt) || exportedAt}`,
    DISCLAIMER,
    '以下内容都由你自己填写，只保存在本机。图片不写进这段文字。',
    '',
    '【家庭成员】',
  ]
  if (store.members.length === 0) lines.push('（无）', '')
  store.members.forEach((member) => {
    lines.push(
      `称呼：${member.name}`,
      `关系：${relationLabel(member.relation)}`,
      `性别：${genderLabel(member.gender)}`,
      `出生日期：${blank(member.birthDate)}`,
      `血型：${blank(member.bloodType)}`,
      `过敏：${blank(member.allergies)}`,
      `既往病史：${blank(member.pastHistory)}`,
      `家族病史：${blank(member.familyHistory)}`,
      `长期用药：${blank(member.medications)}`,
      '',
    )
  })

  lines.push('【看病和住院】')
  if (store.encounters.length === 0) lines.push('（无）', '')
  const encounters = [...store.encounters].sort((left, right) => right.startDate.localeCompare(left.startDate))
  encounters.forEach((item) => {
    const photos = item.attachments.filter((file) => file.localPath).length
    lines.push(`${encounterLabel(item.type)} · ${memberName(store.members, item.memberId)}`)
    lines.push(`日期：${item.startDate}${item.endDate ? ` 至 ${item.endDate}` : ''}`)
    lines.push(`医院：${blank(item.hospital)}`)
    lines.push(`科室：${blank(item.department)}`)
    lines.push(`病名（医生写的）：${blank(item.diseaseName)}`)
    lines.push(`医生说明：${blank(item.doctorNote)}`)
    lines.push(`开的药：${blank(item.medicines)}`)
    if (item.type === 'inpatient') {
      lines.push(`手术名称：${blank(item.surgeryName)}`)
      lines.push(`医生交代：${blank(item.dischargeNote)}`)
    }
    lines.push(`备注：${blank(item.notes)}`)
    lines.push(`本机图片：${photos} 张`)
    lines.push('')
  })

  lines.push('【体检指标】')
  if (store.observations.length === 0) lines.push('（无）', '')
  const observations = [...store.observations].sort((left, right) => right.observedAt.localeCompare(left.observedAt))
  observations.forEach((item) => {
    const out = isOutOfRange(item.value, item.refLow, item.refHigh)
    lines.push(`${item.observedAt} · ${memberName(store.members, item.memberId)} · ${item.indicatorName} ${item.value}${item.unit ? ` ${item.unit}` : ''}`)
    lines.push(`参考范围：${rangeText(item.refLow, item.refHigh, item.unit)}`)
    if (out) lines.push('超出报告参考范围')
    if (item.institution.trim()) lines.push(`体检机构：${item.institution.trim()}`)
    lines.push('')
  })

  lines.push('【复查提醒】')
  if (store.reminders.length === 0) lines.push('（无）', '')
  const reminders = [...store.reminders].sort((left, right) => left.dueDate.localeCompare(right.dueDate))
  reminders.forEach((item) => {
    lines.push(`${item.dueDate} · ${item.status === 'done' ? '已完成' : '未完成'} · ${memberName(store.members, item.memberId)}`)
    lines.push(item.title)
    if (item.items.trim()) lines.push(`事项：${item.items.trim()}`)
    if (item.note.trim()) lines.push(`备注：${item.note.trim()}`)
    lines.push('')
  })

  return `${lines.join('\n').trim()}\n`
}
