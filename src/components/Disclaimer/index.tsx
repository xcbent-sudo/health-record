import { Text, View } from '@tarojs/components'

import { DISCLAIMER } from '../../constants/copy'

export default function Disclaimer () {
  return (
    <View className='disclaimer'>
      <Text className='disclaimer__text'>{DISCLAIMER}</Text>
    </View>
  )
}
