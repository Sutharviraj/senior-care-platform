import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { translateRole } from '../utils/helpers'

const navItems = [
  { path: '/dashboard', label: 'ડેશબોર્ડ', icon: '📊', roles: ['system_admin', 'ngo_admin', 'medical_staff'] },
  { path: '/residents', label: 'રહીશો', icon: '👴', roles: ['system_admin', 'ngo_admin', 'medical_staff', 'care_staff'] },
  { path: '/medications', label: 'દવાઓ', icon: '💊', roles: ['system_admin', 'ngo_admin', 'medical_staff', 'care_staff'] },
  { path: '/health', label: 'આરોગ્ય', icon: '❤️', roles: ['system_admin', 'ngo_admin', 'medical_staff', 'care_staff'] },
  { path: '/ai-companion', label: 'AI સાથી', icon: '🤖', roles: ['resident', 'system_admin', 'ngo_admin'] },
  { path: '/games', label: 'રમતો', icon: '🧩', roles: ['resident', 'system_admin', 'ngo_admin', 'care_staff'] },
  { path: '/mood', label: 'મૂડ', icon: '😊', roles: ['resident', 'system_admin', 'ngo_admin', 'medical_staff'] },
  { path: '/activities', label: 'પ્રવૃત્તિઓ', icon: '🚶', roles: ['resident', 'system_admin', 'ngo_admin', 'care_staff'] },
  { path: '/helpdesk', label: 'હેલ્પડેસ્ક', icon: '🆘', roles: ['system_admin', 'ngo_admin', 'medical_staff', 'care_staff', 'resident'] },
  { path: '/donations', label: 'દાન', icon: '💰', roles: ['system_admin', 'ngo_admin'] },
  { path: '/volunteers', label: 'સ્વયંસેવકો', icon: '🤝', roles: ['system_admin', 'ngo_admin', 'volunteer_coordinator'] },
  { path: '/face-recognition', label: 'ચહેરો', icon: '📷', roles: ['system_admin', 'ngo_admin'] },
]

const residentNavItems = [
  { path: '/resident', label: 'મારું હોમ', icon: '🏠' },
  { path: '/helpdesk', label: 'હેલ્પડેસ્ક', icon: '🆘' },
  { path: '/ai-companion', label: 'AI સાથી', icon: '🤖' },
  { path: '/games', label: 'રમતો', icon: '🧩' },
  { path: '/mood', label: 'મૂડ', icon: '😊' },
  { path: '/activities', label: 'પ્રવૃત્તિઓ', icon: '🚶' },
]

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const isResident = user?.role === 'resident'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-cream-50 via-white to-cream-100">
      {/* Premium Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-primary-100/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/assets/logo.png" alt="Logo" className="w-10 h-10 rounded-xl shadow-premium object-cover" />
            <div>
              <h1 className="text-lg md:text-xl font-bold font-gujarati-serif text-gradient">સુદામા વૃધ્ધાશ્રમ</h1>
              <p className="text-[10px] md:text-xs text-primary-600/70 font-medium">ડીસા • Serving abandoned elders with care ❤️</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 hidden md:block">
              {user?.full_name}
              <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-primary-100/80 text-primary-700 font-medium">
                {translateRole(user?.role || '')}
              </span>
            </span>
            <button
              onClick={handleLogout}
              className="text-sm text-maroon-600 hover:text-maroon-800 px-3 py-1.5 rounded-lg hover:bg-maroon-50/50 transition-all"
            >
              બહાર નીકળો
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Premium Sidebar - Desktop */}
        {!isResident && (
          <aside className="w-64 bg-sidebar-gradient hidden lg:block overflow-y-auto shadow-xl">
            <div className="p-4 pt-6">
              <p className="sidebar-quote">"માત પિતાની સિવાય એ જ પ્રભુ સેવા"</p>
              <nav className="space-y-1">
                {navItems
                  .filter(item => item.roles.includes(user?.role || ''))
                  .map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `nav-link ${isActive ? 'active' : ''}`
                      }
                    >
                      <span className="text-lg w-7 text-center">{item.icon}</span>
                      <span className="font-medium text-sm">{item.label}</span>
                    </NavLink>
                  ))}
              </nav>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <div className="text-[10px] text-gold-300/30 text-center">
                © સુદામા વૃધ્ધાશ્રમ
              </div>
            </div>
          </aside>
        )}

        {isResident && (
          <aside className="w-64 bg-sidebar-gradient hidden lg:block overflow-y-auto shadow-xl">
            <div className="p-4 pt-6">
              <p className="sidebar-quote">"માત પિતાની સિવાય એ જ પ્રભુ સેવા"</p>
              <nav className="space-y-1">
                {residentNavItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'active' : ''}`
                    }
                  >
                    <span className="text-lg w-7 text-center">{item.icon}</span>
                    <span className="font-medium text-sm">{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-4 py-6 animate-fade-in">
            {children}
          </div>
        </main>
      </div>

      {/* Premium Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-primary-100/50 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="flex overflow-x-auto py-2 px-2 gap-1 no-scrollbar">
          {(isResident ? residentNavItems : navItems.filter(item => item.roles.includes(user?.role || ''))).slice(0, 5).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center px-3 py-1.5 rounded-xl text-[10px] min-w-fit transition-all ${
                  isActive
                    ? 'text-primary-600 bg-primary-50/80 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`
              }
            >
              <span className="text-xl mb-0.5">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Footer - Desktop only */}
      <footer className="hidden lg:block bg-white/50 border-t border-primary-100/30 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-3 text-center">
          <p className="text-xs text-primary-600/50 font-gujarati-serif italic">"માત પિતાની સિવાય એ જ પ્રભુ સેવા"</p>
          <p className="text-[10px] text-gray-400 mt-0.5">© 2026 સુદામા વૃધ્ધાશ્રમ, ડીસા • Serving abandoned elders with care ❤️</p>
        </div>
      </footer>
    </div>
  )
}

export default Layout
