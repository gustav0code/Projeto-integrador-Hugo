namespace GymSystem.DTOs;

// ─── Auth ─────────────────────────────────────────────────
public record LoginRequest(string Email, string Password);
public record LoginResponse(string Token, string Role, Guid UserId, string Name, string Email);

public record RegisterMemberRequest(
    string Name, string Email, string Password,
    string CPF, string Phone, DateTime BirthDate,
    Guid? PlanId, double? Weight, double? Height,
    string Goal = "", string Class = "Guerreiro"
);

// ─── Member ───────────────────────────────────────────────
public record MemberSummaryDto(
    Guid Id, Guid UserId, string Name, string Email,
    int Level, int XP, int TotalPoints, int CurrentStreak,
    string Class, string AvatarColor, string PlanName,
    bool IsActive, DateTime JoinDate, int TotalWorkouts
);

public record MemberDetailDto(
    Guid Id, Guid UserId, string Name, string Email,
    string CPF, string Phone, DateTime BirthDate,
    int Level, int XP, int TotalPoints, int WeeklyPoints,
    int CurrentStreak, int MaxStreak, int TotalWorkouts,
    double? Weight, double? Height,
    string Class, string AvatarColor,
    string Goal, string PlanName, Guid? PlanId,
    DateTime JoinDate, bool IsActive,
    string Title, int XPForNextLevel, double LevelProgress
);

public record UpdateMemberRequest(
    string Name, string Phone, string Goal,
    double? Weight, double? Height,
    string Class, string AvatarColor, Guid? PlanId,
    bool IsActive
);

// ─── Plan ─────────────────────────────────────────────────
public record PlanDto(
    Guid Id, string Name, string Description,
    decimal Price, int DurationDays, List<string> Features,
    bool IsActive, string Color, int XPBonus,
    int ActiveMembers
);

public record CreatePlanRequest(
    string Name, string Description, decimal Price,
    int DurationDays, List<string> Features, string Color, int XPBonus
);

// ─── Financial ───────────────────────────────────────────
public record PaymentDto(
    Guid Id, Guid MemberId, string MemberName,
    Guid PlanId, string PlanName, decimal Amount,
    DateTime DueDate, DateTime? PaidDate,
    string Status, string PaymentMethod, string Notes
);

public record CreatePaymentRequest(
    Guid MemberId, Guid PlanId, decimal Amount,
    DateTime DueDate, string PaymentMethod, string Notes = ""
);

public record RegisterPaymentRequest(DateTime PaidDate, string PaymentMethod);

public record FinancialSummaryDto(
    decimal TotalRevenue, decimal MonthlyRevenue,
    decimal PendingAmount, decimal OverdueAmount,
    int PaidCount, int PendingCount, int OverdueCount,
    List<MonthlyRevenueDto> MonthlyHistory
);

public record MonthlyRevenueDto(string Month, decimal Revenue, int Payments);

// ─── Workout ──────────────────────────────────────────────
public record WorkoutPlanDto(
    Guid Id, string Name, string Description,
    bool IsTemplate, List<WorkoutPlanExerciseDto> Exercises
);

public record WorkoutPlanExerciseDto(
    Guid ExerciseId, string ExerciseName, string MuscleGroup,
    int Sets, int Reps, double? SuggestedWeight, int RestSeconds, int Order
);

public record CreateWorkoutSessionRequest(
    Guid? WorkoutPlanId, string WorkoutName,
    int DurationMinutes, string Notes,
    List<SessionExerciseLogRequest> Logs
);

public record SessionExerciseLogRequest(
    Guid ExerciseId, List<SetLogRequest> Sets
);

public record SetLogRequest(int SetNumber, int Reps, double Weight, bool Completed);

public record WorkoutSessionDto(
    Guid Id, Guid MemberId, string WorkoutName,
    DateTime Date, int DurationMinutes, double TotalVolume,
    int XPEarned, int PointsEarned, int PersonalRecords,
    string Notes, List<SessionExerciseLogDto> Logs
);

public record SessionExerciseLogDto(
    Guid ExerciseId, string ExerciseName, string MuscleGroup,
    List<SetLogDto> Sets
);

public record SetLogDto(int SetNumber, int Reps, double Weight, bool Completed, bool IsPersonalRecord);

// ─── Gamification ────────────────────────────────────────
public record RankingEntryDto(
    int Position, Guid MemberId, string Name,
    int Level, int TotalPoints, int WeeklyPoints,
    int CurrentStreak, string Class, string AvatarColor, string Title
);

public record AchievementDto(
    Guid Id, string Name, string Description,
    string Icon, int XPReward, string Rarity,
    string Category, bool Unlocked, DateTime? UnlockedAt
);

public record MemberStatsDto(
    int TotalWorkouts, double TotalVolume,
    int TotalXP, int Level, string Title,
    int CurrentStreak, int MaxStreak,
    int AchievementsUnlocked, int TotalAchievements,
    double LevelProgress, int XPForNextLevel,
    List<WorkoutSessionDto> RecentSessions
);

// ─── Dashboard ───────────────────────────────────────────
public record DashboardSummaryDto(
    int TotalMembers, int ActiveMembers, int NewMembersThisMonth,
    decimal MonthlyRevenue, decimal TotalRevenue,
    int PendingPayments, int OverduePayments,
    int WorkoutsToday, int WorkoutsThisWeek,
    List<MemberSummaryDto> TopMembers,
    List<MonthlyRevenueDto> RevenueChart
);

public record ExerciseDto(
    Guid Id, string Name, string MuscleGroup,
    string Description, string Equipment, string Difficulty
);
