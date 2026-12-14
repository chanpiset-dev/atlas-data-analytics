export function orbit(items, horizontal = 34, vertical = 39, rotation = 0) {
  return Object.fromEntries(items.map((id, index) => {
    const angle = 2 * Math.PI * (index / items.length - 0.25) + rotation
    return [id, { x: 50 + horizontal * Math.cos(angle), y: 50 + vertical * Math.sin(angle) }]
  }))
}

export function spokes(points) {
  return '<ellipse class="orbit-guide" cx="50" cy="50" rx="25" ry="28"/>' +
    Object.values(points).map(({ x, y }) => `<path class="orbit-spoke" d="M50 50 L${x} ${y}"/>`).join('')
}

// Eight concepts use four levels so adjacent labels also fit on a narrow map.
export function fieldOrbit(ids) {
  if (ids.length !== 8) return orbit(ids)
  const positions = [[28, 11], [72, 11], [86, 34], [86, 63], [72, 85], [28, 85], [14, 63], [14, 34]]
  return Object.fromEntries(ids.map((id, i) => [id, { x: positions[i][0], y: positions[i][1] }]))
}
