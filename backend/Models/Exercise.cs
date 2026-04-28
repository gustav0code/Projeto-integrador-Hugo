namespace GymSystem.Models;

public class Exercise
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = "";
    public string MuscleGroup { get; set; } = ""; // Peito, Costas, Pernas, Ombros, Bíceps, Tríceps, Core, Cardio
    public string Description { get; set; } = "";
    public string Equipment { get; set; } = ""; // Barra, Halteres, Máquina, Corda, Peso corporal
    public string Difficulty { get; set; } = "Iniciante"; // Iniciante | Intermediário | Avançado
    public bool IsActive { get; set; } = true;
}
