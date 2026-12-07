import { useEffect, useState } from 'react'

const ARCADE_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export function HighScoreScreen({ mode, scores, run, onSubmit, onBack }) {
  const [initials, setInitials] = useState('')

  useEffect(() => {
    if (mode === 'entry') setInitials('')
  }, [mode])

  const addLetter = (letter) => {
    setInitials((current) =>
      current.length < 3 ? `${current}${letter}` : current,
    )
  }

  const removeLetter = () => {
    setInitials((current) => current.slice(0, -1))
  }

  const submitScore = () => {
    if (initials.length === 3) onSubmit(initials)
  }

  useEffect(() => {
    if (mode !== 'entry') return undefined

    const handleKeyDown = (event) => {
      const key = event.key.toUpperCase()

      if (/^[A-Z]$/.test(key)) {
        event.preventDefault()
        addLetter(key)
      } else if (event.key === 'Backspace') {
        event.preventDefault()
        removeLetter()
      } else if (event.key === 'Enter' && initials.length === 3) {
        event.preventDefault()
        submitScore()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [initials, mode])

  return (
    <main className="high-score-shell">
      <section className="high-score-cabinet" aria-labelledby="high-score-title">
        <div className="high-score-marquee">
          <p>Explorer arcade records</p>
          <h1 id="high-score-title">High Scores</h1>
        </div>

        {mode === 'entry' ? (
          <section className="initial-entry" aria-labelledby="initial-entry-title">
            <p className="arcade-prompt">Game over · New challenger</p>
            <h2 id="initial-entry-title">Enter your initials</h2>

            <div className="initial-slots" aria-label={`Initials: ${initials || 'empty'}`}>
              {Array.from({ length: 3 }, (_, index) => (
                <span
                  className={index === initials.length ? 'initial-slot--active' : ''}
                  key={index}
                >
                  {initials[index] ?? '·'}
                </span>
              ))}
            </div>

            <dl className="run-score-card">
              <div><dt>Gold</dt><dd>{run.gold}</dd></div>
              <div><dt>Level</dt><dd>{run.level}</dd></div>
              <div><dt>Depth</dt><dd>{run.depth}</dd></div>
              <div><dt>Class</dt><dd>{run.className}</dd></div>
            </dl>

            <div className="arcade-keyboard" aria-label="Initials keyboard">
              {ARCADE_LETTERS.map((letter) => (
                <button
                  type="button"
                  key={letter}
                  onClick={() => addLetter(letter)}
                  disabled={initials.length === 3}
                  aria-label={`Enter ${letter}`}
                >
                  {letter}
                </button>
              ))}
            </div>

            <div className="arcade-controls">
              <button
                className="arcade-control arcade-control--clear"
                type="button"
                onClick={removeLetter}
                disabled={!initials.length}
              >
                Delete
              </button>
              <button
                className="arcade-control arcade-control--save"
                type="button"
                onClick={submitScore}
                disabled={initials.length !== 3}
              >
                Save score
              </button>
            </div>
          </section>
        ) : (
          <section className="score-table-panel" aria-label="Top ten high scores">
            <table className="high-score-table">
              <thead>
                <tr>
                  <th scope="col">Rank</th>
                  <th scope="col">Name</th>
                  <th scope="col">Gold</th>
                  <th scope="col">Level</th>
                  <th scope="col">Depth</th>
                  <th scope="col">Class</th>
                </tr>
              </thead>
              <tbody>
                {scores.length ? scores.map((score, index) => (
                  <tr key={`${score.createdAt}-${score.name}-${index}`}>
                    <td>{String(index + 1).padStart(2, '0')}</td>
                    <td className="high-score-table__name">{score.name}</td>
                    <td className="high-score-table__gold">{score.gold}</td>
                    <td>{score.level}</td>
                    <td>{score.depth}</td>
                    <td>{score.className}</td>
                  </tr>
                )) : (
                  <tr className="high-score-table__empty">
                    <td colSpan="6">No scores recorded — enter the dungeon!</td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        )}

        <button className="high-score-back" type="button" onClick={onBack}>
          Back to hero select
        </button>
      </section>
    </main>
  )
}
