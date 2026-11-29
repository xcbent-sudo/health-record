import { Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'

import { formatStamp, nowISO } from '../../services/format'
import { updateStore } from '../../services/storage'

interface Props {
  grantedCount: number
  lastRequestedAt: string
  onChange: () => void
}

export default function SubscribePlaceholder ({ grantedCount, lastRequestedAt, onChange }: Props) {
  async function requestPlaceholder () {
    const result = await Taro.showModal({
      title: '订阅下次提醒',
      content: '这是占位交互，不会向微信申请发送。正式版会在这次点击里请求一次性订阅，每次同意只能发送一条。',
      confirmText: '记下占位',
      cancelText: '取消',
    })
    if (!result.confirm) return
    try {
      await updateStore((store) => {
        store.subscribePlaceholder.grantedCount += 1
        store.subscribePlaceholder.lastRequestedAt = nowISO()
      })
      onChange()
      Taro.showToast({ title: '已记下一次占位授权', icon: 'none' })
    } catch {
      Taro.showToast({ title: '没有写下，请重试', icon: 'none' })
    }
  }

  const lastText = formatStamp(lastRequestedAt)

  return (
    <View className='card'>
      <Text className='list-title'>一次性订阅（占位）</Text>
      <Text className='note'>
        正式版会在你点击按钮时调用微信的一次性订阅。每次同意只能发送一条提醒，个人主体不能使用长期订阅。当前没有模板，这次点击只在本机记一笔，不会向微信申请发送。
      </Text>
      <Text className='note'>本机占位余量：{grantedCount} 条{lastText ? `，上次 ${lastText}` : ''}</Text>
      <Text className='note'>即使没有余量，到期的复查也会出现在首页待办里。将来的提醒也只写「你有一项复查待办」，不写病名和指标。</Text>
      <View className='btn btn-primary' onClick={requestPlaceholder}>订阅下次提醒</View>
    </View>
  )
}
