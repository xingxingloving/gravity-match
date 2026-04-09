class AdLimiter {
  constructor() {
    this.limits = this.loadLimits()
    this.dailyStats = this.loadDailyStats()
  }
  
  loadLimits() {
    try {
      const saved = wx.getStorageSync('gravity_match_ad_limits')
      return saved || this.getDefaultLimits()
    } catch (e) {
      console.error('Failed to load ad limits:', e)
      return this.getDefaultLimits()
    }
  }
  
  getDefaultLimits() {
    return {
      rewardedVideo: {
        revive: { daily: 3, perGame: 1 },
        strengthen: { daily: 2, perGame: 2 },
        dailyReward: { daily: 1, perGame: 1 }
      },
      interstitial: {
        daily: 10,
        perSession: 5
      },
      banner: {
        maxShowTime: 300
      }
    }
  }
  
  saveLimits() {
    try {
      wx.setStorageSync('gravity_match_ad_limits', this.limits)
    } catch (e) {
      console.error('Failed to save ad limits:', e)
    }
  }
  
  loadDailyStats() {
    try {
      const saved = wx.getStorageSync('gravity_match_ad_daily_stats')
      return saved || this.getDefaultDailyStats()
    } catch (e) {
      console.error('Failed to load daily stats:', e)
      return this.getDefaultDailyStats()
    }
  }
  
  getDefaultDailyStats() {
    return {
      date: this.getToday(),
      rewardedVideo: {
        revive: 0,
        strengthen: 0,
        dailyReward: 0
      },
      interstitial: 0,
      banner: {
        showTime: 0
      }
    }
  }
  
  saveDailyStats() {
    try {
      wx.setStorageSync('gravity_match_ad_daily_stats', this.dailyStats)
    } catch (e) {
      console.error('Failed to save daily stats:', e)
    }
  }
  
  getToday() {
    const now = new Date()
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`
  }
  
  checkDailyReset() {
    const today = this.getToday()
    
    if (this.dailyStats.date !== today) {
      this.dailyStats = this.getDefaultDailyStats()
      this.dailyStats.date = today
      this.saveDailyStats()
    }
  }
  
  canShowRewardedVideo(type, perGameCount = 0) {
    this.checkDailyReset()
    
    const dailyLimit = this.limits.rewardedVideo[type]
    const dailyCount = this.dailyStats.rewardedVideo[type]
    
    if (dailyCount >= dailyLimit.daily) {
      return { canShow: false, reason: '今日观看次数已达上限' }
    }
    
    if (perGameCount >= dailyLimit.perGame) {
      return { canShow: false, reason: '本局观看次数已达上限' }
    }
    
    return { canShow: true }
  }
  
  canShowInterstitial(perSessionCount = 0) {
    this.checkDailyReset()
    
    if (this.dailyStats.interstitial >= this.limits.interstitial.daily) {
      return { canShow: false, reason: '今日观看次数已达上限' }
    }
    
    if (perSessionCount >= this.limits.interstitial.perSession) {
      return { canShow: false, reason: '本次会话观看次数已达上限' }
    }
    
    return { canShow: true }
  }
  
  canShowBanner() {
    this.checkDailyReset()
    
    if (this.dailyStats.banner.showTime >= this.limits.banner.maxShowTime) {
      return { canShow: false, reason: 'Banner显示时间已达上限' }
    }
    
    return { canShow: true }
  }
  
  recordRewardedVideo(type) {
    this.checkDailyReset()
    this.dailyStats.rewardedVideo[type]++
    this.saveDailyStats()
  }
  
  recordInterstitial() {
    this.checkDailyReset()
    this.dailyStats.interstitial++
    this.saveDailyStats()
  }
  
  recordBannerShowTime(seconds) {
    this.checkDailyReset()
    this.dailyStats.banner.showTime += seconds
    this.saveDailyStats()
  }
  
  getRemainingViews(type) {
    this.checkDailyReset()
    
    const dailyLimit = this.limits.rewardedVideo[type].daily
    const dailyCount = this.dailyStats.rewardedVideo[type]
    
    return Math.max(0, dailyLimit - dailyCount)
  }
  
  getDailyStats() {
    this.checkDailyReset()
    
    return {
      date: this.dailyStats.date,
      rewardedVideo: { ...this.dailyStats.rewardedVideo },
      interstitial: this.dailyStats.interstitial,
      banner: { ...this.dailyStats.banner }
    }
  }
  
  getLimitInfo() {
    return {
      limits: this.limits,
      stats: this.getDailyStats()
    }
  }
  
  resetDaily() {
    this.dailyStats = this.getDefaultDailyStats()
    this.saveDailyStats()
  }
  
  resetAll() {
    this.limits = this.getDefaultLimits()
    this.saveLimits()
    this.resetDaily()
  }
}

module.exports = AdLimiter
