import { PropsWithChildren } from 'react'
import { useLaunch } from '@tarojs/taro'

import './app.scss'

function App ({ children }: PropsWithChildren) {
  useLaunch(() => {
    console.log('家庭健康记录本已打开')
  })

  return children
}

export default App
