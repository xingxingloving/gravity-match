const GameState = {
  score: 0,
  highScore: 0,
  eliminations: 0,
  timeLeft: 60,
  level: 1,
  isGameOver: false,
  isPaused: false,
  stars: [],
  gravityCenter: {
    x: 0,
    y: 0,
    active: false,
    startTime: 0,
    duration: 1500,
    type: 'normal'
  },
  effects: [],
  animationId: null,
  timerId: null,
  starGenerationInterval: null,
  comboCount: 0,
  comboTimeout: null,
  lastComboTime: 0
}

module.exports = GameState
