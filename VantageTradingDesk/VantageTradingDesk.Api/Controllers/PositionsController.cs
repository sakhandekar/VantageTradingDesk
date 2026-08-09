using Microsoft.AspNetCore.Mvc;
using VantageTradingDesk.Api.DTOs;
using VantageTradingDesk.Application.Services;

namespace VantageTradingDesk.Api.Controllers
{
    [ApiController]
    [Route("api/v1/positions")]
    public class PositionsController : ControllerBase
    {
        private readonly PositionService _service;
        public PositionsController(PositionService service) => _service = service;

        [HttpGet("{securityId}")]
        public async Task<ActionResult<PositionDto>> GetPosition(string securityId, [FromQuery] DateTime asOfDate)
        {
            var r = await _service.GetPnL(securityId, asOfDate);
            return Ok(new PositionDto(r.SecurityId, r.NetQuantity, Math.Round(r.AverageCost, 2), r.Flags));
        }
    }
}
