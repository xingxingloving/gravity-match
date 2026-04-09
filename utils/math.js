const MathUtils = {
  distance(x1, y1, x2, y2) {
    const dx = x2 - x1
    const dy = y2 - y1
    return Math.sqrt(dx * dx + dy * dy)
  },
  
  angle(x1, y1, x2, y2) {
    return Math.atan2(y2 - y1, x2 - x1)
  },
  
  clamp(value, min, max) {
    return Math.min(max, Math.max(min, value))
  },
  
  lerp(start, end, t) {
    return start + (end - start) * t
  },
  
  randomRange(min, max) {
    return min + Math.random() * (max - min)
  },
  
  normalizeAngle(angle) {
    while (angle > Math.PI) angle -= Math.PI * 2
    while (angle < -Math.PI) angle += Math.PI * 2
    return angle
  }
}

module.exports = MathUtils
