import { Picker, View } from '@tarojs/components'

import type { MemberProfile } from '../../types/models'

interface Props {
  members: MemberProfile[]
  memberId: string
  onChange: (id: string) => void
  allowAll?: boolean
}

export default function MemberPicker ({ members, memberId, onChange, allowAll }: Props) {
  if (!members.length && !allowAll) {
    return <View className='picker-value'>请先添加家庭成员</View>
  }

  const options = allowAll ? [{ id: '', name: '全部成员' }, ...members] : members
  const currentIndex = Math.max(0, options.findIndex((item) => item.id === memberId))
  const current = options[currentIndex]

  return (
    <Picker
      mode='selector'
      range={options.map((item) => item.name)}
      value={currentIndex}
      onChange={(event) => {
        const next = options[Number(event.detail.value)]
        if (next) onChange(next.id)
      }}
    >
      <View className='picker-value'>{current ? current.name : '请选择成员'}</View>
    </Picker>
  )
}
