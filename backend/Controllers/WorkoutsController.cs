using System.Security.Claims;
using GymSystem.Data;
using GymSystem.DTOs;
using GymSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymSystem.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class WorkoutsController(WorkoutService workoutService, DataStore store) : ControllerBase
{
    [HttpGet("plans")]
    public IActionResult GetPlans()
        => Ok(workoutService.GetPlans(templatesOnly: true));

    [HttpPost("sessions")]
    public IActionResult LogSession([FromBody] CreateWorkoutSessionRequest req)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var member = store.Members.FirstOrDefault(m => m.UserId == userId);
        if (member == null) return NotFound("Membro não encontrado");

        var result = workoutService.LogSession(member.Id, req);
        return Ok(result);
    }

    [HttpGet("sessions/me")]
    public IActionResult GetMySessions([FromQuery] int limit = 20)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var member = store.Members.FirstOrDefault(m => m.UserId == userId);
        if (member == null) return NotFound();

        return Ok(workoutService.GetMemberSessions(member.Id, limit));
    }

    [HttpGet("sessions/member/{memberId:guid}")]
    [Authorize(Roles = "Admin")]
    public IActionResult GetMemberSessions(Guid memberId, [FromQuery] int limit = 20)
        => Ok(workoutService.GetMemberSessions(memberId, limit));

    [HttpGet("stats/me")]
    public IActionResult GetMyStats()
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var member = store.Members.FirstOrDefault(m => m.UserId == userId);
        if (member == null) return NotFound();

        return Ok(workoutService.GetMemberStats(member.Id));
    }
}
