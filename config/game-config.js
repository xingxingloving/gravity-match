const GameConfig = {
  canvas: {
    width: 500,
    height: 500
  },
  
  gameArea: {
    centerX: 250,
    centerY: 250,
    radius: 220
  },
  
  star: {
    colors: ['#FF4444', '#4488FF', '#44FF44', '#FFFF44', '#FF44FF'],
    minRadius: 12,
    maxRadius: 20,
    initialCount: 8,
    spawnMinRadius: 80,
    spawnMaxRadius: 180,
    maxSpeed: 8,
    airResistance: 0.98
  },
  
  gravity: {
    duration: 1500,
    baseForce: 300,
    distanceOffset: 50,
    minDistance: 5,
    maxFields: 3
  },
  
  timer: {
    initialTime: 60,
    eliminationBonus: 2,
    warningThreshold: 10,
    criticalThreshold: 3
  },
  
  score: {
    eliminationPoints: 10,
    comboMultiplier: [1, 1.5, 2, 2.5, 3]
  },
  
  difficulty: {
    levels: [
      { minScore: 0, maxStars: 12, spawnInterval: 10000 },
      { minScore: 200, maxStars: 15, spawnInterval: 8000 },
      { minScore: 500, maxStars: 18, spawnInterval: 6000 },
      { minScore: 1000, maxStars: 20, spawnInterval: 5000 },
      { minScore: 1500, maxStars: 25, spawnInterval: 4000 }
    ]
  },
  
  performance: {
    targetFPS: 60,
    maxParticles: 200,
    particlePoolSize: 300,
    maxMemory: 40
  }
}

module.exports = GameConfig
