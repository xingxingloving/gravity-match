const GameConfig = require('../config/game-config')
const MathUtils = require('../utils/math')

class GravitySystem {
  constructor() {
    this.gravityFields = []
    this.maxFields = GameConfig.gravity.maxFields
  }
  
  createGravityField(x, y, type = 'normal') {
    if (this.gravityFields.length >= this.maxFields) {
      return null
    }
    
    const field = {
      id: Date.now(),
      x,
      y,
      active: true,
      startTime: Date.now(),
      duration: this.getDuration(type),
      type,
      strength: this.getStrength(type)
    }
    
    this.gravityFields.push(field)
    return field
  }
  
  getDuration(type) {
    switch (type) {
      case 'repel':
        return 1500
      case 'blackhole':
        return 1000
      default:
        return GameConfig.gravity.duration
    }
  }
  
  getStrength(type) {
    switch (type) {
      case 'repel':
        return -300
      case 'blackhole':
        return 600
      default:
        return GameConfig.gravity.baseForce
    }
  }
  
  update() {
    const now = Date.now()
    
    this.gravityFields = this.gravityFields.filter(field => {
      if (now - field.startTime > field.duration) {
        field.active = false
        return false
      }
      return true
    })
  }
  
  applyGravity(stars) {
    stars.forEach(star => {
      this.gravityFields.forEach(field => {
        if (!field.active) return
        
        this.applyFieldToStar(star, field)
      })
    })
  }
  
  applyFieldToStar(star, field) {
    const dx = field.x - star.x
    const dy = field.y - star.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    
    if (distance < GameConfig.gravity.minDistance) {
      return
    }
    
    const force = this.calculateForce(distance, star.mass, field.strength)
    const angle = Math.atan2(dy, dx)
    
    const ax = Math.cos(angle) * force
    const ay = Math.sin(angle) * force
    
    star.vx += ax * 0.5
    star.vy += ay * 0.5
  }
  
  calculateForce(distance, mass, strength) {
    const normalizedMass = mass / 15
    const distanceFactor = GameConfig.gravity.distanceOffset
    const force = strength / (distance + distanceFactor) * normalizedMass
    
    return force
  }
  
  getActiveFields() {
    return this.gravityFields.filter(field => field.active)
  }
  
  getFieldById(id) {
    return this.gravityFields.find(field => field.id === id)
  }
  
  removeField(id) {
    this.gravityFields = this.gravityFields.filter(field => field.id !== id)
  }
  
  clearAllFields() {
    this.gravityFields = []
  }
  
  getFieldProgress(field) {
    if (!field || !field.active) return 0
    
    const now = Date.now()
    const elapsed = now - field.startTime
    const progress = Math.min(1, elapsed / field.duration)
    
    return progress
  }
  
  getRemainingTime(field) {
    if (!field || !field.active) return 0
    
    const now = Date.now()
    const elapsed = now - field.startTime
    const remaining = Math.max(0, field.duration - elapsed)
    
    return remaining
  }
}

module.exports = GravitySystem
