const Colors = require('../config/colors')

class Star {
  constructor(id, x, y, radius, color) {
    this.id = id
    this.x = x
    this.y = y
    this.radius = radius
    this.color = color
    this.vx = 0
    this.vy = 0
    this.mass = radius
    this.isMarkedForRemoval = false
  }
  
  update() {
    this.x += this.vx
    this.y += this.vy
    
    this.vx *= 0.98
    this.vy *= 0.98
  }
  
  draw(ctx) {
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
    ctx.fillStyle = this.color
    ctx.fill()
    
    const gradient = ctx.createRadialGradient(
      this.x - this.radius * 0.3,
      this.y - this.radius * 0.3,
      0,
      this.x,
      this.y,
      this.radius
    )
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)')
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = gradient
    ctx.fill()
  }
  
  applyForce(fx, fy) {
    this.vx += fx
    this.vy += fy
    
    const maxSpeed = 8
    this.vx = Math.min(maxSpeed, Math.max(-maxSpeed, this.vx))
    this.vy = Math.min(maxSpeed, Math.max(-maxSpeed, this.vy))
  }
}

module.exports = Star
