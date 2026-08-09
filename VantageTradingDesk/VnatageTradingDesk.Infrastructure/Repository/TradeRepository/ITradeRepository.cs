using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using VantageTradingDesk.Domain;
using VantageTradingDesk.Infrastructure.Models;


namespace VantageTradingDesk.Infrastructure.Repository.TradeRepository
{
    //public interface ITradeRepository
    //{
    //    Task<List<Trade>> GetTradesAsOf(string securityId, DateTime asOfDate);
    //    Task<decimal?> GetLatestPrice(string securityId, DateTime asOfDate);
    //    Task<List<(string SecurityId, decimal ClosePrice)>> GetAllLatestPrices(DateTime asOfDate);
    //    Task<List<Trade>> GetAllTradesAsOf(DateTime asOfDate);


    //}

    public interface ITradeRepository
    {
        Task<List<Domain.Trade>> GetTradesAsOf(string securityId, DateTime asOfDate);
        Task<List<Domain.Trade>> GetAllTradesAsOf(DateTime asOfDate);
        Task<decimal?> GetLatestPrice(string securityId, DateTime asOfDate);
        Task<List<(string SecurityId, decimal ClosePrice)>> GetAllLatestPrices(DateTime asOfDate);
        Task<List<VwTradeLedger>> GetFilteredTrades(string? securityId, int? traderId, string? assetClass, string? category, string? buySell, DateTime? from, DateTime? to);

        Task<List<(DateTime PriceDate, decimal ClosePrice)>> GetPriceHistory(string securityId, DateTime asOfDate);
    }

}
