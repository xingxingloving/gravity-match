const Game = require('./game')

let game = null

Page({
  onLoad() {
    this.initGame()
  },
  
  onReady() {
    const canvas = wx.createCanvas()
    const ctx = canvas.getContext('2d')
    
    canvas.width = 500
    canvas.height = 500
    
    game = new Game(canvas)
    
    console.log('游戏加载完成')
  },
  
  onShow() {
    if (game) {
      console.log('游戏进入前台')
    }
  },
  
  onHide() {
    if (game) {
      console.log('游戏进入后台')
      game.pause()
    }
  },
  
  onUnload() {
    if (game) {
      game.destroy()
      game = null
    }
  },
  
  initGame() {
    console.log('初始化游戏...')
  },
  
  onTouchStart(event) {
    console.log('触摸开始')
  },
  
  onTouchEnd(event) {
    console.log('触摸结束')
  }
})
