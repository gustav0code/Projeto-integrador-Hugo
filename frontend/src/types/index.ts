export interface User {
  id: string
  email: string
  role: 'Admin' | 'Member'
  name: string
}

export interface Member {
  id: string
  userId: string
  name: string
  email: string
  cpf: string
  phone: string
  birthDate: string
  level: number
  xp: number
  totalPoints: number
  weeklyPoints: number
  currentStreak: number
  maxStreak: number
  totalWorkouts: number
  weight: number | null
  height: number | null
  class: string
  avatarColor: string
  goal: string
  planName: string
  planId: string | null
  joinDate: string
  isActive: boolean
  title: string
  xpForNextLevel: number
  levelProgress: number
}

export interface Plan {
  id: string
  name: string
  description: string
  price: number
  durationDays: number
  features: string[]
  isActive: boolean
  color: string
  xpBonus: number
  activeMembers: number
}

export interface Payment {
  id: string
  memberId: string
  memberName: string
  planId: string
  planName: string
  amount: number
  dueDate: string
  paidDate: string | null
  status: 'Pending' | 'Paid' | 'Overdue' | 'Cancelled'
  paymentMethod: string
  notes: string
}

export interface FinancialSummary {
  totalRevenue: number
  monthlyRevenue: number
  pendingAmount: number
  overdueAmount: number
  paidCount: number
  pendingCount: number
  overdueCount: number
  monthlyHistory: MonthlyRevenue[]
}

export interface MonthlyRevenue {
  month: string
  revenue: number
  payments: number
}

export interface Exercise {
  id: string
  name: string
  muscleGroup: string
  description: string
  equipment: string
  difficulty: string
}

export interface WorkoutPlan {
  id: string
  name: string
  description: string
  isTemplate: boolean
  exercises: WorkoutPlanExercise[]
}

export interface WorkoutPlanExercise {
  exerciseId: string
  exerciseName: string
  muscleGroup: string
  sets: number
  reps: number
  suggestedWeight: number | null
  restSeconds: number
  order: number
}

export interface WorkoutSession {
  id: string
  memberId: string
  workoutName: string
  date: string
  durationMinutes: number
  totalVolume: number
  xpEarned: number
  pointsEarned: number
  personalRecords: number
  notes: string
  logs: SessionExerciseLog[]
}

export interface SessionExerciseLog {
  exerciseId: string
  exerciseName: string
  muscleGroup: string
  sets: SetLog[]
}

export interface SetLog {
  setNumber: number
  reps: number
  weight: number
  completed: boolean
  isPersonalRecord: boolean
}

export interface MemberStats {
  totalWorkouts: number
  totalVolume: number
  totalXP: number
  level: number
  title: string
  currentStreak: number
  maxStreak: number
  achievementsUnlocked: number
  totalAchievements: number
  levelProgress: number
  xpForNextLevel: number
  recentSessions: WorkoutSession[]
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  xpReward: number
  rarity: string
  category: string
  unlocked: boolean
  unlockedAt: string | null
}

export interface RankingEntry {
  position: number
  memberId: string
  name: string
  level: number
  totalPoints: number
  weeklyPoints: number
  currentStreak: number
  class: string
  avatarColor: string
  title: string
}

export interface DashboardSummary {
  totalMembers: number
  activeMembers: number
  newMembersThisMonth: number
  monthlyRevenue: number
  totalRevenue: number
  pendingPayments: number
  overduePayments: number
  workoutsToday: number
  workoutsThisWeek: number
  topMembers: Member[]
  revenueChart: MonthlyRevenue[]
}
