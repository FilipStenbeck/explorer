export const CHARACTERS = [
  {
    id: 'warrior',
    name: 'Warrior',
    title: 'The Iron Vanguard',
    description: 'Shield raised, sword ready. Built to face the dark head-on.',
    health: 10,
    hitChance: 0.8,
    damageRange: [3, 9],
    moveRange: 7,
    attackRange: 1,
    levelGrowth: {
      healthPerLevel: 2,
      minimumDamageEvery: 3,
      maximumDamageEvery: 2,
      movementMilestones: [5, 10],
      movementCap: 9,
      rangeMilestones: [],
      rangeCap: 1,
    },
    sprite: '/sprites/warrior.png',
    walkSprite: '/sprites/warrior-walk.png',
    attackSprite: '/sprites/warrior-attack.png',
  },
  {
    id: 'wizard',
    name: 'Wizard',
    title: 'The Arcane Seeker',
    description: 'Ancient words and a bright staff illuminate forgotten paths.',
    health: 4,
    hitChance: 0.75,
    damageRange: [1, 10],
    moveRange: 5,
    attackRange: 10,
    levelGrowth: {
      healthPerLevel: 1,
      minimumDamageEvery: 3,
      maximumDamageEvery: 1,
      movementMilestones: [5, 10],
      movementCap: 7,
      rangeMilestones: [],
      rangeCap: 10,
    },
    sprite: '/sprites/wizard.png',
    walkSprite: '/sprites/wizard-walk.png',
    attackSprite: '/sprites/wizard-attack.png',
  },
  {
    id: 'ranger',
    name: 'Ranger',
    title: 'The Silent Pathfinder',
    description: 'Keen eyes and a steady bow find a way through any ruin.',
    health: 8,
    hitChance: 0.75,
    damageRange: [4, 6],
    moveRange: 10,
    attackRange: 5,
    levelGrowth: {
      healthPerLevel: 1,
      minimumDamageEvery: 2,
      maximumDamageEvery: 2,
      movementMilestones: [5, 10],
      movementCap: 12,
      rangeMilestones: [5, 10],
      rangeCap: 7,
    },
    sprite: '/sprites/ranger.png',
    walkSprite: '/sprites/ranger-walk.png',
    attackSprite: '/sprites/ranger-attack.png',
  },
]

const levelsReached = (milestones, level) =>
  milestones.filter((milestone) => level >= milestone).length

const periodicBonus = (levelsGained, frequency) =>
  frequency ? Math.floor(levelsGained / frequency) : 0

export function getCharacterStats(character, level = 1) {
  if (!character) return null

  const normalizedLevel = Math.max(1, Math.floor(level))
  const levelsGained = normalizedLevel - 1
  const growth = character.levelGrowth
  const movementBonus = levelsReached(
    growth.movementMilestones,
    normalizedLevel,
  )
  const rangeBonus = levelsReached(growth.rangeMilestones, normalizedLevel)

  return {
    ...character,
    level: normalizedLevel,
    health: character.health + growth.healthPerLevel * levelsGained,
    hitChance: Math.min(0.9, character.hitChance + levelsGained * 0.01),
    damageRange: [
      character.damageRange[0]
        + periodicBonus(levelsGained, growth.minimumDamageEvery),
      character.damageRange[1]
        + periodicBonus(levelsGained, growth.maximumDamageEvery),
    ],
    moveRange: Math.min(
      growth.movementCap,
      character.moveRange + movementBonus,
    ),
    attackRange: Math.min(
      growth.rangeCap,
      character.attackRange + rangeBonus,
    ),
  }
}

export function getLevelUpBonuses(character, fromLevel, toLevel) {
  const previous = getCharacterStats(character, fromLevel)
  const next = getCharacterStats(character, toLevel)
  const bonuses = []
  const healthIncrease = next.health - previous.health
  const hitChanceIncrease = Math.round(
    (next.hitChance - previous.hitChance) * 100,
  )

  if (healthIncrease > 0) bonuses.push(`+${healthIncrease} max health`)
  if (hitChanceIncrease > 0) bonuses.push(`+${hitChanceIncrease}% hit chance`)

  if (
    next.damageRange[0] !== previous.damageRange[0]
    || next.damageRange[1] !== previous.damageRange[1]
  ) {
    bonuses.push(`damage is now ${next.damageRange[0]}–${next.damageRange[1]}`)
  }

  const movementIncrease = next.moveRange - previous.moveRange
  const rangeIncrease = next.attackRange - previous.attackRange

  if (movementIncrease > 0) bonuses.push(`+${movementIncrease} movement`)
  if (rangeIncrease > 0) bonuses.push(`+${rangeIncrease} attack range`)

  return bonuses
}
