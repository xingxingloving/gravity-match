const IntegrationTest = {
  results: [],
  
  runAllTests(game) {
    console.log('开始集成测试...')
    this.results = []
    
    this.testGameInitialization(game)
    this.testStarGeneration(game)
    this.testGravitySystem(game)
    this.testCollisionDetection(game)
    this.testElimination(game)
    this.testComboSystem(game)
    this.testScoringSystem(game)
    this.testDifficultyProgression(game)
    this.testTimerSystem(game)
    this.testGameOver(game)
    this.testRestart(game)
    this.testAdSystems(game)
    
    this.generateReport()
  },
  
  testGameInitialization(game) {
    const testName = '游戏初始化'
    const result = {
      name: testName,
      passed: false,
      details: []
    }
    
    try {
      result.details.push({
        check: '检查游戏状态初始化',
        passed: game.gameState.score === 0,
        expected: 'score === 0',
        actual: `score === ${game.gameState.score}`
      })
      
      result.details.push({
        check: '检查时间初始化',
        passed: game.gameState.timeLeft === 60,
        expected: 'timeLeft === 60',
        actual: `timeLeft === ${game.gameState.timeLeft}`
      })
      
      result.details.push({
        check: '检查游戏结束状态',
        passed: !game.gameState.isGameOver,
        expected: 'isGameOver === false',
        actual: `isGameOver === ${game.gameState.isGameOver}`
      })
      
      result.details.push({
        check: '检查暂停状态',
        passed: !game.gameState.isPaused,
        expected: 'isPaused === false',
        actual: `isPaused === ${game.gameState.isPaused}`
      })
      
      result.passed = result.details.every(d => d.passed)
    } catch (error) {
      result.details.push({
        check: '异常处理',
        passed: false,
        expected: '无异常',
        actual: error.message
      })
    }
    
    this.results.push(result)
    console.log(`${testName}: ${result.passed ? '通过' : '失败'}`)
  },
  
  testStarGeneration(game) {
    const testName = '星体生成'
    const result = {
      name: testName,
      passed: false,
      details: []
    }
    
    try {
      game.starGenerator.generateStars(5)
      
      result.details.push({
        check: '星体数量正确',
        passed: game.gameState.stars.length === 5,
        expected: 'stars.length === 5',
        actual: `stars.length === ${game.gameState.stars.length}`
      })
      
      result.details.push({
        check: '星体位置在游戏区域内',
        passed: game.gameState.stars.every(star => {
          const dist = Math.sqrt(
            Math.pow(star.x - GameConfig.gameArea.centerX, 2) +
            Math.pow(star.y - GameConfig.gameArea.centerY, 2)
          )
          return dist < GameConfig.gameArea.radius
        }),
        expected: '所有星体在游戏区域内',
        actual: `${game.gameState.stars.filter(star => {
          const dist = Math.sqrt(
            Math.pow(star.x - GameConfig.gameArea.centerX, 2) +
            Math.pow(star.y - GameConfig.gameArea.centerY, 2)
          )
          return dist < GameConfig.gameArea.radius
        }).length}/${game.gameState.stars.length} 星体在区域内`
      })
      
      result.details.push({
        check: '星体颜色有效',
        passed: game.gameState.stars.every(star => 
          GameConfig.star.colors.includes(star.color)
        ),
        expected: '所有星体颜色在配置中',
        actual: `${game.gameState.stars.filter(star => 
          GameConfig.star.colors.includes(star.color)
        ).length}/${game.gameState.stars.length} 星体颜色有效`
      })
      
      result.passed = result.details.every(d => d.passed)
    } catch (error) {
      result.details.push({
        check: '异常处理',
        passed: false,
        expected: '无异常',
        actual: error.message
      })
    }
    
    this.results.push(result)
    console.log(`${testName}: ${result.passed ? '通过' : '失败'}`)
  },
  
  testGravitySystem(game) {
    const testName = '引力场系统'
    const result = {
      name: testName,
      passed: false,
      details: []
    }
    
    try {
      const testStar = new Star(1, 100, 100, 10, GameConfig.star.colors[0])
      game.gameState.stars.push(testStar)
      
      game.inputHandler.handleTouch(250, 250)
      
      result.details.push({
        check: '引力场创建成功',
        passed: game.gameState.gravityCenter !== null,
        expected: 'gravityCenter !== null',
        actual: `gravityCenter === ${game.gameState.gravityCenter ? '存在' : '不存在'}`
      })
      
      result.details.push({
        check: '引力场位置正确',
        passed: game.gameState.gravityCenter.x === 250 && 
                 game.gameState.gravityCenter.y === 250,
        expected: 'gravityCenter at (250, 250)',
        actual: `gravityCenter at (${game.gameState.gravityCenter?.x}, ${game.gameState.gravityCenter?.y})`
      })
      
      result.details.push({
        check: '冷却系统工作正常',
        passed: game.cooldownSystem.canUseGravityField('normal'),
        expected: '冷却完成后可以使用',
        actual: game.cooldownSystem.canUseGravityField('normal') ? '可以使用' : '冷却中'
      })
      
      result.passed = result.details.every(d => d.passed)
    } catch (error) {
      result.details.push({
        check: '异常处理',
        passed: false,
        expected: '无异常',
        actual: error.message
      })
    }
    
    this.results.push(result)
    console.log(`${testName}: ${result.passed ? '通过' : '失败'}`)
  },
  
  testCollisionDetection(game) {
    const testName = '碰撞检测'
    const result = {
      name: testName,
      passed: false,
      details: []
    }
    
    try {
      game.gameState.stars = []
      
      const star1 = new Star(1, 250, 250, 10, GameConfig.star.colors[0])
      const star2 = new Star(2, 270, 250, 10, GameConfig.star.colors[0])
      const star3 = new Star(3, 200, 250, 10, GameConfig.star.colors[1])
      
      game.gameState.stars.push(star1, star2, star3)
      
      const collisions = game.collision.detectCollisions(game.gameState.stars)
      
      result.details.push({
        check: '检测到碰撞',
        passed: collisions.length > 0,
        expected: '检测到碰撞',
        actual: `检测到 ${collisions.length} 次碰撞`
      })
      
      result.details.push({
        check: '同色碰撞标记消除',
        passed: collisions.some(c => 
          (c.starA.color === c.starB.color) && c.shouldEliminate
        ),
        expected: '同色星体标记为消除',
        actual: collisions.some(c => 
          (c.starA.color === c.starB.color) && c.shouldEliminate
        ) ? '正确标记' : '未标记'
      })
      
      result.details.push({
        check: '异色碰撞标记弹开',
        passed: collisions.some(c => 
          (c.starA.color !== c.starB.color) && !c.shouldEliminate
        ),
        expected: '异色星体标记为弹开',
        actual: collisions.some(c => 
          (c.starA.color !== c.starB.color) && !c.shouldEliminate
        ) ? '正确标记' : '未标记'
      })
      
      result.passed = result.details.every(d => d.passed)
    } catch (error) {
      result.details.push({
        check: '异常处理',
        passed: false,
        expected: '无异常',
        actual: error.message
      })
    }
    
    this.results.push(result)
    console.log(`${testName}: ${result.passed ? '通过' : '失败'}`)
  },
  
  testElimination(game) {
    const testName = '星体消除'
    const result = {
      name: testName,
      passed: false,
      details: []
    }
    
    try {
      const initialCount = game.gameState.stars.length
      
      game.gameState.stars = []
      const star1 = new Star(1, 250, 250, 10, GameConfig.star.colors[0])
      const star2 = new Star(2, 260, 250, 10, GameConfig.star.colors[0])
      
      star1.isMarkedForRemoval = true
      star2.isMarkedForRemoval = true
      
      game.gameState.stars.push(star1, star2)
      
      game.gameState.stars = game.gameState.stars.filter(s => !s.isMarkedForRemoval)
      
      result.details.push({
        check: '消除标记的星体',
        passed: game.gameState.stars.length === 0,
        expected: '所有标记星体被移除',
        actual: `移除后剩余 ${game.gameState.stars.length} 个星体`
      })
      
      result.details.push({
        check: '消除效果触发',
        passed: game.gameState.effects.length > 0,
        expected: '有消除效果',
        actual: `当前效果数量: ${game.gameState.effects.length}`
      })
      
      result.passed = result.details.every(d => d.passed)
    } catch (error) {
      result.details.push({
        check: '异常处理',
        passed: false,
        expected: '无异常',
        actual: error.message
      })
    }
    
    this.results.push(result)
    console.log(`${testName}: ${result.passed ? '通过' : '失败'}`)
  },
  
  testComboSystem(game) {
    const testName = '连击系统'
    const result = {
      name: testName,
      passed: false,
      details: []
    }
    
    try {
      game.comboSystem.recordElimination()
      const firstMultiplier = game.comboSystem.getMultiplier()
      
      game.comboSystem.recordElimination()
      const secondMultiplier = game.comboSystem.getMultiplier()
      
      result.details.push({
        check: '连击增加',
        passed: game.comboSystem.comboCount === 2,
        expected: 'comboCount === 2',
        actual: `comboCount === ${game.comboSystem.comboCount}`
      })
      
      result.details.push({
        check: '倍率增加',
        passed: secondMultiplier > firstMultiplier,
        expected: '倍率随连击增加',
        actual: `倍率从 ${firstMultiplier}x 增加到 ${secondMultiplier}x`
      })
      
      game.comboSystem.reset()
      result.details.push({
        check: '连击重置',
        passed: game.comboSystem.comboCount === 0,
        expected: 'comboCount === 0',
        actual: `comboCount === ${game.comboSystem.comboCount}`
      })
      
      result.passed = result.details.every(d => d.passed)
    } catch (error) {
      result.details.push({
        check: '异常处理',
        passed: false,
        expected: '无异常',
        actual: error.message
      })
    }
    
    this.results.push(result)
    console.log(`${testName}: ${result.passed ? '通过' : '失败'}`)
  },
  
  testScoringSystem(game) {
    const testName = '计分系统'
    const result = {
      name: testName,
      passed: false,
      details: []
    }
    
    try {
      const initialScore = game.gameState.score
      game.scoreSystem.addScore(100, 2)
      
      result.details.push({
        check: '分数正确增加',
        passed: game.gameState.score > initialScore,
        expected: 'score > initialScore',
        actual: `分数从 ${initialScore} 增加到 ${game.gameState.score}`
      })
      
      result.details.push({
        check: '最高分更新',
        passed: game.scoreSystem.getHighScore() >= game.gameState.score,
        expected: 'highScore >= score',
        actual: `highScore: ${game.scoreSystem.getHighScore()}, score: ${game.gameState.score}`
      })
      
      result.passed = result.details.every(d => d.passed)
    } catch (error) {
      result.details.push({
        check: '异常处理',
        passed: false,
        expected: '无异常',
        actual: error.message
      })
    }
    
    this.results.push(result)
    console.log(`${testName}: ${result.passed ? '通过' : '失败'}`)
  },
  
  testDifficultyProgression(game) {
    const testName = '难度递进'
    const result = {
      name: testName,
      passed: false,
      details: []
    }
    
    try {
      game.gameState.score = 500
      game.difficultySystem.updateDifficulty()
      
      result.details.push({
        check: '难度等级更新',
        passed: game.difficultySystem.getCurrentLevel() > 1,
        expected: 'level > 1',
        actual: `当前等级: ${game.difficultySystem.getCurrentLevel()}`
      })
      
      const levelConfig = game.difficultySystem.getCurrentLevelConfig()
      result.details.push({
        check: '难度配置加载',
        passed: levelConfig !== null,
        expected: 'levelConfig !== null',
        actual: levelConfig ? '配置加载成功' : '配置为空'
      })
      
      result.passed = result.details.every(d => d.passed)
    } catch (error) {
      result.details.push({
        check: '异常处理',
        passed: false,
        expected: '无异常',
        actual: error.message
      })
    }
    
    this.results.push(result)
    console.log(`${testName}: ${result.passed ? '通过' : '失败'}`)
  },
  
  testTimerSystem(game) {
    const testName = '计时系统'
    const result = {
      name: testName,
      passed: false,
      details: []
    }
    
    try {
      const initialTime = game.gameState.timeLeft
      
      game.scoreSystem.addTimeBonus(2)
      
      result.details.push({
        check: '时间奖励生效',
        passed: game.gameState.timeLeft === initialTime + 2,
        expected: `timeLeft === ${initialTime + 2}`,
        actual: `timeLeft === ${game.gameState.timeLeft}`
      })
      
      result.details.push({
        check: '时间警告状态',
        passed: game.gameState.timeLeft > 0,
        expected: 'timeLeft > 0',
        actual: `timeLeft === ${game.gameState.timeLeft}`
      })
      
      result.passed = result.details.every(d => d.passed)
    } catch (error) {
      result.details.push({
        check: '异常处理',
        passed: false,
        expected: '无异常',
        actual: error.message
      })
    }
    
    this.results.push(result)
    console.log(`${testName}: ${result.passed ? '通过' : '失败'}`)
  },
  
  testGameOver(game) {
    const testName = '游戏结束'
    const result = {
      name: testName,
      passed: false,
      details: []
    }
    
    try {
      game.gameState.timeLeft = 0
      game.update(16.67)
      
      result.details.push({
        check: '游戏结束状态',
        passed: game.gameState.isGameOver,
        expected: 'isGameOver === true',
        actual: `isGameOver === ${game.gameState.isGameOver}`
      })
      
      result.details.push({
        check: '游戏循环停止',
        passed: !game.gameLoop.isRunning,
        expected: 'isRunning === false',
        actual: `isRunning === ${game.gameLoop.isRunning}`
      })
      
      result.passed = result.details.every(d => d.passed)
    } catch (error) {
      result.details.push({
        check: '异常处理',
        passed: false,
        expected: '无异常',
        actual: error.message
      })
    }
    
    this.results.push(result)
    console.log(`${testName}: ${result.passed ? '通过' : '失败'}`)
  },
  
  testRestart(game) {
    const testName = '游戏重启'
    const result = {
      name: testName,
      passed: false,
      details: []
    }
    
    try {
      game.restart()
      
      result.details.push({
        check: '分数重置',
        passed: game.gameState.score === 0,
        expected: 'score === 0',
        actual: `score === ${game.gameState.score}`
      })
      
      result.details.push({
        check: '时间重置',
        passed: game.gameState.timeLeft === 60,
        expected: 'timeLeft === 60',
        actual: `timeLeft === ${game.gameState.timeLeft}`
      })
      
      result.details.push({
        check: '游戏结束状态重置',
        passed: !game.gameState.isGameOver,
        expected: 'isGameOver === false',
        actual: `isGameOver === ${game.gameState.isGameOver}`
      })
      
      result.details.push({
        check: '游戏循环重启',
        passed: game.gameLoop.isRunning,
        expected: 'isRunning === true',
        actual: `isRunning === ${game.gameLoop.isRunning}`
      })
      
      result.passed = result.details.every(d => d.passed)
    } catch (error) {
      result.details.push({
        check: '异常处理',
        passed: false,
        expected: '无异常',
        actual: error.message
      })
    }
    
    this.results.push(result)
    console.log(`${testName}: ${result.passed ? '通过' : '失败'}`)
  },
  
  testAdSystems(game) {
    const testName = '广告系统'
    const result = {
      name: testName,
      passed: false,
      details: []
    }
    
    try {
      result.details.push({
        check: '复活系统初始化',
        passed: game.reviveSystem !== null,
        expected: 'reviveSystem !== null',
        actual: `reviveSystem === ${game.reviveSystem ? '已初始化' : '未初始化'}`
      })
      
      result.details.push({
        check: '强化系统初始化',
        passed: game.strengthenSystem !== null,
        expected: 'strengthenSystem !== null',
        actual: `strengthenSystem === ${game.strengthenSystem ? '已初始化' : '未初始化'}`
      })
      
      result.details.push({
        check: '每日奖励系统初始化',
        passed: game.dailyRewardSystem !== null,
        expected: 'dailyRewardSystem !== null',
        actual: `dailyRewardSystem === ${game.dailyRewardSystem ? '已初始化' : '未初始化'}`
      })
      
      result.details.push({
        check: '插屏广告管理器初始化',
        passed: game.interstitialManager !== null,
        expected: 'interstitialManager !== null',
        actual: `interstitialManager === ${game.interstitialManager ? '已初始化' : '未初始化'}`
      })
      
      result.details.push({
        check: 'Banner广告管理器初始化',
        passed: game.bannerManager !== null,
        expected: 'bannerManager !== null',
        actual: `bannerManager === ${game.bannerManager ? '已初始化' : '未初始化'}`
      })
      
      result.passed = result.details.every(d => d.passed)
    } catch (error) {
      result.details.push({
        check: '异常处理',
        passed: false,
        expected: '无异常',
        actual: error.message
      })
    }
    
    this.results.push(result)
    console.log(`${testName}: ${result.passed ? '通过' : '失败'}`)
  },
  
  generateReport() {
    console.log('\n===== 集成测试报告 =====')
    
    const passedCount = this.results.filter(r => r.passed).length
    const totalCount = this.results.length
    
    console.log(`总计: ${totalCount} 个测试`)
    console.log(`通过: ${passedCount} 个`)
    console.log(`失败: ${totalCount - passedCount} 个`)
    console.log(`通过率: ${((passedCount / totalCount) * 100).toFixed(1)}%`)
    
    console.log('\n详细结果:')
    this.results.forEach(result => {
      console.log(`\n${result.name}: ${result.passed ? '✅ 通过' : '❌ 失败'}`)
      
      if (!result.passed) {
        result.details.forEach(detail => {
          if (!detail.passed) {
            console.log(`  - ${detail.check}`)
            console.log(`    预期: ${detail.expected}`)
            console.log(`    实际: ${detail.actual}`)
          }
        })
      }
    })
    
    console.log('\n=====================\n')
    
    return {
      total: totalCount,
      passed: passedCount,
      failed: totalCount - passedCount,
      passRate: (passedCount / totalCount) * 100,
      results: this.results
    }
  }
}

module.exports = IntegrationTest
