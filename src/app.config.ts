export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/records/index',
    'pages/indicators/index',
    'pages/indicators/edit',
    'pages/mine/index',
    'pages/members/index',
    'pages/members/edit',
    'pages/records/edit',
    'pages/reminders/index',
    'pages/reminders/edit',
    'pages/card/index',
    'pages/privacy/index',
    'pages/export/index',
  ],
  permission: {
    'scope.addPhoneCalendar': {
      desc: '把复查日期加入手机日历',
    },
  },
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#2F6F62',
    navigationBarTitleText: '家庭健康记录本',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F4F7F5',
  },
  tabBar: {
    color: '#6B7874',
    selectedColor: '#2F6F62',
    backgroundColor: '#ffffff',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页',
        iconPath: 'assets/tab/home.png',
        selectedIconPath: 'assets/tab/home-active.png',
      },
      {
        pagePath: 'pages/records/index',
        text: '记录',
        iconPath: 'assets/tab/records.png',
        selectedIconPath: 'assets/tab/records-active.png',
      },
      {
        pagePath: 'pages/indicators/index',
        text: '指标',
        iconPath: 'assets/tab/indicators.png',
        selectedIconPath: 'assets/tab/indicators-active.png',
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的',
        iconPath: 'assets/tab/mine.png',
        selectedIconPath: 'assets/tab/mine-active.png',
      },
    ],
  },
})
