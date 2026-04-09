const Star = require('../models/star')
const GameConfig = require('../config/game-config')
const RandomUtils = require('../utils/random')

class StarGenerator {
  constructor() {
    this.nextId = 0
  }
  
  generateStars(count) {
    const stars = []
    const { centerX, centerY, radius: gameRadius } = GameConfig.gameArea
    
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2
      const spawnRadius = GameConfig.star.spawnMinRadius + 
                         Math.random() * (GameConfig.star.spawnMaxRadius - GameConfig.star.spawnMinRadius)
      
      const x = centerX + Math.cos(angle) * spawnRadius
      const y = centerY + Math.sin(angle) * spawnRadius
      const radius = GameConfig.star.minRadius + Math.random() * (GameConfig.star.maxRadius - GameConfig.star.minRadius)
      const color = RandomUtils.color(GameConfig.star.colors)
      
      const star = new Star(this.nextId++, x, y, radius, color)
      stars.push(star)
    }
    
    return stars
  }
  
  generateOneStar(existingStars, maxStars) {
    if (existingStars.length >= maxStars) {
      return null
    }
    
    const { centerX, centerY } = GameConfig.gameArea
    const angle = Math.random() * Math.PI * 2
    const spawnRadius = GameConfig.star.spawnMinRadius + 
                       Math.random() * (GameConfig.star.spawnMaxRadius - GameConfig.star.spawnMinRadius)
    
    const x = centerX + Math.cos(angle) * spawnRadius
    const y = centerY + Math.sin(angle) * spawnRadius
    const radius = GameConfig.star.minRadius + Math.random() * (GameConfig.star.maxRadius - GameConfig.star.minRadius)
    const color = RandomUtils.color(GameConfig.star.colors)
    
    const star = new Star(this.nextId++, x, y, radius, color)
    
    return star
  }
  
  getMaxStarsForScore(score) {
    for (let i = GameConfig.difficulty.levels.length - 1; i >= 0; i--) {
      const level = GameConfig.difficulty.levels[i]
      if (score >= level.minScore) {
        return level.maxStars
      }
    }
    return GameConfig.difficulty.levels[0].maxStars
  }
  
  getSpawnIntervalForScore(score) {
    for (let i = GameConfig.difficulty.levels.length - 1; i >= 0; i--) {
      const level = GameConfig.difficulty.levels[i]
      if (score >= level.minScore) {
        return level.spawnInterval
      }
    }
    return GameConfig.difficulty.levels[0].spawnInterval
  }
  
  getLevelForScore(score) {
    for (let i = GameConfig.difficulty.levels.length - 1; i >= 0; i--) {
      const level = GameConfig.difficulty.levels[i]
      if (score >= level.minScore) {
        return i + 1
      }
    }
    return 1
  }
}

module.exports = StarGenerator
