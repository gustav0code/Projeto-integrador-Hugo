using GymSystem.Data;
using GymSystem.DTOs;
using GymSystem.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymSystem.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ExercisesController(DataStore store) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll([FromQuery] string? muscleGroup)
    {
        var query = store.Exercises.Where(e => e.IsActive);
        if (muscleGroup != null)
            query = query.Where(e => e.MuscleGroup.Equals(muscleGroup, StringComparison.OrdinalIgnoreCase));

        return Ok(query.Select(e => new ExerciseDto(
            e.Id, e.Name, e.MuscleGroup, e.Description, e.Equipment, e.Difficulty
        )).ToList());
    }

    [HttpGet("muscle-groups")]
    public IActionResult GetMuscleGroups()
    {
        var groups = store.Exercises.Select(e => e.MuscleGroup).Distinct().OrderBy(g => g).ToList();
        return Ok(groups);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public IActionResult Create([FromBody] ExerciseDto req)
    {
        var ex = new Exercise
        {
            Name = req.Name, MuscleGroup = req.MuscleGroup,
            Description = req.Description, Equipment = req.Equipment, Difficulty = req.Difficulty
        };
        store.Exercises.Add(ex);
        return Ok(new ExerciseDto(ex.Id, ex.Name, ex.MuscleGroup, ex.Description, ex.Equipment, ex.Difficulty));
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public IActionResult Delete(Guid id)
    {
        var ex = store.Exercises.FirstOrDefault(e => e.Id == id);
        if (ex == null) return NotFound();
        ex.IsActive = false;
        return NoContent();
    }
}
