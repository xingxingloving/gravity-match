const AdManager = require('./ad-manager')

class StrengthenSystem {
  constructor(game) {
    this.game = game
    this.adManager = new AdManager()
    this.strengthenCount = 0
    this.maxStrengthensPerGame = 2
    this.strengthMultiplier = 2
    this.strengthenDuration = 3000
    this.isStrengthened = false
    this.strengthenEndTime = 0
  }
  
  canStrengthen() {
    if (this.strengthenCount >= this.maxStrengthensPerGame) {
      return { canStrengthen: false, reason: '本局强化次数已达上限' }
    }
    
    if (this.isStrengthened) {
      return { canStrengthen: false, reason: '强化效果正在进行中' }
    }
    
    if (!this.adManager.canShowRewardedVideo('strengthen')) {
      return { canStrengthen: false, reason: '今日强化次数已达上限' }
    }
    
    return { canStrengthen: true }
  }
  
  requestStrengthen(onSuccess, onFail) {
    const canStrengthen = this.canStrengthen()
    
    if (!canStrengthen.canStrengthen) {
      if (onFail) onFail(canStrengthen.reason)
      return
    }
    
    this.adManager.showRewardedVideo(
      'strengthen',
      () => {
        this.executeStrengthen()
        if (onSuccess) onSuccess()
      },
      (error) => {
        if (onFail) onFail(error)
      }
    )
  }
  
  executeStrengthen() {
    this.strengthenCount++
    this.isStrengthened = true
    this.strengthenEndTime = Date.now() + this.strengthenDuration
    
    console.log(`强化激活！引力强度${this.strengthMultiplier}倍，持续${this.strengthenDuration / 1000}秒`)
  }
  
  update() {
    if (this.isStrengthened && Date.now() >= this.strengthenEndTime) {
      this.isStrengthened = false
      console.log('强化效果结束')
    }
  }
  
  getGravityMultiplier() {
    if (this.isStrengthened) {
      return this.strengthMultiplier
    }
    return 1
  }
  
  getRemainingTime() {
    if (!this.isStrengthened) return 0
    
    const remaining = this.strengthenEndTime - Date.now()
    return Math.max(0, remaining)
  }
  
  getStrengthenProgress() {
    if (!this.isStrengthened) return 0
    
    const elapsed = this.strengthenDuration - this.getRemainingTime()
    return Math.min(1, elapsed / this.strengthenDuration)
  }
  
  getRemainingStrengthens() {
    const gameRemaining = this.maxStrengthensPerGame - this.strengthenCount
    const dailyRemaining = this.adManager.getRemainingViews('strengthen')
    
    return Math.min(gameRemaining, dailyRemaining)
  }
  
  getStrengthenInfo() {
    return {
      canStrengthen: this.canStrengthen().canStrengthen,
      isStrengthened: this.isStrengthened,
      remainingTime: this.getRemainingTime(),
      progress: this.getStrengthenProgress(),
      multiplier: this.getGravityMultiplier(),
      remaining: this.getRemainingStrengthens(),
      maxPerGame: this.maxStrengthensPerGame,
      usedThisGame: this.strengthenCount
    }
  }
  
  reset() {
    this.strengthenCount = 0
    this.isStrengthened = false
    this.strengthenEndTime = 0
  }
  
  destroy() {
    this.adManager.destroy()
  }
}

module.exports = StrengthenSystem
