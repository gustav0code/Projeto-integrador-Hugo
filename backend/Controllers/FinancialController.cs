using GymSystem.DTOs;
using GymSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymSystem.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class FinancialController(FinancialService financialService) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll([FromQuery] string? status, [FromQuery] Guid? memberId)
        => Ok(financialService.GetAll(status, memberId));

    [HttpGet("summary")]
    public IActionResult GetSummary()
        => Ok(financialService.GetSummary());

    [HttpPost]
    public IActionResult Create([FromBody] CreatePaymentRequest req)
    {
        var result = financialService.Create(req);
        if (result == null) return BadRequest(new { message = "Plano não encontrado" });
        return Ok(result);
    }

    [HttpPut("{id:guid}/pay")]
    public IActionResult RegisterPayment(Guid id, [FromBody] RegisterPaymentRequest req)
    {
        var result = financialService.RegisterPayment(id, req);
        if (result == null) return NotFound();
        return Ok(result);
    }
}
