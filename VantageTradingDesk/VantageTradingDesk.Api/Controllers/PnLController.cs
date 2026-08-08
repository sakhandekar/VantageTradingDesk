using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using VantageTradingDesk.Api.DTOs;
using VantageTradingDesk.Application.Services;

namespace VantageTradingDesk.Api.Controllers
{
    [ApiController]
    [Route("api/v1/pnl")]

    public class PnLController : ControllerBase
    {
        private readonly PositionService _service;
        public PnLController(PositionService service) => _service = service;

        [HttpGet("{securityId}")]
        public async Task<ActionResult<PnLDto>> GetPnL(string securityId, [FromQuery] DateTime asOfDate)
        {
            var result = await _service.GetPnL(securityId, asOfDate);
            return Ok(new PnLDto(securityId, result.NetQuantity,Math.Round(result.AverageCost, 2), Math.Round(result.RealizedPnL, 2),result.UnrealizedPnL.HasValue ? Math.Round(result.UnrealizedPnL.Value, 2) : null,  result.TotalPnL.HasValue ? Math.Round(result.TotalPnL.Value, 2) : null, result.Flags));
        }

    }
}
