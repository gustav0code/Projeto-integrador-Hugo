import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }).then(r => r.data),
  register: (data: object) =>
    api.post('/auth/register', data).then(r => r.data),
}

// ── Members ─────────────────────────────────────────────
export const membersApi = {
  getAll: () => api.get('/members').then(r => r.data),
  getMe: () => api.get('/members/me').then(r => r.data),
  getById: (id: string) => api.get(`/members/${id}`).then(r => r.data),
  update: (id: string, data: object) => api.put(`/members/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/members/${id}`),
}

// ── Plans ───────────────────────────────────────────────
export const plansApi = {
  getAll: () => api.get('/plans').then(r => r.data),
  getById: (id: string) => api.get(`/plans/${id}`).then(r => r.data),
  create: (data: object) => api.post('/plans', data).then(r => r.data),
  update: (id: string, data: object) => api.put(`/plans/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/plans/${id}`),
}

// ── Financial ───────────────────────────────────────────
export const financialApi = {
  getAll: (params?: { status?: string; memberId?: string }) =>
    api.get('/financial', { params }).then(r => r.data),
  getSummary: () => api.get('/financial/summary').then(r => r.data),
  create: (data: object) => api.post('/financial', data).then(r => r.data),
  pay: (id: string, data: object) => api.put(`/financial/${id}/pay`, data).then(r => r.data),
}

// ── Exercises ───────────────────────────────────────────
export const exercisesApi = {
  getAll: (muscleGroup?: string) =>
    api.get('/exercises', { params: muscleGroup ? { muscleGroup } : {} }).then(r => r.data),
  getMuscleGroups: () => api.get('/exercises/muscle-groups').then(r => r.data),
  create: (data: object) => api.post('/exercises', data).then(r => r.data),
  delete: (id: string) => api.delete(`/exercises/${id}`),
}

// ── Workouts ────────────────────────────────────────────
export const workoutsApi = {
  getPlans: () => api.get('/workouts/plans').then(r => r.data),
  logSession: (data: object) => api.post('/workouts/sessions', data).then(r => r.data),
  getMySessions: (limit = 20) => api.get(`/workouts/sessions/me?limit=${limit}`).then(r => r.data),
  getMyStats: () => api.get('/workouts/stats/me').then(r => r.data),
  getMemberSessions: (memberId: string) =>
    api.get(`/workouts/sessions/member/${memberId}`).then(r => r.data),
}

// ── Ranking ─────────────────────────────────────────────
export const rankingApi = {
  getGlobal: () => api.get('/ranking/global').then(r => r.data),
  getWeekly: () => api.get('/ranking/weekly').then(r => r.data),
  getStreak: () => api.get('/ranking/streak').then(r => r.data),
  getAchievements: (memberId: string) =>
    api.get(`/ranking/achievements/${memberId}`).then(r => r.data),
}

// ── Dashboard ───────────────────────────────────────────
export const dashboardApi = {
  getSummary: () => api.get('/dashboard').then(r => r.data),
}

export default api
