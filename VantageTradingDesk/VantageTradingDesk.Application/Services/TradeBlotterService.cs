using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using VantageTradingDesk.Infrastructure.Models;
using VantageTradingDesk.Infrastructure.Repository.TradeRepository;

namespace VantageTradingDesk.Application.Services
{
    public class TradeBlotterService
    {
        private readonly ITradeRepository _repo;
        public TradeBlotterService(ITradeRepository repo) => _repo = repo;

        public Task<List<VwTradeLedger>> GetTrades(string? securityId, int? traderId, string? assetClass,
            string? category, string? buySell, DateTime? from, DateTime? to)
            => _repo.GetFilteredTrades(securityId, traderId, assetClass, category, buySell, from, to);
    }

}
