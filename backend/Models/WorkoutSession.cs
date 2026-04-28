namespace GymSystem.Models;

public class WorkoutSession
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid MemberId { get; set; }
    public Guid? WorkoutPlanId { get; set; }
    public string WorkoutName { get; set; } = "";
    public DateTime Date { get; set; } = DateTime.UtcNow;
    public int DurationMinutes { get; set; }
    public double TotalVolume { get; set; } // kg total levantado
    public int XPEarned { get; set; }
    public int PointsEarned { get; set; }
    public string Notes { get; set; } = "";
    public List<SessionExerciseLog> Logs { get; set; } = new();
    public int PersonalRecords { get; set; } = 0;
}

public class SessionExerciseLog
{
    public Guid ExerciseId { get; set; }
    public string ExerciseName { get; set; } = "";
    public List<SetLog> Sets { get; set; } = new();
}

public class SetLog
{
    public int SetNumber { get; set; }
    public int Reps { get; set; }
    public double Weight { get; set; }
    public bool Completed { get; set; } = true;
    public bool IsPersonalRecord { get; set; } = false;
}
