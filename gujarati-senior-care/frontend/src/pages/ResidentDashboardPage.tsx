import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { moodAPI, activityAPI, gameAPI } from '../services/api'
import { getMoodEmoji } from '../utils/helpers'
import { Link } from 'react-router-dom'

const ResidentDashboardPage = () => {
  const { user } = useAuth()
  const [todayMood, setTodayMood] = useState<number | null>(null)
  const [todayPlan, setTodayPlan] = useState<any[]>([])
  const [score, setScore] = useState(0)
  const [greeting, setGreeting] = useState('')

  useEffect(() => {
    if (!user) return
    fetchTodayData()
    fetchGameScore()
    setGreeting(getGreeting())
  }, [user])

  const fetchTodayData = async () => {
    const rid = (user as any)?.resident_id
    if (!rid) return
    try {
      const [moodsR, planR] = await Promise.all([
        moodAPI.history(rid),
        activityAPI.todayPlan(rid),
      ])
      const moods = moodsR.data.moods || []
      if (moods.length > 0) setTodayMood(moods[0].mood_level)
      setTodayPlan(planR.data.plan || [])
    } catch {
      // ignore
    }
  }

  const fetchGameScore = async () => {
    const rid = (user as any)?.resident_id
    if (!rid) return
    try {
      const r = await gameAPI.dailyScore(rid)
      setScore(r.data.total_score || 0)
    } catch {
      // ignore
    }
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'સુપ્રભાત'
    if (hour < 17) return 'નમસ્કાર'
    return 'શુભ સાંજ'
  }

  const quickActions = [
    { label: 'મૂડ લોગ', icon: '😊', color: 'from-amber-100 to-amber-200', path: '/mood' },
    { label: 'એક્ટિવિટી', icon: '🚶', color: 'from-emerald-100 to-emerald-200', path: '/activities' },
    { label: 'ગેમ્સ', icon: '🧩', color: 'from-blue-100 to-blue-200', path: '/games' },
    { label: 'AI કમ્પેનિયન', icon: '🤖', color: 'from-purple-100 to-purple-200', path: '/ai-companion' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Premium Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-600 via-maroon-600 to-primary-700 p-6 md:p-8 text-white shadow-premium-lg">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gold-400/10 rounded-full blur-3xl" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-3xl">🙏</span>
            <h1 className="text-2xl md:text-3xl font-bold font-gujarati-serif">{greeting}</h1>
          </div>
          <p className="text-xl font-medium">{user?.full_name || user?.email}</p>
          <p className="text-primary-100/70 text-sm mt-1">સુદામા વૃધ્ધાશ્રમ, ડીસામાં તમારું સ્વાગત છે — તમારો દિવસ શુભ રહે ❤️</p>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickActions.map((action) => (
          <Link key={action.label} to={action.path}
            className={`bg-gradient-to-br ${action.color} rounded-xl p-4 md:p-5 text-center card-premium group`}>
            <div className="text-3xl md:text-4xl mb-2 group-hover:scale-110 transition-transform inline-block">{action.icon}</div>
            <div className="text-sm font-medium text-gray-700">{action.label}</div>
          </Link>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="card-premium">
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-400 inline-block" />
            આજનો મૂડ
          </h2>
          {todayMood ? (
            <div className="text-center py-2">
              <div className="text-5xl md:text-6xl mb-3 animate-fade-in">{getMoodEmoji(todayMood)}</div>
              <div className="text-lg font-medium text-gray-700">
                {todayMood >= 4 ? '😊 સારો દિવસ' : todayMood >= 3 ? '😐 સામાન્ય' : '😔 ખુશ નથી'}
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <div className="text-5xl mb-3">😐</div>
              <div className="text-sm text-gray-500 mb-3">આજે હજી લોગ નથી કર્યો</div>
              <Link to="/mood" className="btn-premium text-sm inline-block">મૂડ લોગ કરો</Link>
            </div>
          )}
        </div>

        <div className="card-premium">
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 inline-block" />
            આજની પ્રવૃત્તિઓ
          </h2>
          <div className="space-y-2">
            {todayPlan.slice(0, 4).map((item: any) => (
              <div key={item.id} className="flex items-center justify-between text-sm p-2 rounded-lg bg-gray-50/50">
                <span className="text-gray-700">{item.title_gujarati || item.title}</span>
                <span className={item.completed === 'completed' ? 'text-emerald-500' : 'text-gray-400'}>
                  {item.completed === 'completed' ? '✅' : '⏳'}
                </span>
              </div>
            ))}
            {todayPlan.length === 0 && (
              <div className="text-sm text-gray-500 text-center py-4">આજે કોઈ પ્રવૃત્તિ નથી</div>
            )}
          </div>
          <Link to="/activities" className="text-primary-600 text-sm font-medium mt-3 inline-block hover:text-primary-700">બધી જુઓ →</Link>
        </div>

        <div className="card-premium">
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-purple-500 to-purple-400 inline-block" />
            બ્રેઈન સ્કોર
          </h2>
          <div className="text-center py-4">
            <div className="relative w-24 h-24 mx-auto mb-3">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#f3f4f6" strokeWidth="8" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="url(#scoreGrad)" strokeWidth="8"
                  strokeDasharray={`${2 * Math.PI * 42}`}
                  strokeDashoffset={`${2 * Math.PI * 42 * (1 - score / 100)}`}
                  strokeLinecap="round" />
                <defs>
                  <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#DAA520" />
                    <stop offset="100%" stopColor="#B8860B" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold text-primary-600">{score}<span className="text-sm text-gray-400">/100</span></span>
              </div>
            </div>
            <div className="text-sm text-gray-500">આજનો મગજ કસરત સ્કોર</div>
          </div>
          <Link to="/games" className="text-primary-600 text-sm font-medium hover:text-primary-700">ગેમ રમો →</Link>
        </div>
      </div>
    </div>
  )
}

export default ResidentDashboardPage
