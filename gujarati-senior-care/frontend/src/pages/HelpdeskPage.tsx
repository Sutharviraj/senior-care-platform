import React, { useState, useEffect, useCallback } from 'react'
import { helpdeskAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

interface Category {
  id: number
  name_gujarati: string
  name_english: string
  icon: string
  description: string
  ticket_count: number
}

interface Ticket {
  id: number
  ticket_id: string
  category: number
  category_name: string
  category_icon: string
  resident_name: string
  resident_phone: string
  resident_room: string
  subject: string
  description: string
  priority: string
  status: string
  assigned_to: string
  notes: string
  created_at: string
  updated_at: string
  resolved_at: string | null
  comment_count: number
  comments?: any[]
}

interface DashboardData {
  total: number
  open: number
  in_progress: number
  resolved: number
  closed: number
  urgent: number
  by_category: any[]
  recent_tickets: Ticket[]
}

const priorityColors: Record<string, string> = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
}

const priorityLabels: Record<string, string> = {
  low: 'ઓછી',
  medium: 'મધ્યમ',
  high: 'ઉચ્ચ',
  urgent: 'તાત્કાલિક',
}

const statusColors: Record<string, string> = {
  open: 'bg-yellow-100 text-yellow-700',
  in_progress: 'bg-blue-100 text-blue-700',
  resolved: 'bg-green-100 text-green-700',
  closed: 'bg-gray-100 text-gray-500',
}

const statusLabels: Record<string, string> = {
  open: 'ખુલ્લી',
  in_progress: 'પ્રગતિમાં',
  resolved: 'હલ થઈ',
  closed: 'બંધ',
}

const HelpdeskPage = () => {
  const { user } = useAuth()
  const isStaff = user?.role !== 'resident'
  const [tab, setTab] = useState<'dashboard' | 'list' | 'create' | 'detail'>('dashboard')
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ status: '', priority: '', search: '', category: '' })

  const [form, setForm] = useState({
    category: 0,
    resident_name: user?.full_name || '',
    resident_phone: '',
    resident_room: '',
    subject: '',
    description: '',
    priority: 'medium',
  })
  const [submitting, setSubmitting] = useState(false)

  const fetchDashboard = useCallback(async () => {
    try {
      const [dashRes, catRes] = await Promise.all([
        helpdeskAPI.dashboard(),
        helpdeskAPI.categories(),
      ])
      setDashboard(dashRes.data)
      setCategories(catRes.data || [])
    } catch { /* ignore */ }
  }, [])

  const fetchTickets = useCallback(async () => {
    try {
      const params: any = {}
      if (filters.status) params.status = filters.status
      if (filters.priority) params.priority = filters.priority
      if (filters.search) params.search = filters.search
      if (filters.category) params.category = filters.category
      const res = await helpdeskAPI.tickets(params)
      setTickets(res.data.results || res.data || [])
    } catch { /* ignore */ }
  }, [filters])

  useEffect(() => {
    setLoading(true)
    Promise.all([fetchDashboard(), fetchTickets()]).finally(() => setLoading(false))
  }, [])

  useEffect(() => { fetchTickets() }, [filters])

  const createTicket = async () => {
    if (!form.category || !form.subject || !form.description) return
    setSubmitting(true)
    try {
      await helpdeskAPI.createTicket(form)
      setTab('dashboard')
      setForm({ category: 0, resident_name: user?.full_name || '', resident_phone: '', resident_room: '', subject: '', description: '', priority: 'medium' })
      fetchDashboard()
      fetchTickets()
    } catch { /* ignore */ }
    finally { setSubmitting(false) }
  }

  const updateStatus = async (id: number, status: string, assigned_to?: string) => {
    try {
      await helpdeskAPI.updateTicket(id, { status, assigned_to: assigned_to || '' })
      fetchTickets()
      if (selectedTicket?.id === id) {
        const updated = tickets.find(t => t.id === id)
        if (updated) setSelectedTicket({ ...updated, status })
      }
      fetchDashboard()
    } catch { /* ignore */ }
  }

  const viewTicket = async (id: number) => {
    try {
      const res = await helpdeskAPI.getTicket(id)
      setSelectedTicket(res.data)
      setTab('detail')
    } catch { /* ignore */ }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin text-4xl">⏳</div>
      </div>
    )
  }

  return (
    <div className="space-y-4 md:space-y-6 max-w-6xl mx-auto px-2 md:px-0 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary-500 to-primary-400 inline-block" /> 🆘 હેલ્પડેસ્ક ટિકિટ</h1>
        </div>
        <button onClick={() => setTab('create')}
          className="btn-primary text-sm px-4 py-2">
          + નવી ટિકિટ
        </button>
      </div>

      {dashboard && tab !== 'detail' && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-3">
          {[
            { label: 'કુલ', value: dashboard.total, color: 'bg-gray-100', icon: '📋' },
            { label: 'ખુલ્લી', value: dashboard.open, color: 'bg-yellow-100', icon: '🟡' },
            { label: 'પ્રગતિમાં', value: dashboard.in_progress, color: 'bg-blue-100', icon: '🔵' },
            { label: 'હલ થઈ', value: dashboard.resolved, color: 'bg-green-100', icon: '✅' },
            { label: 'તાત્કાલિક', value: dashboard.urgent, color: 'bg-red-100', icon: '🔴' },
          ].map((s) => (
            <div key={s.label} className={`${s.color} rounded-xl p-3 md:p-4 text-center cursor-pointer hover:shadow-sm transition-shadow`}
              onClick={() => { setTab('list'); setFilters(f => ({ ...f, status: '' })) }}>
              <div className="text-xl md:text-2xl mb-1">{s.icon}</div>
              <div className="text-lg md:text-2xl font-bold text-gray-800">{s.value}</div>
              <div className="text-xs text-gray-600">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200 pb-2 overflow-x-auto no-scrollbar">
        {[
          { key: 'dashboard' as const, label: 'ડેશબોર્ડ', icon: '📊' },
          { key: 'list' as const, label: 'બધી ટિકિટ', icon: '📋' },
          { key: 'create' as const, label: 'નવી ટિકિટ', icon: '➕' },
        ].map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`flex items-center gap-1.5 px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm whitespace-nowrap transition-all ${
              tab === t.key ? 'bg-primary-100 text-primary-800 font-medium shadow-sm' : 'text-gray-500 hover:bg-gray-100'
            }`}>
            <span>{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Dashboard Tab */}
      {tab === 'dashboard' && dashboard && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            {dashboard.by_category.map((cat: any) => (
              <div key={cat.id} className="card p-4 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => { setTab('list'); setFilters(f => ({ ...f, category: String(cat.id) })) }}>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{cat.icon}</span>
                  <div>
                    <div className="font-semibold text-gray-800">{cat.name_gujarati}</div>
                    <div className="text-xs text-gray-500">{cat.name_english}</div>
                  </div>
                </div>
                <div className="flex gap-4 mt-3 text-sm">
                  <span>કુલ: <strong>{cat.total_tickets}</strong></span>
                  <span className="text-yellow-600">ખુલ્લી: <strong>{cat.open_tickets}</strong></span>
                </div>
              </div>
            ))}
          </div>

          {dashboard.recent_tickets.length > 0 && (
            <div>
              <h2 className="font-semibold text-gray-800 mb-3">તાજેતરની ટિકિટો</h2>
              <div className="space-y-2">
                {dashboard.recent_tickets.map((t) => (
                  <div key={t.id} className="card p-3 flex items-center justify-between cursor-pointer hover:shadow-sm"
                    onClick={() => viewTicket(t.id)}>
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xl">{t.category_icon}</span>
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate">{t.subject}</div>
                        <div className="text-xs text-gray-500">{t.ticket_id} • {t.resident_name}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[t.status] || ''}`}>
                        {statusLabels[t.status] || t.status}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColors[t.priority] || ''}`}>
                        {priorityLabels[t.priority] || t.priority}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* List Tab */}
      {tab === 'list' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <input className="input-field flex-1 min-w-[200px] text-sm py-2" placeholder="શોધો..."
              value={filters.search} onChange={(e) => setFilters(f => ({ ...f, search: e.target.value }))} />
            <select className="input-field w-auto text-sm py-2" value={filters.status}
              onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}>
              <option value="">બધી સ્થિતિ</option>
              <option value="open">ખુલ્લી</option>
              <option value="in_progress">પ્રગતિમાં</option>
              <option value="resolved">હલ થઈ</option>
              <option value="closed">બંધ</option>
            </select>
            <select className="input-field w-auto text-sm py-2" value={filters.priority}
              onChange={(e) => setFilters(f => ({ ...f, priority: e.target.value }))}>
              <option value="">બધી પ્રાથમિકતા</option>
              <option value="low">ઓછી</option>
              <option value="medium">મધ્યમ</option>
              <option value="high">ઉચ્ચ</option>
              <option value="urgent">તાત્કાલિક</option>
            </select>
          </div>

          {tickets.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <div className="text-4xl mb-3">📭</div>
              <p>કોઈ ટિકિટ મળી નથી</p>
            </div>
          ) : (
            <div className="space-y-2">
              {tickets.map((t) => (
                <div key={t.id} className="card p-3 md:p-4 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => viewTicket(t.id)}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="text-2xl mt-1">{t.category_icon}</span>
                      <div className="min-w-0">
                        <div className="font-semibold text-gray-800 text-sm md:text-base truncate">{t.subject}</div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          {t.ticket_id} • {t.resident_name}
                          {t.resident_room ? ` • રૂમ ${t.resident_room}` : ''}
                        </div>
                        <div className="text-xs text-gray-400 mt-1 line-clamp-1">{t.description}</div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[t.status] || ''}`}>
                        {statusLabels[t.status] || t.status}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColors[t.priority] || ''}`}>
                        {priorityLabels[t.priority] || t.priority}
                      </span>
                      {t.comment_count > 0 && (
                        <span className="text-xs text-gray-400">💬 {t.comment_count}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create Tab */}
      {tab === 'create' && (
        <div className="card max-w-2xl mx-auto p-4 md:p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">નવી ટિકિટ બનાવો</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">કેટેગરી *</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {categories.map((cat) => (
                  <button key={cat.id} type="button"
                    onClick={() => setForm(f => ({ ...f, category: cat.id }))}
                    className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left text-sm transition-all ${
                      form.category === cat.id
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700'
                    }`}>
                    <span className="text-xl">{cat.icon}</span>
                    <div>
                      <div className="font-medium">{cat.name_gujarati}</div>
                      <div className="text-xs text-gray-500">{cat.name_english}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">નામ *</label>
                <input className="input-field text-sm py-2" value={form.resident_name}
                  onChange={(e) => setForm(f => ({ ...f, resident_name: e.target.value }))} placeholder="તમારું નામ" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">ફોન</label>
                <input className="input-field text-sm py-2" value={form.resident_phone}
                  onChange={(e) => setForm(f => ({ ...f, resident_phone: e.target.value }))} placeholder="ફોન નંબર" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">રૂમ</label>
                <input className="input-field text-sm py-2" value={form.resident_room}
                  onChange={(e) => setForm(f => ({ ...f, resident_room: e.target.value }))} placeholder="રૂમ નંબર" />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">વિષય *</label>
              <input className="input-field text-sm py-2" value={form.subject}
                onChange={(e) => setForm(f => ({ ...f, subject: e.target.value }))} placeholder="ટૂંકમાં તમારી સમસ્યા જણાવો" />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">વિગત *</label>
              <textarea className="input-field text-sm py-2 min-h-[100px]" value={form.description}
                onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} placeholder="કૃપા કરીને વિગતવાર જણાવો..." />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">પ્રાથમિકતા</label>
              <div className="flex gap-2">
                {(['low', 'medium', 'high', 'urgent'] as const).map((p) => (
                  <button key={p} type="button"
                    onClick={() => setForm(f => ({ ...f, priority: p }))}
                    className={`px-3 py-2 rounded-xl text-sm border-2 transition-all ${
                      form.priority === p
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}>
                    {priorityLabels[p]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={createTicket} disabled={submitting || !form.category || !form.subject || !form.description}
                className="btn-primary text-sm px-6 py-2.5 disabled:opacity-50">
                {submitting ? '↵ બનાવે છે...' : '✅ ટિકિટ બનાવો'}
              </button>
              <button onClick={() => setTab('dashboard')}
                className="px-4 py-2.5 bg-gray-100 rounded-xl text-sm hover:bg-gray-200 transition-colors">
                રદ કરો
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Tab */}
      {tab === 'detail' && selectedTicket && (
        <div className="space-y-4">
          <button onClick={() => { setTab('list'); setSelectedTicket(null) }}
            className="text-sm text-primary-600 hover:underline flex items-center gap-1">
            ← પાછા
          </button>

          <div className="card p-4 md:p-6">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{selectedTicket.category_icon}</span>
                <div>
                  <h2 className="text-lg md:text-xl font-bold text-gray-800">{selectedTicket.subject}</h2>
                  <p className="text-xs md:text-sm text-gray-500">
                    {selectedTicket.ticket_id} • {selectedTicket.category_name} • {new Date(selectedTicket.created_at).toLocaleDateString('gu')}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <span className={`text-xs px-2 py-1 rounded-full ${statusColors[selectedTicket.status] || ''}`}>
                  {statusLabels[selectedTicket.status] || selectedTicket.status}
                </span>
                <span className={`text-xs px-2 py-1 rounded-full ${priorityColors[selectedTicket.priority] || ''}`}>
                  {priorityLabels[selectedTicket.priority] || selectedTicket.priority}
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm bg-gray-50 p-3 md:p-4 rounded-xl">
              <div><span className="text-gray-500">નામ:</span> <span className="font-medium">{selectedTicket.resident_name}</span></div>
              {selectedTicket.resident_phone && <div><span className="text-gray-500">ફોન:</span> <span className="font-medium">{selectedTicket.resident_phone}</span></div>}
              {selectedTicket.resident_room && <div><span className="text-gray-500">રૂમ:</span> <span className="font-medium">{selectedTicket.resident_room}</span></div>}
              {selectedTicket.assigned_to && <div><span className="text-gray-500">સોંપાયેલ:</span> <span className="font-medium">{selectedTicket.assigned_to}</span></div>}
            </div>

            <div className="mt-4">
              <h3 className="font-semibold text-gray-700 mb-2">વર્ણન</h3>
              <p className="text-sm text-gray-600 bg-white p-3 rounded-xl border border-gray-100 whitespace-pre-wrap">{selectedTicket.description}</p>
            </div>

            {selectedTicket.notes && (
              <div className="mt-3">
                <h3 className="font-semibold text-gray-700 mb-2">નોંધ</h3>
                <p className="text-sm text-gray-600 bg-yellow-50 p-3 rounded-xl">{selectedTicket.notes}</p>
              </div>
            )}

            {selectedTicket.comments && selectedTicket.comments.length > 0 && (
              <div className="mt-4">
                <h3 className="font-semibold text-gray-700 mb-2">ટિપ્પણીઓ ({selectedTicket.comments.length})</h3>
                <div className="space-y-2">
                  {selectedTicket.comments.map((c: any) => (
                    <div key={c.id} className={`p-3 rounded-xl text-sm ${
                      c.is_staff ? 'bg-blue-50 border border-blue-100' : 'bg-gray-50'
                    }`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-700">{c.author_name}</span>
                        {c.is_staff && <span className="text-xs px-1.5 py-0.5 bg-blue-200 text-blue-700 rounded-full">સ્ટાફ</span>}
                        <span className="text-xs text-gray-400">{new Date(c.created_at).toLocaleString('gu')}</span>
                      </div>
                      <p className="text-gray-600">{c.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {isStaff && (
            <div className="card p-4 md:p-6">
              <h3 className="font-semibold text-gray-700 mb-3">સ્ટાફ એક્શન</h3>
              <div className="flex flex-wrap gap-2">
                {selectedTicket.status === 'open' && (
                  <button onClick={() => updateStatus(selectedTicket.id, 'in_progress', user?.full_name)}
                    className="px-4 py-2 bg-blue-500 text-white rounded-xl text-sm hover:bg-blue-600 transition-colors">
                    🔵 પ્રગતિમાં લો
                  </button>
                )}
                {selectedTicket.status === 'in_progress' && (
                  <button onClick={() => updateStatus(selectedTicket.id, 'resolved')}
                    className="px-4 py-2 bg-green-500 text-white rounded-xl text-sm hover:bg-green-600 transition-colors">
                    ✅ હલ થઈ ગઈ
                  </button>
                )}
                {selectedTicket.status !== 'closed' && selectedTicket.status !== 'resolved' && (
                  <button onClick={() => updateStatus(selectedTicket.id, 'closed')}
                    className="px-4 py-2 bg-gray-500 text-white rounded-xl text-sm hover:bg-gray-600 transition-colors">
                    🔒 બંધ કરો
                  </button>
                )}
                {selectedTicket.status === 'resolved' && (
                  <button onClick={() => updateStatus(selectedTicket.id, 'closed')}
                    className="px-4 py-2 bg-gray-500 text-white rounded-xl text-sm hover:bg-gray-600 transition-colors">
                    ✅ બંધ કરો
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default HelpdeskPage
