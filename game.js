const GameConfig = require('./config/game-config')
const GameState = require('./models/game-state')
const StarGenerator = require('./systems/star-generator')
const StarMovement = require('./systems/star-movement')
const GravitySystem = require('./systems/gravity-system')
const CollisionSystem = require('./physics/collision')
const Boundary = require('./physics/boundary')
const ScoreSystem = require('./systems/score-system')
const ComboSystem = require('./systems/combo-system')
const DifficultySystem = require('./systems/difficulty-system')
const CooldownSystem = require('./systems/cooldown-system')
const CanvasRenderer = require('./renderers/canvas-renderer')
const GameLoop = require('./core/game-loop')
const InputHandler = require('./systems/input-handler')
const RippleEffect = require('./effects/ripple-effect')
const ExplosionEffect = require('./effects/explosion-effect')
const ReviveSystem = require('./ad/revive-system')
const StrengthenSystem = require('./ad/strengthen-system')
const DailyRewardSystem = require('./ad/daily-reward')
const InterstitialManager = require('./ad/interstitial-manager')
const BannerManager = require('./ad/banner-manager')

class Game {
  constructor(canvas) {
    this.canvas = canvas
    this.state = { ...GameState }
    
    this.generator = new StarGenerator()
    this.movement = new StarMovement()
    this.gravity = new GravitySystem()
    this.collision = new CollisionSystem()
    this.boundary = new Boundary()
    this.scoreSystem = new ScoreSystem()
    this.combo = new ComboSystem()
    this.difficulty = new DifficultySystem()
    this.cooldown = new CooldownSystem()
    this.renderer = new CanvasRenderer(canvas)
    
    this.reviveSystem = new ReviveSystem(this)
    this.strengthenSystem = new StrengthenSystem(this)
    this.dailyRewardSystem = new DailyRewardSystem(this)
    this.interstitialManager = new InterstitialManager(this)
    this.bannerManager = new BannerManager(this)
    
    this.effects = []
    this.lastStarGeneration = 0
    
    this.init()
  }
  
  init() {
    this.state.stars = this.generator.generateStars(GameConfig.star.initialCount)
    this.state.timeLeft = GameConfig.timer.initialTime
    this.state.level = 1
    
    this.setupInput()
    this.setupGameLoop()
    this.startTimer()
    
    console.log('游戏初始化完成')
  }
  
  setupInput() {
    this.input = new InputHandler(this.canvas, {
      onTap: (x, y) => this.handleTap(x, y),
      onClick: (x, y) => this.handleClick(x, y)
    })
  }
  
  setupGameLoop() {
    this.gameLoop = new GameLoop(
      (deltaTime) => this.update(deltaTime),
      () => this.render()
    )
    
    this.gameLoop.start()
  }
  
  startTimer() {
    this.state.timerId = setInterval(() => {
      if (!this.state.isPaused && !this.state.isGameOver) {
        this.state.timeLeft--
        
        if (this.state.timeLeft <= 0) {
          this.gameOver()
        }
      }
    }, 1000)
  }
  
  handleTap(x, y) {
    if (this.state.isGameOver) {
      this.restart()
      return
    }
    
    if (this.state.isPaused) {
      this.resume()
      return
    }
    
    this.createGravityField(x, y, 'normal')
  }
  
  handleClick(x, y) {
    if (!this.state.isPaused && !this.state.isGameOver) {
      this.createGravityField(x, y, 'normal')
    }
  }
  
  createGravityField(x, y, type) {
    if (this.cooldown.isOnCooldown(type)) {
      console.log(`${type}引力场在冷却中`)
      return
    }
    
    const field = this.gravity.createGravityField(x, y, type)
    if (field) {
      this.cooldown.startCooldown(type)
      this.effects.push(new RippleEffect(x, y, type))
      console.log(`创建${type}引力场于(${x}, ${y})`)
    }
  }
  
  update(deltaTime) {
    if (this.state.isPaused || this.state.isGameOver) {
      return
    }
    
    this.gravity.update()
    this.cooldown.update()
    this.combo.update()
    
    this.gravity.applyGravity(this.state.stars)
    this.movement.update(this.state.stars, deltaTime)
    this.boundary.constrainAll(this.state.stars)
    
    this.handleCollisions()
    this.generateStars(deltaTime)
    this.updateEffects()
    this.updateDifficulty()
  }
  
  handleCollisions() {
    const collisions = this.collision.detectCollisions(this.state.stars)
    
    collisions.forEach(collision => {
      const { starA, starB } = collision
      const isEliminated = this.collision.handleCollision(starA, starB)
      
      if (isEliminated) {
        this.handleElimination(starA, starB)
      }
    })
    
    this.state.stars = this.state.stars.filter(star => !star.isMarkedForRemoval)
  }
  
  handleElimination(starA, starB) {
    this.effects.push(new ExplosionEffect(starA.x, starA.y, starA.color))
    this.effects.push(new ExplosionEffect(starB.x, starB.y, starB.color))
    
    this.combo.addElimination(GameConfig.score.eliminationPoints)
    const multiplier = this.combo.getComboMultiplier()
    const score = this.scoreSystem.addScore(
      GameConfig.score.eliminationPoints,
      multiplier
    )
    
    this.scoreSystem.addElimination()
    this.state.timeLeft += GameConfig.timer.eliminationBonus
    this.state.eliminations++
    
    console.log(`消除：+${score}分，时间+${GameConfig.timer.eliminationBonus}秒`)
  }
  
  generateStars(deltaTime) {
    const now = Date.now()
    const maxStars = this.difficulty.getMaxStars()
    const spawnInterval = this.difficulty.getSpawnInterval()
    
    if (this.state.stars.length < maxStars && 
        now - this.lastStarGeneration > spawnInterval) {
      
      const newStar = this.generator.generateOneStar(
        this.state.stars,
        maxStars
      )
      
      if (newStar) {
        this.state.stars.push(newStar)
        this.lastStarGeneration = now
      }
    }
  }
  
  updateEffects() {
    this.effects = this.effects.filter(effect => {
      if (effect.update) {
        return effect.update()
      }
      return effect.isAlive ? effect.isAlive() : true
    })
  }
  
  updateDifficulty() {
    const newLevel = this.difficulty.updateLevel(this.scoreSystem.getScore())
    if (newLevel !== this.state.level) {
      this.state.level = newLevel
      console.log(`升级到等级${newLevel}`)
    }
  }
  
  render() {
    const gameData = {
      stars: this.state.stars,
      gravityFields: this.gravity.getActiveFields(),
      effects: this.effects,
      boundary: this.boundary,
      status: {
        score: this.scoreSystem.getScore(),
        highScore: this.scoreSystem.getHighScore(),
        timeLeft: this.state.timeLeft,
        eliminations: this.scoreSystem.getEliminations()
      },
      comboStats: {
        ...this.combo.getStats(),
        color: this.combo.getComboColor()
      }
    }
    
    this.renderer.render(gameData)
  }
  
  pause() {
    this.state.isPaused = true
    this.gameLoop.pause()
  }
  
  resume() {
    this.state.isPaused = false
    this.gameLoop.resume()
  }
  
  gameOver() {
    this.state.isGameOver = true
    this.gameLoop.stop()
    clearInterval(this.state.timerId)
    
    console.log('游戏结束')
    console.log(`最终得分: ${this.scoreSystem.getScore()}`)
    console.log(`消除数量: ${this.scoreSystem.getEliminations()}`)
    console.log(`最高分: ${this.scoreSystem.getHighScore()}`)
  }
  
  restart() {
    this.scoreSystem.reset()
    this.combo.reset()
    this.difficulty.reset()
    this.effects = []
    this.state.stars = this.generator.generateStars(GameConfig.star.initialCount)
    this.state.timeLeft = GameConfig.timer.initialTime
    this.state.level = 1
    this.state.isGameOver = false
    this.state.isPaused = false
    
    this.startTimer()
    this.gameLoop.start()
    
    console.log('游戏重新开始')
  }
  
  destroy() {
    this.gameLoop.stop()
    clearInterval(this.state.timerId)
    this.input.destroy()
    this.reviveSystem.destroy()
    this.strengthenSystem.destroy()
    this.dailyRewardSystem.destroy()
    this.interstitialManager.destroy()
    this.bannerManager.destroy()
  }
}

module.exports = Game
