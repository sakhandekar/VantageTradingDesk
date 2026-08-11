using Microsoft.AspNetCore.Mvc;
using VantageTradingDesk.Api.DTOs;
using VantageTradingDesk.Application.Services;

namespace VantageTradingDesk.Api.Controllers
{
    [ApiController]
    [Route("api/v1/trades")]
    public class TradesController : ControllerBase
    {
        private readonly TradeBlotterService _service;
        public TradesController(TradeBlotterService service) => _service = service;

        [HttpGet]
        public async Task<ActionResult<List<TradeDto>>> GetTrades(
            [FromQuery] string? securityId, [FromQuery] int? traderId, [FromQuery] string? assetClass,
            [FromQuery] string? category, [FromQuery] string? buySell,
            [FromQuery] DateTime? from, [FromQuery] DateTime? to)
        {
            if (from.HasValue && to.HasValue && from > to)
            {
                return BadRequest(new { message = "'From' date cannot be after 'To' date." });
            }

            var rows = await _service.GetTrades(securityId, traderId, assetClass, category, buySell, from, to);
            var dtos = rows.Select(r => new TradeDto(r.TradeId, r.TradeDate, r.TraderName, r.SecurityId, r.SecurityName, r.AssetClass, r.Category, r.BuySell, r.Quantity, r.Price)).ToList();

            return Ok(dtos);
        }
    }
}