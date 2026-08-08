using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Xml.XPath;
using VantageTradingDesk.Domain;
using VantageTradingDesk.Domain.enums;
using VantageTradingDesk.Infrastructure.DataAccess;



namespace VantageTradingDesk.Infrastructure.Repository.TradeRepository
{
    public class TradeRepository : ITradeRepository
    {
        private readonly VantageDbContext _context;
        public TradeRepository(VantageDbContext context) => _context = context;


        public async Task<List<Trade>> GetTradesAsOf(string securityId, DateTime asOfDate)
        {
            var result = new List<Trade>();

            // 1. REMOVE the 'using' keyword so we don't destroy EF Core's connection
            var conn = _context.Database.GetDbConnection();

            // 2. Safely track if we need to close it later
            bool wasClosed = conn.State == System.Data.ConnectionState.Closed;
            if (wasClosed) await conn.OpenAsync();

            try
            {
                using var cmd = conn.CreateCommand();
                cmd.CommandText = "usp_GetTradesAsOf";
                cmd.CommandType = System.Data.CommandType.StoredProcedure;
                cmd.Parameters.Add(new SqlParameter("@SecurityID", securityId));
                cmd.Parameters.Add(new SqlParameter("@AsOfDate", asOfDate));

                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    result.Add(new Trade(
                        reader.GetInt32(reader.GetOrdinal("TradeID")),
                        reader.GetDateTime(reader.GetOrdinal("TradeDate")),
                        securityId,
                        Convert.ToDecimal(reader.GetInt32(reader.GetOrdinal("Quantity"))),
                        reader.GetDecimal(reader.GetOrdinal("Price")),
                        reader.GetString(reader.GetOrdinal("BuySell")) == "BUY" ? TradeType.Buy : TradeType.Sell
                    ));
                }
            }
            finally
            {
                // 3. Just close it, don't dispose it!
                if (wasClosed) await conn.CloseAsync();
            }

            return result;
        }

        public async Task<decimal?> GetLatestPrice(string securityId, DateTime asOfDate)
        {
            var row = await _context.Database
           //.SqlQuery<decimal?>($"SELECT ClosePrice FROM fn_LatestPrices({asOfDate}) WHERE SecurityID = {securityId}")
           .SqlQuery<decimal?>($"SELECT CAST(ClosePrice AS DECIMAL(18,4)) FROM fn_LatestPrices({asOfDate}) WHERE SecurityID = {securityId}")
           .ToListAsync();
            return row.FirstOrDefault();

        }

        public async Task<List<(string, decimal)>> GetAllLatestPrices(DateTime asOfDate)
        {
            var rows = await _context.Database
                .SqlQuery<LatestPriceRow>($"SELECT SecurityID, ClosePrice FROM fn_LatestPrices({asOfDate})")
                .ToListAsync();
            return rows.Select(r => (r.SecurityID, r.ClosePrice)).ToList();
        }

        private class LatestPriceRow { public string SecurityID { get; set; } = ""; public decimal ClosePrice { get; set; } }

    }
}
