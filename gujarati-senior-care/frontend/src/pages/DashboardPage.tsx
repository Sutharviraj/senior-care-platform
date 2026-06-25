import React, { useState, useEffect } from 'react'
import { dashboardAPI } from '../services/api'
import { DashboardStats } from '../types'
import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'

const DashboardPage = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [health, setHealth] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      dashboardAPI.overview(),
      dashboardAPI.healthAnalytics(),
    ]).then(([s, h]) => {
      setStats(s.data)
      setHealth(h.data)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin text-4xl">⏳</div>
      </div>
    )
  }

  const quickLinks = [
    { to: '/residents', icon: '👥', label: 'રહીશ મેનેજમેન્ટ', desc: 'રહીશોની માહિતી, તબીબી ઇતિહાસ, રૂમ એલોકેશન' },
    { to: '/medications', icon: '💊', label: 'દવા રીમાઇન્ડર', desc: 'દવાનું શેડ્યૂલ, રીમાઇન્ડર, મિસ્ડ ડોઝ' },
    { to: '/health', icon: '❤️', label: 'આરોગ્ય મોનિટરિંગ', desc: 'BP, સુગર, વજન, ઓક્સિજન ટ્રેકિંગ' },
    { to: '/donations', icon: '💰', label: 'દાન વ્યવસ્થાપન', desc: 'દાતા, દાન, રસીદ વ્યવસ્થાપન' },
    { to: '/volunteers', icon: '🤝', label: 'સ્વયંસેવક વ્યવસ્થાપન', desc: 'સ્વયંસેવક રજીસ્ટ્રેશન, શેડ્યૂલ' },
    { to: '/face-recognition', icon: '📷', label: 'ફેસ રેકગ્નિશન', desc: 'ચહેરો રજીસ્ટર, ઓળખ, ઉપસ્થિતિ' },
  ]

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-600 via-primary-500 to-maroon-600 p-6 md:p-8 text-white shadow-premium-lg">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gold-400/10 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl md:text-3xl font-bold font-gujarati-serif">
              નમસ્તે, {user?.full_name}!
            </h1>
            <span className="text-3xl">🙏</span>
          </div>
          <p className="text-primary-100/80 text-sm md:text-base">સુદામા વૃધ્ધાશ્રમ, ડીસા — Serving abandoned elders with care ❤️</p>
        </div>
      </div>

      {/* Premium Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center text-2xl">👴</div>
            <span className="badge-primary text-xs">કુલ</span>
          </div>
          <div className="stat-value">{stats?.total_residents || 0}</div>
          <div className="stat-label">કુલ રહીશો</div>
          <div className="mt-3 bg-gray-100 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-primary-500 to-primary-400 rounded-full h-2 transition-all duration-500" style={{ width: `${stats?.occupancy_rate || 0}%` }} />
          </div>
          <div className="text-xs text-gray-400 mt-1.5">{stats?.occupancy_rate || 0}% ઓક્યુપન્સી</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center text-2xl">💊</div>
            <span className="badge-success text-xs">આજે</span>
          </div>
          <div className="stat-value">{stats?.today_medications_administered || 0}</div>
          <div className="stat-label">આજની દવાઓ આપવામાં આવી</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center text-2xl">😢</div>
            <span className="badge-warning text-xs">આજે</span>
          </div>
          <div className="stat-value text-amber-600">{stats?.low_mood_alerts || 0}</div>
          <div className="stat-label">લો મૂડ એલર્ટ</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-100 to-red-200 flex items-center justify-center text-2xl">🩺</div>
          </div>
          <div className="stat-value">{health?.bp_readings_7d || 0}</div>
          <div className="stat-label">બીપી રીડિંગ્સ (7 દિવસ)</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center text-2xl">🍬</div>
          </div>
          <div className="stat-value">{health?.sugar_readings_7d || 0}</div>
          <div className="stat-label">સુગર રીડિંગ્સ (7 દિવસ)</div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center text-2xl">⚠️</div>
          </div>
          <div className="stat-value text-orange-600">{health?.hypertensive_events_30d || 0}</div>
          <div className="stat-label">હાઈ બીપી ઇવેન્ટ્સ (30 દિવસ)</div>
        </div>
      </div>

      {/* Quick Links */}
      <div>
        <h2 className="section-title"><span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-400 inline-block" /> ઝડપી લિંક્સ</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickLinks.map((link) => (
            <Link key={link.to} to={link.to} className="card-premium group cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cream-100 to-primary-50 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  {link.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-800">{link.label}</div>
                  <div className="text-gray-500 text-sm truncate">{link.desc}</div>
                </div>
                <span className="text-primary-300 group-hover:text-primary-500 transition-colors text-lg">→</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
