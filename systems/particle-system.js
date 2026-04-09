class Particle {
  constructor() {
    this.reset()
  }
  
  reset() {
    this.x = 0
    this.y = 0
    this.vx = 0
    this.vy = 0
    this.life = 0
    this.maxLife = 0
    this.size = 0
    this.maxSize = 0
    this.color = '#FFFFFF'
    this.rotation = 0
    this.rotationSpeed = 0
    this.active = false
  }
  
  init(x, y, color, options = {}) {
    this.x = x
    this.y = y
    this.color = color
    this.life = 1.0
    this.maxLife = 1.0
    this.size = options.size || 3
    this.maxSize = this.size
    this.rotation = options.rotation || Math.random() * Math.PI * 2
    this.rotationSpeed = options.rotationSpeed || (Math.random() - 0.5) * 0.2
    
    const angle = options.angle || Math.random() * Math.PI * 2
    const speed = options.speed || 3 + Math.random() * 5
    
    this.vx = Math.cos(angle) * speed
    this.vy = Math.sin(angle) * speed
    
    this.active = true
  }
  
  update() {
    if (!this.active) return false
    
    this.x += this.vx
    this.y += this.vy
    
    this.vx *= 0.98
    this.vy *= 0.98
    
    this.life -= 0.03
    this.size = this.maxSize * this.life
    this.rotation += this.rotationSpeed
    
    if (this.life <= 0) {
      this.active = false
      return false
    }
    
    return true
  }
  
  draw(ctx) {
    if (!this.active || this.life <= 0) return
    
    ctx.save()
    ctx.globalAlpha = this.life
    ctx.fillStyle = this.color
    ctx.translate(this.x, this.y)
    ctx.rotate(this.rotation)
    
    ctx.beginPath()
    ctx.arc(0, 0, this.size, 0, Math.PI * 2)
    ctx.fill()
    
    ctx.restore()
  }
}

class ParticleSystem {
  constructor(maxParticles = 200) {
    this.maxParticles = maxParticles
    this.particles = []
    this.activeCount = 0
    
    for (let i = 0; i < maxParticles; i++) {
      this.particles.push(new Particle())
    }
  }
  
  emit(x, y, color, count = 10, options = {}) {
    let emitted = 0
    
    for (let i = 0; i < this.particles.length && emitted < count; i++) {
      if (!this.particles[i].active) {
        this.particles[i].init(x, y, color, options)
        emitted++
        this.activeCount++
      }
    }
    
    return emitted
  }
  
  update() {
    this.activeCount = 0
    
    for (let i = 0; i < this.particles.length; i++) {
      if (this.particles[i].active) {
        const alive = this.particles[i].update()
        if (alive) {
          this.activeCount++
        }
      }
    }
  }
  
  draw(ctx) {
    for (let i = 0; i < this.particles.length; i++) {
      if (this.particles[i].active) {
        this.particles[i].draw(ctx)
      }
    }
  }
  
  getActiveCount() {
    return this.activeCount
  }
  
  getAvailableCount() {
    return this.maxParticles - this.activeCount
  }
  
  clear() {
    for (let i = 0; i < this.particles.length; i++) {
      this.particles[i].reset()
    }
    this.activeCount = 0
  }
  
  getStats() {
    return {
      total: this.maxParticles,
      active: this.activeCount,
      available: this.getAvailableCount(),
      utilization: this.activeCount / this.maxParticles
    }
  }
  
  optimize() {
    if (this.activeCount < this.maxParticles * 0.5) {
      return true
    }
    return false
  }
}

module.exports = ParticleSystem
