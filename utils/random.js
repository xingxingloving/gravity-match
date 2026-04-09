const RandomUtils = {
  integer(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min
  },
  
  float(min, max) {
    return Math.random() * (max - min) + min
  },
  
  color(colors) {
    return colors[Math.floor(Math.random() * colors.length)]
  },
  
  positionInCircle(centerX, centerY, minRadius, maxRadius) {
    const angle = Math.random() * Math.PI * 2
    const radius = minRadius + Math.random() * (maxRadius - minRadius)
    return {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius
    }
  },
  
  boolean(probability = 0.5) {
    return Math.random() < probability
  },
  
  arrayElement(array) {
    return array[Math.floor(Math.random() * array.length)]
  }
}

module.exports = RandomUtils
