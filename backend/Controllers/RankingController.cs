using GymSystem.Data;
using GymSystem.DTOs;
using GymSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymSystem.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RankingController(DataStore store) : ControllerBase
{
    [HttpGet("global")]
    public IActionResult GetGlobal([FromQuery] int limit = 20)
    {
        var ranking = store.Members
            .Where(m => m.IsActive)
            .OrderByDescending(m => m.TotalPoints)
            .Take(limit)
            .Select((m, i) => new RankingEntryDto(
                i + 1, m.Id, m.Name, m.Level, m.TotalPoints,
                m.WeeklyPoints, m.CurrentStreak,
                m.Class, m.AvatarColor,
                GamificationService.GetTitle(m.Level)
            ))
            .ToList();
        return Ok(ranking);
    }

    [HttpGet("weekly")]
    public IActionResult GetWeekly([FromQuery] int limit = 20)
    {
        var ranking = store.Members
            .Where(m => m.IsActive)
            .OrderByDescending(m => m.WeeklyPoints)
            .Take(limit)
            .Select((m, i) => new RankingEntryDto(
                i + 1, m.Id, m.Name, m.Level, m.TotalPoints,
                m.WeeklyPoints, m.CurrentStreak,
                m.Class, m.AvatarColor,
                GamificationService.GetTitle(m.Level)
            ))
            .ToList();
        return Ok(ranking);
    }

    [HttpGet("streak")]
    public IActionResult GetStreak([FromQuery] int limit = 20)
    {
        var ranking = store.Members
            .Where(m => m.IsActive)
            .OrderByDescending(m => m.CurrentStreak)
            .Take(limit)
            .Select((m, i) => new RankingEntryDto(
                i + 1, m.Id, m.Name, m.Level, m.TotalPoints,
                m.WeeklyPoints, m.CurrentStreak,
                m.Class, m.AvatarColor,
                GamificationService.GetTitle(m.Level)
            ))
            .ToList();
        return Ok(ranking);
    }

    [HttpGet("achievements/{memberId:guid}")]
    public IActionResult GetAchievements(Guid memberId)
    {
        var unlocked = store.MemberAchievements
            .Where(a => a.MemberId == memberId)
            .ToDictionary(a => a.AchievementId, a => a.UnlockedAt);

        var achievements = store.Achievements.Select(a => new AchievementDto(
            a.Id, a.Name, a.Description, a.Icon, a.XPReward, a.Rarity, a.Category,
            unlocked.ContainsKey(a.Id),
            unlocked.TryGetValue(a.Id, out var dt) ? dt : null
        )).ToList();

        return Ok(achievements);
    }
}
