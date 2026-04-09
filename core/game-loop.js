const GameConfig = require('../config/game-config')

class GameLoop {
  constructor(update, render) {
    this.update = update
    this.render = render
    this.lastTime = 0
    this.animationId = null
    this.isRunning = false
    this.isPaused = false
    this.targetFPS = GameConfig.performance.targetFPS
    this.frameInterval = 1000 / this.targetFPS
  }
  
  start() {
    if (this.isRunning) return
    
    this.isRunning = true
    this.isPaused = false
    this.lastTime = performance.now()
    this.loop()
  }
  
  stop() {
    this.isRunning = false
    if (this.animationId) {
      cancelAnimationFrame(this.animationId)
      this.animationId = null
    }
  }
  
  pause() {
    this.isPaused = true
  }
  
  resume() {
    if (!this.isPaused) return
    this.isPaused = false
    this.lastTime = performance.now()
    this.loop()
  }
  
  loop() {
    if (!this.isRunning || this.isPaused) return
    
    const now = performance.now()
    const deltaTime = now - this.lastTime
    
    if (deltaTime >= this.frameInterval) {
      this.lastTime = now - (deltaTime % this.frameInterval)
      
      this.update(deltaTime)
      this.render()
    }
    
    this.animationId = requestAnimationFrame(() => this.loop())
  }
  
  getFPS() {
    return this.targetFPS
  }
}

module.exports = GameLoop
