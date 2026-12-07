export const HIGH_SCORE_LIMIT = 10
export const HIGH_SCORE_STORAGE_KEY = 'explorer.highScores.v1'

const getStorage = (storage) => {
  if (storage) return storage
  if (typeof window === 'undefined') return null
  return window.localStorage
}

const normalizeNumber = (value) =>
  Math.max(0, Math.floor(Number(value) || 0))

const normalizeScore = (score) => {
  const name = String(score?.name ?? '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 3)

  if (name.length !== 3) return null

  return {
    name,
    gold: normalizeNumber(score.gold),
    level: Math.max(1, normalizeNumber(score.level)),
    depth: Math.max(1, normalizeNumber(score.depth)),
    className: ['Warrior', 'Ranger', 'Wizard'].includes(score.className)
      ? score.className
      : 'Unknown',
    createdAt: normalizeNumber(score.createdAt) || Date.now(),
  }
}

export const rankHighScores = (scores) =>
  scores
    .map(normalizeScore)
    .filter(Boolean)
    .sort(
      (first, second) =>
        second.gold - first.gold ||
        second.level - first.level ||
        second.depth - first.depth ||
        first.createdAt - second.createdAt,
    )
    .slice(0, HIGH_SCORE_LIMIT)

export function loadHighScores(storage) {
  const targetStorage = getStorage(storage)
  if (!targetStorage) return []

  try {
    const storedScores = JSON.parse(
      targetStorage.getItem(HIGH_SCORE_STORAGE_KEY) ?? '[]',
    )
    return Array.isArray(storedScores) ? rankHighScores(storedScores) : []
  } catch {
    return []
  }
}

export function addHighScore(score, storage) {
  const targetStorage = getStorage(storage)
  const nextScores = rankHighScores([
    ...loadHighScores(targetStorage),
    { ...score, createdAt: score.createdAt ?? Date.now() },
  ])

  if (targetStorage) {
    try {
      targetStorage.setItem(HIGH_SCORE_STORAGE_KEY, JSON.stringify(nextScores))
    } catch {
      // The score table still works for this session if storage is unavailable.
    }
  }

  return nextScores
}
