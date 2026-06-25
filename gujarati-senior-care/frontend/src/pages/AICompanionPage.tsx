import React, { useState, useEffect, useRef, useCallback } from 'react'
import { aiAPI, residentAPI } from '../services/api'

const AICompanionPage = () => {
  const [messages, setMessages] = useState<any[]>([
    { role: 'assistant', content: 'નમસ્તે! હું તમારો ગુજરાતી AI સાથી છું. હું તમારી કેવી રીતે મદદ કરી શકું? મારી સાથે વાત કરવા માટે કૃપા કરીને નીચે તમારો સંદેશો લખો અથવા માઇક બટન દબાવો.' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [residentId, setResidentId] = useState<number | null>(null)
  const [residents, setResidents] = useState<any[]>([])
  const [stories, setStories] = useState<any[]>([])
  const [bhajans, setBhajans] = useState<any[]>([])
  const [motivation, setMotivation] = useState('')
  const [showContent, setShowContent] = useState<'chat' | 'stories' | 'bhajans' | 'motivation'>('chat')
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [autoSpeak, setAutoSpeak] = useState(true)
  const [samiksha, setSamiksha] = useState('')
  const [sessionId, setSessionId] = useState<string | null>(null)
  const chatEnd = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<any>(null)
  const synthRef = useRef(window.speechSynthesis)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    residentAPI.list({ size: 100 }).then((r) => setResidents(r.data.items || []))
    aiAPI.getStories().then((r) => setStories(r.data.stories || []))
    aiAPI.getBhajans({}).then((r) => setBhajans(r.data.bhajans || []))
    aiAPI.getMotivation().then((r) => setMotivation(r.data.content_gujarati || ''))
  }, [])

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeaking()
        if (recognitionRef.current) recognitionRef.current.stop()
        setIsListening(false)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('keydown', handleKey)
      if (recognitionRef.current) recognitionRef.current.stop()
      synthRef.current.cancel()
    }
  }, [])

  const voicesRef = useRef<SpeechSynthesisVoice[]>([])
  const [voicesReady, setVoicesReady] = useState(false)

  useEffect(() => {
    if ('speechSynthesis' in window) {
      const loadVoices = () => {
        const v = synthRef.current.getVoices()
        if (v.length > 0) {
          voicesRef.current = v
          setVoicesReady(true)
        }
      }
      loadVoices()
      synthRef.current.onvoiceschanged = loadVoices
    }
  }, [])

  const audioRef = useRef<HTMLAudioElement | null>(null)

  const stopSpeaking = useCallback(() => {
    if (synthRef.current) synthRef.current.cancel()
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null }
    setIsSpeaking(false)
  }, [])

  const speakText = useCallback((text: string) => {
    stopSpeaking()
    if (!text) return
    const cleanedText = text.replace(/[^\u0A80-\u0AFF\s\w,.!?]/g, ' ').trim()
    if (!cleanedText) return
    const gujVoice = voicesRef.current.find(v => v.lang.startsWith('gu'))
    if (synthRef.current && gujVoice) {
      const utterance = new SpeechSynthesisUtterance(cleanedText.slice(0, 300))
      utterance.lang = 'gu-IN'
      utterance.rate = 0.85
      utterance.pitch = 1.0
      utterance.voice = gujVoice
      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      utterance.onerror = () => setIsSpeaking(false)
      synthRef.current.speak(utterance)
      return
    }
    if (synthRef.current) {
      const utterance = new SpeechSynthesisUtterance(cleanedText.slice(0, 200))
      utterance.lang = 'gu-IN'
      utterance.rate = 0.85
      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      utterance.onerror = () => setIsSpeaking(false)
      synthRef.current.speak(utterance)
      return
    }
    const audio = new Audio()
    audio.src = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=gu&q=${encodeURIComponent(cleanedText.slice(0, 200))}`
    audio.onplay = () => setIsSpeaking(true)
    audio.onended = () => setIsSpeaking(false)
    audio.onerror = () => setIsSpeaking(false)
    audio.play().catch(() => setIsSpeaking(false))
    audioRef.current = audio
  }, [stopSpeaking])

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognition) {
      setSamiksha('તમારું બ્રાઉઝર વૉઇસ ઇનપુટ સપોર્ટ કરતું નથી. કૃપા કરીને Google Chrome નો ઉપયોગ કરો.')
      return
    }
    if (!residentId) {
      setSamiksha('કૃપા કરીને પહેલા રહીશ પસંદ કરો.')
      return
    }
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    const recognition = new SpeechRecognition()
    recognition.lang = 'gu-IN'
    recognition.continuous = false
    recognition.interimResults = true
    recognition.maxAlternatives = 1
    recognition.onstart = () => {
      setIsListening(true)
      setSamiksha('સાંભળી રહ્યું છે... બોલો')
    }
    recognition.onaudiostart = () => setSamiksha('માઇક્રોફોન ચાલુ... બોલવાનું શરૂ કરો')
    recognition.onsoundstart = () => setSamiksha('અવાજ સંભળાય છે...')
    recognition.onspeechstart = () => setSamiksha('લખી રહ્યું છે...')
    recognition.onresult = (event: any) => {
      let transcript = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript
      }
      setSamiksha(`સાંભળ્યું: "${transcript}"`)
      setInput(transcript)
    }
    recognition.onend = () => {
      setIsListening(false)
      const currentInput = inputRef.current?.value || input
      if (currentInput.trim() && currentInput !== inputRef.current?.value) {
        setTimeout(() => handleSendWithText(currentInput), 300)
      }
      setSamiksha('')
    }
    recognition.onerror = (event: any) => {
      setIsListening(false)
      if (event.error === 'no-speech') {
        setSamiksha('કંઈ સંભળાયું નહીં. ફરી પ્રયાસ કરો.')
      } else if (event.error === 'audio-capture') {
        setSamiksha('માઇક્રોફોન મળ્યો નહીં. કૃપા કરીને માઇક્રોફોન કનેક્ટ કરો.')
      } else if (event.error === 'not-allowed') {
        setSamiksha('માઇક્રોફોન પરવાનગી નથી. કૃપા કરીને બ્રાઉઝર સેટિંગ્સમાં પરવાનગી આપો.')
      } else {
        setSamiksha(`ભૂલ: ${event.error}. ફરી પ્રયાસ કરો.`)
      }
    }
    recognitionRef.current = recognition
    recognition.start()
  }

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setIsListening(false)
    setSamiksha('')
  }

  const handleSendWithText = async (text: string) => {
    if (!text.trim() || !residentId) return
    const trimmed = text.trim()
    setInput('')
    setSamiksha('')
    setMessages((prev) => [...prev, { role: 'user', content: trimmed }])
    setLoading(true)
    try {
      const payload: any = { resident_id: residentId, message: trimmed }
      if (sessionId) payload.session_id = sessionId
      const res = await aiAPI.chat(payload)
      const reply = res.data.response_gujarati
      const newSessionId = res.data.session_id
      if (newSessionId) setSessionId(newSessionId)
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }])
      if (autoSpeak) speakText(reply)
    } catch {
      const errMsg = 'ક્ષમા કરો, કંઈક ભૂલ થઈ. કૃપા કરીને ફરી પ્રયાસ કરો અથવા પેજ રિફ્રેશ કરો.'
      setMessages((prev) => [...prev, { role: 'assistant', content: errMsg }])
    } finally {
      setLoading(false)
    }
  }

  const handleSend = async () => {
    if (!input.trim() || !residentId) return
    handleSendWithText(input.trim())
  }

  const handleQuickAction = (prompt: string) => {
    if (!residentId) return
    handleSendWithText(prompt)
  }

  const clearChat = () => {
    setMessages([
      { role: 'assistant', content: 'નમસ્તે! હું તમારો ગુજરાતી AI સાથી છું. તમારી સાથે ફરી વાત કરતાં મને આનંદ થાય છે. આજે શું કરવાનું મન છે?' }
    ])
    setSessionId(null)
    stopSpeaking()
  }

  const quickActions = [
    { label: 'વાર્તા કહો', prompt: 'કૃપા કરીને મને એક સરસ વાર્તા કહો', icon: '📖' },
    { label: 'ભજન સંભળાવો', prompt: 'કૃપા કરીને એક ભજન સંભળાવો', icon: '🎵' },
    { label: 'પ્રેરણા આપો', prompt: 'મને પ્રેરણા આપો', icon: '✨' },
    { label: 'મજાક કરો', prompt: 'મને એક મજાક કહો', icon: '😄' },
    { label: 'સારું લાગે છે', prompt: 'હું આજે ખૂબ સારું અનુભવું છું', icon: '😊' },
    { label: 'ઉદાસ છું', prompt: 'હું આજે થોડો ઉદાસ છું', icon: '😢' },
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-4 md:space-y-6 px-2 md:px-0 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-400 inline-block" /> ગુજરાતી AI સાથી</h1>
          <p className="text-sm text-gray-500 mt-1">તમારો વ્યક્તિગત ગુજરાતી સંગાથી - વાત કરો, વાર્તા સાંભળો, પ્રેરણા મેળવો</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer select-none">
            <input type="checkbox" checked={autoSpeak} onChange={(e) => setAutoSpeak(e.target.checked)}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 w-4 h-4" />
            <span className="hidden sm:inline">વૉઇસ આઉટપુટ</span>
            <span className="sm:hidden">🔊</span>
          </label>
          {messages.length > 1 && (
            <button onClick={clearChat} className="text-sm text-gray-400 hover:text-red-500 transition-colors" title="ચેટ સાફ કરો">
              🗑️
            </button>
          )}
        </div>
      </div>

      {!residentId && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-amber-800 text-sm font-medium mb-2">કૃપા કરીને એક રહીશ પસંદ કરો</p>
          <select className="input-field max-w-md w-full" value={residentId || ''}
            onChange={(e) => setResidentId(Number(e.target.value))}>
            <option value="">-- રહીશ પસંદ કરો --</option>
            {residents.map((r: any) => (
              <option key={r.id} value={r.id}>{r.first_name} {r.last_name}{r.room_number ? ` (રૂમ ${r.room_number})` : ''}</option>
            ))}
          </select>
        </div>
      )}

      {residentId && (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span>{residents.find((r: any) => r.id === residentId)?.first_name || 'રહીશ'} સાથે વાતચીત</span>
          <button onClick={() => setResidentId(null)} className="ml-2 text-xs text-primary-600 hover:underline">બદલો</button>
        </div>
      )}

      <div className="flex gap-1 border-b border-gray-200 pb-2 overflow-x-auto no-scrollbar">
        {([
          { key: 'chat' as const, label: 'વાતચીત', icon: '💬' },
          { key: 'stories' as const, label: 'વાર્તાઓ', icon: '📖' },
          { key: 'bhajans' as const, label: 'ભજન', icon: '🎵' },
          { key: 'motivation' as const, label: 'પ્રેરણા', icon: '✨' },
        ]).map((t) => (
          <button key={t.key} onClick={() => setShowContent(t.key)}
            className={`flex items-center gap-1.5 px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm whitespace-nowrap transition-all ${
              showContent === t.key ? 'bg-primary-100 text-primary-800 font-medium shadow-sm' : 'text-gray-500 hover:bg-gray-100'
            }`}>
            <span>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {showContent === 'chat' && (
        <div className="card p-3 md:p-5">
          <div className="h-[50vh] md:h-[55vh] overflow-y-auto mb-4 space-y-3 md:space-y-4 scroll-smooth">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} items-end gap-2`}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-sm flex-shrink-0">
                    🤖
                  </div>
                )}
                <div className={`max-w-[88%] md:max-w-[75%] p-3 md:p-4 rounded-2xl text-sm md:text-base leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-primary-500 text-white rounded-br-md shadow-sm'
                    : 'bg-gray-50 text-gray-800 rounded-bl-md border border-gray-100 shadow-sm'
                }`}>
                  <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                  {msg.role === 'assistant' && (
                    <div className="flex gap-2 mt-2 pt-2 border-t border-gray-200/50">
                      <button onClick={(e) => { e.stopPropagation(); speakText(msg.content) }}
                        className={`text-xs px-2 py-1 rounded-md transition-colors ${
                          isSpeaking ? 'bg-primary-100 text-primary-700' : 'text-gray-400 hover:text-primary-600 hover:bg-gray-100'
                        }`}>
                        🔊 સાંભળો
                      </button>
                      <button onClick={() => {
                        navigator.clipboard.writeText(msg.content)
                        setSamiksha('કૉપિ થયું!')
                        setTimeout(() => setSamiksha(''), 2000)
                      }}
                        className="text-xs px-2 py-1 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                        📋 કૉપિ
                      </button>
                    </div>
                  )}
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm flex-shrink-0">
                    👤
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex justify-start items-end gap-2">
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-sm flex-shrink-0">
                  🤖
                </div>
                <div className="bg-gray-50 border border-gray-100 p-4 rounded-2xl rounded-bl-md shadow-sm">
                  <div className="flex gap-1.5 items-center">
                    <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEnd} />
          </div>

          {samiksha && (
            <div className="text-xs text-gray-500 mb-2 text-center animate-pulse bg-gray-50 py-1.5 px-3 rounded-full inline-block mx-auto">
              {samiksha}
            </div>
          )}

          <div className="flex gap-1.5 md:gap-2 mb-3 overflow-x-auto pb-1 no-scrollbar">
            {quickActions.map((action, i) => (
              <button key={i} onClick={() => handleQuickAction(action.prompt)}
                disabled={!residentId || loading}
                className="flex items-center gap-1 px-2.5 md:px-3 py-1.5 md:py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs md:text-sm whitespace-nowrap hover:bg-gray-100 hover:border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                <span>{action.icon}</span>
                <span className="hidden sm:inline">{action.label}</span>
              </button>
            ))}
          </div>

          <div className="flex gap-2 flex-col sm:flex-row">
            <div className="flex gap-2 flex-1">
              <input ref={inputRef} className="input-field flex-1 min-w-0 text-sm md:text-base" placeholder="તમારો સંદેશો અહીં લખો..."
                value={input} onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !loading && handleSend()}
                disabled={!residentId || loading} />
              {isListening ? (
                <button onClick={stopListening}
                  className="bg-red-500 text-white px-3 py-2 rounded-lg whitespace-nowrap animate-pulse flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                  <span className="hidden sm:inline">બંધ કરો</span>
                </button>
              ) : (
                <button onClick={startListening} disabled={!residentId || loading}
                  className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg whitespace-nowrap hover:bg-gray-200 disabled:opacity-40 transition-colors">
                  🎤
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={handleSend} disabled={loading || !residentId || !input.trim()}
                className="btn-primary px-4 md:px-6 whitespace-nowrap text-sm md:text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5">
                {loading ? '...' : 'મોકલો'}
                <span className="hidden sm:inline">→</span>
              </button>
              {isSpeaking && (
                <button onClick={stopSpeaking}
                  className="bg-yellow-500 text-white px-3 py-2 rounded-lg whitespace-nowrap hover:bg-yellow-600 transition-colors text-sm flex items-center gap-1">
                  ⏹
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showContent === 'stories' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
          {stories.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-400">
              <div className="text-4xl mb-3">📖</div>
              <p>હાલમાં કોઈ વાર્તા ઉપલબ્ધ નથી</p>
            </div>
          ) : (stories.map((story: any, i: number) => (
            <div key={i} className="card p-4 md:p-5 hover:shadow-md transition-shadow group">
              <div className="text-2xl mb-3">📖</div>
              <div className="font-semibold text-base md:text-lg text-gray-800 group-hover:text-primary-700 transition-colors">{story.title}</div>
              <div className="text-xs md:text-sm text-gray-500 mt-2 line-clamp-2">{story.moral}</div>
              <button className="mt-3 text-primary-600 text-xs md:text-sm hover:underline font-medium"
                onClick={() => { setShowContent('chat'); setInput(`"${story.title}" વાર્તા સંભળાવો`); setTimeout(() => inputRef.current?.focus(), 100) }}>
                AI સાથીને પૂછો →
              </button>
            </div>
          )))}
        </div>
      )}

      {showContent === 'bhajans' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
          {bhajans.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-400">
              <div className="text-4xl mb-3">🎵</div>
              <p>હાલમાં કોઈ ભજન ઉપલબ્ધ નથી</p>
            </div>
          ) : (bhajans.map((b: any, i: number) => (
            <div key={i} className="card p-4 md:p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-3">
                <span className="text-3xl mt-1">🎵</span>
                <div className="min-w-0">
                  <div className="font-semibold text-base md:text-lg text-gray-800">{b.title_gujarati || b.title}</div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {b.deity_theme || b.deity || 'ભગવાન'} 
                    {b.mood ? <span className="ml-1.5 px-1.5 py-0.5 bg-gray-100 rounded-full text-xs">{b.mood}</span> : null}
                  </div>
                </div>
              </div>
              <div className="mt-3 text-gray-600 text-xs md:text-sm bg-gray-50 p-3 rounded-xl leading-relaxed">
                {b.text || b.lyrics_gujarati || b.title_gujarati || b.title}
              </div>
              <button className="mt-3 text-primary-600 text-xs md:text-sm hover:underline font-medium"
                onClick={() => { setShowContent('chat'); setInput(`"${b.title_gujarati || b.title}" ભજન સંભળાવો`); setTimeout(() => inputRef.current?.focus(), 100) }}>
                AI સાથીને ગાવા કહો →
              </button>
            </div>
          )))}
        </div>
      )}

      {showContent === 'motivation' && (
        <div className="card text-center py-8 md:py-16 px-4 md:px-8">
          <div className="text-4xl md:text-6xl mb-4 md:mb-6">🌟</div>
          <div className="text-lg md:text-2xl font-semibold text-gray-800 leading-relaxed max-w-2xl mx-auto">
            "{motivation || 'જીવન સુંદર છે, દરેક દિવસનો આનંદ માણો.'}"
          </div>
          <div className="flex items-center justify-center gap-3 mt-8">
            <button onClick={async () => {
              try {
                const r = await aiAPI.getMotivation()
                const newMot = r.data.content_gujarati
                setMotivation(newMot)
                if (autoSpeak) speakText(newMot)
              } catch {
                setSamiksha('પ્રેરણા મેળવવામાં ભૂલ થઈ')
                setTimeout(() => setSamiksha(''), 2000)
              }
            }} className="btn-primary px-6 py-2.5 text-sm md:text-base flex items-center gap-2">
              ✨ નવી પ્રેરણા
            </button>
            <button onClick={() => { if (motivation) speakText(motivation) }}
              className="px-4 py-2.5 bg-gray-100 rounded-xl text-sm hover:bg-gray-200 transition-colors">
              🔊 સાંભળો
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AICompanionPage
