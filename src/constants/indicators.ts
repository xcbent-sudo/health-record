export interface IndicatorOption {
  code: string
  name: string
  unit: string
}

export const INDICATOR_OPTIONS: IndicatorOption[] = [
  { code: 'height', name: '身高', unit: 'cm' },
  { code: 'weight', name: '体重', unit: 'kg' },
  { code: 'sbp', name: '收缩压', unit: 'mmHg' },
  { code: 'dbp', name: '舒张压', unit: 'mmHg' },
  { code: 'fpg', name: '空腹血糖', unit: 'mmol/L' },
  { code: 'tc', name: '总胆固醇', unit: 'mmol/L' },
  { code: 'tg', name: '甘油三酯', unit: 'mmol/L' },
  { code: 'alt', name: '谷丙转氨酶', unit: 'U/L' },
  { code: 'custom', name: '其他（自己填写）', unit: '' },
]

export function findIndicator (code: string): IndicatorOption {
  return INDICATOR_OPTIONS.find((item) => item.code === code) || INDICATOR_OPTIONS[INDICATOR_OPTIONS.length - 1]
}
