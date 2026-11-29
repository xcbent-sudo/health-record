import type { EncounterType, Gender, Relation } from '../types/models'

export const DISCLAIMER = '本工具仅供个人记录，内容由你自行填写，不提供诊断或治疗建议，身体不适请及时就医。'

export const APP_NAME = '家庭健康记录本'

export const RELATIONS: { value: Relation, label: string }[] = [
  { value: 'self', label: '自己' },
  { value: 'parent', label: '父母' },
  { value: 'child', label: '子女' },
  { value: 'spouse', label: '配偶' },
  { value: 'other', label: '其他家人' },
]

export const GENDERS: { value: Gender, label: string }[] = [
  { value: 'unspecified', label: '未填写' },
  { value: 'female', label: '女' },
  { value: 'male', label: '男' },
]

export const BLOOD_TYPES = ['未填写', 'A', 'B', 'O', 'AB', '不详']

export const ENCOUNTER_TYPES: { value: EncounterType, label: string }[] = [
  { value: 'visit', label: '看病记录' },
  { value: 'inpatient', label: '住院记录' },
]

export function relationLabel (value: Relation): string {
  return RELATIONS.find((item) => item.value === value)?.label || '其他家人'
}

export function genderLabel (value: Gender): string {
  return GENDERS.find((item) => item.value === value)?.label || '未填写'
}

export function encounterLabel (value: EncounterType): string {
  return ENCOUNTER_TYPES.find((item) => item.value === value)?.label || '看病记录'
}

export const PRIVACY_SECTIONS: { title: string, body: string }[] = [
  {
    title: '这是什么',
    body: '家庭健康记录本给个人和家庭自己记下看病、住院、复查和体检指标。内容都由你填写。本工具不对接医院或体检机构，不提供诊断或治疗建议。',
  },
  {
    title: '数据放在哪里',
    body: '记录和图片都只保存在当前微信里，不会上传到服务器，也没有云端账号。更换手机、删除小程序或清除缓存后，这些记录无法恢复。',
  },
  {
    title: '相册和日历',
    body: '看病记录可以从相册选择图片，图片只存在这台设备。复查提醒可以写入手机日历，只包含你填写的标题、日期和事项。不调用相机，不收集手机号、身份证号和住址。',
  },
  {
    title: '家人的信息',
    body: '给家人建档前，请确认已经获得本人同意，或者你是其监护人。不满 14 周岁的信息只应由监护人记录。',
  },
  {
    title: '你可以做什么',
    body: '你可以在本机查阅、修改、删除和导出记录。导出是一段文字，复制后由你自己保存。在「我的」页面可以清空全部本地数据，包括本机图片。',
  },
  {
    title: '订阅提醒',
    body: '「订阅下次提醒」目前是占位，不会向微信申请发送。以后如果接入，提醒里也只写「你有一项复查待办，点击查看」，不写病名和指标。',
  },
  {
    title: '分享',
    body: '请不要转发带有这些记录的页面。本工具不提供公开访问。',
  },
]
