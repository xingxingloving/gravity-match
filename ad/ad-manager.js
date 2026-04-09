class AdManager {
  constructor() {
    this.platform = this.detectPlatform()
    this.adConfig = this.getAdConfig()
    this.loadedAds = {}
    this.adCounts = this.loadAdCounts()
    this.initAds()
  }
  
  detectPlatform() {
    if (typeof wx !== 'undefined') {
      return 'wechat'
    } else if (typeof tt !== 'undefined') {
      return 'douyin'
    }
    return 'unknown'
  }
  
  getAdConfig() {
    return {
      wechat: {
        rewardedVideoId: 'adunit-xxxxxxxxxxxxxxxxx',
        interstitialId: 'adunit-xxxxxxxxxxxxxxxxx',
        bannerId: 'adunit-xxxxxxxxxxxxxxxxx'
      },
      douyin: {
        rewardedVideoId: 'xxxxxxxxxxxxxxxxx',
        interstitialId: 'xxxxxxxxxxxxxxxxx',
        bannerId: 'xxxxxxxxxxxxxxxxx'
      }
    }
  }
  
  loadAdCounts() {
    try {
      const saved = wx.getStorageSync('gravity_match_ad_counts')
      return saved || this.getDefaultAdCounts()
    } catch (e) {
      console.error('Failed to load ad counts:', e)
      return this.getDefaultAdCounts()
    }
  }
  
  getDefaultAdCounts() {
    return {
      rewardedVideo: {
        revive: { daily: 0, lastDate: null },
        strengthen: { daily: 0, lastDate: null },
        dailyReward: { daily: 0, lastDate: null }
      },
      interstitial: { daily: 0, lastDate: null },
      banner: { shown: false }
    }
  }
  
  saveAdCounts() {
    try {
      wx.setStorageSync('gravity_match_ad_counts', this.adCounts)
    } catch (e) {
      console.error('Failed to save ad counts:', e)
    }
  }
  
  initAds() {
    if (this.platform === 'wechat') {
      this.initWeChatAds()
    } else if (this.platform === 'douyin') {
      this.initDouyinAds()
    }
  }
  
  initWeChatAds() {
    const config = this.adConfig.wechat
    
    try {
      this.loadedAds.rewardedVideo = wx.createRewardedVideoAd({
        adUnitId: config.rewardedVideoId
      })
      
      this.loadedAds.rewardedVideo.onLoad(() => {
        console.log('激励视频广告加载成功')
      })
      
      this.loadedAds.rewardedVideo.onError((err) => {
        console.error('激励视频广告加载失败:', err)
      })
      
      this.loadedAds.interstitial = wx.createInterstitialAd({
        adUnitId: config.interstitialId
      })
      
      this.loadedAds.interstitial.onLoad(() => {
        console.log('插屏广告加载成功')
      })
      
      this.loadedAds.interstitial.onError((err) => {
        console.error('插屏广告加载失败:', err)
      })
      
      this.loadedAds.banner = wx.createBannerAd({
        adUnitId: config.bannerId,
        style: {
          left: 0,
          top: 50,
          width: 320,
          height: 50
        }
      })
      
      this.loadedAds.banner.onLoad(() => {
        console.log('Banner广告加载成功')
      })
      
      this.loadedAds.banner.onError((err) => {
        console.error('Banner广告加载失败:', err)
      })
      
    } catch (e) {
      console.error('初始化微信广告失败:', e)
    }
  }
  
  initDouyinAds() {
    console.log('抖音广告初始化（待实现）')
  }
  
  showRewardedVideo(type, onSuccess, onFail) {
    const dailyLimit = this.getDailyLimit(type)
    const today = this.getToday()
    
    if (this.adCounts.rewardedVideo[type].lastDate !== today) {
      this.adCounts.rewardedVideo[type].daily = 0
      this.adCounts.rewardedVideo[type].lastDate = today
    }
    
    if (this.adCounts.rewardedVideo[type].daily >= dailyLimit) {
      if (onFail) onFail('今日观看次数已达上限')
      return
    }
    
    const ad = this.loadedAds.rewardedVideo
    if (!ad) {
      if (onFail) onFail('广告未初始化')
      return
    }
    
    ad.offClose()
    ad.onClose((res) => {
      if (res && res.isEnded) {
        this.adCounts.rewardedVideo[type].daily++
        this.saveAdCounts()
        
        if (onSuccess) onSuccess()
      } else {
        if (onFail) onFail('广告未完整观看')
      }
    })
    
    ad.show().catch((err) => {
      console.error('显示激励视频广告失败:', err)
      if (onFail) onFail('广告显示失败')
    })
  }
  
  showInterstitial(onSuccess, onFail) {
    const ad = this.loadedAds.interstitial
    if (!ad) {
      if (onFail) onFail('广告未初始化')
      return
    }
    
    ad.show().catch((err) => {
      console.error('显示插屏广告失败:', err)
      if (onFail) onFail('广告显示失败')
    })
    
    this.adCounts.interstitial.daily++
    this.saveAdCounts()
    
    if (onSuccess) onSuccess()
  }
  
  showBanner(show = true) {
    const ad = this.loadedAds.banner
    if (!ad) return
    
    if (show) {
      ad.show()
      this.adCounts.banner.shown = true
    } else {
      ad.hide()
      this.adCounts.banner.shown = false
    }
  }
  
  getDailyLimit(type) {
    const limits = {
      revive: 3,
      strengthen: 2,
      dailyReward: 1
    }
    return limits[type] || 1
  }
  
  getToday() {
    const now = new Date()
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`
  }
  
  canShowRewardedVideo(type) {
    const dailyLimit = this.getDailyLimit(type)
    const today = this.getToday()
    
    if (this.adCounts.rewardedVideo[type].lastDate !== today) {
      return true
    }
    
    return this.adCounts.rewardedVideo[type].daily < dailyLimit
  }
  
  getRemainingViews(type) {
    const dailyLimit = this.getDailyLimit(type)
    const today = this.getToday()
    
    if (this.adCounts.rewardedVideo[type].lastDate !== today) {
      return dailyLimit
    }
    
    return Math.max(0, dailyLimit - this.adCounts.rewardedVideo[type].daily)
  }
  
  getAdStats() {
    return {
      platform: this.platform,
      rewardedVideo: {
        revive: {
          remaining: this.getRemainingViews('revive'),
          total: this.getDailyLimit('revive')
        },
        strengthen: {
          remaining: this.getRemainingViews('strengthen'),
          total: this.getDailyLimit('strengthen')
        },
        dailyReward: {
          remaining: this.getRemainingViews('dailyReward'),
          total: this.getDailyLimit('dailyReward')
        }
      },
      bannerShown: this.adCounts.banner.shown
    }
  }
  
  destroy() {
    if (this.loadedAds.rewardedVideo) {
      this.loadedAds.rewardedVideo.destroy()
    }
    if (this.loadedAds.banner) {
      this.loadedAds.banner.destroy()
    }
    this.saveAdCounts()
  }
}

module.exports = AdManager
