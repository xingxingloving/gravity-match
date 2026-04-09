const Star = require('../models/star')
const StarGenerator = require('../systems/star-generator')
const StarMovement = require('../systems/star-movement')
const Boundary = require('../physics/boundary')

class PhysicsTest {
  constructor() {
    this.generator = new StarGenerator()
    this.movement = new StarMovement()
    this.boundary = new Boundary()
    this.testResults = []
  }
  
  runAllTests() {
    console.log('开始物理引擎测试...\n')
    
    this.testStarGeneration()
    this.testMovementCalculation()
    this.testBoundaryConstraining()
    this.testSpeedLimiting()
    this.testAirResistance()
    
    this.printResults()
  }
  
  testStarGeneration() {
    console.log('测试1: 星体生成')
    
    try {
      const stars = this.generator.generateStars(8)
      
      if (stars.length !== 8) {
        throw new Error(`生成数量错误: 期望8个，实际${stars.length}个`)
      }
      
      stars.forEach((star, index) => {
        if (!star.x || !star.y || !star.radius || !star.color) {
          throw new Error(`星体${index}属性不完整`)
        }
        
        if (star.radius < 12 || star.radius > 20) {
          throw new Error(`星体${index}半径超出范围: ${star.radius}`)
        }
        
        if (star.vx !== 0 || star.vy !== 0) {
          throw new Error(`星体${index}初始速度不为0`)
        }
      })
      
      this.recordTest('星体生成', true, '所有测试通过')
    } catch (error) {
      this.recordTest('星体生成', false, error.message)
    }
  }
  
  testMovementCalculation() {
    console.log('测试2: 运动计算')
    
    try {
      const star = new Star(0, 250, 250, 15, '#FF4444')
      star.vx = 2
      star.vy = 3
      
      this.movement.updateStar(star)
      
      if (Math.abs(star.x - 252) > 0.01) {
        throw new Error(`X位置计算错误: 期望252，实际${star.x}`)
      }
      
      if (Math.abs(star.y - 253) > 0.01) {
        throw new Error(`Y位置计算错误: 期望253，实际${star.y}`)
      }
      
      this.recordTest('运动计算', true, '位置更新正确')
    } catch (error) {
      this.recordTest('运动计算', false, error.message)
    }
  }
  
  testBoundaryConstraining() {
    console.log('测试3: 边界约束')
    
    try {
      const star = new Star(0, 480, 250, 15, '#FF4444')
      star.vx = 10
      star.vy = 0
      
      const constrained = this.boundary.constrain(star)
      
      if (!constrained) {
        throw new Error('边界约束未触发')
      }
      
      if (!this.boundary.isInside(star.x, star.y, star.radius)) {
        throw new Error(`星体仍在边界外: (${star.x}, ${star.y})`)
      }
      
      if (star.vx >= 0) {
        throw new Error(`反弹速度错误: vx=${star.vx}，应该为负数`)
      }
      
      this.recordTest('边界约束', true, '边界反弹正常')
    } catch (error) {
      this.recordTest('边界约束', false, error.message)
    }
  }
  
  testSpeedLimiting() {
    console.log('测试4: 速度限制')
    
    try {
      const star = new Star(0, 250, 250, 15, '#FF4444')
      star.vx = 20
      star.vy = 15
      
      this.movement.limitSpeed(star)
      
      const speed = Math.sqrt(star.vx * star.vx + star.vy * star.vy)
      
      if (speed > 8.01) {
        throw new Error(`速度限制失败: 速度=${speed}，应该≤8`)
      }
      
      this.recordTest('速度限制', true, '速度限制正常')
    } catch (error) {
      this.recordTest('速度限制', false, error.message)
    }
  }
  
  testAirResistance() {
    console.log('测试5: 空气阻力')
    
    try {
      const star = new Star(0, 250, 250, 15, '#FF4444')
      star.vx = 10
      star.vy = 10
      
      this.movement.updateStar(star)
      
      const expectedVx = 10 * 0.98
      const expectedVy = 10 * 0.98
      
      if (Math.abs(star.vx - expectedVx) > 0.01) {
        throw new Error(`空气阻力计算错误: vx=${star.vx}，期望${expectedVx}`)
      }
      
      if (Math.abs(star.vy - expectedVy) > 0.01) {
        throw new Error(`空气阻力计算错误: vy=${star.vy}，期望${expectedVy}`)
      }
      
      this.recordTest('空气阻力', true, '空气阻力正常')
    } catch (error) {
      this.recordTest('空气阻力', false, error.message)
    }
  }
  
  recordTest(name, passed, message) {
    this.testResults.push({
      name,
      passed,
      message
    })
    
    const status = passed ? '✓ 通过' : '✗ 失败'
    console.log(`  ${status}: ${message}\n`)
  }
  
  printResults() {
    console.log('=== 测试结果汇总 ===\n')
    
    let passedCount = 0
    let failedCount = 0
    
    this.testResults.forEach(result => {
      if (result.passed) {
        passedCount++
        console.log(`✓ ${result.name}: ${result.message}`)
      } else {
        failedCount++
        console.log(`✗ ${result.name}: ${result.message}`)
      }
    })
    
    console.log(`\n总计: ${passedCount + failedCount}个测试`)
    console.log(`通过: ${passedCount}个`)
    console.log(`失败: ${failedCount}个`)
    
    if (failedCount === 0) {
      console.log('\n🎉 所有测试通过！')
    } else {
      console.log(`\n⚠️  有${failedCount}个测试失败，请检查代码`)
    }
  }
}

if (require.main === module) {
  const test = new PhysicsTest()
  test.runAllTests()
}

module.exports = PhysicsTest
