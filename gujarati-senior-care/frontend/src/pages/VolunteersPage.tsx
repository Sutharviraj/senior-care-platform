import React, { useState, useEffect } from 'react'
import { volunteerAPI } from '../services/api'

type VolunteerForm = {
  first_name: string
  last_name: string
  email: string
  phone: string
  skills: string
  availability: string
  notes: string
}

const initialForm: VolunteerForm = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  skills: '',
  availability: '',
  notes: '',
}

const VolunteersPage = () => {
  const [tab, setTab] = useState<'register' | 'list' | 'stats'>('register')
  const [showForm, setShowForm] = useState(true)
  const [form, setForm] = useState<VolunteerForm>(initialForm)
  const [volunteers, setVolunteers] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    volunteerAPI.list({ size: 50 }).then((r) => {
      const data = r.data.volunteers || []
      setVolunteers(data)
      setStats({
        total_volunteers: data.length,
        active_volunteers: data.filter((v: any) => v.is_active).length,
        pending_volunteers: 0,
        total_hours: 0,
      })
    })
  }, [])

  const updateForm = (key: keyof VolunteerForm, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const submitVolunteer = async () => {
    if (!form.first_name) return alert('કૃપા કરીને નામ દાખલ કરો')
    setLoading(true)
    try {
      await volunteerAPI.create(form)
      setShowForm(false)
      setForm(initialForm)
      alert('સ્વયંસેવક તરીકે નોંધણી સફળ! 🙏')
      const v = await volunteerAPI.list({ size: 50 })
      const data = v.data.volunteers || []
      setVolunteers(data)
      setStats({
        total_volunteers: data.length,
        active_volunteers: data.filter((x: any) => x.is_active).length,
        pending_volunteers: 0,
        total_hours: 0,
      })
    } catch (err: any) {
      alert(err.response?.data?.detail || 'ભૂલ આવી')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-400 inline-block" /> સ્વયંસેવકો 🤝</h1>
        <button onClick={() => setShowForm(!showForm)}
          className="btn-primary">
          {showForm ? 'રદ કરો' : 'નવા સ્વયંસેવક'}
        </button>
      </div>

      {showForm && (
        <div className="card-premium max-w-2xl">
          <h2 className="text-lg font-semibold mb-6 text-gray-800">સ્વયંસેવક નોંધણી</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input className="input-field" placeholder="પ્રથમ નામ *" value={form.first_name}
              onChange={(e) => updateForm('first_name', e.target.value)} />
            <input className="input-field" placeholder="અટક" value={form.last_name}
              onChange={(e) => updateForm('last_name', e.target.value)} />
            <input className="input-field" placeholder="ઈમેલ" type="email" value={form.email}
              onChange={(e) => updateForm('email', e.target.value)} />
            <input className="input-field" placeholder="ફોન" value={form.phone}
              onChange={(e) => updateForm('phone', e.target.value)} />
          </div>
          <textarea className="input-field mt-4" rows={2} placeholder="કુશળતા"
            value={form.skills} onChange={(e) => updateForm('skills', e.target.value)} />
          <textarea className="input-field mt-2" rows={2} placeholder="ઉપલબ્ધતા"
            value={form.availability} onChange={(e) => updateForm('availability', e.target.value)} />
          <textarea className="input-field mt-2" rows={2} placeholder="નોંધ"
            value={form.notes} onChange={(e) => updateForm('notes', e.target.value)} />
          <button onClick={submitVolunteer} disabled={loading}
            className="btn-primary w-full mt-6">{loading ? 'સેવ કરી રહ્યા...' : 'નોંધણી કરો'}</button>
        </div>
      )}

      <div className="flex gap-2 border-b border-primary-100/50 pb-2">
        {(['register', 'list', 'stats'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${tab === t ? 'bg-primary-100 text-primary-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {t === 'register' ? 'તાજેતરના' : t === 'list' ? 'યાદી' : 'આંકડા'}
          </button>
        ))}
      </div>

      {tab === 'register' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats && (
            <>
              <div className="stat-card text-center">
                <div className="text-3xl font-bold text-primary-600">{stats.total_volunteers || 0}</div>
                <div className="text-sm text-gray-500">કુલ સ્વયંસેવક</div>
              </div>
              <div className="stat-card text-center">
                <div className="text-3xl font-bold text-green-600">{stats.active_volunteers || 0}</div>
                <div className="text-sm text-gray-500">સક્રિય</div>
              </div>
              <div className="stat-card text-center">
                <div className="text-3xl font-bold text-blue-600">{stats.total_hours || 0}</div>
                <div className="text-sm text-gray-500">કુલ કલાક</div>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'list' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {volunteers.map((v: any) => (
            <div key={v.id} className="card-premium">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-xl">
                  {v.name?.charAt(0) || '?'}
                </div>
                <div>
                  <div className="font-semibold">{v.first_name} {v.last_name}</div>
                  <div className="text-sm text-gray-500">{v.email}</div>
                </div>
              </div>
              {v.skills && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {v.skills.split(',').map((s: string, i: number) => (
                    <span key={i} className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">{s.trim()}</span>
                  ))}
                </div>
              )}
              <div className="text-sm text-gray-400">📅 {v.availability || 'N/A'}</div>
              <div className={`text-sm mt-2 ${v.is_active ? 'text-green-500' : 'text-red-500'}`}>
                {v.is_active ? '✅ સક્રિય' : '🔴 નિષ્ક્રિય'}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'stats' && stats && (
        <div className="card-premium">
          <h2 className="font-semibold mb-4">સ્વયંસેવક આંકડા</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-primary-600">{stats.total_volunteers || 0}</div>
              <div className="text-sm text-gray-500">કુલ</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.active_volunteers || 0}</div>
              <div className="text-sm text-gray-500">સક્રિય</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{stats.pending_volunteers || 0}</div>
              <div className="text-sm text-gray-500">પેંડિંગ</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.total_hours || 0}</div>
              <div className="text-sm text-gray-500">કલાક</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default VolunteersPage
