using GymSystem.Data;
using GymSystem.DTOs;
using GymSystem.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymSystem.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PlansController(DataStore store) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll()
    {
        var plans = store.Plans.Where(p => p.IsActive).Select(p => new PlanDto(
            p.Id, p.Name, p.Description, p.Price, p.DurationDays, p.Features,
            p.IsActive, p.Color, p.XPBonus,
            store.Members.Count(m => m.PlanId == p.Id && m.IsActive)
        )).ToList();
        return Ok(plans);
    }

    [HttpGet("{id:guid}")]
    public IActionResult GetById(Guid id)
    {
        var p = store.Plans.FirstOrDefault(p => p.Id == id);
        if (p == null) return NotFound();

        return Ok(new PlanDto(
            p.Id, p.Name, p.Description, p.Price, p.DurationDays, p.Features,
            p.IsActive, p.Color, p.XPBonus,
            store.Members.Count(m => m.PlanId == p.Id && m.IsActive)
        ));
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public IActionResult Create([FromBody] CreatePlanRequest req)
    {
        var plan = new Plan
        {
            Name = req.Name, Description = req.Description,
            Price = req.Price, DurationDays = req.DurationDays,
            Features = req.Features, Color = req.Color, XPBonus = req.XPBonus
        };
        store.Plans.Add(plan);
        return Ok(plan);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public IActionResult Update(Guid id, [FromBody] CreatePlanRequest req)
    {
        var plan = store.Plans.FirstOrDefault(p => p.Id == id);
        if (plan == null) return NotFound();

        plan.Name = req.Name; plan.Description = req.Description;
        plan.Price = req.Price; plan.DurationDays = req.DurationDays;
        plan.Features = req.Features; plan.Color = req.Color; plan.XPBonus = req.XPBonus;
        return Ok(plan);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public IActionResult Delete(Guid id)
    {
        var plan = store.Plans.FirstOrDefault(p => p.Id == id);
        if (plan == null) return NotFound();
        plan.IsActive = false;
        return NoContent();
    }
}
