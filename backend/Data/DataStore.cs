using GymSystem.Models;

namespace GymSystem.Data;

public class DataStore
{
    public List<User> Users { get; set; } = new();
    public List<Member> Members { get; set; } = new();
    public List<Plan> Plans { get; set; } = new();
    public List<Payment> Payments { get; set; } = new();
    public List<Exercise> Exercises { get; set; } = new();
    public List<WorkoutPlan> WorkoutPlans { get; set; } = new();
    public List<WorkoutSession> WorkoutSessions { get; set; } = new();
    public List<Achievement> Achievements { get; set; } = new();
    public List<MemberAchievement> MemberAchievements { get; set; } = new();
    public List<WeightRecord> WeightRecords { get; set; } = new();

    public DataStore()
    {
        Seed();
    }

    private void Seed()
    {
        SeedPlans();
        SeedExercises();
        SeedAchievements();
        SeedUsers();
        SeedWorkoutPlans();
        SeedWorkoutSessions();
        SeedPayments();
    }

    private void SeedPlans()
    {
        Plans.AddRange(new[]
        {
            new Plan
            {
                Id = Guid.Parse("11111111-0000-0000-0000-000000000001"),
                Name = "Básico",
                Description = "Perfeito para quem está começando",
                Price = 89.90m,
                DurationDays = 30,
                Color = "#64748b",
                XPBonus = 0,
                Features = new() { "Acesso à musculação", "Vestiário", "Avaliação física inicial" }
            },
            new Plan
            {
                Id = Guid.Parse("11111111-0000-0000-0000-000000000002"),
                Name = "Pro",
                Description = "O mais popular da academia",
                Price = 149.90m,
                DurationDays = 30,
                Color = "#6366f1",
                XPBonus = 20,
                Features = new() { "Acesso à musculação", "Aulas coletivas", "Vestiário premium", "Locker", "+20% XP nos treinos" }
            },
            new Plan
            {
                Id = Guid.Parse("11111111-0000-0000-0000-000000000003"),
                Name = "Elite",
                Description = "A experiência completa",
                Price = 249.90m,
                DurationDays = 30,
                Color = "#f59e0b",
                XPBonus = 50,
                Features = new() { "Acesso total", "Personal trainer 2x/sem", "Aulas coletivas ilimitadas", "Nutricionista", "Spa & Sauna", "+50% XP nos treinos" }
            }
        });
    }

    private void SeedExercises()
    {
        Exercises.AddRange(new[]
        {
            // Peito
            new Exercise { Id = Guid.NewGuid(), Name = "Supino Reto", MuscleGroup = "Peito", Equipment = "Barra", Difficulty = "Intermediário", Description = "Exercício clássico para desenvolvimento do peitoral" },
            new Exercise { Id = Guid.NewGuid(), Name = "Supino Inclinado", MuscleGroup = "Peito", Equipment = "Halteres", Difficulty = "Intermediário", Description = "Foco na parte superior do peitoral" },
            new Exercise { Id = Guid.NewGuid(), Name = "Crucifixo", MuscleGroup = "Peito", Equipment = "Halteres", Difficulty = "Iniciante", Description = "Isolamento do peitoral" },
            new Exercise { Id = Guid.NewGuid(), Name = "Crossover", MuscleGroup = "Peito", Equipment = "Máquina", Difficulty = "Iniciante", Description = "Cabos para peitoral" },
            // Costas
            new Exercise { Id = Guid.NewGuid(), Name = "Puxada Frente", MuscleGroup = "Costas", Equipment = "Máquina", Difficulty = "Iniciante", Description = "Desenvolvimento do grande dorsal" },
            new Exercise { Id = Guid.NewGuid(), Name = "Remada Curvada", MuscleGroup = "Costas", Equipment = "Barra", Difficulty = "Intermediário", Description = "Espessura das costas" },
            new Exercise { Id = Guid.NewGuid(), Name = "Remada Unilateral", MuscleGroup = "Costas", Equipment = "Halteres", Difficulty = "Iniciante", Description = "Trabalho unilateral das costas" },
            new Exercise { Id = Guid.NewGuid(), Name = "Barra Fixa", MuscleGroup = "Costas", Equipment = "Peso corporal", Difficulty = "Avançado", Description = "Exercício composto para costas" },
            // Pernas
            new Exercise { Id = Guid.NewGuid(), Name = "Agachamento", MuscleGroup = "Pernas", Equipment = "Barra", Difficulty = "Intermediário", Description = "Rei dos exercícios, trabalha quadríceps e glúteos" },
            new Exercise { Id = Guid.NewGuid(), Name = "Leg Press", MuscleGroup = "Pernas", Equipment = "Máquina", Difficulty = "Iniciante", Description = "Quadríceps com carga controlada" },
            new Exercise { Id = Guid.NewGuid(), Name = "Cadeira Extensora", MuscleGroup = "Pernas", Equipment = "Máquina", Difficulty = "Iniciante", Description = "Isolamento do quadríceps" },
            new Exercise { Id = Guid.NewGuid(), Name = "Mesa Flexora", MuscleGroup = "Pernas", Equipment = "Máquina", Difficulty = "Iniciante", Description = "Isolamento dos isquiotibiais" },
            new Exercise { Id = Guid.NewGuid(), Name = "Stiff", MuscleGroup = "Pernas", Equipment = "Barra", Difficulty = "Intermediário", Description = "Isquiotibiais e glúteos" },
            // Ombros
            new Exercise { Id = Guid.NewGuid(), Name = "Desenvolvimento", MuscleGroup = "Ombros", Equipment = "Halteres", Difficulty = "Intermediário", Description = "Desenvolvimento geral dos ombros" },
            new Exercise { Id = Guid.NewGuid(), Name = "Elevação Lateral", MuscleGroup = "Ombros", Equipment = "Halteres", Difficulty = "Iniciante", Description = "Deltóide medial" },
            new Exercise { Id = Guid.NewGuid(), Name = "Elevação Frontal", MuscleGroup = "Ombros", Equipment = "Halteres", Difficulty = "Iniciante", Description = "Deltóide anterior" },
            // Bíceps
            new Exercise { Id = Guid.NewGuid(), Name = "Rosca Direta", MuscleGroup = "Bíceps", Equipment = "Barra", Difficulty = "Iniciante", Description = "Clássico para bíceps" },
            new Exercise { Id = Guid.NewGuid(), Name = "Rosca Alternada", MuscleGroup = "Bíceps", Equipment = "Halteres", Difficulty = "Iniciante", Description = "Bíceps unilateral" },
            new Exercise { Id = Guid.NewGuid(), Name = "Rosca Martelo", MuscleGroup = "Bíceps", Equipment = "Halteres", Difficulty = "Iniciante", Description = "Bíceps e braquiorradial" },
            // Tríceps
            new Exercise { Id = Guid.NewGuid(), Name = "Tríceps Testa", MuscleGroup = "Tríceps", Equipment = "Barra", Difficulty = "Intermediário", Description = "Cabeça longa do tríceps" },
            new Exercise { Id = Guid.NewGuid(), Name = "Tríceps Corda", MuscleGroup = "Tríceps", Equipment = "Corda", Difficulty = "Iniciante", Description = "Cabeça lateral do tríceps" },
            new Exercise { Id = Guid.NewGuid(), Name = "Mergulho", MuscleGroup = "Tríceps", Equipment = "Peso corporal", Difficulty = "Intermediário", Description = "Tríceps com peso corporal" },
            // Core
            new Exercise { Id = Guid.NewGuid(), Name = "Prancha", MuscleGroup = "Core", Equipment = "Peso corporal", Difficulty = "Iniciante", Description = "Estabilização do core" },
            new Exercise { Id = Guid.NewGuid(), Name = "Abdominal Crunch", MuscleGroup = "Core", Equipment = "Peso corporal", Difficulty = "Iniciante", Description = "Reto abdominal" },
            new Exercise { Id = Guid.NewGuid(), Name = "Russian Twist", MuscleGroup = "Core", Equipment = "Peso corporal", Difficulty = "Intermediário", Description = "Oblíquos" },
            // Cardio
            new Exercise { Id = Guid.NewGuid(), Name = "Esteira", MuscleGroup = "Cardio", Equipment = "Máquina", Difficulty = "Iniciante", Description = "Cardio aeróbico" },
            new Exercise { Id = Guid.NewGuid(), Name = "Bike", MuscleGroup = "Cardio", Equipment = "Máquina", Difficulty = "Iniciante", Description = "Cardio de baixo impacto" },
            new Exercise { Id = Guid.NewGuid(), Name = "Elíptico", MuscleGroup = "Cardio", Equipment = "Máquina", Difficulty = "Iniciante", Description = "Cardio completo" },
        });
    }

    private void SeedAchievements()
    {
        Achievements.AddRange(new[]
        {
            new Achievement { Id = Guid.NewGuid(), Name = "Primeiro Passo", Description = "Complete seu primeiro treino", Icon = "👟", XPReward = 100, Rarity = "Comum", ConditionKey = "total_workouts", ConditionValue = 1, Category = "Treino" },
            new Achievement { Id = Guid.NewGuid(), Name = "Semana Guerreira", Description = "Treine 7 dias seguidos", Icon = "🔥", XPReward = 500, Rarity = "Raro", ConditionKey = "streak", ConditionValue = 7, Category = "Streak" },
            new Achievement { Id = Guid.NewGuid(), Name = "Mês Completo", Description = "Complete 30 treinos", Icon = "📅", XPReward = 300, Rarity = "Raro", ConditionKey = "total_workouts", ConditionValue = 30, Category = "Treino" },
            new Achievement { Id = Guid.NewGuid(), Name = "Centena de Ferro", Description = "Complete 100 treinos", Icon = "💯", XPReward = 1000, Rarity = "Épico", ConditionKey = "total_workouts", ConditionValue = 100, Category = "Treino" },
            new Achievement { Id = Guid.NewGuid(), Name = "Lenda Viva", Description = "Complete 365 treinos", Icon = "👑", XPReward = 5000, Rarity = "Lendário", ConditionKey = "total_workouts", ConditionValue = 365, Category = "Treino" },
            new Achievement { Id = Guid.NewGuid(), Name = "Buldôzer", Description = "Levante 10.000kg de volume total em um treino", Icon = "🦾", XPReward = 400, Rarity = "Raro", ConditionKey = "single_volume", ConditionValue = 10000, Category = "Volume" },
            new Achievement { Id = Guid.NewGuid(), Name = "Maratona de Ferro", Description = "Acumule 1.000.000kg de volume total", Icon = "🌋", XPReward = 2000, Rarity = "Épico", ConditionKey = "total_volume", ConditionValue = 1000000, Category = "Volume" },
            new Achievement { Id = Guid.NewGuid(), Name = "Inabalável", Description = "Mantenha uma sequência de 30 dias", Icon = "🛡️", XPReward = 1500, Rarity = "Épico", ConditionKey = "streak", ConditionValue = 30, Category = "Streak" },
            new Achievement { Id = Guid.NewGuid(), Name = "Nível 10", Description = "Alcance o nível 10", Icon = "⭐", XPReward = 200, Rarity = "Raro", ConditionKey = "level", ConditionValue = 10, Category = "Nível" },
            new Achievement { Id = Guid.NewGuid(), Name = "Nível 25", Description = "Alcance o nível 25", Icon = "🌟", XPReward = 500, Rarity = "Épico", ConditionKey = "level", ConditionValue = 25, Category = "Nível" },
            new Achievement { Id = Guid.NewGuid(), Name = "Nível 50", Description = "Alcance o nível 50 — você é uma lenda", Icon = "💎", XPReward = 2000, Rarity = "Lendário", ConditionKey = "level", ConditionValue = 50, Category = "Nível" },
            new Achievement { Id = Guid.NewGuid(), Name = "Madrugador", Description = "Treine antes das 7h", Icon = "🌅", XPReward = 150, Rarity = "Comum", ConditionKey = "early_workout", ConditionValue = 1, Category = "Treino" },
        });
    }

    private void SeedUsers()
    {
        var adminId = Guid.Parse("AAAAAAAA-0000-0000-0000-000000000001");
        var users = new List<(Guid UserId, string Email, string Pass, string Role, string Name, int Level, int XP, int Streak, int TotalWorkouts, double Weight, string Class, string Color)>
        {
            (adminId, "admin@academia.com", "admin123", "Admin", "Admin", 0, 0, 0, 0, 0, "", ""),
            (Guid.Parse("AAAAAAAA-0000-0000-0000-000000000002"), "carlos@email.com", "senha123", "Member", "Carlos Oliveira", 18, 24300, 15, 87, 82.5, "Guerreiro", "#ef4444"),
            (Guid.Parse("AAAAAAAA-0000-0000-0000-000000000003"), "ana@email.com", "senha123", "Member", "Ana Souza", 24, 43200, 22, 112, 62.0, "Atleta", "#8b5cf6"),
            (Guid.Parse("AAAAAAAA-0000-0000-0000-000000000004"), "pedro@email.com", "senha123", "Member", "Pedro Santos", 12, 10800, 5, 45, 90.0, "Guerreiro", "#f59e0b"),
            (Guid.Parse("AAAAAAAA-0000-0000-0000-000000000005"), "julia@email.com", "senha123", "Member", "Julia Martins", 31, 71250, 41, 189, 58.5, "Mago", "#10b981"),
            (Guid.Parse("AAAAAAAA-0000-0000-0000-000000000006"), "rafael@email.com", "senha123", "Member", "Rafael Lima", 7, 4200, 3, 28, 75.0, "Arqueiro", "#6366f1"),
            (Guid.Parse("AAAAAAAA-0000-0000-0000-000000000007"), "fernanda@email.com", "senha123", "Member", "Fernanda Costa", 15, 16875, 9, 68, 65.0, "Atleta", "#ec4899"),
        };

        var planIds = new[] {
            Guid.Parse("11111111-0000-0000-0000-000000000002"),
            Guid.Parse("11111111-0000-0000-0000-000000000003"),
            Guid.Parse("11111111-0000-0000-0000-000000000001"),
            Guid.Parse("11111111-0000-0000-0000-000000000003"),
            Guid.Parse("11111111-0000-0000-0000-000000000002"),
            Guid.Parse("11111111-0000-0000-0000-000000000001"),
        };

        foreach (var (userId, email, pass, role, name, level, xp, streak, totalWorkouts, weight, cls, color) in users)
        {
            Users.Add(new User
            {
                Id = userId,
                Email = email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(pass),
                Role = role
            });

            if (role == "Member")
            {
                var idx = Users.Count - 2;
                Members.Add(new Member
                {
                    Id = Guid.NewGuid(),
                    UserId = userId,
                    Name = name,
                    CPF = $"{10000000000 + idx * 11111111}",
                    Phone = $"(11) 9{90000 + idx * 1111}-{1000 + idx * 111}",
                    BirthDate = DateTime.UtcNow.AddYears(-25 - idx),
                    PlanId = planIds[Math.Min(idx, planIds.Length - 1)],
                    JoinDate = DateTime.UtcNow.AddMonths(-(3 + idx)),
                    Weight = weight,
                    Height = 1.70 + idx * 0.02,
                    XP = xp,
                    Level = level,
                    TotalPoints = xp / 10,
                    WeeklyPoints = 150 + idx * 30,
                    CurrentStreak = streak,
                    MaxStreak = streak + 5,
                    TotalWorkouts = totalWorkouts,
                    LastWorkoutDate = DateTime.UtcNow.AddDays(-1),
                    Class = cls,
                    AvatarColor = color,
                    Goal = idx % 2 == 0 ? "Ganhar massa" : "Emagrecer",
                });
            }
        }
    }

    private void SeedWorkoutPlans()
    {
        var chest = Exercises.Where(e => e.MuscleGroup == "Peito").ToList();
        var back = Exercises.Where(e => e.MuscleGroup == "Costas").ToList();
        var legs = Exercises.Where(e => e.MuscleGroup == "Pernas").ToList();
        var shoulders = Exercises.Where(e => e.MuscleGroup == "Ombros").ToList();
        var biceps = Exercises.Where(e => e.MuscleGroup == "Bíceps").ToList();
        var triceps = Exercises.Where(e => e.MuscleGroup == "Tríceps").ToList();
        var core = Exercises.Where(e => e.MuscleGroup == "Core").ToList();

        WorkoutPlans.AddRange(new[]
        {
            new WorkoutPlan
            {
                Id = Guid.NewGuid(),
                Name = "Treino A — Peito & Tríceps",
                Description = "Foco em peitoral com trabalho secundário de tríceps",
                IsTemplate = true,
                Exercises = new List<WorkoutPlanExercise>
                {
                    new() { ExerciseId = chest[0].Id, Sets = 4, Reps = 10, RestSeconds = 90, Order = 1 },
                    new() { ExerciseId = chest[1].Id, Sets = 3, Reps = 12, RestSeconds = 60, Order = 2 },
                    new() { ExerciseId = chest[2].Id, Sets = 3, Reps = 15, RestSeconds = 60, Order = 3 },
                    new() { ExerciseId = triceps[0].Id, Sets = 3, Reps = 12, RestSeconds = 60, Order = 4 },
                    new() { ExerciseId = triceps[1].Id, Sets = 3, Reps = 15, RestSeconds = 45, Order = 5 },
                }
            },
            new WorkoutPlan
            {
                Id = Guid.NewGuid(),
                Name = "Treino B — Costas & Bíceps",
                Description = "Volume máximo para costas e trabalho isolado de bíceps",
                IsTemplate = true,
                Exercises = new List<WorkoutPlanExercise>
                {
                    new() { ExerciseId = back[0].Id, Sets = 4, Reps = 10, RestSeconds = 90, Order = 1 },
                    new() { ExerciseId = back[1].Id, Sets = 4, Reps = 10, RestSeconds = 90, Order = 2 },
                    new() { ExerciseId = back[2].Id, Sets = 3, Reps = 12, RestSeconds = 60, Order = 3 },
                    new() { ExerciseId = biceps[0].Id, Sets = 3, Reps = 12, RestSeconds = 60, Order = 4 },
                    new() { ExerciseId = biceps[1].Id, Sets = 3, Reps = 12, RestSeconds = 45, Order = 5 },
                }
            },
            new WorkoutPlan
            {
                Id = Guid.NewGuid(),
                Name = "Treino C — Pernas",
                Description = "Dia de pernas completo: quadríceps, isquiotibiais e glúteos",
                IsTemplate = true,
                Exercises = new List<WorkoutPlanExercise>
                {
                    new() { ExerciseId = legs[0].Id, Sets = 4, Reps = 8, RestSeconds = 120, Order = 1 },
                    new() { ExerciseId = legs[1].Id, Sets = 4, Reps = 12, RestSeconds = 90, Order = 2 },
                    new() { ExerciseId = legs[2].Id, Sets = 3, Reps = 15, RestSeconds = 60, Order = 3 },
                    new() { ExerciseId = legs[3].Id, Sets = 3, Reps = 15, RestSeconds = 60, Order = 4 },
                    new() { ExerciseId = legs[4].Id, Sets = 3, Reps = 12, RestSeconds = 60, Order = 5 },
                }
            },
            new WorkoutPlan
            {
                Id = Guid.NewGuid(),
                Name = "Treino D — Ombros & Core",
                Description = "Deltoide 360° e fortalecimento do core",
                IsTemplate = true,
                Exercises = new List<WorkoutPlanExercise>
                {
                    new() { ExerciseId = shoulders[0].Id, Sets = 4, Reps = 10, RestSeconds = 90, Order = 1 },
                    new() { ExerciseId = shoulders[1].Id, Sets = 4, Reps = 15, RestSeconds = 60, Order = 2 },
                    new() { ExerciseId = shoulders[2].Id, Sets = 3, Reps = 15, RestSeconds = 60, Order = 3 },
                    new() { ExerciseId = core[0].Id, Sets = 3, Reps = 60, RestSeconds = 45, Order = 4 },
                    new() { ExerciseId = core[1].Id, Sets = 4, Reps = 20, RestSeconds = 45, Order = 5 },
                }
            },
        });
    }

    private void SeedWorkoutSessions()
    {
        var memberList = Members.ToList();
        var exerciseIds = Exercises.Select(e => e.Id).ToList();
        var rng = new Random(42);

        foreach (var member in memberList)
        {
            var sessionsToCreate = member.TotalWorkouts > 0 ? Math.Min(member.TotalWorkouts, 20) : 0;
            for (int i = 0; i < sessionsToCreate; i++)
            {
                var daysAgo = i * 2 + rng.Next(0, 2);
                var logs = new List<SessionExerciseLog>();
                var exerciseCount = rng.Next(4, 7);
                double volume = 0;

                for (int j = 0; j < exerciseCount; j++)
                {
                    var exId = exerciseIds[rng.Next(exerciseIds.Count)];
                    var ex = Exercises.First(e => e.Id == exId);
                    var sets = new List<SetLog>();
                    for (int s = 1; s <= 3; s++)
                    {
                        var weight = rng.Next(20, 100);
                        var repCount = rng.Next(8, 15);
                        volume += weight * repCount;
                        sets.Add(new SetLog { SetNumber = s, Reps = repCount, Weight = weight, Completed = true });
                    }
                    logs.Add(new SessionExerciseLog { ExerciseId = exId, ExerciseName = ex.Name, Sets = sets });
                }

                var xpEarned = 50 + exerciseCount * 10 + (int)(volume / 500) * 5;

                WorkoutSessions.Add(new WorkoutSession
                {
                    Id = Guid.NewGuid(),
                    MemberId = member.Id,
                    Date = DateTime.UtcNow.AddDays(-daysAgo),
                    DurationMinutes = rng.Next(45, 90),
                    TotalVolume = Math.Round(volume, 1),
                    XPEarned = xpEarned,
                    PointsEarned = xpEarned / 5,
                    Logs = logs,
                    WorkoutName = new[] { "Treino A", "Treino B", "Treino C", "Treino D" }[rng.Next(4)]
                });
            }
        }
    }

    private void SeedPayments()
    {
        var rng = new Random(99);
        foreach (var member in Members)
        {
            if (member.PlanId == null) continue;
            var plan = Plans.First(p => p.Id == member.PlanId);

            for (int i = 0; i < 6; i++)
            {
                var dueDate = DateTime.UtcNow.AddMonths(-i);
                var isPaid = i > 0 || rng.Next(2) == 1;
                Payments.Add(new Payment
                {
                    Id = Guid.NewGuid(),
                    MemberId = member.Id,
                    PlanId = plan.Id,
                    Amount = plan.Price,
                    DueDate = dueDate,
                    PaidDate = isPaid ? dueDate.AddDays(-rng.Next(0, 5)) : null,
                    Status = isPaid ? "Paid" : (dueDate < DateTime.UtcNow ? "Overdue" : "Pending"),
                    PaymentMethod = new[] { "PIX", "Cartão", "Dinheiro" }[rng.Next(3)],
                    CreatedAt = dueDate.AddDays(-5)
                });
            }
        }
    }
}
