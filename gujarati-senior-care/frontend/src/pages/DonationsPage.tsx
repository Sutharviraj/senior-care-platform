import React, { useState, useEffect } from 'react'
import { donationAPI } from '../services/api'

type DonationForm = {
  donor_name: string
  donor_email: string
  donor_phone: string
  amount: number
  donation_type: 'cash' | 'kind' | 'service'
  description: string
  payment_method: 'cash' | 'card' | 'bank'
}

const initialForm: DonationForm = {
  donor_name: '',
  donor_email: '',
  donor_phone: '',
  amount: 0,
  donation_type: 'cash',
  description: '',
  payment_method: 'cash',
}

const DonationsPage = () => {
  const [tab, setTab] = useState<'new' | 'history' | 'stats'>('new')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<DonationForm>(initialForm)
  const [donations, setDonations] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const computeStats = (donations: any[]) => {
    const total = donations.reduce((sum, d) => sum + (d.amount || 0), 0)
    const byType: Record<string, number> = {}
    donations.forEach((d) => {
      const t = d.donation_type || d.purpose || 'other'
      byType[t] = (byType[t] || 0) + 1
    })
    const uniqueDonors = new Set(donations.map((d) => d.donor_name || d.donor_id)).size
    setStats({
      total_amount: total,
      total_donations: donations.length,
      total_donors: uniqueDonors,
      current_month: total,
      current_year: total,
      by_type: byType,
    })
  }

  useEffect(() => {
    donationAPI.list({ size: 50 }).then((r) => {
      const data = r.data.donations || []
      setDonations(data)
      computeStats(data)
    })
  }, [])

  const updateForm = (key: keyof DonationForm, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const submitDonation = async () => {
    if (!form.donor_name || !form.amount) return alert('કૃપા કરીને દાતાનું નામ અને રકમ દાખલ કરો')
    setLoading(true)
    try {
      const donor = await donationAPI.createDonor({
        name: form.donor_name,
        email: form.donor_email,
        phone: form.donor_phone,
      })
      await donationAPI.create({
        donor_id: donor.data.id,
        amount: form.amount,
        donation_date: new Date().toISOString().split('T')[0],
        payment_mode: form.payment_method,
        purpose: form.description,
        notes: '',
      })
      setShowForm(false)
      setForm(initialForm)
      alert('ડોનેશન સફળતાપૂર્વક નોંધાયું! 🙏')
      const d = await donationAPI.list({ size: 50 })
      const data = d.data.donations || []
      setDonations(data)
      computeStats(data)
    } catch (err: any) {
      alert(err.response?.data?.detail || 'ભૂલ આવી')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-400 inline-block" /> ડોનેશન 🤝</h1>
        <button onClick={() => setShowForm(!showForm)}
          className="btn-primary">
          {showForm ? 'રદ કરો' : 'નવું ડોનેશન'}
        </button>
      </div>

      {showForm && (
        <div className="card-premium max-w-2xl">
          <h2 className="text-lg font-semibold mb-6 text-gray-800">નવું ડોનેશન ઉમેરો</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input className="input-field" placeholder="દાતાનું નામ *" value={form.donor_name}
              onChange={(e) => updateForm('donor_name', e.target.value)} />
            <input className="input-field" placeholder="ઈમેલ" type="email" value={form.donor_email}
              onChange={(e) => updateForm('donor_email', e.target.value)} />
            <input className="input-field" placeholder="ફોન" value={form.donor_phone}
              onChange={(e) => updateForm('donor_phone', e.target.value)} />
            <input className="input-field" placeholder="રકમ (₹) *" type="number" value={form.amount || ''}
              onChange={(e) => updateForm('amount', parseFloat(e.target.value) || 0)} />
            <select className="input-field" value={form.donation_type}
              onChange={(e) => updateForm('donation_type', e.target.value)}>
              <option value="cash">રોકડ</option>
              <option value="kind">વસ્તુ</option>
              <option value="service">સેવા</option>
            </select>
            <select className="input-field" value={form.payment_method}
              onChange={(e) => updateForm('payment_method', e.target.value)}>
              <option value="cash">રોકડ</option>
              <option value="card">કાર્ડ</option>
              <option value="bank">બેંક</option>
            </select>
          </div>
          <textarea className="input-field mt-4" rows={3} placeholder="વર્ણન"
            value={form.description} onChange={(e) => updateForm('description', e.target.value)} />
          <button onClick={submitDonation} disabled={loading}
            className="btn-primary w-full mt-6">{loading ? 'સેવ કરી રહ્યા...' : 'ડોનેશન સેવ કરો'}</button>
        </div>
      )}

      <div className="flex gap-2 border-b border-primary-100/50 pb-2">
        {(['new', 'history', 'stats'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${tab === t ? 'bg-primary-100 text-primary-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {t === 'new' ? 'તાજેતરના' : t === 'history' ? 'બધા' : 'આંકડા'}
          </button>
        ))}
      </div>

      {tab === 'new' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats && (
            <>
              <div className="stat-card text-center">
                <div className="text-3xl font-bold text-primary-600">₹{stats.total_amount || 0}</div>
                <div className="text-sm text-gray-500">કુલ રકમ</div>
              </div>
              <div className="stat-card text-center">
                <div className="text-3xl font-bold text-green-600">{stats.total_donations || 0}</div>
                <div className="text-sm text-gray-500">કુલ ડોનેશન</div>
              </div>
              <div className="stat-card text-center">
                <div className="text-3xl font-bold text-blue-600">{stats.total_donors || 0}</div>
                <div className="text-sm text-gray-500">કુલ દાતા</div>
              </div>
            </>
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-3">
          {donations.map((d: any) => (
            <div key={d.id} className="card-premium flex items-center justify-between">
              <div>
                <div className="font-semibold">{d.donor_name}</div>
                <div className="text-sm text-gray-500">
                  {d.payment_mode === 'cash' ? '💰' : d.payment_mode === 'card' ? '💳' : '🏦'} {d.payment_mode}
                  {d.purpose ? ' • ' + d.purpose : ''}
                </div>
                {d.description && <div className="text-sm text-gray-400">{d.description}</div>}
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-primary-600">₹{d.amount}</div>
                <div className="text-xs text-gray-400">{new Date(d.created_at).toLocaleDateString('gu')}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'stats' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="card-premium">
            <h2 className="font-semibold mb-4">ડોનેશન આંકડા</h2>
            <div className="space-y-3">
              <div className="flex justify-between"><span>આ મહિને:</span><span className="font-bold">₹{stats.current_month || 0}</span></div>
              <div className="flex justify-between"><span>આ વર્ષે:</span><span className="font-bold">₹{stats.current_year || 0}</span></div>
              <div className="flex justify-between"><span>કુલ:</span><span className="font-bold">₹{stats.total_amount || 0}</span></div>
              <div className="flex justify-between"><span>ડોનેશન સંખ્યા:</span><span className="font-bold">{stats.total_donations || 0}</span></div>
              <div className="flex justify-between"><span>કુલ દાતા:</span><span className="font-bold">{stats.total_donors || 0}</span></div>
            </div>
          </div>
          <div className="card-premium">
            <h2 className="font-semibold mb-4">ડોનેશન પ્રકારો</h2>
            <div className="space-y-3">
              {['cash', 'kind', 'service'].map((type) => (
                <div key={type} className="flex justify-between">
                  <span>{type === 'cash' ? '💰 રોકડ' : type === 'kind' ? '📦 વસ્તુ' : '🤝 સેવા'}</span>
                  <span className="font-bold">{(stats.by_type || {})[type] || 0}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DonationsPage
