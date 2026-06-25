import React, { useState, useEffect, useRef } from 'react'
import { gameAPI, residentAPI, faceAPI } from '../services/api'

const emojiCards = ['🌸', '🌺', '🌻', '🌷', '🌹', '🍀', '🌿', '🌼', '⭐', '🌈', '🦋', '🐦']

const TARGET_EMOTIONS = [
  { gu: 'ખુશ', en: 'happy', emoji: '😊' },
  { gu: 'આશ્ચર્ય', en: 'surprise', emoji: '😮' },
  { gu: 'સામાન્ય', en: 'neutral', emoji: '😐' },
]

const GamesPage = () => {
  const [residentId, setResidentId] = useState<number | null>(null)
  const [residents, setResidents] = useState<any[]>([])
  const [dailyScore, setDailyScore] = useState<any>(null)
  const [gameHistory, setGameHistory] = useState<any>(null)
  const [cards, setCards] = useState<any[]>([])
  const [flipped, setFlipped] = useState<number[]>([])
  const [matched, setMatched] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [gameStarted, setGameStarted] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [gridSize, setGridSize] = useState(16)
  const [showScores, setShowScores] = useState(false)

  const [gameTab, setGameTab] = useState<'memory' | 'camera'>('memory')
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraProcessing, setCameraProcessing] = useState(false)
  const [targetEmotion, setTargetEmotion] = useState(TARGET_EMOTIONS[0])
  const [cameraScore, setCameraScore] = useState(0)
  const [cameraRound, setCameraRound] = useState(0)
  const [cameraResult, setCameraResult] = useState<string | null>(null)
  const [cameraMessage, setCameraMessage] = useState('તૈયાર છો? કેમેરા ખોલો અને રમો!')
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    residentAPI.list({ size: 100 }).then((r) => setResidents(r.data.items || []))
  }, [])

  useEffect(() => {
    if (residentId) {
      gameAPI.dailyScore(residentId).then((r) => setDailyScore(r.data))
      gameAPI.history(residentId).then((r) => setGameHistory(r.data))
    }
  }, [residentId])

  const startGame = (size: number) => {
    const pairs = size / 2
    const values = emojiCards.slice(0, pairs)
    const shuffled = [...values, ...values].sort(() => Math.random() - 0.5)
      .map((val, i) => ({ id: i, value: val }))
    setCards(shuffled)
    setFlipped([])
    setMatched([])
    setMoves(0)
    setGameOver(false)
    setGameStarted(true)
    setGridSize(size)
  }

  const flipCard = (id: number) => {
    if (flipped.length === 2 || matched.includes(id) || flipped.includes(id) || gameOver) return
    const newFlipped = [...flipped, id]
    setFlipped(newFlipped)
    if (newFlipped.length === 2) {
      setMoves((m) => m + 1)
      const [first, second] = newFlipped
      if (cards[first].value === cards[second].value) {
        const newMatched = [...matched, first, second]
        setMatched(newMatched)
        setFlipped([])
        if (newMatched.length === cards.length) {
          setGameOver(true)
          saveScore(moves + 1)
        }
      } else {
        setTimeout(() => setFlipped([]), 800)
      }
    }
  }

  const saveScore = async (totalMoves: number) => {
    if (!residentId) return
    const score = Math.max(100 - totalMoves * 5, 10)
    try {
      await gameAPI.submitMemoryGame(1, {
        resident_id: residentId,
        score,
        moves: totalMoves,
        completed: true,
      })
      const ds = await gameAPI.dailyScore(residentId)
      setDailyScore(ds.data)
      const h = await gameAPI.history(residentId)
      setGameHistory(h.data)
    } catch {
      // ignore save errors
    }
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
      streamRef.current = stream
      if (videoRef.current) videoRef.current.srcObject = stream
      setCameraActive(true)
      setCameraMessage('તમારો ચહેરો કેમેરામાં બતાવો!')
      newRound()
    } catch {
      alert('કેમેરા શરૂ કરવામાં ભૂલ. કૃપા કરીને પરવાનગી આપો.')
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    setCameraActive(false)
    setCameraResult(null)
  }

  const newRound = () => {
    const next = TARGET_EMOTIONS[Math.floor(Math.random() * TARGET_EMOTIONS.length)]
    setTargetEmotion(next)
    setCameraResult(null)
    setCameraMessage(`બતાવો: ${next.emoji} ${next.gu}`)
  }

  const captureAndDetect = async () => {
    if (!videoRef.current || !canvasRef.current || !residentId) return
    const video = videoRef.current
    const canvas = canvasRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0)
    canvas.toBlob(async (blob) => {
      if (!blob) return
      setCameraProcessing(true)
      try {
        const fd = new FormData()
        fd.append('resident_id', String(residentId))
        fd.append('image', blob, 'capture.jpg')
        const r = await faceAPI.detectEmotion(fd)
        const detected = r.data.emotion || 'neutral'
        const match = detected === targetEmotion.en
        setCameraResult(detected)
        if (match) {
          const points = 10
          setCameraScore(prev => prev + points)
          setCameraMessage(`🎉 સાચું! ${targetEmotion.emoji} તમે જીત્યા! +${points} પોઈન્ટ્સ`)
          setCameraRound(prev => prev + 1)
          setTimeout(() => {
            if (cameraRound < 4) newRound()
            else {
              setCameraMessage(`🏆 રમત પૂરી! તમારો સ્કોર: ${cameraScore + points}`)
              saveCameraScore(cameraScore + points)
            }
          }, 2000)
        } else {
          setCameraMessage(`ફરી પ્રયાસ કરો! તમે ${targetEmotion.gu} બતાવો, હું ${detected} જોયું`)
        }
      } catch {
        setCameraMessage('ભૂલ, ફરી પ્રયાસ કરો')
      } finally {
        setCameraProcessing(false)
      }
    }, 'image/jpeg', 0.9)
  }

  const uploadAndDetect = async () => {
    const fileInput = fileInputRef.current
    if (!fileInput?.files?.length || !residentId) return
    setCameraProcessing(true)
    try {
      const fd = new FormData()
      fd.append('resident_id', String(residentId))
      fd.append('image', fileInput.files[0])
      const r = await faceAPI.detectEmotion(fd)
      const detected = r.data.emotion || 'neutral'
      const match = detected === targetEmotion.en
      setCameraResult(detected)
      if (match) {
        const points = 10
        setCameraScore(prev => prev + points)
        setCameraMessage(`🎉 સાચું! +${points} પોઈન્ટ્સ`)
        setCameraRound(prev => prev + 1)
        setTimeout(() => {
          if (cameraRound < 4) newRound()
          else {
            setCameraMessage(`🏆 રમત પૂરી! સ્કોર: ${cameraScore + points}`)
            saveCameraScore(cameraScore + points)
          }
        }, 2000)
      } else {
        setCameraMessage(`ફરી પ્રયાસ કરો! તમારે ${targetEmotion.gu} બતાવવાનું છે, મેં ${detected} જોયું`)
      }
    } catch {
      setCameraMessage('ભૂલ, ફરી પ્રયાસ કરો')
    } finally {
      setCameraProcessing(false)
    }
  }

  const saveCameraScore = async (score: number) => {
    try {
      await gameAPI.submitMemoryGame(2, {
        resident_id: residentId, score, moves: 0, completed: true,
      })
      const ds = await gameAPI.dailyScore(residentId)
      setDailyScore(ds.data)
    } catch { /* ignore */ }
  }

  const resetCameraGame = () => {
    setCameraScore(0)
    setCameraRound(0)
    setCameraResult(null)
    if (cameraActive) stopCamera()
    setCameraMessage('તૈયાર છો? કેમેરા ખોલો અને રમો!')
  }

  const cols = gridSize === 16 ? 4 : gridSize === 12 ? 4 : 6

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
        streamRef.current = null
      }
    }
  }, [])

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-400 inline-block" /> મગજ કસરત 🧠</h1>

      <div className="flex gap-2 border-b border-primary-100/50 pb-2">
        <button onClick={() => setGameTab('memory')}
          className={`px-4 py-2 rounded-lg text-sm transition-all ${gameTab === 'memory' ? 'bg-primary-100 text-primary-800 font-medium' : 'text-gray-500 hover:text-gray-700'}`}>
          🧠 મેમરી ગેમ
        </button>
        <button onClick={() => setGameTab('camera')}
          className={`px-4 py-2 rounded-lg text-sm transition-all ${gameTab === 'camera' ? 'bg-primary-100 text-primary-800 font-medium' : 'text-gray-500 hover:text-gray-700'}`}>
          📸 કેમેરા ગેમ
        </button>
      </div>

      {!residentId && (
        <select className="input-field max-w-md" value={residentId || ''}
          onChange={(e) => setResidentId(Number(e.target.value))}>
          <option value="">રહીશ પસંદ કરો</option>
          {residents.map((r: any) => (
            <option key={r.id} value={r.id}>{r.first_name} {r.last_name}</option>
          ))}
        </select>
      )}

      {gameTab === 'memory' && (
        <>
      {residentId && dailyScore && !gameStarted && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="stat-card text-center">
            <div className="text-2xl">🎯</div>
            <div className="text-2xl font-bold text-primary-600">{dailyScore.total_score || 0}</div>
            <div className="text-sm text-gray-500">આજનો સ્કોર</div>
          </div>
          <div className="stat-card text-center">
            <div className="text-2xl">🎮</div>
            <div className="text-2xl font-bold text-primary-600">{dailyScore.games_played || 0}</div>
            <div className="text-sm text-gray-500">રમતો</div>
          </div>
          <div className="stat-card text-center">
            <div className="text-2xl">🔥</div>
            <div className="text-2xl font-bold text-primary-600">{dailyScore.streak_days || 0}</div>
            <div className="text-sm text-gray-500">સ્ટ્રીક</div>
          </div>
        </div>
      )}

      {!gameStarted && !showScores && (
        <div className="card-premium text-center py-8">
          <div className="text-6xl mb-4">🧠</div>
          <h2 className="text-xl font-semibold mb-2">મેમરી ગેમ</h2>
          <p className="text-gray-500 mb-6">કાર્ડ્સના જોડા મેળવો અને તમારી યાદશક્તિ કસો!</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <button onClick={() => startGame(12)} className="btn-primary" disabled={!residentId}>
              ૬ જોડા (સરળ)
            </button>
            <button onClick={() => startGame(16)} className="btn-primary" disabled={!residentId}>
              ૮ જોડા (મધ્યમ)
            </button>
            <button onClick={() => startGame(24)} className="btn-primary" disabled={!residentId}>
              ૧૨ જોડા (મુશ્કેલ)
            </button>
          </div>
          {residentId && (
            <button onClick={() => setShowScores(true)} className="text-primary-600 text-sm mt-6 hover:underline">
              મારા સ્કોર જુઓ
            </button>
          )}
        </div>
      )}

      {gameStarted && (
        <div className="card-premium">
          <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
            <div className="flex gap-4">
              <span className="text-lg font-semibold">મૂવ્સ: {moves}</span>
              <span className="text-lg font-semibold">મેચ: {matched.length / 2}/{cards.length / 2}</span>
            </div>
            <button onClick={() => setGameStarted(false)}
              className="text-red-500 text-sm hover:underline">બંધ કરો</button>
          </div>
          {gameOver && (
            <div className="text-center py-4 bg-green-50 rounded-xl mb-4">
              <div className="text-4xl mb-2">🎉</div>
              <div className="text-xl font-bold text-green-700">અભિનંદન! તમે જીત્યા!</div>
              <div className="text-gray-600">{moves} મૂવ્સમાં પૂર્ણ કર્યું</div>
              <button onClick={() => setGameStarted(false)} className="btn-primary mt-3">
                નવી ગેમ રમો
              </button>
            </div>
          )}
          <div className={`grid gap-2 md:gap-3 max-w-lg mx-auto`}
            style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
            {cards.map((card) => {
              const isFlipped = flipped.includes(card.id) || matched.includes(card.id)
              return (
                <button key={card.id} onClick={() => flipCard(card.id)}
                  className={`aspect-square text-2xl md:text-3xl rounded-xl transition-all duration-300 ${
                    isFlipped
                      ? 'bg-primary-100 scale-100 shadow-md'
                      : 'bg-gradient-to-br from-primary-400 to-primary-600 scale-95 hover:scale-100 shadow'
                  } ${matched.includes(card.id) ? 'ring-2 ring-green-400' : ''}`}>
                  {isFlipped ? card.value : '❓'}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {showScores && !gameStarted && (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <h2 className="font-semibold text-lg">મારા સ્કોર</h2>
            <button onClick={() => setShowScores(false)} className="text-primary-600 text-sm hover:underline">
              ગેમ રમો
            </button>
          </div>
          <div className="card-premium">
            {gameHistory?.daily_scores?.length > 0 ? (
              <div className="space-y-2">
                {(gameHistory.daily_scores || []).slice(0, 30).map((s: any) => (
                  <div key={s.id} className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">{s.score_date}</span>
                    <span className="font-semibold text-primary-600">{s.total_score}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                હજી સુધી કોઈ સ્કોર નથી
              </div>
            )}
          </div>
          <div className="card-premium">
            <h3 className="font-semibold mb-3">છેલ્લી મેમરી ગેમ</h3>
            {(gameHistory?.memory_games || []).length > 0 ? (
              <div className="space-y-2">
                {(gameHistory.memory_games || []).slice(0, 10).map((g: any) => (
                  <div key={g.id} className="flex justify-between py-2 border-b border-gray-100 text-sm">
                    <span>{g.moves} મૂવ્સ</span>
                    <span className="font-semibold">{g.score} પોઈન્ટ્સ</span>
                    <span className="text-gray-400">{new Date(g.attempted_at).toLocaleDateString('gu')}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-500">હજી કોઈ ગેમ રમી નથી</div>
            )}
          </div>
        </div>
      )}
        </>
      )}

      {gameTab === 'camera' && (
        <div className="card-premium max-w-lg mx-auto">
          <h2 className="text-lg font-semibold text-center mb-2">📸 કેમેરા ગેમ - લાગણી ઓળખો</h2>
          <p className="text-sm text-gray-500 text-center mb-4">કેમેરામાં તમારો ચહેરો બતાવો અને યોગ્ય લાગણી દર્શાવો!</p>

          <div className="text-center mb-4">
            <div className="text-sm text-gray-500">રાઉન્ડ {cameraRound + 1}/5 | સ્કોર: {cameraScore}</div>
          </div>

          <div className="bg-gradient-to-r from-primary-50 to-yellow-50 rounded-xl p-6 text-center mb-4">
            <div className="text-5xl mb-2">{targetEmotion.emoji}</div>
            <div className="text-xl font-bold text-primary-700">{targetEmotion.gu} બતાવો!</div>
          </div>

          <div className="flex gap-2 mb-4">
            {!cameraActive ? (
              <button onClick={startCamera} className="btn-secondary flex-1" disabled={!residentId}>
                📷 કેમેરા ખોલો
              </button>
            ) : (
              <button onClick={stopCamera} className="btn-secondary flex-1">🔴 કેમેરા બંધ કરો</button>
            )}
            <button onClick={resetCameraGame} className="btn-secondary">
              🔄 નવી રમત
            </button>
          </div>

          {cameraActive && (
            <div className="mb-4">
              <video ref={videoRef} autoPlay playsInline className="w-full rounded-xl border" />
              <div className="flex gap-2 mt-2">
                <button onClick={captureAndDetect} disabled={cameraProcessing}
                  className="btn-primary flex-1">
                  {cameraProcessing ? '⏳ પ્રોસેસ...' : '📸 ફોટો લો'}
                </button>
              </div>
            </div>
          )}

          <canvas ref={canvasRef} className="hidden" />

          <div className="flex items-center gap-2 mb-4">
            <hr className="flex-1 border-gray-200" />
            <span className="text-sm text-gray-400">અથવા</span>
            <hr className="flex-1 border-gray-200" />
          </div>

          <input ref={fileInputRef} type="file" accept="image/*" capture="user"
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 mb-4" />
          <button onClick={uploadAndDetect} disabled={cameraProcessing}
            className="btn-primary w-full">
            {cameraProcessing ? '⏳ પ્રોસેસ...' : '📸 ફોટો અપલોડ કરો'}
          </button>

          {cameraResult && (
            <div className="mt-4 p-4 bg-gray-50 rounded-xl text-center">
              <div className="text-sm text-gray-500">શોધાયેલ લાગણી:</div>
              <div className="text-2xl font-bold text-primary-600">{cameraResult}</div>
            </div>
          )}

          <div className="mt-4 p-4 bg-primary-50/50 rounded-xl text-center">
            <p className="text-sm text-gray-600">{cameraMessage}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default GamesPage
