using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using VantageTradingDesk.Domain;
using VantageTradingDesk.Infrastructure.Repository;
using VantageTradingDesk.Infrastructure.Repository.TradeRepository;



namespace VantageTradingDesk.Application.Services
{
    public class PositionService
    {
        private readonly ITradeRepository _repo;
        private readonly PnLCalculationEngine _engine = new();
        public PositionService(ITradeRepository repo) => _repo = repo;

        public async Task<PositionResult> GetPnL(string securityId, DateTime asOfDate)
        {
            var trades = await _repo.GetTradesAsOf(securityId, asOfDate);
            var price = await _repo.GetLatestPrice(securityId, asOfDate);
            return _engine.Calculate(trades, price);
        }

    }
}
