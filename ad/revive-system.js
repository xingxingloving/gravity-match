const AdManager = require('./ad-manager')

class ReviveSystem {
  constructor(game) {
    this.game = game
    this.adManager = new AdManager()
    this.reviveCount = 0
    this.maxRevivesPerGame = 1
    this.bonusTime = 15
  }
  
  canRevive() {
    if (this.reviveCount >= this.maxRevivesPerGame) {
      return { canRevive: false, reason: '本局复活次数已达上限' }
    }
    
    if (!this.adManager.canShowRewardedVideo('revive')) {
      return { canRevive: false, reason: '今日复活次数已达上限' }
    }
    
    return { canRevive: true }
  }
  
  requestRevive(onSuccess, onFail) {
    const canRevive = this.canRevive()
    
    if (!canRevive.canRevive) {
      if (onFail) onFail(canRevive.reason)
      return
    }
    
    this.adManager.showRewardedVideo(
      'revive',
      () => {
        this.executeRevive()
        if (onSuccess) onSuccess()
      },
      (error) => {
        if (onFail) onFail(error)
      }
    )
  }
  
  executeRevive() {
    this.reviveCount++
    
    this.game.state.timeLeft += this.bonusTime
    this.game.state.isGameOver = false
    
    this.game.state.stars = []
    
    this.game.gameLoop.start()
    this.game.startTimer()
    
    console.log(`复活成功！增加${this.bonusTime}秒时间`)
  }
  
  getRemainingRevives() {
    const gameRemaining = this.maxRevivesPerGame - this.reviveCount
    const dailyRemaining = this.adManager.getRemainingViews('revive')
    
    return Math.min(gameRemaining, dailyRemaining)
  }
  
  getReviveInfo() {
    return {
      canRevive: this.canRevive().canRevive,
      remaining: this.getRemainingRevives(),
      bonusTime: this.bonusTime,
      maxPerGame: this.maxRevivesPerGame,
      usedThisGame: this.reviveCount
    }
  }
  
  reset() {
    this.reviveCount = 0
  }
  
  destroy() {
    this.adManager.destroy()
  }
}

module.exports = ReviveSystem
