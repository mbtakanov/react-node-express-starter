import { useCallback, useEffect, useState, useMemo } from 'react'
import * as React from 'react'

const WORD_LENGTH = 5
const MAX_GUESSES = 6

// Mock word list for demo - replace with your API
const MOCK_WORDS = [
  'REACT',
  'WORLD',
  'HELLO',
  'GAMES',
  'WORDS',
  'CLOCK',
  'MUSIC',
  'DANCE',
  'LIGHT',
  'MAGIC',
  'CLOUD',
  'SHARP',
  'BRAVE',
  'SWIFT',
  'CHARM',
  'GRACE',
]

type LetterStatus = 'correct' | 'present' | 'absent' | 'unused'

export default function Wordle() {
  const [guesses, setGuesses] = useState<string[]>([])
  const [currentGuess, setCurrentGuess] = useState('')
  const [solution, setSolution] = useState('')
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing')
  const [usedLetters, setUsedLetters] = useState<Record<string, LetterStatus>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchWords = useCallback(async () => {
    setIsLoading(true)
    setError('')

    try {
      // Try to fetch from API, fallback to mock data
      const response = await fetch('/api/wordle').catch(() => null)

      let words: string[]
      if (response && response.ok) {
        words = await response.json()
      } else {
        // Fallback to mock data
        words = MOCK_WORDS
      }

      const randomWord = words[Math.floor(Math.random() * words.length)]
      setSolution(randomWord.toUpperCase())
    } catch (err) {
      setError('Failed to load word. Using fallback.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Initialize game
  useEffect(() => {
    fetchWords()
  }, [fetchWords])

  // Calculate letter statuses
  const getLetterStatuses = useCallback((guess: string, solution: string): LetterStatus[] => {
    const statuses: LetterStatus[] = new Array(WORD_LENGTH).fill('absent')
    const solutionChars = solution.split('')
    const guessChars = guess.split('')

    // First pass: mark correct positions
    for (let i = 0; i < WORD_LENGTH; i++) {
      if (guessChars[i] === solutionChars[i]) {
        statuses[i] = 'correct'
        solutionChars[i] = '' // Remove to avoid double counting
      }
    }

    // Second pass: mark present letters
    for (let i = 0; i < WORD_LENGTH; i++) {
      if (statuses[i] === 'correct') continue

      const charIndex = solutionChars.indexOf(guessChars[i])
      if (charIndex >= 0) {
        statuses[i] = 'present'
        solutionChars[charIndex] = '' // Remove to avoid double counting
      }
    }

    return statuses
  }, [])

  // Update used letters when guesses change
  useEffect(() => {
    const newUsedLetters: Record<string, LetterStatus> = {}

    guesses.forEach(guess => {
      const statuses = getLetterStatuses(guess, solution)
      guess.split('').forEach((letter, index) => {
        const currentStatus = newUsedLetters[letter]
        const newStatus = statuses[index]

        // Prioritize: correct > present > absent
        if (
          !currentStatus ||
          newStatus === 'correct' ||
          (newStatus === 'present' && currentStatus === 'absent')
        ) {
          newUsedLetters[letter] = newStatus
        }
      })
    })

    setUsedLetters(newUsedLetters)
  }, [guesses, solution, getLetterStatuses])

  const submitGuess = useCallback(() => {
    if (currentGuess.length !== WORD_LENGTH || gameStatus !== 'playing') return

    const newGuesses = [...guesses, currentGuess]
    setGuesses(newGuesses)

    if (currentGuess === solution) {
      setGameStatus('won')
    } else if (newGuesses.length >= MAX_GUESSES) {
      setGameStatus('lost')
    }

    setCurrentGuess('')
  }, [currentGuess, guesses, solution, gameStatus])

  const handleKeyPress = useCallback(
    (key: string) => {
      if (gameStatus !== 'playing') return

      if (key === 'Enter') {
        submitGuess()
      } else if (key === 'Backspace') {
        setCurrentGuess(prev => prev.slice(0, -1))
      } else if (key.match(/^[a-zA-Z]$/) && currentGuess.length < WORD_LENGTH) {
        setCurrentGuess(prev => prev + key.toUpperCase())
      }
    },
    [currentGuess, gameStatus, submitGuess]
  )

  // Keyboard event listener
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      handleKeyPress(event.key)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyPress])

  const startNewGame = useCallback(() => {
    setGuesses([])
    setCurrentGuess('')
    setGameStatus('playing')
    setUsedLetters({})
    fetchWords()
  }, [fetchWords])

  const currentGuessIndex = guesses.length

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-lg">Loading game...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-6 p-6 bg-gray-50 min-h-screen">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Wordle</h1>
        {error && <div className="text-orange-600 text-sm">{error}</div>}
      </div>

      <div className="flex flex-col gap-2">
        {Array.from({ length: MAX_GUESSES }, (_, i) => {
          let guess = ''
          let isFinal = false

          if (i < guesses.length) {
            guess = guesses[i]
            isFinal = true
          } else if (i === currentGuessIndex) {
            guess = currentGuess.padEnd(WORD_LENGTH, ' ')
          } else {
            guess = ' '.repeat(WORD_LENGTH)
          }

          return <GuessLine key={i} guess={guess} solution={solution} isFinal={isFinal} />
        })}
      </div>

      {gameStatus !== 'playing' && (
        <div className="text-center space-y-3">
          <div className="text-xl font-semibold">
            {gameStatus === 'won'
              ? `🎉 Congratulations! You won in ${guesses.length} ${guesses.length === 1 ? 'guess' : 'guesses'}!`
              : `😞 Game over! The word was: ${solution}`}
          </div>
          <button
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
            onClick={startNewGame}
          >
            New Game
          </button>
        </div>
      )}

      <Keyboard usedLetters={usedLetters} onKeyPress={handleKeyPress} />
    </div>
  )
}

const GuessLine = React.memo<{
  guess: string
  solution: string
  isFinal: boolean
}>(({ guess, solution, isFinal }) => {
  const statuses = useMemo(() => {
    if (!isFinal) return new Array(WORD_LENGTH).fill('unused')

    const result: LetterStatus[] = new Array(WORD_LENGTH).fill('absent')
    const solutionChars = solution.split('')
    const guessChars = guess.split('')

    // First pass: mark correct positions
    for (let i = 0; i < WORD_LENGTH; i++) {
      if (guessChars[i] === solutionChars[i]) {
        result[i] = 'correct'
        solutionChars[i] = '' // Remove to avoid double counting
      }
    }

    // Second pass: mark present letters
    for (let i = 0; i < WORD_LENGTH; i++) {
      if (result[i] === 'correct') continue

      const charIndex = solutionChars.indexOf(guessChars[i])
      if (charIndex >= 0) {
        result[i] = 'present'
        solutionChars[charIndex] = '' // Remove to avoid double counting
      }
    }

    return result
  }, [guess, solution, isFinal])

  const getLetterClassName = (status: LetterStatus) => {
    const base =
      'w-12 h-12 border-2 flex items-center justify-center text-lg font-bold uppercase transition-colors'

    switch (status) {
      case 'correct':
        return `${base} bg-green-500 border-green-600 text-white`
      case 'present':
        return `${base} bg-yellow-400 border-yellow-500 text-white`
      case 'absent':
        return `${base} bg-gray-300 border-gray-400 text-gray-700`
      default:
        return `${base} bg-white border-gray-300 text-gray-800`
    }
  }

  return (
    <div className="flex gap-1">
      {guess.split('').map((char, i) => (
        <div key={i} className={getLetterClassName(statuses[i])}>
          {char.trim()}
        </div>
      ))}
    </div>
  )
})

const Keyboard = React.memo<{
  usedLetters: Record<string, LetterStatus>
  onKeyPress: (key: string) => void
}>(({ usedLetters, onKeyPress }) => {
  const keyboard = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
  ]

  const getKeyClassName = (letter: string) => {
    const base =
      'px-3 py-4 rounded font-semibold text-sm transition-colors cursor-pointer select-none'
    const status = usedLetters[letter]

    switch (status) {
      case 'correct':
        return `${base} bg-green-500 text-white border-green-600`
      case 'present':
        return `${base} bg-yellow-400 text-white border-yellow-500`
      case 'absent':
        return `${base} bg-gray-400 text-gray-700 border-gray-500`
      default:
        return `${base} bg-gray-200 text-gray-800 border-gray-300 hover:bg-gray-300`
    }
  }

  return (
    <div className="flex flex-col gap-2 items-center">
      {keyboard.map((row, i) => (
        <div key={i} className="flex gap-1">
          {i === 2 && (
            <button
              className="px-4 py-4 bg-gray-200 hover:bg-gray-300 rounded font-semibold text-sm transition-colors"
              onClick={() => onKeyPress('Enter')}
            >
              ENTER
            </button>
          )}
          {row.map(letter => (
            <button
              key={letter}
              className={getKeyClassName(letter)}
              onClick={() => onKeyPress(letter)}
            >
              {letter}
            </button>
          ))}
          {i === 2 && (
            <button
              className="px-4 py-4 bg-gray-200 hover:bg-gray-300 rounded font-semibold text-sm transition-colors"
              onClick={() => onKeyPress('Backspace')}
            >
              ⌫
            </button>
          )}
        </div>
      ))}
    </div>
  )
})
