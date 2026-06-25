import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { authAPI } from '../services/api'

const SignupPage = () => {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState('care_staff')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true })
  }, [user, navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('પાસવર્ડ મેળ ખાતા નથી')
      return
    }
    if (password.length < 6) {
      setError('પાસવર્ડ ઓછામાં ઓછા 6 અક્ષરનો હોવો જોઈએ')
      return
    }
    setLoading(true)
    try {
      await authAPI.register({ full_name: fullName, email, password, phone, role })
      setSuccess(true)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'રજિસ્ટ્રેશન નિષ્ફળ')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 30%, #FDE68A 60%, #FFFBEB 100%)' }}>
        <div className="w-full max-w-md bg-white/70 backdrop-blur-xl rounded-3xl shadow-glass p-8 text-center border border-white/60 animate-slide-up">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-3xl shadow-premium mb-4">✅</div>
          <h2 className="text-2xl font-bold text-gray-800">રજિસ્ટ્રેશન સફળ!</h2>
          <p className="text-gray-600 mt-2">તમારું એકાઉન્ટ બનાવવામાં આવ્યું છે.</p>
          <Link to="/login" className="btn-primary inline-block mt-6">પ્રવેશ કરો</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 30%, #FDE68A 60%, #FFFBEB 100%)' }}>
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary-200/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-maroon-200/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

      <div className="w-full max-w-md relative z-10 animate-slide-up">
        <div className="text-center mb-8">
          <img src="/assets/logo.png" alt="Logo" className="w-16 h-16 mx-auto rounded-2xl shadow-premium mb-3 object-cover" />
          <h1 className="text-2xl md:text-3xl font-bold font-gujarati-serif text-gradient">સુદામા વૃધ્ધાશ્રમ</h1>
          <p className="text-sm text-gray-600 mt-1">નવું એકાઉન્ટ બનાવો</p>
        </div>

        <div className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-glass p-8 border border-white/60">
          {error && (
            <div className="bg-red-50/80 backdrop-blur-sm text-red-600 px-4 py-3 rounded-xl mb-4 text-sm border border-red-100/50">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">પૂરું નામ</label>
              <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)}
                className="input-field" placeholder="તમારું પૂરું નામ" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ઈમેલ</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="input-field" placeholder="email@example.com" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ફોન (વૈકલ્પિક)</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                className="input-field" placeholder="+91 98765 43210" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ભૂમિકા</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} className="input-field">
                <option value="ngo_admin">NGO એડમિન</option>
                <option value="medical_staff">મેડિકલ સ્ટાફ</option>
                <option value="care_staff">કેર સ્ટાફ</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">પાસવર્ડ</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="input-field" placeholder="ઓછામાં ઓછા 6 અક્ષર" required minLength={6} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">પાસવર્ડ ફરીથી લખો</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                className="input-field" placeholder="પાસવર્ડ ફરીથી લખો" required minLength={6} />
            </div>
            <button type="submit" disabled={loading}
              className="btn-primary w-full text-lg">
              {loading ? '⏳ રજિસ્ટર થાય છે...' : '📝 રજિસ્ટર કરો'}
            </button>
          </form>

          <div className="text-center mt-6">
            <p className="text-sm text-gray-500">
              પહેલેથી એકાઉન્ટ છે?{' '}
              <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium hover:underline">પ્રવેશ કરો</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SignupPage
