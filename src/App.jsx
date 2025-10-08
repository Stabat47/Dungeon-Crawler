import React, { useState, useEffect } from 'react'
import MobileControls from './components/MobileControls'
import Instructions from "./components/Instructions";

// --------- CONSTANTS ---------
const WALL = '🧱'
const FLOOR = '.'
const PLAYER = '🧍‍♂️'
const BOSS = '🐉'
const ENEMIES = ['🐺', '👻', '💀']
const WEAPONS = [
  { name: 'Sword', icon: '⚔️', damage: 4 },
  { name: 'Axe', icon: '🪓', damage: 6 },
  { name: 'Mace', icon: '🔨', damage: 8 },
  { name: 'Bow', icon: '🏹', damage: 3 }
]
const HEALTH = '❤️'
const TREASURE = '💰'
const STAIRS = '🪜'
const UNKNOWN = '🏁'

const WIDTH = 100
const HEIGHT = 75
const VIEW_W = 20
const VIEW_H = 15
const VISIBILITY = 4
const TOTAL_FLOORS = 5

// --------- HELPER FUNCTIONS ---------
function generateFloor () {
  const map = []
  for (let y = 0; y < HEIGHT; y++) {
    map[y] = []
    for (let x = 0; x < WIDTH; x++) {
      if (x === 0 || y === 0 || x === WIDTH - 1 || y === HEIGHT - 1)
        map[y][x] = WALL
      else map[y][x] = Math.random() < 0.25 ? WALL : FLOOR
    }
  }
  return map
}

function getRandomFloorTile (map) {
  let x, y
  do {
    x = Math.floor(Math.random() * WIDTH)
    y = Math.floor(Math.random() * HEIGHT)
  } while (map[y][x] !== FLOOR)
  return { x, y }
}

export default function App () {
  // ---------- STATE ----------
  const [started, setStarted] = useState(false)
  const [floor, setFloor] = useState(1)
  const [map, setMap] = useState([])
  const [explored, setExplored] = useState([])
  const [player, setPlayer] = useState({})
  const [enemies, setEnemies] = useState([])
  const [items, setItems] = useState([])
  const [boss, setBoss] = useState(null)
  const [ladder, setLadder] = useState(null)
  const [message, setMessage] = useState('')
  const [showGame, setShowGame] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  

  // ---------- GAME LOGIC ----------
  const initGame = (currentFloor = 1) => {
    const newMap = generateFloor()
    const newExplored = Array.from({ length: HEIGHT }, () =>
      Array(WIDTH).fill(false)
    )
    const startPlayer = {
      x: 1,
      y: 1,
      hp: 30,
      level: 1,
      xp: 0,
      weapon: WEAPONS[0]
    }

    const newEnemies = []
    for (let i = 0; i < 10; i++) {
      const pos = getRandomFloorTile(newMap)
      newEnemies.push({
        ...pos,
        hp: 10,
        level: Math.floor(Math.random() * 2) + 1,
        icon: ENEMIES[Math.floor(Math.random() * ENEMIES.length)],
        alive: true
      })
    }

    const newItems = []
    for (let i = 0; i < 10; i++) {
      const pos = getRandomFloorTile(newMap)
      if (Math.random() < 0.4) newItems.push({ ...pos, type: 'health', amount: 10 })
      else if (Math.random() < 0.7)
        newItems.push({
          ...pos,
          type: 'weapon',
          weapon: WEAPONS[Math.floor(Math.random() * WEAPONS.length)]
        })
      else newItems.push({ ...pos, type: 'treasure' })
    }

    const bossPos = getRandomFloorTile(newMap)

    setMap(newMap)
    setExplored(newExplored)
    setPlayer({ ...startPlayer })
    setEnemies(newEnemies)
    setItems(newItems)
    setBoss({
      ...bossPos,
      hp: 30 + currentFloor * 5,
      level: 5 + currentFloor,
      alive: true
    })
    setLadder(null)
    setMessage('Game Started! Explore the dungeon.')
    setFloor(currentFloor)
    setStarted(true)
  }

  const addMessage = msg => setMessage(msg)

  const movePlayer = (dx, dy) => {
    if (!started) return
    if (player.hp <= 0) {
      addMessage('💀 You are dead! Press Restart.')
      return
    }
    const nx = (player.x + dx + WIDTH) % WIDTH
    const ny = player.y + dy
    if (ny < 0 || ny >= HEIGHT) return
    if (map[ny][nx] === WALL) return

    // Enemy collision
    const enemy = enemies.find(e => e.x === nx && e.y === ny && e.alive)
    if (enemy) {
      fight(enemy, false)
      return
    }

    // Boss collision
    if (boss && boss.alive && boss.x === nx && boss.y === ny) {
      fight(boss, true)
      return
    }

    // Item pickup
    const itemIndex = items.findIndex(i => i.x === nx && i.y === ny)
    if (itemIndex >= 0) {
      const item = items[itemIndex]
      if (item.type === 'health') {
        player.hp += item.amount
        addMessage(`You picked up ❤️ +${item.amount} HP!`)
        playSound('sound-item')
      } else if (item.type === 'weapon') {
        player.weapon = item.weapon
        addMessage(`You picked up ${item.weapon.icon} ${item.weapon.name}!`)
        playSound('sound-item')
      } else if (item.type === 'treasure') {
        addMessage('You found a treasure!')
        playSound('sound-item')
      }
      setItems(items.filter((_, idx) => idx !== itemIndex))
    }

    // Ladder
    if (ladder && nx === ladder.x && ny === ladder.y) {
      nextFloor()
      return
    }

    // Move player
    setPlayer({ ...player, x: nx, y: ny })

    const newExplored = explored.map(row => [...row])
    for (
      let y = Math.max(0, ny - VISIBILITY);
      y <= Math.min(HEIGHT - 1, ny + VISIBILITY);
      y++
    ) {
      for (
        let x = Math.max(0, nx - VISIBILITY);
        x <= Math.min(WIDTH - 1, nx + VISIBILITY);
        x++
      ) {
        newExplored[y][x] = true
      }
    }
    setExplored(newExplored)
  }

  const fight = (target, isBoss = false) => {
    const pd = Math.floor(Math.random() * player.weapon.damage) + player.level
    target.hp -= pd
    addMessage(`You dealt ${pd} damage to ${isBoss ? 'Boss' : target.icon}!`)
    playSound('sound-enemy')

    if (target.hp <= 0) {
      target.alive = false
      addMessage(`You defeated ${isBoss ? 'the Boss' : target.icon}!`)
      player.xp += isBoss ? 50 : 10
      levelUp()
      if (isBoss) {
        addMessage(
          floor === TOTAL_FLOORS
            ? '🎉 You beat the final boss! Click ladder!'
            : 'Boss defeated! Ladder appeared!'
        )
        playSound('sound-boss')
        const ladderPos = getRandomFloorTile(map)
        setLadder({ ...ladderPos })
      }
    } else {
      const ed = Math.floor(Math.random() * 3) + target.level
      player.hp -= ed
      addMessage(
        `${isBoss ? 'Boss' : target.icon} hits you for ${ed} damage!`
      )
      if (player.hp <= 0) addMessage('You died! Press Restart.')
    }

    setEnemies([...enemies])
    setBoss({ ...boss })
    setPlayer({ ...player })
  }

  const levelUp = () => {
    if (player.xp >= player.level * 20) {
      player.level += 1
      player.hp += 5
      addMessage(`Level up! You are now level ${player.level}`)
    }
  }

  const nextFloor = () => {
    if (floor < TOTAL_FLOORS) initGame(floor + 1)
    else addMessage('🎉 You conquered all floors! Victory! 🎉')
  }

  const restart = () => initGame(1)

  const playSound = id => {
    const s = document.getElementById(id)
    if (s) {
      s.currentTime = 0
      s.play().catch(() => {})
    }
  }

  // Keyboard controls
  useEffect(() => {
    const handler = e => {
      if (e.key === 'ArrowUp' || e.key === 'w') movePlayer(0, -1)
      if (e.key === 'ArrowDown' || e.key === 's') movePlayer(0, 1)
      if (e.key === 'ArrowLeft' || e.key === 'a') movePlayer(-1, 0)
      if (e.key === 'ArrowRight' || e.key === 'd') movePlayer(1, 0)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  })

  // viewport clamping
  const startX = Math.max(
    0,
    Math.min(player.x - Math.floor(VIEW_W / 2), WIDTH - VIEW_W)
  )
  const startY = Math.max(
    0,
    Math.min(player.y - Math.floor(VIEW_H / 2), HEIGHT - VIEW_H)
  )
  const visibleMap = map.length
    ? map
        .slice(startY, startY + VIEW_H)
        .map(r => r.slice(startX, startX + VIEW_W))
    : [[]]

  return (
    <div id='game-container'>
      {!started && (
        <button onClick={() => initGame()} style={{ marginBottom: '10px' }}>
          Start Game
        </button>
      )}

      {started && (
        <>
          <div id='message'>{message}</div>

          <div id='dungeon'>
            {visibleMap.map((row, y) =>
              row.map((tile, x) => {
                const realX = startX + x
                const realY = startY + y
                const distX = Math.abs(player.x - realX)
                const distY = Math.abs(player.y - realY)
                const visible =
                  (distX <= VISIBILITY && distY <= VISIBILITY) ||
                  explored[realY][realX]
                let content = UNKNOWN
                let cls = 'tile'
                if (visible) {
                  if (player.x === realX && player.y === realY) {
                    content = PLAYER
                    cls += ' player'
                  } else {
                    const enemy = enemies.find(
                      e => e.x === realX && e.y === realY && e.alive
                    )
                    if (enemy) {
                      content = enemy.icon
                      cls += ' enemy'
                    } else if (
                      boss &&
                      boss.x === realX &&
                      boss.y === realY &&
                      boss.alive
                    ) {
                      content = BOSS
                      cls += ' boss'
                    } else if (
                      ladder &&
                      ladder.x === realX &&
                      ladder.y === realY
                    ) {
                      content = STAIRS
                      cls += ' item'
                    } else {
                      const item = items.find(
                        i => i.x === realX && i.y === realY
                      )
                      if (item) {
                        content = item.type === 'health'
                          ? HEALTH
                          : item.weapon
                          ? item.weapon.icon
                          : TREASURE
                        cls += ' item'
                      } else content = tile
                    }
                  }
                } else cls += ' hidden'
                return (
                  <div key={`${x}-${y}`} className={cls}>
                    {content}
                  </div>
                )
              })
            )}
          </div>

          <button onClick={restart}>Restart</button>

          <div style={{ marginTop: '5px' }}>
            HP: {player.hp} | Level: {player.level} | XP: {player.xp} | Weapon:{' '}
            {player.weapon.name} (DMG: {player.weapon.damage}) | Floor: {floor}
          </div>

          <MobileControls movePlayer={movePlayer} />
          <div id="game-container">
      {!showGame && !showInstructions && (
        <div className="menu">
          <h1>Dungeon Game</h1>
          <button onClick={() => setShowGame(true)}>Start Game</button>
          <button onClick={() => setShowInstructions(true)}>How to Play</button>
        </div>
      )}

      {showInstructions && (
        <Instructions onClose={() => setShowInstructions(false)} />
      )}

      {showGame && (
        <>
          <canvas id="gameCanvas"></canvas>
          <MobileControls />
        </>
      )}
    </div>
        </>
      )}

      {/* Audio */}
      <audio id='sound-item' src='/src/assets/item.mp3' />
      <audio id='sound-enemy' src='/src/assets/enemy.mp3' />
      <audio id='sound-boss' src='/src/assets/boss.mp3' />
      <audio id='sound-ladder' src='/src/assets/ladder.mp3' />
    </div>
  )
}

