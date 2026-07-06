// Uniform spatial hash grid. Boids only check others in their own
// cell + 26 neighboring cells, instead of the whole flock.
export class SpatialGrid {
  constructor(cellSize) {
    this.cellSize = cellSize
    this.cells = new Map()
  }

  _key(x, y, z) {
    const cx = Math.floor(x / this.cellSize)
    const cy = Math.floor(y / this.cellSize)
    const cz = Math.floor(z / this.cellSize)
    return `${cx},${cy},${cz}`
  }

  clear() {
    this.cells.clear()
  }

  insert(index, x, y, z) {
    const key = this._key(x, y, z)
    if (!this.cells.has(key)) this.cells.set(key, [])
    this.cells.get(key).push(index)
  }

  // Returns boid indices from the 3x3x3 block of cells around (x,y,z)
  getNearby(x, y, z) {
    const result = []
    const cx = Math.floor(x / this.cellSize)
    const cy = Math.floor(y / this.cellSize)
    const cz = Math.floor(z / this.cellSize)

    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          const key = `${cx + dx},${cy + dy},${cz + dz}`
          const bucket = this.cells.get(key)
          if (bucket) result.push(...bucket)
        }
      }
    }
    return result
  }
}