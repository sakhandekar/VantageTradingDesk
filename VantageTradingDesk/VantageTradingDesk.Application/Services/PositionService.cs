using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using VantageTradingDesk.Domain;
using VantageTradingDesk.Infrastructure.Repository;
using VantageTradingDesk.Infrastructure.Repository.TradeRepository;

namespace VantageTradingDesk.Application.Services
{
    public class PositionService
    {
        private readonly ITradeRepository _repo;
        private readonly ILogger<PositionService> _logger;
        private readonly PnLCalculationEngine _engine = new();

        public PositionService(ITradeRepository repo, ILogger<PositionService> logger)
        {
            _repo = repo;
            _logger = logger;
        }

        public async Task<PositionResult?> GetPnL(string securityId, DateTime asOfDate)
        {
            _logger.LogInformation("Calculating PnL for {SecurityId} as of {AsOfDate:yyyy-MM-dd}", securityId, asOfDate);

            var trades = await _repo.GetTradesAsOf(securityId, asOfDate);
            if (trades == null)
            {
                _logger.LogWarning("Security or trade history not found for {SecurityId} as of {AsOfDate:yyyy-MM-dd}", securityId, asOfDate);
                return null; // Triggers 404 NotFound in PnLController
            }

            if (!trades.Any())
            {
                _logger.LogWarning("No trades found for {SecurityId} as of {AsOfDate:yyyy-MM-dd}", securityId, asOfDate);
            }

            var price = await _repo.GetLatestPrice(securityId, asOfDate);
            if (price == null)
            {
                _logger.LogWarning("No price available for {SecurityId} as of {AsOfDate:yyyy-MM-dd} — Unrealized PnL will be null", securityId, asOfDate);
            }

            var result = _engine.Calculate(securityId, trades, price);

            if (result.Flags != null && result.Flags.Any())
            {
                _logger.LogWarning("Flags raised for {SecurityId}: {Flags}", securityId, string.Join(", ", result.Flags));
            }

            return result;
        }

        public async Task<List<PositionResult>> GetAllPnL(DateTime asOfDate)
        {
            _logger.LogInformation("Calculating batch PnL for all securities as of {AsOfDate:yyyy-MM-dd}", asOfDate);

            var allTrades = await _repo.GetAllTradesAsOf(asOfDate);
            if (allTrades == null || !allTrades.Any())
            {
                _logger.LogWarning("No trades retrieved for batch PnL calculation on {AsOfDate:yyyy-MM-dd}", asOfDate);
            }

            var allPrices = await _repo.GetAllLatestPrices(asOfDate);
            var priceMap = allPrices.ToDictionary(p => p.SecurityId, p => p.ClosePrice);

            var results = new List<PositionResult>();
            foreach (var group in allTrades.GroupBy(t => t.SecurityId))
            {
                priceMap.TryGetValue(group.Key, out var price);
                var hasPrice = priceMap.ContainsKey(group.Key);

                if (!hasPrice)
                {
                    _logger.LogWarning("Missing price mapping for security {SecurityId} during batch calculation", group.Key);
                }

                var r = _engine.Calculate(group.Key, group, hasPrice ? price : (decimal?)null);

                if (r.Flags != null && r.Flags.Any())
                {
                    _logger.LogWarning("Flags raised for {SecurityId} in batch run: {Flags}", group.Key, string.Join(", ", r.Flags));
                }

                results.Add(r);
            }

            return results;
        }

        public async Task<List<DailyPnLPoint>> GetDailyPnLSeries(string securityId, DateTime asOfDate)
        {
            _logger.LogInformation("Generating daily PnL series for {SecurityId} as of {AsOfDate:yyyy-MM-dd}", securityId, asOfDate);

            var result = await GetPnL(securityId, asOfDate);
            var priceHistory = await _repo.GetPriceHistory(securityId, asOfDate);

            if (priceHistory == null || !priceHistory.Any())
            {
                _logger.LogWarning("No price history found for {SecurityId} up to {AsOfDate:yyyy-MM-dd}", securityId, asOfDate);
            }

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