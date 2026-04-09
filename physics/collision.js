const MathUtils = require('../utils/math')

class CollisionSystem {
  constructor() {
    this.gridSize = 50
    this.grid = {}
  }
  
  detectCollisions(stars) {
    this.buildGrid(stars)
    
    const collisions = []
    const checkedPairs = new Set()
    
    stars.forEach(star => {
      const nearbyStars = this.getNearbyStars(star)
      
      nearbyStars.forEach(otherStar => {
        if (star.id >= otherStar.id) return
        
        const pairKey = `${star.id}-${otherStar.id}`
        if (checkedPairs.has(pairKey)) return
        
        checkedPairs.add(pairKey)
        
        if (this.checkCollision(star, otherStar)) {
          collisions.push({
            starA: star,
            starB: otherStar,
            distance: MathUtils.distance(star.x, star.y, otherStar.x, otherStar.y)
          })
        }
      })
    })
    
    return collisions
  }
  
  buildGrid(stars) {
    this.grid = {}
    
    stars.forEach(star => {
      const cellX = Math.floor(star.x / this.gridSize)
      const cellY = Math.floor(star.y / this.gridSize)
      const cellKey = `${cellX},${cellY}`
      
      if (!this.grid[cellKey]) {
        this.grid[cellKey] = []
      }
      
      this.grid[cellKey].push(star)
    })
  }
  
  getNearbyStars(star) {
    const cellX = Math.floor(star.x / this.gridSize)
    const cellY = Math.floor(star.y / this.gridSize)
    const nearbyStars = []
    
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const cellKey = `${cellX + dx},${cellY + dy}`
        const cellStars = this.grid[cellKey]
        
        if (cellStars) {
          nearbyStars.push(...cellStars)
        }
      }
    }
    
    return nearbyStars.filter(s => s.id !== star.id)
  }
  
  checkCollision(starA, starB) {
    const distance = MathUtils.distance(starA.x, starA.y, starB.x, starB.y)
    const minDist = starA.radius + starB.radius
    
    return distance < minDist
  }
  
  handleCollision(starA, starB) {
    const isEliminated = this.resolveCollision(starA, starB)
    return isEliminated
  }
  
  resolveCollision(starA, starB) {
    if (starA.color === starB.color) {
      return this.eliminateStars(starA, starB)
    } else {
      this.bounceStars(starA, starB)
      return false
    }
  }
  
  eliminateStars(starA, starB) {
    starA.isMarkedForRemoval = true
    starB.isMarkedForRemoval = true
    
    return true
  }
  
  bounceStars(starA, starB) {
    const dx = starA.x - starB.x
    const dy = starA.y - starB.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    const minDist = starA.radius + starB.radius
    
    const angle = Math.atan2(dy, dx)
    const sin = Math.sin(angle)
    const cos = Math.cos(angle)
    
    const v1 = {
      x: starA.vx * cos + starA.vy * sin,
      y: starA.vy * cos - starA.vx * sin
    }
    
    const v2 = {
      x: starB.vx * cos + starB.vy * sin,
      y: starB.vy * cos - starB.vx * sin
    }
    
    const temp = v1.x
    v1.x = v2.x
    v2.x = temp
    
    starA.vx = v1.x * cos - v1.y * sin
    starA.vy = v1.y * cos + v1.x * sin
    starB.vx = v2.x * cos - v2.y * sin
    starB.vy = v2.y * cos + v2.x * sin
    
    const overlap = minDist - distance
    const moveX = Math.cos(angle) * overlap * 0.5
    const moveY = Math.sin(angle) * overlap * 0.5
    
    starA.x += moveX
    starA.y += moveY
    starB.x -= moveX
    starB.y -= moveY
  }
  
  separateOverlapping(starA, starB) {
    const dx = starA.x - starB.x
    const dy = starA.y - starB.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    const minDist = starA.radius + starB.radius
    
    if (distance < minDist && distance > 0) {
      const overlap = minDist - distance
      const angle = Math.atan2(dy, dx)
      
      const moveX = Math.cos(angle) * overlap * 0.5
      const moveY = Math.sin(angle) * overlap * 0.5
      
      starA.x += moveX
      starA.y += moveY
      starB.x -= moveX
      starB.y -= moveY
      
      return true
    }
    
    return false
  }
  
  clearGrid() {
    this.grid = {}
  }
}

module.exports = CollisionSystem
