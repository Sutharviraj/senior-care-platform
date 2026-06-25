import React, { useState, useEffect } from 'react'
import { residentAPI } from '../services/api'
import { Resident } from '../types'
import { useNavigate } from 'react-router-dom'

const ResidentsPage = () => {
  const [residents, setResidents] = useState<Resident[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null)
  const [credentials, setCredentials] = useState<{ email: string; password: string } | null>(null)
  const [form, setForm] = useState({
    first_name: '', last_name: '', date_of_birth: '', gender: '',
    admission_date: '', phone: '', blood_group: '',
  })
  const navigate = useNavigate()

  useEffect(() => {
    loadResidents()
  }, [search])

  const loadResidents = () => {
    setLoading(true)
    residentAPI.list({ search: search || undefined, size: 50 })
      .then((res) => setResidents(res.data.items))
      .finally(() => setLoading(false))
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await residentAPI.create(form)
      const data = res.data
      if (data.login_email && data.login_password) {
        setCredentials({ email: data.login_email, password: data.login_password })
      }
    } catch {
      alert('રહીશ ઉમેરવામાં ભૂલ')
    }
    setShowForm(false)
    setForm({ first_name: '', last_name: '', date_of_birth: '', gender: '', admission_date: '', phone: '', blood_group: '' })
    loadResidents()
  }

  const handleDelete = async (id: number) => {
    try {
      await residentAPI.delete(id)
      setDeleteConfirm(null)
      loadResidents()
    } catch (err: any) {
      alert(err.response?.data?.detail || 'કાઢી નાખવામાં ભૂલ')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-400 inline-block" /> રહીશોની યાદી</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm">
          {showForm ? 'બંધ કરો' : '+ નવો રહીશ'}
        </button>
      </div>

      {credentials && (
        <div className="bg-green-50/80 backdrop-blur-sm border border-green-300/50 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-green-800">રહીશ એકાઉન્ટ બનાવ્યું ✅</h3>
            <button onClick={() => setCredentials(null)} className="text-green-600 hover:text-green-800">બંધ કરો</button>
          </div>
          <div className="text-sm text-green-700 space-y-1">
            <p>લૉગિન ઈમેલ: <strong>{credentials.email}</strong></p>
            <p>પાસવર્ડ: <strong>{credentials.password}</strong></p>
            <p className="text-xs text-green-600 mt-1">કૃપા કરીને આ માહિતી રહીશને આપો અને સુરક્ષિત રાખો.</p>
          </div>
        </div>
      )}

      {showForm && (
        <div className="card-premium">
          <h2 className="text-lg font-semibold mb-4 text-gray-800">નવો રહીશ ઉમેરો</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <input className="input-field" placeholder="પ્રથમ નામ" value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })} required />
            <input className="input-field" placeholder="છેલ્લું નામ" value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })} required />
            <input className="input-field" type="date" value={form.date_of_birth}
              onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })} required />
            <select className="input-field" value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option value="">લિંગ</option>
              <option value="male">પુરુષ</option>
              <option value="female">સ્ત્રી</option>
            </select>
            <input className="input-field" type="date" value={form.admission_date}
              onChange={(e) => setForm({ ...form, admission_date: e.target.value })} required />
            <input className="input-field" placeholder="ફોન" value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input className="input-field" placeholder="બ્લડ ગ્રુપ" value={form.blood_group}
              onChange={(e) => setForm({ ...form, blood_group: e.target.value })} />
            <div className="md:col-span-2 lg:col-span-3">
              <button type="submit" className="btn-primary">સેવ કરો</button>
            </div>
          </form>
        </div>
      )}

      <div className="relative">
        <input
          className="input-field pl-12"
          placeholder="શોધો... (નામ, ID, ફોન)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl">🔍</span>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin text-4xl">⏳</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {residents.map((r) => (
            <div key={r.id} className="card-premium relative group cursor-pointer">
              <div className="flex items-center gap-4"
                onClick={() => navigate(`/residents/${r.id}`)}>
                <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center text-2xl">
                  {r.gender === 'female' ? '👩' : '👨'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-lg truncate">{r.first_name} {r.last_name}</div>
                  <div className="text-sm text-gray-500">{r.unique_id}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      r.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {r.status === 'active' ? 'સક્રિય' : r.status}
                    </span>
                    {r.blood_group && <span className="text-xs text-gray-500">{r.blood_group}</span>}
                  </div>
                </div>
              </div>
              {deleteConfirm === r.id ? (
                <div className="mt-3 p-3 bg-red-50 rounded-lg flex items-center gap-2">
                  <span className="text-sm text-red-700">ખાતરી છે?</span>
                  <button onClick={() => handleDelete(r.id)}
                    className="px-3 py-1 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600">હા</button>
                  <button onClick={() => setDeleteConfirm(null)}
                    className="px-3 py-1 bg-gray-200 text-sm rounded-lg hover:bg-gray-300">ના</button>
                </div>
              ) : (
                <button onClick={(e) => { e.stopPropagation(); setDeleteConfirm(r.id) }}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 p-1 text-lg">
                  🗑️
                </button>
              )}
            </div>
          ))}
          {residents.length === 0 && (
            <div className="col-span-full text-center py-12 text-gray-500">
              કોઈ રહીશ મળ્યા નથી
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ResidentsPage
