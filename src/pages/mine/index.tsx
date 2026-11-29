import { Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'

import Disclaimer from '../../components/Disclaimer'
import { removeLocalFiles, storeImagePaths } from '../../services/localFiles'
import { buildSampleStore } from '../../services/sample'
import { emptyStore, loadStore, saveStore } from '../../services/storage'

const LINKS = [
  { title: '家庭成员', url: '/pages/members/index' },
  { title: '复查提醒', url: '/pages/reminders/index' },
  { title: '我的健康卡片', url: '/pages/card/index' },
  { title: '导出本机记录', url: '/pages/export/index' },
  { title: '隐私说明', url: '/pages/privacy/index' },
]

export default function MinePage () {
  async function fillSample () {
    const result = await Taro.showModal({
      title: '填入虚构示例',
      content: '会用虚构示例替换当前本机记录。示例不是真实健康数据。',
      confirmText: '替换',
    })
    if (!result.confirm) return
    try {
      const current = await loadStore()
      await removeLocalFiles(storeImagePaths(current))
      await saveStore(buildSampleStore())
      Taro.showToast({ title: '已填入虚构示例', icon: 'none' })
    } catch {
      Taro.showToast({ title: '没有写下，请重试', icon: 'none' })
    }
  }

  async function clearAll () {
    const result = await Taro.showModal({
      title: '清空本机记录',
      content: '会删除这台设备上的家庭成员、看病记录、指标、复查提醒和本机图片，且无法恢复。',
      confirmText: '清空',
      confirmColor: '#A33B3B',
    })
    if (!result.confirm) return
    try {
      const current = await loadStore()
      await removeLocalFiles(storeImagePaths(current))
      await saveStore(emptyStore())
      Taro.showToast({ title: '已清空', icon: 'none' })
    } catch {
      Taro.showToast({ title: '清空失败，请重试', icon: 'none' })
    }
  }

  return (
    <View className='page'>
      <View className='hero'>
        <Text className='hero__title'>我的</Text>
        <Text className='hero__desc'>数据只在这台设备的微信里。可以导出文字，也可以清空。没有云端。</Text>
      </View>
      {LINKS.map((item) => (
        <View key={item.url} className='menu-item' onClick={() => Taro.navigateTo({ url: item.url })}>
          <Text>{item.title}</Text>
          <Text className='menu-arrow'>进入</Text>
        </View>
      ))}
      <View className='btn btn-ghost' onClick={fillSample}>填入虚构示例</View>
      <View className='btn btn-warn' onClick={clearAll}>清空本机记录</View>
      <Disclaimer />
    </View>
  )
}
