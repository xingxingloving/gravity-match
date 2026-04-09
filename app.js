App({
  onLaunch() {
    console.log('引力消消游戏启动')
  },
  
  onShow() {
    console.log('游戏进入前台')
  },
  
  onHide() {
    console.log('游戏进入后台')
  },
  
  globalData: {
    userInfo: null
  }
})
