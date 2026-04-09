class RenderOptimizer {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.offscreenCanvas = null
    this.offscreenCtx = null
    this.cacheEnabled = true
    this.batchRendering = true
    
    this.drawCalls = 0
    this.lastDrawCalls = 0
    this.cacheHits = 0
    this.cacheMisses = 0
    
    this.cachedElements = new Map()
    this.cacheSizeLimit = 50
  }
  
  initOffscreenCanvas() {
    if (typeof OffscreenCanvas !== 'undefined') {
      this.offscreenCanvas = new OffscreenCanvas(this.canvas.width, this.canvas.height)
      this.offscreenCtx = this.offscreenCanvas.getContext('2d')
    }
  }
  
  startFrame() {
    this.drawCalls = 0
    this.ctx.save()
  }
  
  endFrame() {
    this.ctx.restore()
    this.lastDrawCalls = this.drawCalls
  }
  
  cacheElement(key, renderFn) {
    if (!this.cacheEnabled) {
      return renderFn(this.ctx)
    }
    
    if (this.cachedElements.has(key)) {
      this.cacheHits++
      return this.cachedElements.get(key)
    }
    
    this.cacheMisses++
    
    if (this.cachedElements.size >= this.cacheSizeLimit) {
      const firstKey = this.cachedElements.keys().next().value
      this.cachedElements.delete(firstKey)
    }
    
    const result = renderFn(this.ctx)
    this.cachedElements.set(key, result)
    
    return result
  }
  
  clearCache() {
    this.cachedElements.clear()
    this.cacheHits = 0
    this.cacheMisses = 0
  }
  
  batchDraw(items, drawFn) {
    if (!this.batchRendering) {
      items.forEach(item => {
        this.drawCalls++
        drawFn(this.ctx, item)
      })
      return
    }
    
    const batches = this.groupBatches(items)
    
    batches.forEach(batch => {
      this.ctx.save()
      this.setupBatchState(batch.state)
      
      batch.items.forEach(item => {
        this.drawCalls++
        drawFn(this.ctx, item)
      })
      
      this.ctx.restore()
    })
  }
  
  groupBatches(items) {
    const batches = new Map()
    
    items.forEach(item => {
      const stateKey = this.getBatchStateKey(item)
      
      if (!batches.has(stateKey)) {
        batches.set(stateKey, {
          state: this.getBatchState(item),
          items: []
        })
      }
      
      batches.get(stateKey).items.push(item)
    })
    
    return Array.from(batches.values())
  }
  
  getBatchStateKey(item) {
    return JSON.stringify({
      fillStyle: item.color || item.fillStyle,
      strokeStyle: item.strokeStyle,
      lineWidth: item.lineWidth,
      globalAlpha: item.globalAlpha
    })
  }
  
  getBatchState(item) {
    return {
      fillStyle: item.color || item.fillStyle,
      strokeStyle: item.strokeStyle,
      lineWidth: item.lineWidth,
      globalAlpha: item.globalAlpha
    }
  }
  
  setupBatchState(state) {
    if (state.fillStyle) this.ctx.fillStyle = state.fillStyle
    if (state.strokeStyle) this.ctx.strokeStyle = state.strokeStyle
    if (state.lineWidth) this.ctx.lineWidth = state.lineWidth
    if (state.globalAlpha) this.ctx.globalAlpha = state.globalAlpha
  }
  
  drawCircle(x, y, radius, color, fill = true) {
    this.ctx.beginPath()
    this.ctx.arc(x, y, radius, 0, Math.PI * 2)
    
    if (fill) {
      this.ctx.fillStyle = color
      this.ctx.fill()
    } else {
      this.ctx.strokeStyle = color
      this.ctx.stroke()
    }
    
    this.drawCalls++
  }
  
  drawText(text, x, y, options = {}) {
    this.ctx.font = options.font || '16px Arial'
    this.ctx.fillStyle = options.color || '#FFFFFF'
    this.ctx.textAlign = options.align || 'left'
    this.ctx.textBaseline = options.baseline || 'top'
    this.ctx.fillText(text, x, y)
    
    this.drawCalls++
  }
  
  drawRect(x, y, width, height, color, fill = true) {
    if (fill) {
      this.ctx.fillStyle = color
      this.ctx.fillRect(x, y, width, height)
    } else {
      this.ctx.strokeStyle = color
      this.ctx.strokeRect(x, y, width, height)
    }
    
    this.drawCalls++
  }
  
  getDrawCalls() {
    return this.drawCalls
  }
  
  getLastFrameDrawCalls() {
    return this.lastDrawCalls
  }
  
  getCacheStats() {
    return {
      hits: this.cacheHits,
      misses: this.cacheMisses,
      hitRate: this.cacheHits / (this.cacheHits + this.cacheMisses) || 0,
      size: this.cachedElements.size,
      limit: this.cacheSizeLimit
    }
  }
  
  getStats() {
    return {
      drawCalls: this.drawCalls,
      lastFrameDrawCalls: this.lastDrawCalls,
      cacheStats: this.getCacheStats(),
      batchRendering: this.batchRendering,
      cacheEnabled: this.cacheEnabled
    }
  }
  
  enableCache(enabled) {
    this.cacheEnabled = enabled
    if (!enabled) {
      this.clearCache()
    }
  }
  
  enableBatchRendering(enabled) {
    this.batchRendering = enabled
  }
  
  reset() {
    this.clearCache()
    this.drawCalls = 0
    this.lastDrawCalls = 0
  }
}

module.exports = RenderOptimizer
