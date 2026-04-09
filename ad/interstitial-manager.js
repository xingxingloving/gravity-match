const AdManager = require('./ad-manager')

class InterstitialManager {
  constructor(game) {
    this.game = game
    this.adManager = new AdManager()
    this.gamesPlayed = 0
    this.showInterval = 5
    this.lastShowGame = 0
  }
  
  shouldShow() {
    this.gamesPlayed++
    
    if (this.gamesPlayed - this.lastShowGame >= this.showInterval) {
      this.lastShowGame = this.gamesPlayed
      return true
    }
    
    return false
  }
  
  show(onSuccess, onFail) {
    if (!this.shouldShow()) {
      if (onSuccess) onSuccess()
      return
    }
    
    this.adManager.showInterstitial(
      () => {
        console.log('插屏广告显示成功')
        if (onSuccess) onSuccess()
      },
      (error) => {
        console.error('插屏广告显示失败:', error)
        if (onFail) onFail(error)
      }
    )
  }
  
  showAtGameOver(onSuccess, onFail) {
    if (!this.shouldShow()) {
      if (onSuccess) onSuccess()
      return
    }
    
    setTimeout(() => {
      this.show(onSuccess, onFail)
    }, 1000)
  }
  
  getStats() {
    return {
      gamesPlayed: this.gamesPlayed,
      lastShowGame: this.lastShowGame,
      gamesUntilNextShow: this.showInterval - (this.gamesPlayed - this.lastShowGame),
      showInterval: this.showInterval
    }
  }
  
  reset() {
    this.gamesPlayed = 0
    this.lastShowGame = 0
  }
  
  destroy() {
    this.adManager.destroy()
  }
}

module.exports = InterstitialManager
