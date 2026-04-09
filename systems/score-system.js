const GameConfig = require('../config/game-config')

class ScoreSystem {
  constructor() {
    this.score = 0
    this.highScore = this.loadHighScore()
    this.eliminations = 0
    this.totalScore = 0
    this.totalEliminations = 0
    this.gamesPlayed = 0
    this.scoreHistory = []
  }
  
  addScore(baseScore, multiplier = 1) {
    const finalScore = Math.floor(baseScore * multiplier)
    this.score += finalScore
    this.totalScore += finalScore
    
    if (this.score > this.highScore) {
      this.highScore = this.score
      this.saveHighScore()
    }
    
    return finalScore
  }
  
  addElimination() {
    this.eliminations++
    this.totalEliminations++
  }
  
  getScore() {
    return this.score
  }
  
  getHighScore() {
    return this.highScore
  }
  
  getEliminations() {
    return this.eliminations
  }
  
  reset() {
    this.scoreHistory.push({
      score: this.score,
      eliminations: this.eliminations,
      timestamp: Date.now()
    })
    
    if (this.scoreHistory.length > 100) {
      this.scoreHistory.shift()
    }
    
    this.score = 0
    this.eliminations = 0
    this.gamesPlayed++
  }
  
  loadHighScore() {
    try {
      const saved = wx.getStorageSync('gravity_match_high_score')
      return saved || 0
    } catch (e) {
      console.error('Failed to load high score:', e)
      return 0
    }
  }
  
  saveHighScore() {
    try {
      wx.setStorageSync('gravity_match_high_score', this.highScore)
    } catch (e) {
      console.error('Failed to save high score:', e)
    }
  }
  
  getStats() {
    const avgScore = this.gamesPlayed > 0 ? Math.floor(this.totalScore / this.gamesPlayed) : 0
    const avgEliminations = this.gamesPlayed > 0 ? Math.floor(this.totalEliminations / this.gamesPlayed) : 0
    
    return {
      currentScore: this.score,
      highScore: this.highScore,
      eliminations: this.eliminations,
      gamesPlayed: this.gamesPlayed,
      totalScore: this.totalScore,
      totalEliminations: this.totalEliminations,
      averageScore: avgScore,
      averageEliminations: avgEliminations
    }
  }
  
  getRecentScores(count = 10) {
    return this.scoreHistory.slice(-count)
  }
  
  calculateEliminationScore(comboMultiplier) {
    return GameConfig.score.eliminationPoints * comboMultiplier
  }
  
  getScoreForLevel(level) {
    const levels = GameConfig.difficulty.levels
    if (level <= 0 || level > levels.length) return 0
    return levels[level - 1].minScore
  }
}

module.exports = ScoreSystem
