import { TILE } from './dungeon.js'

export const GOLD_VALUES = [1, 3, 5, 8, 13, 21]

const positionKey = ({ x, y }) => `${x},${y}`

const shuffle = (items, random) => {
  const result = [...items]

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    const item = result[index]
    result[index] = result[swapIndex]
    result[swapIndex] = item
  }

  return result
}

export function spawnTreasureChests(
  dungeon,
  depth,
  occupiedPositions = [],
  random = Math.random,
) {
  const occupied = new Set(occupiedPositions.map(positionKey))
  occupied.add(positionKey(dungeon.start))

  const candidates = dungeon.tiles.flatMap((row, y) =>
    row.flatMap((tile, x) =>
      tile === TILE.FLOOR && !occupied.has(`${x},${y}`)
        ? [{ x, y }]
        : [],
    ),
  )
  const count = Math.min(Math.floor(random() * 4), candidates.length)

  return shuffle(candidates, random).slice(0, count).map((position, index) => ({
    instanceId: `${depth}-${index}-treasure`,
    position,
    gold: GOLD_VALUES[Math.floor(random() * GOLD_VALUES.length)],
  }))
}
