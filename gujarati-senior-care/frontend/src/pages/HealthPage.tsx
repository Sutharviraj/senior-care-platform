import React, { useState, useEffect } from 'react'
import { healthAPI, residentAPI } from '../services/api'

const HealthPage = () => {
  const [residents, setResidents] = useState<any[]>([])
  const [selectedResident, setSelectedResident] = useState<number | null>(null)
  const [summary, setSummary] = useState<any>(null)
  const [bpHistory, setBpHistory] = useState<any[]>([])
  const [sugarHistory, setSugarHistory] = useState<any[]>([])
  const [weightHistory, setWeightHistory] = useState<any[]>([])
  const [oxygenHistory, setOxygenHistory] = useState<any[]>([])
  const [tab, setTab] = useState<'summary' | 'bp' | 'sugar' | 'weight' | 'oxygen'>('summary')
  const [bpForm, setBpForm] = useState({ systolic: '', diastolic: '', heart_rate: '' })
  const [sugarForm, setSugarForm] = useState({ glucose_level: '', measurement_type: 'random' })
  const [weightForm, setWeightForm] = useState({ weight_kg: '', height_cm: '' })
  const [oxygenForm, setOxygenForm] = useState({ sp02: '', heart_rate: '' })

  useEffect(() => {
    residentAPI.list({ size: 100 }).then((r) => setResidents(r.data.items || []))
  }, [])

  useEffect(() => {
    if (selectedResident) {
      healthAPI.summary(selectedResident).then((r) => setSummary(r.data))
      healthAPI.getBP(selectedResident).then((r) => setBpHistory(r.data.readings || []))
      healthAPI.getSugar(selectedResident).then((r) => setSugarHistory(r.data.readings || []))
      healthAPI.getWeight(selectedResident).then((r) => setWeightHistory(r.data.readings || []))
      healthAPI.getOxygen(selectedResident).then((r) => setOxygenHistory(r.data.readings || []))
    }
  }, [selectedResident])

  const recordBP = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedResident) return
    await healthAPI.recordBP(selectedResident, {
      systolic: Number(bpForm.systolic),
      diastolic: Number(bpForm.diastolic),
      heart_rate: bpForm.heart_rate ? Number(bpForm.heart_rate) : undefined,
    })
    setBpForm({ systolic: '', diastolic: '', heart_rate: '' })
    const r = await healthAPI.getBP(selectedResident)
    setBpHistory(r.data.readings || [])
    const s = await healthAPI.summary(selectedResident)
    setSummary(s.data)
  }

  const recordSugar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedResident) return
    await healthAPI.recordSugar(selectedResident, {
      glucose_level: Number(sugarForm.glucose_level),
      measurement_type: sugarForm.measurement_type,
    })
    setSugarForm({ glucose_level: '', measurement_type: 'random' })
    const r = await healthAPI.getSugar(selectedResident)
    setSugarHistory(r.data.readings || [])
  }

  const recordWeight = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedResident) return
    await healthAPI.recordWeight(selectedResident, {
      weight_kg: Number(weightForm.weight_kg),
      height_cm: weightForm.height_cm ? Number(weightForm.height_cm) : undefined,
    })
    setWeightForm({ weight_kg: '', height_cm: '' })
    const r = await healthAPI.getWeight(selectedResident)
    setWeightHistory(r.data.readings || [])
    const s = await healthAPI.summary(selectedResident)
    setSummary(s.data)
  }

  const recordOxygen = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedResident) return
    await healthAPI.recordOxygen(selectedResident, {
      sp02: Number(oxygenForm.sp02),
      heart_rate: oxygenForm.heart_rate ? Number(oxygenForm.heart_rate) : undefined,
    })
    setOxygenForm({ sp02: '', heart_rate: '' })
    const r = await healthAPI.getOxygen(selectedResident)
    setOxygenHistory(r.data.readings || [])
    const s = await healthAPI.summary(selectedResident)
    setSummary(s.data)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-400 inline-block" /> આરોગ્ય મોનિટરિંગ</h1>

      <select className="input-field max-w-md" value={selectedResident || ''}
        onChange={(e) => setSelectedResident(Number(e.target.value))}>
        <option value="">રહીશ પસંદ કરો</option>
        {residents.map((r: any) => (
          <option key={r.id} value={r.id}>{r.first_name} {r.last_name}</option>
        ))}
      </select>

      {selectedResident && (
        <>
          {summary && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="stat-card text-center">
                <div className="text-2xl">🩸</div>
                <div className="text-lg font-bold">
                  {summary.bp ? `${summary.bp.systolic}/${summary.bp.diastolic}` : '---'}
                </div>
                <div className="text-xs text-gray-500">BP</div>
              </div>
              <div className="stat-card text-center">
                <div className="text-2xl">🍬</div>
                <div className="text-lg font-bold">
                  {summary.sugar ? `${summary.sugar.glucose_level}` : '---'}
                </div>
                <div className="text-xs text-gray-500">સુગર</div>
              </div>
              <div className="stat-card text-center">
                <div className="text-2xl">⚖️</div>
                <div className="text-lg font-bold">
                  {summary.weight ? `${summary.weight.weight_kg} kg` : '---'}
                </div>
                <div className="text-xs text-gray-500">વજન</div>
              </div>
              <div className="stat-card text-center">
                <div className="text-2xl">🫁</div>
                <div className="text-lg font-bold">
                  {summary.oxygen ? `${summary.oxygen.sp02}%` : '---'}
                </div>
                <div className="text-xs text-gray-500">SpO2</div>
              </div>
            </div>
          )}

          <div className="flex gap-2 border-b border-primary-100/50 pb-2 overflow-x-auto">
            {(['summary', 'bp', 'sugar', 'weight', 'oxygen'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap ${
                  tab === t ? 'bg-primary-100 text-primary-800' : 'text-gray-500'
                }`}>
                {t === 'summary' ? 'સારાંશ' : t === 'bp' ? 'બ્લડ પ્રેશર' :
                 t === 'sugar' ? 'બ્લડ સુગર' : t === 'weight' ? 'વજન' : 'ઓક્સિજન'}
              </button>
            ))}
          </div>

          {tab === 'bp' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card-premium">
                <h3 className="font-semibold mb-4 text-gray-800">નવું BP રીડિંગ</h3>
                <form onSubmit={recordBP} className="space-y-3">
                  <input className="input-field" placeholder="સિસ્ટોલિક (દા.ત. 120)" value={bpForm.systolic}
                    onChange={(e) => setBpForm({ ...bpForm, systolic: e.target.value })} required />
                  <input className="input-field" placeholder="ડાયાસ્ટોલિક (દા.ત. 80)" value={bpForm.diastolic}
                    onChange={(e) => setBpForm({ ...bpForm, diastolic: e.target.value })} required />
                  <input className="input-field" placeholder="હાર્ટ રેટ" value={bpForm.heart_rate}
                    onChange={(e) => setBpForm({ ...bpForm, heart_rate: e.target.value })} />
                  <button type="submit" className="btn-primary">સેવ કરો</button>
                </form>
              </div>
              <div className="card-premium max-h-96 overflow-y-auto">
                <h3 className="font-semibold mb-4 text-gray-800">BP હિસ્ટ્રી</h3>
                {bpHistory.map((r: any) => (
                  <div key={r.id} className="flex justify-between py-2 border-b border-gray-100">
                    <span>{r.systolic}/{r.diastolic}</span>
                    <span className="text-sm text-gray-500">{new Date(r.recorded_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'sugar' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card-premium">
                <h3 className="font-semibold mb-4 text-gray-800">નવું સુગર રીડિંગ</h3>
                <form onSubmit={recordSugar} className="space-y-3">
                  <input className="input-field" placeholder="ગ્લુકોઝ લેવલ (mg/dL)" value={sugarForm.glucose_level}
                    onChange={(e) => setSugarForm({ ...sugarForm, glucose_level: e.target.value })} required />
                  <select className="input-field" value={sugarForm.measurement_type}
                    onChange={(e) => setSugarForm({ ...sugarForm, measurement_type: e.target.value })}>
                    <option value="random">રેન્ડમ</option>
                    <option value="fasting">ખાલી પેટ</option>
                    <option value="post_prandial">જમ્યા પછી</option>
                    <option value="hba1c">HbA1c</option>
                  </select>
                  <button type="submit" className="btn-primary">સેવ કરો</button>
                </form>
              </div>
              <div className="card-premium max-h-96 overflow-y-auto">
                <h3 className="font-semibold mb-4 text-gray-800">સુગર હિસ્ટ્રી</h3>
                {sugarHistory.map((r: any) => (
                  <div key={r.id} className="flex justify-between py-2 border-b border-gray-100">
                    <span>{r.glucose_level} <span className="text-xs text-gray-500">({r.measurement_type})</span></span>
                    <span className="text-sm text-gray-500">{new Date(r.recorded_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'weight' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card-premium">
                <h3 className="font-semibold mb-4 text-gray-800">વજન</h3>
                <form onSubmit={recordWeight} className="space-y-3">
                  <input className="input-field" placeholder="વજન (kg)" value={weightForm.weight_kg}
                    onChange={(e) => setWeightForm({ ...weightForm, weight_kg: e.target.value })} required />
                  <input className="input-field" placeholder="ઊંચાઈ (cm)" value={weightForm.height_cm}
                    onChange={(e) => setWeightForm({ ...weightForm, height_cm: e.target.value })} />
                  <button type="submit" className="btn-primary">સેવ કરો</button>
                </form>
              </div>
              <div className="card-premium max-h-96 overflow-y-auto">
                <h3 className="font-semibold mb-4 text-gray-800">વજન હિસ્ટ્રી</h3>
                {weightHistory.map((r: any) => (
                  <div key={r.id} className="flex justify-between py-2 border-b border-gray-100">
                    <span>{r.weight_kg} kg{r.bmi ? ` (BMI: ${r.bmi})` : ''}</span>
                    <span className="text-sm text-gray-500">{new Date(r.recorded_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'oxygen' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card-premium">
                <h3 className="font-semibold mb-4 text-gray-800">ઓક્સિજન લેવલ</h3>
                <form onSubmit={recordOxygen} className="space-y-3">
                  <input className="input-field" placeholder="SpO2 (%)" value={oxygenForm.sp02}
                    onChange={(e) => setOxygenForm({ ...oxygenForm, sp02: e.target.value })} required />
                  <input className="input-field" placeholder="હાર્ટ રેટ" value={oxygenForm.heart_rate}
                    onChange={(e) => setOxygenForm({ ...oxygenForm, heart_rate: e.target.value })} />
                  <button type="submit" className="btn-primary">સેવ કરો</button>
                </form>
              </div>
              <div className="card-premium max-h-96 overflow-y-auto">
                <h3 className="font-semibold mb-4 text-gray-800">ઓક્સિજન હિસ્ટ્રી</h3>
                {oxygenHistory.map((r: any) => (
                  <div key={r.id} className="flex justify-between py-2 border-b border-gray-100">
                    <span>SpO2: {r.sp02}%{r.heart_rate ? ` | HR: ${r.heart_rate}` : ''}</span>
                    <span className="text-sm text-gray-500">{new Date(r.recorded_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default HealthPage
