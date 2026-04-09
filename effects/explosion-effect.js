class ExplosionEffect {
  constructor(x, y, color) {
    this.x = x
    this.y = y
    this.color = color
    this.particles = []
    this.active = true
    
    this.initParticles()
  }
  
  initParticles() {
    const particleCount = 8 + Math.floor(Math.random() * 5)
    
    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 / particleCount) * i + Math.random() * 0.5
      const speed = 3 + Math.random() * 5
      const size = 3 + Math.random() * 4
      
      this.particles.push({
        x: this.x,
        y: this.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        decay: 0.03 + Math.random() * 0.02,
        size: size,
        maxSize: size,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.2
      })
    }
  }
  
  update() {
    let allDead = true
    
    this.particles.forEach(particle => {
      if (particle.life > 0) {
        allDead = false
        
        particle.x += particle.vx
        particle.y += particle.vy
        
        particle.vx *= 0.98
        particle.vy *= 0.98
        
        particle.life -= particle.decay
        particle.size = particle.maxSize * particle.life
        
        particle.rotation += particle.rotationSpeed
      }
    })
    
    if (allDead) {
      this.active = false
    }
    
    return this.active
  }
  
  draw(ctx) {
    if (!this.active) return
    
    ctx.save()
    
    this.particles.forEach(particle => {
      if (particle.life > 0) {
        ctx.globalAlpha = particle.life
        ctx.fillStyle = this.color
        
        ctx.save()
        ctx.translate(particle.x, particle.y)
        ctx.rotate(particle.rotation)
        
        ctx.beginPath()
        ctx.arc(0, 0, particle.size, 0, Math.PI * 2)
        ctx.fill()
        
        ctx.restore()
      }
    })
    
    ctx.restore()
  }
  
  isAlive() {
    return this.active
  }
  
  getParticleCount() {
    return this.particles.length
  }
}

module.exports = ExplosionEffect
