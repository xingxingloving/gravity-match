const AdManager = require('./ad-manager')

class DailyRewardSystem {
  constructor(game) {
    this.game = game
    this.adManager = new AdManager()
    this.rewards = this.generateRewards()
    this.checkInData = this.loadCheckInData()
  }
  
  generateRewards() {
    return [
      { day: 1, reward: 100, type: 'score' },
      { day: 2, reward: 200, type: 'score' },
      { day: 3, reward: 300, type: 'score' },
      { day: 4, reward: 400, type: 'score' },
      { day: 5, reward: 500, type: 'score' },
      { day: 6, reward: 600, type: 'score' },
      { day: 7, reward: 1000, type: 'blackhole' }
    ]
  }
  
  loadCheckInData() {
    try {
      const saved = wx.getStorageSync('gravity_match_check_in')
      return saved || this.getDefaultCheckInData()
    } catch (e) {
      console.error('Failed to load check-in data:', e)
      return this.getDefaultCheckInData()
    }
  }
  
  getDefaultCheckInData() {
    return {
      lastCheckInDate: null,
      consecutiveDays: 0,
      totalCheckIns: 0,
      claimedDays: []
    }
  }
  
  saveCheckInData() {
    try {
      wx.setStorageSync('gravity_match_check_in', this.checkInData)
    } catch (e) {
      console.error('Failed to save check-in data:', e)
    }
  }
  
  getToday() {
    const now = new Date()
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`
  }
  
  canCheckIn() {
    const today = this.getToday()
    
    if (this.checkInData.lastCheckInDate === today) {
      return { canCheckIn: false, reason: '今日已签到' }
    }
    
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayStr = `${yesterday.getFullYear()}-${yesterday.getMonth() + 1}-${yesterday.getDate()}`
    
    if (this.checkInData.lastCheckInDate !== yesterdayStr) {
      return { canCheckIn: true, isConsecutive: false }
    }
    
    return { canCheckIn: true, isConsecutive: true }
  }
  
  requestCheckIn(onSuccess, onFail) {
    const canCheckIn = this.canCheckIn()
    
    if (!canCheckIn.canCheckIn) {
      if (onFail) onFail(canCheckIn.reason)
      return
    }
    
    this.adManager.showRewardedVideo(
      'dailyReward',
      () => {
        this.executeCheckIn(canCheckIn.isConsecutive)
        if (onSuccess) onSuccess(this.getCurrentReward())
      },
      (error) => {
        if (onFail) onFail(error)
      }
    )
  }
  
  executeCheckIn(isConsecutive) {
    const today = this.getToday()
    
    if (isConsecutive) {
      this.checkInData.consecutiveDays++
    } else {
      this.checkInData.consecutiveDays = 1
    }
    
    this.checkInData.totalCheckIns++
    this.checkInData.lastCheckInDate = today
    
    const dayIndex = (this.checkInData.consecutiveDays - 1) % 7
    this.checkInData.claimedDays.push(dayIndex)
    
    this.saveCheckInData()
    
    this.giveReward(this.rewards[dayIndex])
    
    console.log(`签到成功！连续${this.checkInData.consecutiveDays}天`)
  }
  
  giveReward(reward) {
    if (reward.type === 'score') {
      this.game.scoreSystem.addScore(reward.reward)
      console.log(`获得${reward.reward}分奖励`)
    } else if (reward.type === 'blackhole') {
      this.game.specialItem = 'blackhole'
      console.log('获得黑洞场道具')
    }
  }
  
  getCurrentReward() {
    const dayIndex = (this.checkInData.consecutiveDays) % 7
    return this.rewards[dayIndex]
  }
  
  getNextReward() {
    const nextDay = this.checkInData.consecutiveDays + 1
    const dayIndex = (nextDay - 1) % 7
    return this.rewards[dayIndex]
  }
  
  getCheckInInfo() {
    const canCheckIn = this.canCheckIn()
    const today = this.getToday()
    const hasCheckedIn = this.checkInData.lastCheckInDate === today
    
    return {
      canCheckIn: canCheckIn.canCheckIn,
      hasCheckedIn,
      consecutiveDays: this.checkInData.consecutiveDays,
      totalCheckIns: this.checkInData.totalCheckIns,
      currentReward: this.getCurrentReward(),
      nextReward: this.getNextReward(),
      allRewards: this.rewards,
      claimedDays: this.checkInData.claimedDays
    }
  }
  
  reset() {
    this.checkInData = this.getDefaultCheckInData()
    this.saveCheckInData()
  }
  
  destroy() {
    this.adManager.destroy()
  }
}

module.exports = DailyRewardSystem
