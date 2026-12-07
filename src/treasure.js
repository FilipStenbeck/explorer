import { TILE } from './dungeon.js'

const GOLD_PROBABILITY_GROUPS = [
  { values: [1, 2, 3, 4], shallowWeight: 0.6, deepWeight: 0.12 },
  { values: [5, 6, 7, 8, 9], shallowWeight: 0.3, deepWeight: 0.25 },
  { values: [10, 11, 13, 15], shallowWeight: 0.09, deepWeight: 0.5 },
  { values: [21], shallowWeight: 0.01, deepWeight: 0.13 },
]

export const GOLD_VALUES = GOLD_PROBABILITY_GROUPS.flatMap(
  ({ values }) => values,
)

const getDepthProgress = (depth) => {
  const normalizedDepth = Math.max(1, Math.floor(Number(depth) || 1))
  return 1 - Math.exp(-(normalizedDepth - 1) / 10)
}

export function getGoldProbabilities(depth) {
  const progress = getDepthProgress(depth)

  return GOLD_PROBABILITY_GROUPS.flatMap((group) => {
    const groupProbability = group.shallowWeight
      + (group.deepWeight - group.shallowWeight) * progress
    const valueProbability = groupProbability / group.values.length

    return group.values.map((value) => ({
      value,
      probability: valueProbability,
    }))
  })
}

export function rollGoldValue(depth, random = Math.random) {
  const probabilities = getGoldProbabilities(depth)
  const roll = Math.min(Math.max(random(), 0), 1 - Number.EPSILON)
  let cumulativeProbability = 0

  for (const option of probabilities) {
    cumulativeProbability += option.probability

    if (roll < cumulativeProbability) return option.value
  }

  return probabilities.at(-1).value
}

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
    gold: rollGoldValue(depth, random),
  }))
}
