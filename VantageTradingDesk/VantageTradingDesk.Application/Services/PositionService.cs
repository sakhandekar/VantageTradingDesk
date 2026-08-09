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
    //public class PositionService
    //{
    //    private readonly ITradeRepository _repo;
    //    private readonly PnLCalculationEngine _engine = new();
    //    public PositionService(ITradeRepository repo) => _repo = repo;

    //    public async Task<PositionResult> GetPnL(string securityId, DateTime asOfDate)
    //    {
    //        var trades = await _repo.GetTradesAsOf(securityId, asOfDate);
    //        var price = await _repo.GetLatestPrice(securityId, asOfDate);
    //        return _engine.Calculate(trades, price);
    //    }

    //    public async Task<List<PositionResult>> GetAllPnL(DateTime asOfDate)
    //    {
    //        var allTrades = await _repo.GetAllTradesAsOf(asOfDate);
    //        var allPrices = await _repo.GetAllLatestPrices(asOfDate);
    //        var priceMap = allPrices.ToDictionary(p => p.SecurityId, p => p.ClosePrice);

    //        var results = new List<PositionResult>();
    //        foreach (var group in allTrades.GroupBy(t => t.SecurityId))
    //        {
    //            priceMap.TryGetValue(group.Key, out var price);
    //            var r = _engine.Calculate(group, price == 0 ? null : (decimal?)price);
    //            results.Add(r);
    //        }
    //        return results;
    //    }



    //}
    public class PositionService
    {
        private readonly ITradeRepository _repo;
        private readonly PnLCalculationEngine _engine = new();
        public PositionService(ITradeRepository repo) => _repo = repo;

        public async Task<PositionResult> GetPnL(string securityId, DateTime asOfDate)
        {
            var trades = await _repo.GetTradesAsOf(securityId, asOfDate);
            var price = await _repo.GetLatestPrice(securityId, asOfDate);
            return _engine.Calculate(securityId, trades, price);
        }

        public async Task<List<PositionResult>> GetAllPnL(DateTime asOfDate)
        {
            var allTrades = await _repo.GetAllTradesAsOf(asOfDate);
            var allPrices = await _repo.GetAllLatestPrices(asOfDate);
            var priceMap = allPrices.ToDictionary(p => p.SecurityId, p => p.ClosePrice);

            var results = new List<PositionResult>();
            foreach (var group in allTrades.GroupBy(t => t.SecurityId))
            {
                priceMap.TryGetValue(group.Key, out var price);
                var hasPrice = priceMap.ContainsKey(group.Key);
                var r = _engine.Calculate(group.Key, group, hasPrice ? price : (decimal?)null);
                results.Add(r);
            }
            return results;
        }

        public async Task<List<DailyPnLPoint>> GetDailyPnLSeries(string securityId, DateTime asOfDate)
        {
            var result = await GetPnL(securityId, asOfDate);
            var priceHistory = await _repo.GetPriceHistory(securityId, asOfDate);

            var points = new List<DailyPnLPoint>();

            foreach (var (priceDate, closePrice) in priceHistory)
            {
                var stepAsOf = result.Trace
                    .Where(s => s.Trade.TradeDate <= priceDate)
                    .OrderByDescending(s => s.Trade.TradeDate)
                    .ThenByDescending(s => s.Trade.TradeId)
                    .FirstOrDefault();

                decimal netQty = stepAsOf?.NetQuantity ?? 0;
                decimal avgCost = stepAsOf?.AverageCost ?? 0;
                decimal realized = stepAsOf?.RealizedPnL ?? 0;
                decimal unrealized = (closePrice - avgCost) * netQty;
                decimal total = realized + unrealized;

                points.Add(new DailyPnLPoint(priceDate, closePrice, netQty,
                    Math.Round(avgCost, 2), Math.Round(realized, 2),
                    Math.Round(unrealized, 2), Math.Round(total, 2)));
            }

            return points;
        }



    }
}
