export const translateRole = (role: string): string => {
  const roles: Record<string, string> = {
    system_admin: 'સિસ્ટમ એડમિન',
    ngo_admin: 'NGO એડમિન',
    medical_staff: 'તબીબી સ્ટાફ',
    care_staff: 'કેર સ્ટાફ',
    volunteer_coordinator: 'સ્વયંસેવક સંયોજક',
    volunteer: 'સ્વયંસેવક',
    donor: 'દાતા',
    resident: 'રહીશ',
  }
  return roles[role] || role
}

export const formatDate = (dateStr: string): string => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('gu', { day: 'numeric', month: 'long', year: 'numeric' })
}

export const getMoodEmoji = (level: number): string => {
  const emojis: Record<number, string> = {
    1: '😢',
    2: '😔',
    3: '😐',
    4: '😊',
    5: '😄',
  }
  return emojis[level] || '😐'
}

export const getMoodLabel = (level: number): string => {
  const labels: Record<number, string> = {
    1: 'ખૂબ ઉદાસ',
    2: 'ઉદાસ',
    3: 'સામાન્ય',
    4: 'ખુશ',
    5: 'ખૂબ ખુશ',
  }
  return labels[level] || ''
}

export const getBPStatus = (systolic: number, diastolic: number): string => {
  if (systolic >= 140 || diastolic >= 90) return 'high'
  if (systolic >= 130 || diastolic >= 85) return 'elevated'
  if (systolic < 90 || diastolic < 60) return 'low'
  return 'normal'
}

export const getGlucoseStatus = (level: number, type?: string): string => {
  if (type === 'fasting') {
    if (level >= 126) return 'high'
    if (level >= 100) return 'elevated'
    return 'normal'
  }
  if (level >= 200) return 'high'
  if (level >= 140) return 'elevated'
  return 'normal'
}

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    normal: 'text-green-600 bg-green-50',
    elevated: 'text-yellow-600 bg-yellow-50',
    high: 'text-red-600 bg-red-50',
    low: 'text-blue-600 bg-blue-50',
    active: 'text-green-600 bg-green-50',
    inactive: 'text-gray-600 bg-gray-50',
    pending: 'text-yellow-600 bg-yellow-50',
    administered: 'text-green-600 bg-green-50',
    missed: 'text-red-600 bg-red-50',
  }
  return colors[status] || 'text-gray-600 bg-gray-50'
}
