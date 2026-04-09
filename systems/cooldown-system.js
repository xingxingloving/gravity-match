class CooldownSystem {
  constructor() {
    this.cooldowns = {}
    this.cooldownConfig = {
      normal: 0,
      repel: 10000,
      blackhole: 20000
    }
  }
  
  setCooldown(type, duration) {
    this.cooldowns[type] = {
      startTime: Date.now(),
      duration: duration,
      active: true
    }
  }
  
  getCooldownRemaining(type) {
    const cooldown = this.cooldowns[type]
    if (!cooldown || !cooldown.active) {
      return 0
    }
    
    const now = Date.now()
    const elapsed = now - cooldown.startTime
    const remaining = Math.max(0, cooldown.duration - elapsed)
    
    if (remaining <= 0) {
      cooldown.active = false
      return 0
    }
    
    return remaining
  }
  
  isOnCooldown(type) {
    return this.getCooldownRemaining(type) > 0
  }
  
  getCooldownProgress(type) {
    const cooldown = this.cooldowns[type]
    if (!cooldown || !cooldown.active) {
      return 1
    }
    
    const now = Date.now()
    const elapsed = now - cooldown.startTime
    const progress = Math.min(1, elapsed / cooldown.duration)
    
    return progress
  }
  
  startCooldown(type) {
    const duration = this.cooldownConfig[type] || 0
    if (duration > 0) {
      this.setCooldown(type, duration)
    }
  }
  
  clearCooldown(type) {
    delete this.cooldowns[type]
  }
  
  clearAllCooldowns() {
    this.cooldowns = {}
  }
  
  update() {
    const now = Date.now()
    
    Object.keys(this.cooldowns).forEach(type => {
      const cooldown = this.cooldowns[type]
      if (cooldown && cooldown.active) {
        const elapsed = now - cooldown.startTime
        if (elapsed >= cooldown.duration) {
          cooldown.active = false
        }
      }
    })
  }
  
  getCooldownInfo(type) {
    const remaining = this.getCooldownRemaining(type)
    const progress = this.getCooldownProgress(type)
    const isReady = !this.isOnCooldown(type)
    
    return {
      type,
      remaining,
      progress,
      isReady,
      totalDuration: this.cooldownConfig[type]
    }
  }
  
  getAllCooldowns() {
    const info = {}
    
    Object.keys(this.cooldownConfig).forEach(type => {
      info[type] = this.getCooldownInfo(type)
    })
    
    return info
  }
}

module.exports = CooldownSystem
