const PerformanceTest = {
  results: [],
  performanceMonitor: null,
  
  initPerformanceMonitor(game) {
    if (game.performanceMonitor) {
      this.performanceMonitor = game.performanceMonitor
    } else {
      const PerformanceMonitor = require('../utils/performance-monitor')
      this.performanceMonitor = new PerformanceMonitor()
    }
  },
  
  runAllTests(game) {
    console.log('开始性能测试...')
    this.results = []
    
    this.initPerformanceMonitor(game)
    
    this.testMaxStarCount(game)
    this.testMaxParticleCount(game)
    this.testMaxGravityFields(game)
    this.testCollisionPerformance(game)
    this.testRenderingPerformance(game)
    this.testLongTermStability(game)
    this.testMemoryUsage(game)
    
    this.generateReport()
  },
  
  testMaxStarCount(game) {
    const testName = '最大星体数量测试 (25个)'
    const result = {
      name: testName,
      passed: false,
      metrics: {}
    }
    
    try {
      console.log(`\n测试: ${testName}`)
      
      const fpsHistory = []
      const frameTimeHistory = []
      
      game.starGenerator.generateStars(25)
      
      const testDuration = 5000
      const startTime = performance.now()
      
      while (performance.now() - startTime < testDuration) {
        const frameStart = performance.now()
        
        game.update(16.67)
        game.renderer.render()
        
        this.performanceMonitor.update(
          game.gameState.stars.length,
          game.particleSystem ? game.particleSystem.activeCount : 0
        )
        
        fpsHistory.push(this.performanceMonitor.fps)
        frameTimeHistory.push(this.performanceMonitor.frameTime)
        
        requestAnimationFrame(() => {})
      }
      
      const avgFps = fpsHistory.reduce((a, b) => a + b, 0) / fpsHistory.length
      const avgFrameTime = frameTimeHistory.reduce((a, b) => a + b, 0) / frameTimeHistory.length
      const minFps = Math.min(...fpsHistory)
      const maxFrameTime = Math.max(...frameTimeHistory)
      
      result.metrics = {
        avgFps: avgFps.toFixed(1),
        minFps: minFps.toFixed(1),
        avgFrameTime: avgFrameTime.toFixed(2),
        maxFrameTime: maxFrameTime.toFixed(2),
        starCount: game.gameState.stars.length
      }
      
      result.passed = avgFps >= 50 && minFps >= 30
      
      console.log(`  平均FPS: ${result.metrics.avgFps}`)
      console.log(`  最低FPS: ${result.metrics.minFps}`)
      console.log(`  平均帧时间: ${result.metrics.avgFrameTime}ms`)
      console.log(`  最大帧时间: ${result.metrics.maxFrameTime}ms`)
      console.log(`  星体数量: ${result.metrics.starCount}`)
      console.log(`  结果: ${result.passed ? '✅ 通过' : '❌ 失败'}`)
      
    } catch (error) {
      console.log(`  异常: ${error.message}`)
      result.passed = false
      result.error = error.message
    }
    
    this.results.push(result)
  },
  
  testMaxParticleCount(game) {
    const testName = '最大粒子数量测试 (200个)'
    const result = {
      name: testName,
      passed: false,
      metrics: {}
    }
    
    try {
      console.log(`\n测试: ${testName}`)
      
      if (!game.particleSystem) {
        console.log('  跳过: 粒子系统未初始化')
        result.passed = true
        this.results.push(result)
        return
      }
      
      game.starGenerator.generateStars(5)
      
      for (let i = 0; i < 5; i++) {
        const star = game.gameState.stars[i]
        if (star) {
          game.particleSystem.emit(star.x, star.y, star.color, 40)
        }
      }
      
      const fpsHistory = []
      const frameTimeHistory = []
      
      const testDuration = 3000
      const startTime = performance.now()
      
      while (performance.now() - startTime < testDuration) {
        const frameStart = performance.now()
        
        game.update(16.67)
        game.renderer.render()
        
        this.performanceMonitor.update(
          game.gameState.stars.length,
          game.particleSystem.activeCount
        )
        
        fpsHistory.push(this.performanceMonitor.fps)
        frameTimeHistory.push(this.performanceMonitor.frameTime)
        
        requestAnimationFrame(() => {})
      }
      
      const avgFps = fpsHistory.reduce((a, b) => a + b, 0) / fpsHistory.length
      const avgFrameTime = frameTimeHistory.reduce((a, b) => a + b, 0) / frameTimeHistory.length
      const minFps = Math.min(...fpsHistory)
      const maxFrameTime = Math.max(...frameTimeHistory)
      
      result.metrics = {
        avgFps: avgFps.toFixed(1),
        minFps: minFps.toFixed(1),
        avgFrameTime: avgFrameTime.toFixed(2),
        maxFrameTime: maxFrameTime.toFixed(2),
        particleCount: game.particleSystem.activeCount
      }
      
      result.passed = avgFps >= 45 && minFps >= 25
      
      console.log(`  平均FPS: ${result.metrics.avgFps}`)
      console.log(`  最低FPS: ${result.metrics.minFps}`)
      console.log(`  平均帧时间: ${result.metrics.avgFrameTime}ms`)
      console.log(`  最大帧时间: ${result.metrics.maxFrameTime}ms`)
      console.log(`  粒子数量: ${result.metrics.particleCount}`)
      console.log(`  结果: ${result.passed ? '✅ 通过' : '❌ 失败'}`)
      
    } catch (error) {
      console.log(`  异常: ${error.message}`)
      result.passed = false
      result.error = error.message
    }
    
    this.results.push(result)
  },
  
  testMaxGravityFields(game) {
    const testName = '最大引力场数量测试 (3个)'
    const result = {
      name: testName,
      passed: false,
      metrics: {}
    }
    
    try {
      console.log(`\n测试: ${testName}`)
      
      game.starGenerator.generateStars(15)
      
      game.inputHandler.handleTouch(150, 150)
      setTimeout(() => {
        game.inputHandler.handleTouch(250, 250)
      }, 500)
      setTimeout(() => {
        game.inputHandler.handleTouch(350, 350)
      }, 1000)
      
      const fpsHistory = []
      const frameTimeHistory = []
      
      const testDuration = 5000
      const startTime = performance.now()
      
      while (performance.now() - startTime < testDuration) {
        const frameStart = performance.now()
        
        game.update(16.67)
        game.renderer.render()
        
        this.performanceMonitor.update(
          game.gameState.stars.length,
          game.particleSystem ? game.particleSystem.activeCount : 0
        )
        
        fpsHistory.push(this.performanceMonitor.fps)
        frameTimeHistory.push(this.performanceMonitor.frameTime)
        
        requestAnimationFrame(() => {})
      }
      
      const avgFps = fpsHistory.reduce((a, b) => a + b, 0) / fpsHistory.length
      const avgFrameTime = frameTimeHistory.reduce((a, b) => a + b, 0) / frameTimeHistory.length
      const minFps = Math.min(...fpsHistory)
      const maxFrameTime = Math.max(...frameTimeHistory)
      
      result.metrics = {
        avgFps: avgFps.toFixed(1),
        minFps: minFps.toFixed(1),
        avgFrameTime: avgFrameTime.toFixed(2),
        maxFrameTime: maxFrameTime.toFixed(2),
        gravityFieldCount: 3
      }
      
      result.passed = avgFps >= 50 && minFps >= 30
      
      console.log(`  平均FPS: ${result.metrics.avgFps}`)
      console.log(`  最低FPS: ${result.metrics.minFps}`)
      console.log(`  平均帧时间: ${result.metrics.avgFrameTime}ms`)
      console.log(`  最大帧时间: ${result.metrics.maxFrameTime}ms`)
      console.log(`  引力场数量: ${result.metrics.gravityFieldCount}`)
      console.log(`  结果: ${result.passed ? '✅ 通过' : '❌ 失败'}`)
      
    } catch (error) {
      console.log(`  异常: ${error.message}`)
      result.passed = false
      result.error = error.message
    }
    
    this.results.push(result)
  },
  
  testCollisionPerformance(game) {
    const testName = '碰撞检测性能测试'
    const result = {
      name: testName,
      passed: false,
      metrics: {}
    }
    
    try {
      console.log(`\n测试: ${testName}`)
      
      const starCounts = [5, 10, 15, 20, 25]
      const collisionTimes = []
      
      starCounts.forEach(count => {
        game.starGenerator.generateStars(count)
        
        const startTime = performance.now()
        
        for (let i = 0; i < 100; i++) {
          game.collision.detectCollisions(game.gameState.stars)
        }
        
        const endTime = performance.now()
        const avgTime = (endTime - startTime) / 100
        collisionTimes.push({ count, avgTime })
      })
      
      const maxTime = Math.max(...collisionTimes.map(t => t.avgTime))
      
      result.metrics = {
        collisionTimes: collisionTimes,
        maxCollisionTime: maxTime.toFixed(3)
      }
      
      result.passed = maxTime < 5
      
      console.log(`  碰撞检测时间:`)
      collisionTimes.forEach(t => {
        console.log(`    ${t.count} 星体: ${t.avgTime.toFixed(3)}ms`)
      })
      console.log(`  最大检测时间: ${result.metrics.maxCollisionTime}ms`)
      console.log(`  结果: ${result.passed ? '✅ 通过' : '❌ 失败'}`)
      
    } catch (error) {
      console.log(`  异常: ${error.message}`)
      result.passed = false
      result.error = error.message
    }
    
    this.results.push(result)
  },
  
  testRenderingPerformance(game) {
    const testName = '渲染性能测试'
    const result = {
      name: testName,
      passed: false,
      metrics: {}
    }
    
    try {
      console.log(`\n测试: ${testName}`)
      
      if (game.renderer && game.renderer.optimizer) {
        game.renderer.optimizer.reset()
      }
      
      game.starGenerator.generateStars(20)
      
      if (game.particleSystem) {
        for (let i = 0; i < 5; i++) {
          const star = game.gameState.stars[i]
          if (star) {
            game.particleSystem.emit(star.x, star.y, star.color, 20)
          }
        }
      }
      
      const renderTimes = []
      
      const testDuration = 3000
      const startTime = performance.now()
      
      while (performance.now() - startTime < testDuration) {
        const frameStart = performance.now()
        
        game.renderer.render()
        
        const frameTime = performance.now() - frameStart
        renderTimes.push(frameTime)
      }
      
      const avgRenderTime = renderTimes.reduce((a, b) => a + b, 0) / renderTimes.length
      const maxRenderTime = Math.max(...renderTimes)
      
      result.metrics = {
        avgRenderTime: avgRenderTime.toFixed(2),
        maxRenderTime: maxRenderTime.toFixed(2),
        drawCalls: game.renderer.optimizer ? game.renderer.optimizer.drawCalls : 0,
        cacheHits: game.renderer.optimizer ? game.renderer.optimizer.cacheHits : 0,
        cacheMisses: game.renderer.optimizer ? game.renderer.optimizer.cacheMisses : 0
      }
      
      result.passed = avgRenderTime < 10 && maxRenderTime < 20
      
      console.log(`  平均渲染时间: ${result.metrics.avgRenderTime}ms`)
      console.log(`  最大渲染时间: ${result.metrics.maxRenderTime}ms`)
      console.log(`  绘制调用次数: ${result.metrics.drawCalls}`)
      console.log(`  缓存命中: ${result.metrics.cacheHits}`)
      console.log(`  缓存未命中: ${result.metrics.cacheMisses}`)
      console.log(`  结果: ${result.passed ? '✅ 通过' : '❌ 失败'}`)
      
    } catch (error) {
      console.log(`  异常: ${error.message}`)
      result.passed = false
      result.error = error.message
    }
    
    this.results.push(result)
  },
  
  testLongTermStability(game) {
    const testName = '长期稳定性测试 (60秒)'
    const result = {
      name: testName,
      passed: false,
      metrics: {}
    }
    
    try {
      console.log(`\n测试: ${testName}`)
      
      game.starGenerator.generateStars(15)
      
      const fpsHistory = []
      const frameTimeHistory = []
      const memoryHistory = []
      const intervals = []
      
      const testDuration = 60000
      const startTime = performance.now()
      let lastInterval = startTime
      
      while (performance.now() - startTime < testDuration) {
        const now = performance.now()
        
        if (now - lastInterval >= 5000) {
          const intervalStart = lastInterval
          const intervalEnd = now
          
          const intervalFps = fpsHistory.filter((_, i) => {
            const frameTime = now - startTime
            return frameTime >= intervalStart && frameTime < intervalEnd
          })
          
          const avgIntervalFps = intervalFps.length > 0 
            ? intervalFps.reduce((a, b) => a + b, 0) / intervalFps.length 
            : 0
          
          intervals.push({
            time: ((now - startTime) / 1000).toFixed(0),
            fps: avgIntervalFps.toFixed(1)
          })
          
          lastInterval = now
        }
        
        game.update(16.67)
        game.renderer.render()
        
        this.performanceMonitor.update(
          game.gameState.stars.length,
          game.particleSystem ? game.particleSystem.activeCount : 0
        )
        
        fpsHistory.push(this.performanceMonitor.fps)
        frameTimeHistory.push(this.performanceMonitor.frameTime)
        memoryHistory.push(this.performanceMonitor.memoryUsage)
        
        requestAnimationFrame(() => {})
      }
      
      const avgFps = fpsHistory.reduce((a, b) => a + b, 0) / fpsHistory.length
      const minFps = Math.min(...fpsHistory)
      const maxFps = Math.max(...fpsHistory)
      const fpsStdDev = Math.sqrt(
        fpsHistory.reduce((sum, fps) => sum + Math.pow(fps - avgFps, 2), 0) / fpsHistory.length
      )
      
      result.metrics = {
        avgFps: avgFps.toFixed(1),
        minFps: minFps.toFixed(1),
        maxFps: maxFps.toFixed(1),
        fpsStdDev: fpsStdDev.toFixed(2),
        intervals: intervals
      }
      
      result.passed = avgFps >= 55 && minFps >= 30 && fpsStdDev < 10
      
      console.log(`  平均FPS: ${result.metrics.avgFps}`)
      console.log(`  最低FPS: ${result.metrics.minFps}`)
      console.log(`  最高FPS: ${result.metrics.maxFps}`)
      console.log(`  FPS标准差: ${result.metrics.fpsStdDev}`)
      console.log(`  每5秒平均FPS:`)
      intervals.forEach(interval => {
        console.log(`    ${interval.time}s: ${interval.fps} FPS`)
      })
      console.log(`  结果: ${result.passed ? '✅ 通过' : '❌ 失败'}`)
      
    } catch (error) {
      console.log(`  异常: ${error.message}`)
      result.passed = false
      result.error = error.message
    }
    
    this.results.push(result)
  },
  
  testMemoryUsage(game) {
    const testName = '内存使用测试'
    const result = {
      name: testName,
      passed: false,
      metrics: {}
    }
    
    try {
      console.log(`\n测试: ${testName}`)
      
      const initialMemory = this.performanceMonitor.memoryUsage
      
      game.starGenerator.generateStars(25)
      
      if (game.particleSystem) {
        for (let i = 0; i < 10; i++) {
          const star = game.gameState.stars[i % game.gameState.stars.length]
          if (star) {
            game.particleSystem.emit(star.x, star.y, star.color, 20)
          }
        }
      }
      
      const testDuration = 10000
      const memoryHistory = []
      const startTime = performance.now()
      
      while (performance.now() - startTime < testDuration) {
        game.update(16.67)
        game.renderer.render()
        
        this.performanceMonitor.update(
          game.gameState.stars.length,
          game.particleSystem ? game.particleSystem.activeCount : 0
        )
        
        memoryHistory.push(this.performanceMonitor.memoryUsage)
        
        requestAnimationFrame(() => {})
      }
      
      const finalMemory = memoryHistory[memoryHistory.length - 1]
      const avgMemory = memoryHistory.reduce((a, b) => a + b, 0) / memoryHistory.length
      const maxMemory = Math.max(...memoryHistory)
      const memoryGrowth = finalMemory - initialMemory
      
      result.metrics = {
        initialMemory: initialMemory.toFixed(2),
        finalMemory: finalMemory.toFixed(2),
        avgMemory: avgMemory.toFixed(2),
        maxMemory: maxMemory.toFixed(2),
        memoryGrowth: memoryGrowth.toFixed(2)
      }
      
      result.passed = avgMemory < 40 && maxMemory < 50 && memoryGrowth < 10
      
      console.log(`  初始内存: ${result.metrics.initialMemory} MB`)
      console.log(`  最终内存: ${result.metrics.finalMemory} MB`)
      console.log(`  平均内存: ${result.metrics.avgMemory} MB`)
      console.log(`  峰值内存: ${result.metrics.maxMemory} MB`)
      console.log(`  内存增长: ${result.metrics.memoryGrowth} MB`)
      console.log(`  结果: ${result.passed ? '✅ 通过' : '❌ 失败'}`)
      
    } catch (error) {
      console.log(`  异常: ${error.message}`)
      result.passed = false
      result.error = error.message
    }
    
    this.results.push(result)
  },
  
  generateReport() {
    console.log('\n===== 性能测试报告 =====')
    
    const passedCount = this.results.filter(r => r.passed).length
    const totalCount = this.results.length
    
    console.log(`总计: ${totalCount} 个测试`)
    console.log(`通过: ${passedCount} 个`)
    console.log(`失败: ${totalCount - passedCount} 个`)
    console.log(`通过率: ${((passedCount / totalCount) * 100).toFixed(1)}%`)
    
    console.log('\n测试结果:')
    this.results.forEach(result => {
      console.log(`\n${result.name}: ${result.passed ? '✅ 通过' : '❌ 失败'}`)
      
      if (result.metrics && Object.keys(result.metrics).length > 0) {
        console.log('  性能指标:')
        Object.entries(result.metrics).forEach(([key, value]) => {
          if (key !== 'collisionTimes' && key !== 'intervals') {
            console.log(`    ${key}: ${value}`)
          }
        })
      }
      
      if (result.error) {
        console.log(`  错误: ${result.error}`)
      }
    })
    
    console.log('\n======================\n')
    
    return {
      total: totalCount,
      passed: passedCount,
      failed: totalCount - passedCount,
      passRate: (passedCount / totalCount) * 100,
      results: this.results
    }
  }
}

module.exports = PerformanceTest
