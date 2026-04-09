class InputHandler {
  constructor(canvas, callbacks) {
    this.canvas = canvas
    this.callbacks = callbacks || {}
    this.lastClickTime = 0
    this.debounceTime = 200
    this.touchStartPos = null
    this.isDragging = false
    
    this.bindEvents()
  }
  
  bindEvents() {
    this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this))
    this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this))
    this.canvas.addEventListener('touchend', this.handleTouchEnd.bind(this))
    this.canvas.addEventListener('click', this.handleClick.bind(this))
  }
  
  handleTouchStart(event) {
    event.preventDefault()
    const touch = event.touches[0]
    const pos = this.getTouchPosition(touch)
    
    this.touchStartPos = pos
    this.isDragging = false
    
    if (this.callbacks.onTouchStart) {
      this.callbacks.onTouchStart(pos.x, pos.y)
    }
  }
  
  handleTouchMove(event) {
    event.preventDefault()
    
    if (this.touchStartPos) {
      const touch = event.touches[0]
      const pos = this.getTouchPosition(touch)
      
      const distance = Math.sqrt(
        Math.pow(pos.x - this.touchStartPos.x, 2) +
        Math.pow(pos.y - this.touchStartPos.y, 2)
      )
      
      if (distance > 5) {
        this.isDragging = true
      }
      
      if (this.callbacks.onTouchMove) {
        this.callbacks.onTouchMove(pos.x, pos.y)
      }
    }
  }
  
  handleTouchEnd(event) {
    event.preventDefault()
    
    if (this.touchStartPos && !this.isDragging) {
      const now = Date.now()
      if (now - this.lastClickTime >= this.debounceTime) {
        this.lastClickTime = now
        
        if (this.callbacks.onTap) {
          this.callbacks.onTap(this.touchStartPos.x, this.touchStartPos.y)
        }
      }
    }
    
    if (this.callbacks.onTouchEnd) {
      this.callbacks.onTouchEnd()
    }
    
    this.touchStartPos = null
    this.isDragging = false
  }
  
  handleClick(event) {
    event.preventDefault()
    
    const now = Date.now()
    if (now - this.lastClickTime < this.debounceTime) {
      return
    }
    
    this.lastClickTime = now
    
    const pos = this.getClickPosition(event)
    
    if (this.callbacks.onClick) {
      this.callbacks.onClick(pos.x, pos.y)
    }
  }
  
  getTouchPosition(touch) {
    const rect = this.canvas.getBoundingClientRect()
    const scaleX = this.canvas.width / rect.width
    const scaleY = this.canvas.height / rect.height
    
    return {
      x: (touch.clientX - rect.left) * scaleX,
      y: (touch.clientY - rect.top) * scaleY
    }
  }
  
  getClickPosition(event) {
    const rect = this.canvas.getBoundingClientRect()
    const scaleX = this.canvas.width / rect.width
    const scaleY = this.canvas.height / rect.height
    
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    }
  }
  
  destroy() {
    this.canvas.removeEventListener('touchstart', this.handleTouchStart)
    this.canvas.removeEventListener('touchmove', this.handleTouchMove)
    this.canvas.removeEventListener('touchend', this.handleTouchEnd)
    this.canvas.removeEventListener('click', this.handleClick)
  }
}

module.exports = InputHandler
