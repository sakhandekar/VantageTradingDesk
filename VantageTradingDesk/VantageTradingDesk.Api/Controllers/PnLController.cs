using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using VantageTradingDesk.Api.DTOs;
using VantageTradingDesk.Application.Services;

namespace VantageTradingDesk.Api.Controllers
{
    //[ApiController]
    //[Route("api/v1/pnl")]

    //public class PnLController : ControllerBase
    //{
    //    private readonly PositionService _service;
    //    public PnLController(PositionService service) => _service = service;

    //    [HttpGet("{securityId}")]
    //    public async Task<ActionResult<PnLDto>> GetPnL(string securityId, [FromQuery] DateTime asOfDate)
    //    {
    //        var result = await _service.GetPnL(securityId, asOfDate);
    //        return Ok(new PnLDto(securityId, result.NetQuantity,Math.Round(result.AverageCost, 2), Math.Round(result.RealizedPnL, 2),result.UnrealizedPnL.HasValue ? Math.Round(result.UnrealizedPnL.Value, 2) : null,  result.TotalPnL.HasValue ? Math.Round(result.TotalPnL.Value, 2) : null, result.Flags));
    //    }

    //}
    [ApiController]
    [Route("api/v1/pnl")]
    public class PnLController : ControllerBase
    {
        private readonly PositionService _service;
        public PnLController(PositionService service) => _service = service;

        [HttpGet("{securityId}")]
        public async Task<ActionResult<PnLDto>> GetPnL(string securityId, [FromQuery] DateTime asOfDate)
        {
            var r = await _service.GetPnL(securityId, asOfDate);
            return Ok(new PnLDto(r.SecurityId, r.NetQuantity, Math.Round(r.AverageCost, 2),
                                  Math.Round(r.RealizedPnL, 2),
                                  r.UnrealizedPnL.HasValue ? Math.Round(r.UnrealizedPnL.Value, 2) : null,
                                  r.TotalPnL.HasValue ? Math.Round(r.TotalPnL.Value, 2) : null,
                                  r.Flags));
        }

        [HttpGet]
        public async Task<ActionResult<List<PnLDto>>> GetAllPnL([FromQuery] DateTime asOfDate)
        {
            var results = await _service.GetAllPnL(asOfDate);
            var dtos = results.Select(r => new PnLDto(
                r.SecurityId, r.NetQuantity, Math.Round(r.AverageCost, 2),
                Math.Round(r.RealizedPnL, 2),
                r.UnrealizedPnL.HasValue ? Math.Round(r.UnrealizedPnL.Value, 2) : null,
                r.TotalPnL.HasValue ? Math.Round(r.TotalPnL.Value, 2) : null,
                r.Flags
            )).ToList();
            return Ok(dtos);
        }


        [HttpGet("{securityId}/trace")]
        public async Task<ActionResult<PnLTraceDto>> GetTrace(string securityId, [FromQuery] DateTime asOfDate)
        {
            var r = await _service.GetPnL(securityId, asOfDate); // same call as GetPnL — nothing new computed

            var steps = r.Trace.Select(s => new TraceStepDto(
                s.Trade.TradeId, s.Trade.TradeDate, s.Trade.Type.ToString().ToUpper(),
                s.Trade.Quantity, s.Trade.Price,
                s.NetQuantity, Math.Round(s.AverageCost, 4), Math.Round(s.RealizedPnL, 2)
            )).ToList();

            return Ok(new PnLTraceDto(
                r.SecurityId, r.NetQuantity, Math.Round(r.AverageCost, 2), Math.Round(r.RealizedPnL, 2),
                r.UnrealizedPnL.HasValue ? Math.Round(r.UnrealizedPnL.Value, 2) : null,
                r.TotalPnL.HasValue ? Math.Round(r.TotalPnL.Value, 2) : null,
                r.Flags, steps
            ));
        }

        [HttpGet("{securityId}/daily")]
        public async Task<ActionResult<DailyPnLSeriesDto>> GetDailySeries(string securityId, [FromQuery] DateTime asOfDate)
        {
            var points = await _service.GetDailyPnLSeries(securityId, asOfDate);
            var dtoPoints = points.Select(p => new DailyPnLPointDto(
                p.Date, p.ClosePrice, p.NetQuantity, p.AverageCost, p.RealizedPnL, p.UnrealizedPnL, p.TotalPnL
            )).ToList();
            return Ok(new DailyPnLSeriesDto(securityId, dtoPoints));
        }

    }
}
