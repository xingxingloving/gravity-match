const GameConfig = require('../config/game-config')
const Colors = require('../config/colors')

class CanvasRenderer {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.width = canvas.width
    this.height = canvas.height
    this.backgroundStars = []
    
    this.initBackgroundStars()
  }
  
  initBackgroundStars() {
    for (let i = 0; i < 100; i++) {
      this.backgroundStars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.2
      })
    }
  }
  
  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height)
  }
  
  drawBackground() {
    const gradient = this.ctx.createRadialGradient(
      this.width / 2, this.height / 2, 0,
      this.width / 2, this.height / 2, this.width / 2
    )
    
    gradient.addColorStop(0, Colors.background.start)
    gradient.addColorStop(1, Colors.background.end)
    
    this.ctx.fillStyle = gradient
    this.ctx.fillRect(0, 0, this.width, this.height)
    
    this.drawBackgroundStars()
  }
  
  drawBackgroundStars() {
    this.backgroundStars.forEach(star => {
      this.ctx.globalAlpha = star.opacity
      this.ctx.fillStyle = '#FFFFFF'
      this.ctx.beginPath()
      this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
      this.ctx.fill()
    })
    
    this.ctx.globalAlpha = 1
  }
  
  drawGameArea(boundary) {
    boundary.draw(this.ctx)
  }
  
  drawStars(stars) {
    stars.forEach(star => {
      star.draw(this.ctx)
    })
  }
  
  drawGravityFields(gravityFields) {
    gravityFields.forEach(field => {
      if (field.active) {
        this.drawGravityField(field)
      }
    })
  }
  
  drawGravityField(field) {
    const { x, y, type } = field
    
    this.ctx.save()
    this.ctx.globalAlpha = 0.3
    this.ctx.fillStyle = Colors.gravity.field
    
    this.ctx.beginPath()
    this.ctx.arc(x, y, 30, 0, Math.PI * 2)
    this.ctx.fill()
    
    this.ctx.restore()
  }
  
  drawEffects(effects) {
    effects.forEach(effect => {
      if (effect.isAlive && effect.isAlive()) {
        effect.draw(this.ctx)
      }
    })
  }
  
  drawStatusBar(status) {
    const { score, highScore, timeLeft, eliminations } = status
    
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
    this.ctx.fillRect(0, 0, this.width, 50)
    
    this.ctx.font = 'bold 20px Arial'
    this.ctx.fillStyle = Colors.ui.score
    this.ctx.textAlign = 'left'
    this.ctx.fillText(`得分: ${score}`, 10, 30)
    
    this.ctx.fillStyle = Colors.ui.highScore
    this.ctx.font = '14px Arial'
    this.ctx.fillText(`最高: ${highScore}`, 10, 45)
    
    this.ctx.textAlign = 'center'
    this.ctx.font = 'bold 24px Arial'
    
    const isWarning = timeLeft <= GameConfig.timer.warningThreshold
    const isCritical = timeLeft <= GameConfig.timer.criticalThreshold
    
    if (isCritical) {
      this.ctx.fillStyle = Colors.ui.critical
    } else if (isWarning) {
      this.ctx.fillStyle = Colors.ui.warning
    } else {
      this.ctx.fillStyle = Colors.ui.text
    }
    
    const minutes = Math.floor(timeLeft / 60)
    const seconds = timeLeft % 60
    const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    
    this.ctx.fillText(timeStr, this.width / 2, 32)
    
    this.ctx.textAlign = 'right'
    this.ctx.fillStyle = Colors.ui.text
    this.ctx.font = '16px Arial'
    this.ctx.fillText(`消除: ${eliminations}`, this.width - 10, 30)
  }
  
  drawCombo(comboStats) {
    if (!comboStats.isComboActive) return
    
    const { label, multiplier, progress, level } = comboStats
    
    this.ctx.save()
    
    const centerX = this.width / 2
    const centerY = 100
    
    this.ctx.textAlign = 'center'
    this.ctx.textBaseline = 'middle'
    
    if (level >= 1) {
      this.ctx.font = 'bold 32px Arial'
      this.ctx.fillStyle = comboStats.color || this.getComboColor(level)
      this.ctx.globalAlpha = 0.9 + Math.sin(Date.now() / 100) * 0.1
      this.ctx.fillText(label, centerX, centerY)
      
      this.ctx.font = 'bold 24px Arial'
      this.ctx.fillText(`x${multiplier}`, centerX, centerY + 35)
    }
    
    this.ctx.strokeStyle = comboStats.color || this.getComboColor(level)
    this.ctx.lineWidth = 4
    this.ctx.globalAlpha = 0.8
    
    this.ctx.beginPath()
    this.ctx.arc(centerX, centerY + 60, 30, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2)
    this.ctx.stroke()
    
    this.ctx.restore()
  }
  
  getComboColor(level) {
    const colors = [
      null,
      '#44FF44',
      '#4488FF',
      '#FF44FF',
      '#FFD700',
      '#FF4444'
    ]
    return colors[level] || '#FFFFFF'
  }
  
  render(gameData) {
    this.clear()
    this.drawBackground()
    this.drawGameArea(gameData.boundary)
    this.drawStars(gameData.stars)
    this.drawGravityFields(gameData.gravityFields)
    this.drawEffects(gameData.effects)
    this.drawStatusBar(gameData.status)
    this.drawCombo(gameData.comboStats)
  }
}

module.exports = CanvasRenderer
