import React, { useState, useEffect, useRef } from 'react'
import { moodAPI, residentAPI, faceAPI } from '../services/api'
import { getMoodEmoji, getMoodLabel } from '../utils/helpers'

const MoodPage = () => {
  const [residentId, setResidentId] = useState<number | null>(null)
  const [residents, setResidents] = useState<any[]>([])
  const [moodLevel, setMoodLevel] = useState<number>(0)
  const [reason, setReason] = useState('')
  const [history, setHistory] = useState<any[]>([])
  const [trends, setTrends] = useState<any>(null)
  const [wellness, setWellness] = useState<any>(null)
  const [tab, setTab] = useState<'log' | 'history' | 'trends' | 'wellness' | 'face' | 'quick'>('log')
  const [facialMood, setFacialMood] = useState<any>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [cameraActive, setCameraActive] = useState(false)
  const [quickMoods] = useState([
    { level: 5, emoji: '😊', label: 'ખુશ' },
    { level: 4, emoji: '🙂', label: 'સારું' },
    { level: 3, emoji: '😐', label: 'સામાન્ય' },
    { level: 2, emoji: '😔', label: 'ઉદાસ' },
    { level: 1, emoji: '😢', label: 'ખૂબ ઉદાસ' },
  ])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  useEffect(() => {
    residentAPI.list({ size: 100 }).then((r) => setResidents(r.data.items || []))
  }, [])

  useEffect(() => {
    if (residentId) {
      moodAPI.history(residentId).then((r) => setHistory(r.data.moods || []))
      moodAPI.trends(residentId).then((r) => setTrends(r.data))
      moodAPI.wellnessReport(residentId).then((r) => setWellness(r.data))
    }
  }, [residentId])

  const submitMood = async () => {
    if (!residentId || !moodLevel) return
    await moodAPI.log({ resident_id: residentId, mood_level: moodLevel, reason_text: reason })
    setMoodLevel(0)
    setReason('')
    alert('મૂડ સફળતાપૂર્વક સેવ થયો!')
    const r = await moodAPI.history(residentId)
    setHistory(r.data.moods || [])
  }

  const handleQuickMood = async (level: number) => {
    if (!residentId) return alert('પહેલા રહીશ પસંદ કરો')
    try {
      await moodAPI.log({ resident_id: residentId, mood_level: level, reason_text: '' })
      alert(`${getMoodEmoji(level)} મૂડ સેવ થયો!`)
      const r = await moodAPI.history(residentId)
      setHistory(r.data.moods || [])
    } catch {
      alert('મૂડ સેવ કરવામાં ભૂલ')
    }
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      streamRef.current = stream
      if (videoRef.current) videoRef.current.srcObject = stream
      setCameraActive(true)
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
  }

  useEffect(() => {
    return () => { stopCamera() }
  }, [])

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
      stopCamera()
      setIsProcessing(true)
      try {
        const fd = new FormData()
        fd.append('resident_id', String(residentId))
        fd.append('image', blob, 'capture.jpg')
        const r = await faceAPI.detectEmotion(fd)
        setFacialMood(r.data)
        const emotionToLevel: Record<string, number> = {
          happy: 5, joy: 5, neutral: 3, sad: 2, angry: 1, fear: 2, surprise: 4,
        }
        const level = emotionToLevel[r.data.emotion] || 3
        await moodAPI.log({
          resident_id: residentId,
          mood_level: level,
          reason_text: `ફેસ ડિટેક્શન: ${r.data.emotion}`,
          emotion_tags: r.data.emotion,
        })
        alert(`${getMoodEmoji(level)} ચહેરા પરથી મૂડ શોધીને સેવ કર્યો!`)
        const hist = await moodAPI.history(residentId)
        setHistory(hist.data.moods || [])
      } catch (err: any) {
        alert(err.response?.data?.detail || 'ચહેરો શોધવામાં ભૂલ')
      } finally {
        setIsProcessing(false)
      }
    }, 'image/jpeg', 0.9)
  }

  const handleFacialDetection = async () => {
    const fileInput = fileInputRef.current
    if (!fileInput?.files?.length || !residentId) return alert('ફોટો પસંદ કરો અને રહીશ પસંદ કરો')
    setIsProcessing(true)
    try {
      const fd = new FormData()
      fd.append('resident_id', String(residentId))
      fd.append('image', fileInput.files[0])
      const r = await faceAPI.detectEmotion(fd)
      setFacialMood(r.data)

      const emotionToLevel: Record<string, number> = {
        happy: 5, joy: 5, neutral: 3, sad: 2, angry: 1, fear: 2, surprise: 4,
      }
      const level = emotionToLevel[r.data.emotion] || 3
      await moodAPI.log({
        resident_id: residentId,
        mood_level: level,
        reason_text: `ફેસ ડિટેક્શન: ${r.data.emotion}`,
        emotion_tags: r.data.emotion,
      })
      alert(`${getMoodEmoji(level)} ચહેરા પરથી મૂડ શોધીને સેવ કર્યો!`)
      const hist = await moodAPI.history(residentId)
      setHistory(hist.data.moods || [])
    } catch (err: any) {
      alert(err.response?.data?.detail || 'ચહેરો શોધવામાં ભૂલ')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-400 inline-block" /> મૂડ ટ્રેકિંગ</h1>

      {!residentId && (
        <select className="input-field max-w-md" value={residentId || ''}
          onChange={(e) => setResidentId(Number(e.target.value))}>
          <option value="">રહીશ પસંદ કરો</option>
          {residents.map((r: any) => (
            <option key={r.id} value={r.id}>{r.first_name} {r.last_name}</option>
          ))}
        </select>
      )}

      <div className="flex gap-2 border-b border-primary-100/50 pb-2 overflow-x-auto">
        {(['log', 'quick', 'face', 'history', 'trends', 'wellness'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-all ${tab === t ? 'bg-primary-100 text-primary-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {t === 'log' ? 'લોગ' : t === 'quick' ? 'ઝડપી' : t === 'face' ? 'ચહેરો' : t === 'history' ? 'હિસ્ટ્રી' : t === 'trends' ? 'ટ્રેન્ડ' : 'વેલનેસ'}
          </button>
        ))}
      </div>

      {tab === 'quick' && residentId && (
        <div className="card-premium">
          <h2 className="text-lg font-semibold text-center mb-6">આજે તમે કેવું અનુભવો છો?</h2>
          <div className="grid grid-cols-5 gap-2 md:gap-4">
            {quickMoods.map((qm) => (
              <button key={qm.level} onClick={() => handleQuickMood(qm.level)}
                className="flex flex-col items-center p-3 md:p-4 rounded-xl bg-gray-50 hover:bg-primary-50 hover:scale-105 transition-all">
                <span className="text-3xl md:text-4xl">{qm.emoji}</span>
                <span className="text-xs md:text-sm mt-1 text-gray-600">{qm.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'log' && residentId && (
        <div className="card-premium max-w-lg mx-auto">
          <h2 className="text-lg font-semibold text-center mb-6">આજે તમે કેવું અનુભવો છો?</h2>
          <div className="flex justify-center gap-2 md:gap-4 mb-6">
            {[1, 2, 3, 4, 5].map((level) => (
              <button key={level} onClick={() => setMoodLevel(level)}
                className={`mood-btn text-3xl md:text-4xl ${moodLevel === level ? 'selected' : ''}`}>
                {getMoodEmoji(level)}
              </button>
            ))}
          </div>
          {moodLevel > 0 && (
            <div className="text-center mb-4">
              <div className="text-xl">{getMoodLabel(moodLevel)}</div>
            </div>
          )}
          <textarea className="input-field" rows={3} placeholder="કંઈક કહેવા માંગો છો? (વૈકલ્પિક)"
            value={reason} onChange={(e) => setReason(e.target.value)} />
          <button onClick={submitMood} disabled={!moodLevel}
            className="btn-primary w-full mt-4">સેવ કરો</button>
        </div>
      )}

      {tab === 'face' && residentId && (
        <div className="card-premium max-w-lg mx-auto">
          <h2 className="text-lg font-semibold text-center mb-4">ચહેરા પરથી મૂડ શોધો</h2>
          <p className="text-sm text-gray-500 text-center mb-4">ફોટો લો અથવા અપલોડ કરો, AI તમારો મૂડ શોધી કાઢશે</p>

          <div className="flex gap-2 mb-4">
            {!cameraActive ? (
              <button onClick={startCamera} className="btn-secondary flex-1">📷 કેમેરા ખોલો</button>
            ) : (
              <button onClick={stopCamera} className="btn-secondary flex-1">🔴 કેમેરા બંધ કરો</button>
            )}
          </div>

          {cameraActive && (
            <div className="mb-4">
              <video ref={videoRef} autoPlay playsInline className="w-full rounded-xl border" />
              <div className="flex gap-2 mt-2">
                <button onClick={captureAndDetect} disabled={isProcessing}
                  className="btn-primary flex-1">{isProcessing ? '⏳...' : '📸 ફોટો લો અને શોધો'}</button>
              </div>
            </div>
          )}

          <canvas ref={canvasRef} className="hidden" />

          <div className="flex items-center gap-2 mb-4">
            <hr className="flex-1 border-gray-200" />
            <span className="text-sm text-gray-400">અથવા</span>
            <hr className="flex-1 border-gray-200" />
          </div>

          <input ref={fileInputRef} type="file" accept="image/*" capture="environment"
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 mb-4" />
          <button onClick={handleFacialDetection} disabled={isProcessing || cameraActive}
            className="btn-primary w-full">{isProcessing ? '⏳ પ્રોસેસ થાય છે...' : '📸 ફોટો અપલોડ કરી શોધો'}</button>

          {facialMood && (
            <div className="mt-4 p-4 bg-yellow-50 rounded-xl text-center">
              <div className="text-4xl mb-2">
                {facialMood.emotion === 'happy' ? '😊' : facialMood.emotion === 'sad' ? '😢' :
                 facialMood.emotion === 'angry' ? '😠' : facialMood.emotion === 'surprise' ? '😮' : '😐'}
              </div>
              <div className="font-semibold text-lg">{facialMood.emotion || 'neutral'}</div>
              {facialMood.confidence && (
                <div className="text-sm text-gray-500">{(facialMood.confidence * 100).toFixed(1)}%</div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="card-premium">
          <h2 className="font-semibold mb-4">મૂડ હિસ્ટ્રી</h2>
          <div className="space-y-2">
            {history.map((m: any) => (
              <div key={m.id} className="flex items-center gap-4 py-2 border-b border-gray-100">
                <span className="text-2xl">{getMoodEmoji(m.mood_level)}</span>
                <div className="flex-1">
                  <div className="font-medium">{getMoodLabel(m.mood_level)}</div>
                  {m.reason_text && <div className="text-sm text-gray-500">{m.reason_text}</div>}
                  {m.emotion_tags && <div className="text-xs text-primary-500">#{m.emotion_tags}</div>}
                </div>
                <span className="text-sm text-gray-400">
                  {new Date(m.logged_at).toLocaleDateString('gu')}
                </span>
              </div>
            ))}
            {history.length === 0 && (
              <div className="text-center py-8 text-gray-500">હજી સુધી કોઈ મૂડ લોગ નથી</div>
            )}
          </div>
        </div>
      )}

      {tab === 'trends' && trends && (
        <div className="card-premium">
          <h2 className="font-semibold mb-4">મૂડ ટ્રેન્ડ</h2>
          <div className="text-center mb-4">
            <div className="text-sm text-gray-500">એવરેજ મૂડ</div>
            <div className="text-3xl font-bold text-primary-600">
              {getMoodEmoji(Math.round(trends.overall_average || 3))} {(trends.overall_average || 0).toFixed(1)}
            </div>
          </div>
          <div className="space-y-2">
            {(trends.daily || []).map((d: any, i: number) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-sm w-24">{d.date}</span>
                <div className="flex-1 bg-gray-200 rounded-full h-4">
                  <div className="bg-primary-400 rounded-full h-4" style={{ width: `${(d.avg_mood / 5) * 100}%` }} />
                </div>
                <span className="text-sm">{getMoodEmoji(Math.round(d.avg_mood))}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'wellness' && wellness && (
        <div className="space-y-4">
          <div className="stat-card">
            <div className="text-sm text-gray-500">7 દિવસનો એવરેજ મૂડ</div>
            <div className="text-3xl font-bold text-primary-600">{wellness.average_mood_7d}</div>
          </div>
          <div className={`card ${wellness.assessment === 'Critical' ? 'bg-red-50 border-red-200' :
            wellness.assessment === 'Needs Attention' ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200'}`}>
            <div className="flex items-center gap-3">
              <span className="text-2xl">
                {wellness.assessment === 'Good' ? '✅' : wellness.assessment === 'Needs Attention' ? '⚠️' : '🔴'}
              </span>
              <div>
                <div className="font-semibold">આકારણી: {wellness.assessment}</div>
                <div className="text-sm text-gray-600">
                  {wellness.total_logs_7d} લોગ્સ, {wellness.low_mood_count} લો મૂડ
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MoodPage
