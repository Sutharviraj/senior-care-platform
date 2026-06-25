import React, { useState, useEffect } from 'react'
import { activityAPI, residentAPI } from '../services/api'

const ActivitiesPage = () => {
  const [residentId, setResidentId] = useState<number | null>(null)
  const [residents, setResidents] = useState<any[]>([])
  const [todayPlan, setTodayPlan] = useState<any>(null)
  const [schedules, setSchedules] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [waterIntake, setWaterIntake] = useState(0)
  const [tab, setTab] = useState<'today' | 'schedule' | 'report'>('today')

  useEffect(() => {
    residentAPI.list({ size: 100 }).then((r) => setResidents(r.data.items || []))
    activityAPI.list().then((r) => setActivities(r.data.activities || []))
  }, [])

  useEffect(() => {
    if (residentId) {
      activityAPI.todayPlan(residentId).then((r) => {
        setTodayPlan(r.data.plan || [])
        setWaterIntake(r.data.water_intake_ml || 0)
      })
      activityAPI.schedules({ resident_id: residentId }).then((r) => setSchedules(r.data.schedules || []))
    }
  }, [residentId])

  const logActivity = async (scheduleId: number, status: string) => {
    await activityAPI.logCompletion({
      schedule_id: scheduleId,
      resident_id: residentId,
      status,
    })
    if (residentId) {
      const r = await activityAPI.todayPlan(residentId)
      setTodayPlan(r.data.plan || [])
    }
  }

  const logWater = async () => {
    if (!residentId) return
    await activityAPI.logWater(residentId, 200)
    setWaterIntake((prev) => prev + 200)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-400 inline-block" /> દૈનિક પ્રવૃત્તિઓ 🚶</h1>

      {!residentId && (
        <select className="input-field max-w-md" value={residentId || ''}
          onChange={(e) => setResidentId(Number(e.target.value))}>
          <option value="">રહીશ પસંદ કરો</option>
          {residents.map((r: any) => (
            <option key={r.id} value={r.id}>{r.first_name} {r.last_name}</option>
          ))}
        </select>
      )}

      <div className="flex gap-2 border-b border-primary-100/50 pb-2">
        {(['today', 'schedule', 'report'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${tab === t ? 'bg-primary-100 text-primary-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {t === 'today' ? 'આજનો પ્લાન' : t === 'schedule' ? 'શેડ્યૂલ' : 'રિપોર્ટ'}
          </button>
        ))}
      </div>

      {tab === 'today' && residentId && (
        <div className="space-y-4">
          <div className="stat-card flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-500">પાણીનું સેવન</div>
              <div className="text-2xl font-bold text-blue-600">{waterIntake} ml / 2000 ml</div>
            </div>
            <button onClick={logWater} className="btn-primary text-sm">
              + 200 ml
            </button>
          </div>

          <div className="space-y-3">
            {todayPlan.map((item: any) => (
              <div key={item.id} className="card-premium flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-2xl">
                    {item.category === 'walking' ? '🚶' : item.category === 'yoga' ? '🧘' :
                     item.category === 'prayer' ? '🙏' : '📋'}
                  </span>
                  <div>
                    <div className="font-semibold text-lg">{item.title_gujarati || item.title}</div>
                    <div className="text-sm text-gray-500">{item.time}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {item.completed === 'completed' ? (
                    <span className="text-green-500 font-medium">✅</span>
                  ) : (
                    <>
                      <button onClick={() => logActivity(item.id, 'completed')}
                        className="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-sm">
                        પૂર્ણ
                      </button>
                      <button onClick={() => logActivity(item.id, 'missed')}
                        className="bg-red-100 text-red-600 px-3 py-1 rounded-lg text-sm">
                        સ્કિપ
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
            {todayPlan.length === 0 && (
              <div className="text-center py-12 text-gray-500">આજે કોઈ પ્રવૃત્તિ નથી</div>
            )}
          </div>
        </div>
      )}

      {tab === 'schedule' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {schedules.map((s: any) => (
            <div key={s.id} className="card-premium">
              <div className="font-semibold">{s.title_gujarati || s.title}</div>
              <div className="text-sm text-gray-500">{s.scheduled_date} • {s.scheduled_time}</div>
              <div className="text-xs text-gray-400 mt-1">{s.category}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'report' && (
        <div className="card-premium">
          <h2 className="font-semibold mb-4">એક્ટિવિટી રિપોર્ટ</h2>
          {activities.map((a: any) => (
            <div key={a.id} className="flex items-center gap-4 py-2 border-b border-gray-100">
              <span className="font-medium">{a.name_gujarati || a.name}</span>
              <span className="text-sm text-gray-500">{a.category}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ActivitiesPage
