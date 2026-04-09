const GameConfig = require('../config/game-config')
const MathUtils = require('../utils/math')

class Boundary {
  constructor() {
    this.centerX = GameConfig.gameArea.centerX
    this.centerY = GameConfig.gameArea.centerY
    this.maxRadius = GameConfig.gameArea.radius
    this.restitution = 0.8
  }
  
  constrain(star) {
    const dx = star.x - this.centerX
    const dy = star.y - this.centerY
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance + star.radius > this.maxRadius) {
      const angle = Math.atan2(dy, dx)
      
      const newX = this.centerX + Math.cos(angle) * (this.maxRadius - star.radius)
      const newY = this.centerY + Math.sin(angle) * (this.maxRadius - star.radius)
      
      const normalX = (newX - this.centerX) / this.maxRadius
      const normalY = (newY - this.centerY) / this.maxRadius
      
      const dot = star.vx * normalX + star.vy * normalY
      
      if (dot < 0) {
        star.vx -= dot * normalX * (1 + this.restitution)
        star.vy -= dot * normalY * (1 + this.restitution)
      }
      
      star.x = newX
      star.y = newY
      
      return true
    }
    
    return false
  }
  
  constrainAll(stars) {
    let collided = false
    stars.forEach(star => {
      if (this.constrain(star)) {
        collided = true
      }
    })
    return collided
  }
  
  isInside(x, y, radius) {
    const dx = x - this.centerX
    const dy = y - this.centerY
    const distance = Math.sqrt(dx * dx + dy * dy)
    return distance + radius <= this.maxRadius
  }
  
  getDistanceFromCenter(x, y) {
    const dx = x - this.centerX
    const dy = y - this.centerY
    return Math.sqrt(dx * dx + dy * dy)
  }
  
  pushBack(star, strength = 0.1) {
    const dx = star.x - this.centerX
    const dy = star.y - this.centerY
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance + star.radius > this.maxRadius) {
      const angle = Math.atan2(dy, dx)
      const pushForce = (distance + star.radius - this.maxRadius) * strength
      
      star.vx -= Math.cos(angle) * pushForce
      star.vy -= Math.sin(angle) * pushForce
    }
  }
  
  draw(ctx) {
    ctx.beginPath()
    ctx.arc(this.centerX, this.centerY, this.maxRadius, 0, Math.PI * 2)
    ctx.strokeStyle = '#4488FF'
    ctx.lineWidth = 3
    ctx.stroke()
    
    ctx.shadowColor = '#4488FF'
    ctx.shadowBlur = 20
    ctx.stroke()
    ctx.shadowBlur = 0
  }
}

module.exports = Boundary
