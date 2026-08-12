using Microsoft.AspNetCore.Mvc;
using VantageTradingDesk.Api.DTOs;
using VantageTradingDesk.Application.Services;

namespace VantageTradingDesk.Api.Controllers
{
    [ApiController]
    [Route("api/v1/securities")]
    public class SecuritiesController : ControllerBase
    {
        private readonly SecurityService _service;
        public SecuritiesController(SecurityService service) => _service = service;

        [HttpGet]
        public async Task<ActionResult<List<SecurityDto>>> GetAll()
        {
            var securities = await _service.GetAll();
            var dtos = securities.Select(s => new SecurityDto(s.SecurityId, s.SecurityName, s.AssetClass,
                s.Category, s.FaceValue, s.CouponRatePct, s.MaturityDate, s.StartPrice)).ToList();
            return Ok(dtos);
        }
    }

}
