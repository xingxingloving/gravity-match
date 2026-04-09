const GameConfig = require('../config/game-config')

class StarMovement {
  constructor() {
    this.fixedTimeStep = 16.67
    this.accumulator = 0
  }
  
  update(stars, deltaTime) {
    this.accumulator += deltaTime
    
    while (this.accumulator >= this.fixedTimeStep) {
      this.fixedUpdate(stars)
      this.accumulator -= this.fixedTimeStep
    }
  }
  
  fixedUpdate(stars) {
    stars.forEach(star => {
      this.updateStar(star)
    })
  }
  
  updateStar(star) {
    star.x += star.vx
    star.y += star.vy
    
    star.vx *= GameConfig.star.airResistance
    star.vy *= GameConfig.star.airResistance
    
    this.limitSpeed(star)
  }
  
  limitSpeed(star) {
    const maxSpeed = GameConfig.star.maxSpeed
    const speed = Math.sqrt(star.vx * star.vx + star.vy * star.vy)
    
    if (speed > maxSpeed) {
      const scale = maxSpeed / speed
      star.vx *= scale
      star.vy *= scale
    }
    
    const minSpeed = 0.01
    if (speed < minSpeed) {
      star.vx = 0
      star.vy = 0
    }
  }
  
  applyForce(star, fx, fy) {
    star.vx += fx
    star.vy += fy
  }
  
  applyImpulse(star, ix, iy) {
    star.vx += ix
    star.vy += iy
  }
  
  setVelocity(star, vx, vy) {
    star.vx = vx
    star.vy = vy
    this.limitSpeed(star)
  }
  
  getSpeed(star) {
    return Math.sqrt(star.vx * star.vx + star.vy * star.vy)
  }
  
  getKineticEnergy(star) {
    const speed = this.getSpeed(star)
    return 0.5 * star.mass * speed * speed
  }
}

module.exports = StarMovement
