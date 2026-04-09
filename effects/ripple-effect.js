class RippleEffect {
  constructor(x, y, type = 'normal') {
    this.x = x
    this.y = y
    this.type = type
    this.radius = 10
    this.maxRadius = 80
    this.opacity = 0.8
    this.active = true
    this.lineWidth = 2
    this.rings = []
    
    this.initRings()
  }
  
  initRings() {
    const ringCount = this.type === 'blackhole' ? 3 : 2
    
    for (let i = 0; i < ringCount; i++) {
      this.rings.push({
        offset: i * 15,
        opacity: this.opacity - i * 0.2
      })
    }
  }
  
  update() {
    this.radius += 5
    this.opacity -= 0.03
    
    if (this.radius >= this.maxRadius || this.opacity <= 0) {
      this.active = false
    }
    
    this.rings.forEach(ring => {
      ring.opacity -= 0.03
    })
  }
  
  draw(ctx) {
    if (!this.active) return
    
    ctx.save()
    
    const color = this.getColor()
    
    this.rings.forEach(ring => {
      if (ring.opacity > 0) {
        const currentRadius = Math.max(0, this.radius - ring.offset)
        
        if (currentRadius > 0) {
          ctx.globalAlpha = Math.max(0, ring.opacity)
          ctx.strokeStyle = color
          ctx.lineWidth = this.lineWidth
          ctx.beginPath()
          ctx.arc(this.x, this.y, currentRadius, 0, Math.PI * 2)
          ctx.stroke()
        }
      }
    })
    
    if (this.type === 'blackhole') {
      this.drawBlackholeCenter(ctx)
    }
    
    ctx.restore()
  }
  
  getColor() {
    switch (this.type) {
      case 'repel':
        return 'rgba(255, 100, 100, 0.8)'
      case 'blackhole':
        return 'rgba(100, 0, 200, 0.8)'
      default:
        return 'rgba(255, 255, 255, 0.8)'
    }
  }
  
  drawBlackholeCenter(ctx) {
    const gradient = ctx.createRadialGradient(
      this.x, this.y, 0,
      this.x, this.y, 20
    )
    gradient.addColorStop(0, 'rgba(0, 0, 0, 1)')
    gradient.addColorStop(0.5, 'rgba(100, 0, 200, 0.8)')
    gradient.addColorStop(1, 'rgba(100, 0, 200, 0)')
    
    ctx.globalAlpha = this.opacity
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(this.x, this.y, 20, 0, Math.PI * 2)
    ctx.fill()
  }
  
  isAlive() {
    return this.active
  }
}

module.exports = RippleEffect
