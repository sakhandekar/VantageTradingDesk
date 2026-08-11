using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using VantageTradingDesk.Infrastructure.Models;
using VantageTradingDesk.Infrastructure.Repository.TradeRepository;

namespace VantageTradingDesk.Application.Services
{
    public class TradeBlotterService
    {
        private readonly ITradeRepository _repo;
        private readonly ILogger<TradeBlotterService> _logger;

        public TradeBlotterService(ITradeRepository repo, ILogger<TradeBlotterService> logger)
        {
            _repo = repo;
            _logger = logger;
        }

        public async Task<List<VwTradeLedger>> GetTrades(string? securityId, int? traderId, string? assetClass,
            string? category, string? buySell, DateTime? from, DateTime? to)
        {
            _logger.LogInformation("Fetching blotter trades with filters — SecurityId: {SecurityId}, TraderId: {TraderId}, AssetClass: {AssetClass}, Category: {Category}, BuySell: {BuySell}, From: {From:yyyy-MM-dd}, To: {To:yyyy-MM-dd}",
                securityId ?? "ALL", traderId?.ToString() ?? "ALL", assetClass ?? "ALL", category ?? "ALL", buySell ?? "ALL", from, to);

            var trades = await _repo.GetFilteredTrades(securityId, traderId, assetClass, category, buySell, from, to);

            if (trades == null || !trades.Any())
            {
                _logger.LogWarning("Trade blotter query returned 0 results for specified filters");
            }

            return trades;
        }
    }
}