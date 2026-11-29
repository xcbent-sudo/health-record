import { Text, View } from '@tarojs/components'

import Disclaimer from '../../components/Disclaimer'
import { PRIVACY_SECTIONS } from '../../constants/copy'

export default function PrivacyPage () {
  return (
    <View className='page'>
      <Text className='note'>这一页写在小程序里，不打开网页。</Text>
      {PRIVACY_SECTIONS.map((section) => (
        <View key={section.title} className='card'>
          <Text className='list-title'>{section.title}</Text>
          <Text className='paragraph'>{section.body}</Text>
        </View>
      ))}
      <Disclaimer />
    </View>
  )
}
