using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using VantageTradingDesk.Domain;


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
        Task<List<Trade>> GetTradesAsOf(string securityId, DateTime asOfDate);
        Task<List<Trade>> GetAllTradesAsOf(DateTime asOfDate);
        Task<decimal?> GetLatestPrice(string securityId, DateTime asOfDate);
        Task<List<(string SecurityId, decimal ClosePrice)>> GetAllLatestPrices(DateTime asOfDate);
    }


}
