const GameConfig = require('../config/game-config')

class ComboSystem {
  constructor() {
    this.comboCount = 0
    this.lastComboTime = 0
    this.comboTimeout = 5000
    this.comboChain = []
    this.maxCombo = 0
    this.totalCombos = 0
  }
  
  addElimination(score) {
    const now = Date.now()
    
    if (now - this.lastComboTime <= this.comboTimeout) {
      this.comboCount++
    } else {
      this.comboCount = 1
      this.comboChain = []
    }
    
    this.lastComboTime = now
    this.comboChain.push({
      time: now,
      score: score
    })
    
    if (this.comboCount > this.maxCombo) {
      this.maxCombo = this.comboCount
    }
    
    this.totalCombos++
    
    return this.comboCount
  }
  
  getComboMultiplier() {
    const index = Math.min(this.comboCount - 1, GameConfig.score.comboMultiplier.length - 1)
    return GameConfig.score.comboMultiplier[index] || 1
  }
  
  getComboLevel() {
    if (this.comboCount < 2) return 0
    if (this.comboCount === 2) return 1
    if (this.comboCount === 3) return 2
    if (this.comboCount === 4) return 3
    if (this.comboCount === 5) return 4
    return 5
  }
  
  getComboLabel() {
    const level = this.getComboLevel()
    
    const labels = [
      '',
      '双连击',
      '连击',
      '优秀连击',
      '完美连击',
      '超级连击'
    ]
    
    return labels[level] || ''
  }
  
  getComboColor() {
    const level = this.getComboLevel()
    const colors = [
      null,
      '#44FF44',
      '#4488FF',
      '#FF44FF',
      '#FFD700',
      '#FF4444'
    ]
    
    return colors[level] || '#FFFFFF'
  }
  
  isComboActive() {
    const now = Date.now()
    return now - this.lastComboTime <= this.comboTimeout
  }
  
  getComboProgress() {
    if (!this.isComboActive()) return 0
    
    const now = Date.now()
    const elapsed = now - this.lastComboTime
    const progress = 1 - (elapsed / this.comboTimeout)
    
    return Math.max(0, progress)
  }
  
  getRemainingTime() {
    if (!this.isComboActive()) return 0
    
    const now = Date.now()
    const remaining = this.comboTimeout - (now - this.lastComboTime)
    
    return Math.max(0, remaining)
  }
  
  reset() {
    this.comboCount = 0
    this.lastComboTime = 0
    this.comboChain = []
  }
  
  getStats() {
    return {
      currentCombo: this.comboCount,
      maxCombo: this.maxCombo,
      totalCombos: this.totalCombos,
      isComboActive: this.isComboActive(),
      multiplier: this.getComboMultiplier(),
      label: this.getComboLabel(),
      level: this.getComboLevel()
    }
  }
  
  update() {
    const now = Date.now()
    
    if (this.isComboActive()) {
      this.comboChain = this.comboChain.filter(
        item => now - item.time <= this.comboTimeout
      )
    } else {
      this.reset()
    }
  }
}

module.exports = ComboSystem
