import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const LoginPage = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      navigate(user.role === 'resident' ? '/resident' : '/dashboard', { replace: true })
    }
  }, [user, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 30%, #FDE68A 60%, #FFFBEB 100%)'
      }}>
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary-200/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-maroon-200/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

      <div className="w-full max-w-md relative z-10 animate-slide-up">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <img src="/assets/logo.png" alt="Logo" className="w-20 h-20 mx-auto rounded-2xl shadow-premium-lg mb-4 object-cover" />
          <h1 className="text-3xl md:text-4xl font-bold font-gujarati-serif text-gradient">સુદામા વૃધ્ધાશ્રમ</h1>
          <p className="text-sm text-primary-600/70 mt-1 font-medium">ડીસા</p>
          <div className="mt-3 space-y-1">
            <p className="text-sm text-gray-600">Serving abandoned elders with care ❤️</p>
            <p className="text-xs text-primary-500/60 italic font-gujarati-serif">"માત પિતાની સિવાય એ જ પ્રભુ સેવા"</p>
          </div>
        </div>

        {/* Glass Form Card */}
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-glass p-8 border border-white/60">
          <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">પ્રવેશ કરો</h2>

          {error && (
            <div className="bg-red-50/80 backdrop-blur-sm text-red-600 px-4 py-3 rounded-xl mb-4 text-sm border border-red-100/50">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ઈમેલ</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="admin@seniorcare.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">પાસવર્ડ</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-lg flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="animate-pulse">પ્રવેશ કરી રહ્યા છે...</span>
              ) : (
                'પ્રવેશ કરો'
              )}
            </button>
          </form>

          <div className="text-center mt-4">
            <p className="text-sm text-gray-500">
              એકાઉન્ટ નથી?{' '}
              <Link to="/signup" className="text-primary-600 hover:text-primary-700 font-medium hover:underline">નવું બનાવો</Link>
            </p>
          </div>

          <div className="mt-6 p-4 bg-cream-100/50 backdrop-blur-sm rounded-xl border border-cream-200/50">
            <p className="text-sm font-medium text-primary-700 mb-2">🔑 ડેમો એકાઉન્ટ:</p>
            <div className="text-xs text-gray-500 space-y-1">
              <p>એડમિન: admin@seniorcare.com / admin123</p>
              <p>સ્ટાફ: staff@seniorcare.com / staff123</p>
              <p>રહીશ: resident@seniorcare.com / res123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
