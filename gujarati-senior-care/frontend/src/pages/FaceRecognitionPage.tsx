import React, { useState, useEffect, useRef } from 'react'
import { faceAPI, residentAPI } from '../services/api'

const FaceRecognitionPage = () => {
  const [residentId, setResidentId] = useState<number | null>(null)
  const [residents, setResidents] = useState<any[]>([])
  const [result, setResult] = useState<any>(null)
  const [registeredFaces, setRegisteredFaces] = useState<any[]>([])
  const [isRegistering, setIsRegistering] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [mode, setMode] = useState<'register' | 'recognize' | 'emotion' | 'list'>('list')
  const [emotionResult, setEmotionResult] = useState<any>(null)
  const [emotionHistory, setEmotionHistory] = useState<any[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    residentAPI.list({ size: 100 }).then((r) => setResidents(r.data.items || []))
    loadRegistered()
  }, [])

  const loadRegistered = async () => {
    try {
      const r = await faceAPI.registered()
      setRegisteredFaces(r.data.faces || [])
    } catch {
      setRegisteredFaces([])
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setResult(null)
    setEmotionResult(null)
  }

  const handleRegister = async () => {
    if (!residentId || !selectedFile) return alert('રહીશ અને ફોટો પસંદ કરો')
    setIsRegistering(true)
    try {
      const fd = new FormData()
      fd.append('resident_id', String(residentId))
      fd.append('image', selectedFile)
      await faceAPI.register(fd)
      alert('ફેસ સફળતાપૂર્વક રજીસ્ટર થયો! ✅')
      loadRegistered()
      setSelectedFile(null)
      setPreviewUrl(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch (err: any) {
      alert(err.response?.data?.detail || err.message || 'ફેસ રજીસ્ટ્રેશન નિષ્ફળ')
    } finally {
      setIsRegistering(false)
    }
  }

  const handleRecognize = async () => {
    if (!selectedFile) return alert('ફોટો પસંદ કરો')
    try {
      const fd = new FormData()
      fd.append('image', selectedFile)
      const r = await faceAPI.recognize(fd)
      setResult(r.data)
    } catch (err: any) {
      alert(err.response?.data?.detail || 'ઓળખ નિષ્ફળ')
    }
  }

  const handleDetectEmotion = async () => {
    if (!residentId || !selectedFile) return alert('રહીશ અને ફોટો પસંદ કરો')
    try {
      const fd = new FormData()
      fd.append('resident_id', String(residentId))
      fd.append('image', selectedFile)
      const r = await faceAPI.detectEmotion(fd)
      setEmotionResult(r.data)
    } catch (err: any) {
      alert(err.response?.data?.detail || 'ભાવના ઓળખ નિષ્ફળ')
    }
  }

  const loadEmotionHistory = async (rid: number) => {
    try {
      const r = await faceAPI.emotionHistory(rid)
      setEmotionHistory(r.data.emotions || [])
    } catch {
      setEmotionHistory([])
    }
  }

  useEffect(() => {
    if (residentId && mode === 'emotion') loadEmotionHistory(residentId)
  }, [residentId, mode])

  const tabs = [
    { key: 'list', label: 'રજીસ્ટર્ડ ફેસિસ' },
    { key: 'register', label: 'નવું રજીસ્ટર' },
    { key: 'recognize', label: 'ઓળખો' },
    { key: 'emotion', label: 'ભાવના શોધો' },
  ] as const

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-400 inline-block" /> ફેસ રેકગ્નિશન</h1>

      <div className="flex gap-2 border-b border-primary-100/50 pb-2 overflow-x-auto">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setMode(t.key as typeof mode)}
            className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap ${mode === t.key ? 'bg-primary-100 text-primary-800' : 'text-gray-500'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {mode !== 'list' && (
        <div className="card-premium">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="flex-1 w-full">
              <label className="block mb-2 text-sm font-medium text-gray-700">ફોટો અપલોડ કરો</label>
              <input ref={fileInputRef} type="file" accept="image/*" capture="environment"
                onChange={handleFileSelect}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100" />
            </div>
            {(mode === 'register' || mode === 'emotion') && (
              <select className="input-field w-full sm:w-auto" value={residentId || ''}
                onChange={(e) => setResidentId(Number(e.target.value))}>
                <option value="">રહીશ પસંદ કરો</option>
                {residents.map((r: any) => (
                  <option key={r.id} value={r.id}>{r.first_name} {r.last_name}</option>
                ))}
              </select>
            )}
          </div>

          {previewUrl && (
            <div className="mt-4 flex flex-col sm:flex-row items-start gap-4">
              <img src={previewUrl} alt="Preview" className="w-48 h-48 object-cover rounded-xl border" />
              <div className="flex flex-col gap-2">
                {mode === 'register' && (
                  <button onClick={handleRegister} disabled={isRegistering || !residentId}
                    className="btn-primary">{isRegistering ? '⏳ રજીસ્ટર થાય છે...' : '📸 ફેસ રજીસ્ટર કરો'}</button>
                )}
                {mode === 'recognize' && (
                  <button onClick={handleRecognize} className="btn-primary">🔍 ઓળખો</button>
                )}
                {mode === 'emotion' && (
                  <button onClick={handleDetectEmotion} disabled={!residentId}
                    className="btn-primary">😊 ભાવના શોધો</button>
                )}
              </div>
            </div>
          )}

          {result && (
            <div className="mt-4 p-4 bg-gray-50 rounded-xl">
              <h3 className="font-semibold mb-2">ઓળખ પરિણામ</h3>
              {(result.matches || []).length > 0 ? (
                result.matches.map((m: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-200 last:border-0">
                    <span className="text-2xl">{m.name !== 'Unknown' ? '✅' : '❌'}</span>
                    <div>
                      <div className="font-medium">{m.name || 'ઓળખાયેલ નથી'}</div>
                      {m.confidence && <div className="text-sm text-gray-500">{(m.confidence * 100).toFixed(1)}%</div>}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-gray-500">કોઈ મેળ ખાતો ફેસ મળ્યો નથી</div>
              )}
            </div>
          )}

          {emotionResult && (
            <div className="mt-4 p-4 bg-yellow-50 rounded-xl">
              <h3 className="font-semibold mb-2">ભાવના પરિણામ</h3>
              <div className="flex items-center gap-3">
                <span className="text-3xl">
                  {emotionResult.emotion === 'happy' ? '😊' : emotionResult.emotion === 'sad' ? '😢' :
                   emotionResult.emotion === 'angry' ? '😠' : emotionResult.emotion === 'surprise' ? '😮' :
                   emotionResult.emotion === 'fear' ? '😨' : '😐'}
                </span>
                <div>
                  <div className="font-medium text-lg">{emotionResult.emotion || 'neutral'}</div>
                  <div className="text-sm text-gray-500">
                    {emotionResult.confidence ? `${(emotionResult.confidence * 100).toFixed(1)}%` : ''}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {mode === 'list' && (
        <div className="card-premium">
          <h2 className="font-semibold mb-4">રજીસ્ટર્ડ ફેસિસ ({registeredFaces.length})</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {registeredFaces.map((f: any) => (
              <div key={f.id} className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="w-16 h-16 bg-primary-100 rounded-full mx-auto flex items-center justify-center text-2xl mb-2">👤</div>
                <div className="text-sm font-medium truncate">{f.resident_name || 'N/A'}</div>
                <div className="text-xs text-gray-400">
                  {f.created_at ? new Date(f.created_at).toLocaleDateString('gu') : ''}
                </div>
              </div>
            ))}
            {registeredFaces.length === 0 && (
              <div className="col-span-full text-center py-8 text-gray-500">હજી સુધી કોઈ ફેસ રજીસ્ટર થયો નથી</div>
            )}
          </div>
        </div>
      )}

      {mode === 'emotion' && residentId && emotionHistory.length > 0 && (
        <div className="card-premium">
          <h2 className="font-semibold mb-4">ભાવના હિસ્ટ્રી</h2>
          <div className="space-y-2">
            {emotionHistory.slice(0, 20).map((e: any) => (
              <div key={e.id} className="flex items-center gap-3 py-2 border-b border-gray-100">
                <span className="text-xl">
                  {e.emotion === 'happy' ? '😊' : e.emotion === 'sad' ? '😢' : '😐'}
                </span>
                <div className="flex-1">
                  <span className="font-medium">{e.emotion}</span>
                  <span className="text-sm text-gray-500 ml-2">
                    {e.confidence ? `${(e.confidence * 100).toFixed(0)}%` : ''}
                  </span>
                </div>
                <span className="text-sm text-gray-400">
                  {e.detected_at ? new Date(e.detected_at).toLocaleDateString('gu') : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default FaceRecognitionPage
