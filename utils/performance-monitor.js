class PerformanceMonitor {
  constructor() {
    this.fps = 0
    this.frameTime = 0
    this.memoryUsage = 0
    this.frameCount = 0
    this.lastTime = performance.now()
    this.fpsUpdateInterval = 1000
    this.lastFpsUpdate = 0
    
    this.metrics = {
      fps: [],
      frameTime: [],
      memoryUsage: [],
      starCount: [],
      particleCount: []
    }
    
    this.warnings = []
    this.maxMetricHistory = 100
  }
  
  update(starCount, particleCount) {
    const now = performance.now()
    const deltaTime = now - this.lastTime
    this.lastTime = now
    
    this.frameCount++
    this.frameTime = deltaTime
    
    if (now - this.lastFpsUpdate >= this.fpsUpdateInterval) {
      this.fps = Math.round((this.frameCount * 1000) / (now - this.lastFpsUpdate))
      this.frameCount = 0
      this.lastFpsUpdate = now
      
      this.recordMetrics(starCount, particleCount)
      this.checkPerformance()
    }
    
    this.updateMemory()
  }
  
  updateMemory() {
    if (performance.memory) {
      this.memoryUsage = Math.round(performance.memory.usedJSHeapSize / 1024 / 1024)
    }
  }
  
  recordMetrics(starCount, particleCount) {
    const now = Date.now()
    
    this.metrics.fps.push({ time: now, value: this.fps })
    this.metrics.frameTime.push({ time: now, value: this.frameTime })
    this.metrics.memoryUsage.push({ time: now, value: this.memoryUsage })
    this.metrics.starCount.push({ time: now, value: starCount })
    this.metrics.particleCount.push({ time: now, value: particleCount })
    
    this.trimMetrics()
  }
  
  trimMetrics() {
    Object.keys(this.metrics).forEach(key => {
      if (this.metrics[key].length > this.maxMetricHistory) {
        this.metrics[key].shift()
      }
    })
  }
  
  checkPerformance() {
    this.warnings = []
    
    if (this.fps < 30) {
      this.warnings.push({
        type: 'fps',
        severity: 'critical',
        message: `帧率过低: ${this.fps}fps`,
        value: this.fps
      })
    } else if (this.fps < 45) {
      this.warnings.push({
        type: 'fps',
        severity: 'warning',
        message: `帧率偏低: ${this.fps}fps`,
        value: this.fps
      })
    }
    
    if (this.memoryUsage > 40) {
      this.warnings.push({
        type: 'memory',
        severity: 'critical',
        message: `内存使用过高: ${this.memoryUsage}MB`,
        value: this.memoryUsage
      })
    } else if (this.memoryUsage > 30) {
      this.warnings.push({
        type: 'memory',
        severity: 'warning',
        message: `内存使用较高: ${this.memoryUsage}MB`,
        value: this.memoryUsage
      })
    }
    
    if (this.frameTime > 33) {
      this.warnings.push({
        type: 'frameTime',
        severity: 'warning',
        message: `帧时间过长: ${this.frameTime.toFixed(2)}ms`,
        value: this.frameTime
      })
    }
  }
  
  getCurrentStats() {
    return {
      fps: this.fps,
      frameTime: this.frameTime,
      memoryUsage: this.memoryUsage,
      warnings: this.warnings
    }
  }
  
  getAverageMetrics() {
    const calculateAverage = (arr) => {
      if (arr.length === 0) return 0
      const sum = arr.reduce((acc, item) => acc + item.value, 0)
      return Math.round(sum / arr.length)
    }
    
    return {
      averageFps: calculateAverage(this.metrics.fps),
      averageFrameTime: calculateAverage(this.metrics.frameTime),
      averageMemory: calculateAverage(this.metrics.memoryUsage),
      averageStars: calculateAverage(this.metrics.starCount),
      averageParticles: calculateAverage(this.metrics.particleCount)
    }
  }
  
  getMetrics() {
    return {
      current: this.getCurrentStats(),
      average: this.getAverageMetrics(),
      history: this.metrics
    }
  }
  
  hasCriticalWarnings() {
    return this.warnings.some(w => w.severity === 'critical')
  }
  
  hasWarnings() {
    return this.warnings.length > 0
  }
  
  getWarnings() {
    return this.warnings
  }
  
  reset() {
    this.fps = 0
    this.frameTime = 0
    this.memoryUsage = 0
    this.frameCount = 0
    this.lastTime = performance.now()
    this.lastFpsUpdate = 0
    this.warnings = []
    
    this.metrics = {
      fps: [],
      frameTime: [],
      memoryUsage: [],
      starCount: [],
      particleCount: []
    }
  }
  
  exportReport() {
    const stats = this.getMetrics()
    
    return {
      timestamp: Date.now(),
      current: stats.current,
      average: stats.average,
      warnings: stats.current.warnings,
      performanceScore: this.calculatePerformanceScore(stats.average)
    }
  }
  
  calculatePerformanceScore(average) {
    let score = 100
    
    score -= Math.max(0, (60 - average.averageFps) * 2)
    score -= Math.max(0, (average.averageMemory - 20) * 2)
    score -= Math.max(0, (average.averageFrameTime - 16) * 3)
    
    return Math.max(0, Math.min(100, Math.round(score)))
  }
}

module.exports = PerformanceMonitor
