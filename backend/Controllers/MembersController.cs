using System.Security.Claims;
using GymSystem.DTOs;
using GymSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymSystem.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MembersController(MemberService memberService) : ControllerBase
{
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public IActionResult GetAll()
        => Ok(memberService.GetAll());

    [HttpGet("{id:guid}")]
    public IActionResult GetById(Guid id)
    {
        var member = memberService.GetDetail(id);
        if (member == null) return NotFound();

        // Members can only view their own data
        if (!User.IsInRole("Admin"))
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            if (member.UserId != userId) return Forbid();
        }

        return Ok(member);
    }

    [HttpGet("me")]
    public IActionResult GetMe()
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var member = memberService.GetDetailByUserId(userId);
        if (member == null) return NotFound();
        return Ok(member);
    }

    [HttpPut("{id:guid}")]
    public IActionResult Update(Guid id, [FromBody] UpdateMemberRequest req)
    {
        if (!User.IsInRole("Admin"))
        {
            var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var current = memberService.GetDetail(id);
            if (current?.UserId != userId) return Forbid();
        }

        var result = memberService.Update(id, req);
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public IActionResult Delete(Guid id)
    {
        var deleted = memberService.Delete(id);
        if (!deleted) return NotFound();
        return NoContent();
    }
}
