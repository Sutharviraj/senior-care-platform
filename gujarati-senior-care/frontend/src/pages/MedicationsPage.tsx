import React, { useState, useEffect } from 'react'
import { medicationAPI, residentAPI } from '../services/api'

const MedicationsPage = () => {
  const [todayMeds, setTodayMeds] = useState<any[]>([])
  const [missedDoses, setMissedDoses] = useState<any[]>([])
  const [inventory, setInventory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'today' | 'missed' | 'inventory'>('today')
  const [showSchedule, setShowSchedule] = useState(false)
  const [scheduleForm, setScheduleForm] = useState({
    resident_id: '', medication_name: '', dosage: '', frequency: '', times: '', start_date: ''
  })
  const [residents, setResidents] = useState<any[]>([])

  useEffect(() => {
    Promise.all([
      medicationAPI.today(),
      medicationAPI.missed(),
      medicationAPI.inventory(),
      residentAPI.list({ size: 100 }),
    ]).then(([t, m, i, r]) => {
      setTodayMeds(t.data.medications || [])
      setMissedDoses(m.data.missed_doses || [])
      setInventory(i.data.inventory || [])
      setResidents(r.data.items || [])
    }).finally(() => setLoading(false))
  }, [])

  const handleAdminister = async (scheduleId: number, residentId: number) => {
    await medicationAPI.administer({ schedule_id: scheduleId, resident_id: residentId })
    const res = await medicationAPI.today()
    setTodayMeds(res.data.medications || [])
  }

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault()
    await medicationAPI.createSchedule({
      ...scheduleForm,
      resident_id: Number(scheduleForm.resident_id),
    })
    setShowSchedule(false)
    setScheduleForm({ resident_id: '', medication_name: '', dosage: '', frequency: '', times: '', start_date: '' })
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-400 inline-block" /> દવા વ્યવસ્થાપન</h1>
        <button onClick={() => setShowSchedule(!showSchedule)} className="btn-primary text-sm">
          {showSchedule ? 'બંધ કરો' : '+ નવું શેડ્યૂલ'}
        </button>
      </div>

      {showSchedule && (
        <div className="card-premium">
          <h2 className="text-lg font-semibold mb-4 text-gray-800">નવું દવા શેડ્યૂલ</h2>
          <form onSubmit={handleSchedule} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <select className="input-field" value={scheduleForm.resident_id}
              onChange={(e) => setScheduleForm({ ...scheduleForm, resident_id: e.target.value })} required>
              <option value="">રહીશ પસંદ કરો</option>
              {residents.map((r: any) => (
                <option key={r.id} value={r.id}>{r.first_name} {r.last_name}</option>
              ))}
            </select>
            <input className="input-field" placeholder="દવાનું નામ" value={scheduleForm.medication_name}
              onChange={(e) => setScheduleForm({ ...scheduleForm, medication_name: e.target.value })} required />
            <input className="input-field" placeholder="ડોઝ (દા.ત. 1 ટેબ્લેટ)" value={scheduleForm.dosage}
              onChange={(e) => setScheduleForm({ ...scheduleForm, dosage: e.target.value })} required />
            <input className="input-field" placeholder="આવૃત્તિ (દા.ત. દિવસમાં 2 વખત)" value={scheduleForm.frequency}
              onChange={(e) => setScheduleForm({ ...scheduleForm, frequency: e.target.value })} required />
            <input className="input-field" placeholder="સમય (દા.ત. 08:00, 20:00)" value={scheduleForm.times}
              onChange={(e) => setScheduleForm({ ...scheduleForm, times: e.target.value })} required />
            <input className="input-field" type="date" value={scheduleForm.start_date}
              onChange={(e) => setScheduleForm({ ...scheduleForm, start_date: e.target.value })} required />
            <div className="md:col-span-2 lg:col-span-3">
              <button type="submit" className="btn-primary">શેડ્યૂલ સેવ કરો</button>
            </div>
          </form>
        </div>
      )}

      <div className="flex gap-2 border-b border-primary-100/50 pb-2">
        {(['today', 'missed', 'inventory'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-6 py-2 rounded-lg font-medium text-sm transition-all ${
              tab === t ? 'bg-primary-100 text-primary-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}>
            {t === 'today' ? 'આજની દવાઓ' : t === 'missed' ? 'મિસ્ડ ડોઝ' : 'ઈન્વેન્ટરી'}
          </button>
        ))}
      </div>

      {tab === 'today' && (
        <div className="space-y-3">
          {todayMeds.map((med) => (
            <div key={med.id || med.schedule_id} className="card-premium flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className={`text-2xl ${
                  med.status === 'administered' ? '' : 'animate-pulse'
                }`}>💊</span>
                <div>
                  <div className="font-semibold">{med.medication}</div>
                  <div className="text-sm text-gray-500">
                    {med.resident_name} — {med.dosage} — {med.times}
                  </div>
                  {med.instructions && (
                    <div className="text-xs text-gray-400 mt-1">{med.instructions}</div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  med.status === 'administered' ? 'badge-success' :
                  med.status === 'missed' ? 'badge-danger' :
                  'badge-warning'
                }`}>
                  {med.status === 'administered' ? '✓ આપી' : med.status === 'missed' ? '✗ ચૂકી' : '⏳ બાકી'}
                </span>
                {med.status !== 'administered' && (
                  <button onClick={() => handleAdminister(med.schedule_id, med.resident_id)}
                    className="bg-green-500 text-white px-4 py-2 rounded-xl text-sm hover:bg-green-600">
                    આપી દો
                  </button>
                )}
              </div>
            </div>
          ))}
          {todayMeds.length === 0 && (
            <div className="text-center py-12 text-gray-500">આજે કોઈ દવા નથી</div>
          )}
        </div>
      )}

      {tab === 'missed' && (
        <div className="space-y-3">
          {missedDoses.map((m, i) => (
            <div key={i} className="card-premium flex items-center gap-4 bg-red-50/50 border border-red-200/50">
              <span className="text-2xl">⚠️</span>
              <div>
                <div className="font-semibold text-red-700">{m.medication}</div>
                <div className="text-sm text-red-600">{m.resident_name} — {m.dosage}</div>
                <div className="text-xs text-red-500">શેડ્યૂલ: {m.scheduled_times}</div>
              </div>
            </div>
          ))}
          {missedDoses.length === 0 && (
            <div className="text-center py-12 text-green-600">કોઈ મિસ્ડ ડોઝ નથી ✅</div>
          )}
        </div>
      )}

      {tab === 'inventory' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {inventory.map((item) => (
            <div key={item.id} className={`card-premium ${item.quantity <= item.reorder_level ? 'border-red-300/50 bg-red-50/30' : ''}`}>
              <div className="font-semibold">{item.medication}</div>
              <div className="text-sm text-gray-500">Batch: {item.batch}</div>
              <div className="mt-2 flex items-center justify-between">
                <span className={`text-lg font-bold ${
                  item.quantity <= item.reorder_level ? 'text-red-600' : 'text-green-600'
                }`}>{item.quantity} {item.unit}</span>
                <span className="text-xs text-gray-400">Reorder: {item.reorder_level}</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">Exp: {item.expiry_date}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MedicationsPage
