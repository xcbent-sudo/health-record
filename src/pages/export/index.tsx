import { ScrollView, Text, View } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState } from 'react'

import Disclaimer from '../../components/Disclaimer'
import { exportStoreText } from '../../services/exportText'
import { nowISO } from '../../services/format'
import { emptyStore, loadStore } from '../../services/storage'
import type { HealthStore } from '../../types/models'

export default function ExportPage () {
  const [store, setStore] = useState<HealthStore>(emptyStore())
  const [exportedAt, setExportedAt] = useState(nowISO())

  useDidShow(() => {
    setExportedAt(nowISO())
    loadStore().then(setStore).catch(() => setStore(emptyStore()))
  })

  const text = exportStoreText(store, exportedAt)

  async function copyAll () {
    try {
      await Taro.setClipboardData({ data: text })
      Taro.showToast({ title: '已复制全部文字', icon: 'none' })
    } catch {
      Taro.showToast({ title: '没有复制成功', icon: 'none' })
    }
  }

  return (
    <View className='page'>
      <Text className='note'>这是本机全部记录的文字。复制后可以贴到备忘录里自己留存。图片仍只在本机，不会写进这段文字，也不会上传。</Text>
      <ScrollView scrollY className='export-box'>
        <Text selectable className='export-text'>{text}</Text>
      </ScrollView>
      <View className='btn btn-primary' onClick={copyAll}>复制全部文本</View>
      <Disclaimer />
    </View>
  )
}
