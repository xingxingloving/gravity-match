const AdManager = require('./ad-manager')

class BannerManager {
  constructor(game) {
    this.game = game
    this.adManager = new AdManager()
    this.isShown = false
    this.showOnGameOver = true
  }
  
  show() {
    if (this.isShown) return
    
    this.adManager.showBanner(true)
    this.isShown = true
    
    console.log('Banner广告显示')
  }
  
  hide() {
    if (!this.isShown) return
    
    this.adManager.showBanner(false)
    this.isShown = false
    
    console.log('Banner广告隐藏')
  }
  
  showAtGameOver() {
    if (!this.showOnGameOver) return
    
    setTimeout(() => {
      this.show()
    }, 1500)
  }
  
  hideAtGameStart() {
    this.hide()
  }
  
  toggle() {
    if (this.isShown) {
      this.hide()
    } else {
      this.show()
    }
  }
  
  setIsShown(shown) {
    this.isShown = shown
  }
  
  getStats() {
    return {
      isShown: this.isShown,
      showOnGameOver: this.showOnGameOver
    }
  }
  
  destroy() {
    this.hide()
    this.adManager.destroy()
  }
}

module.exports = BannerManager
