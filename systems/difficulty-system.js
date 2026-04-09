const GameConfig = require('../config/game-config')

class DifficultySystem {
  constructor() {
    this.currentLevel = 1
    this.score = 0
  }
  
  updateLevel(score) {
    this.score = score
    this.currentLevel = this.calculateLevel(score)
    return this.currentLevel
  }
  
  calculateLevel(score) {
    const levels = GameConfig.difficulty.levels
    
    for (let i = levels.length - 1; i >= 0; i--) {
      if (score >= levels[i].minScore) {
        return i + 1
      }
    }
    
    return 1
  }
  
  getCurrentLevel() {
    return this.currentLevel
  }
  
  getLevelConfig(level) {
    const levels = GameConfig.difficulty.levels
    const index = Math.min(Math.max(level - 1, 0), levels.length - 1)
    return levels[index]
  }
  
  getMaxStars() {
    const config = this.getLevelConfig(this.currentLevel)
    return config.maxStars
  }
  
  getSpawnInterval() {
    const config = this.getLevelConfig(this.currentLevel)
    return config.spawnInterval
  }
  
  getLevelProgress() {
    const currentConfig = this.getLevelConfig(this.currentLevel)
    const nextConfig = this.getLevelConfig(this.currentLevel + 1)
    
    if (!nextConfig) {
      return 1
    }
    
    const levelScore = this.score - currentConfig.minScore
    const levelRange = nextConfig.minScore - currentConfig.minScore
    
    return Math.min(1, levelScore / levelRange)
  }
  
  getScoreForNextLevel() {
    const nextConfig = this.getLevelConfig(this.currentLevel + 1)
    return nextConfig ? nextConfig.minScore : null
  }
  
  getScoreToNextLevel() {
    const nextScore = this.getScoreForNextLevel()
    if (!nextScore) return 0
    
    return Math.max(0, nextScore - this.score)
  }
  
  getLevelName(level) {
    const names = [
      '新手',
      '初级',
      '中级',
      '高级',
      '专家',
      '大师'
    ]
    
    return names[Math.min(level - 1, names.length - 1)] || '大师'
  }
  
  reset() {
    this.currentLevel = 1
    this.score = 0
  }
  
  getDifficultyInfo() {
    return {
      level: this.currentLevel,
      levelName: this.getLevelName(this.currentLevel),
      maxStars: this.getMaxStars(),
      spawnInterval: this.getSpawnInterval(),
      progress: this.getLevelProgress(),
      scoreToNext: this.getScoreToNextLevel(),
      nextLevelScore: this.getScoreForNextLevel()
    }
  }
}

module.exports = DifficultySystem
