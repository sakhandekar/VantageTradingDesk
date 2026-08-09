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
using VantageTradingDesk.Infrastructure.Models;
using Trade = VantageTradingDesk.Domain.Trade;



namespace VantageTradingDesk.Infrastructure.Repository.TradeRepository
{
    //public class TradeRepository : ITradeRepository
    //{
    //    private readonly VantageDbContext _context;
    //    public TradeRepository(VantageDbContext context) => _context = context;


    //    public async Task<List<Trade>> GetTradesAsOf(string securityId, DateTime asOfDate)
    //    {
    //        var result = new List<Trade>();

    //        // 1. REMOVE the 'using' keyword so we don't destroy EF Core's connection
    //        var conn = _context.Database.GetDbConnection();

    //        // 2. Safely track if we need to close it later
    //        bool wasClosed = conn.State == System.Data.ConnectionState.Closed;
    //        if (wasClosed) await conn.OpenAsync();

    //        try
    //        {
    //            using var cmd = conn.CreateCommand();
    //            cmd.CommandText = "usp_GetTradesAsOf";
    //            cmd.CommandType = System.Data.CommandType.StoredProcedure;
    //            cmd.Parameters.Add(new SqlParameter("@SecurityID", securityId));
    //            cmd.Parameters.Add(new SqlParameter("@AsOfDate", asOfDate));

    //            using var reader = await cmd.ExecuteReaderAsync();
    //            while (await reader.ReadAsync())
    //            {
    //                result.Add(new Trade(
    //                    reader.GetInt32(reader.GetOrdinal("TradeID")),
    //                    reader.GetDateTime(reader.GetOrdinal("TradeDate")),
    //                    securityId,
    //                    Convert.ToDecimal(reader.GetInt32(reader.GetOrdinal("Quantity"))),
    //                    reader.GetDecimal(reader.GetOrdinal("Price")),
    //                    reader.GetString(reader.GetOrdinal("BuySell")) == "BUY" ? TradeType.Buy : TradeType.Sell
    //                ));
    //            }
    //        }
    //        finally
    //        {
    //            // 3. Just close it, don't dispose it!
    //            if (wasClosed) await conn.CloseAsync();
    //        }

    //        return result;
    //    }

    //    public async Task<decimal?> GetLatestPrice(string securityId, DateTime asOfDate)
    //    {
    //        var row = await _context.Database
    //       //.SqlQuery<decimal?>($"SELECT ClosePrice FROM fn_LatestPrices({asOfDate}) WHERE SecurityID = {securityId}")
    //       .SqlQuery<decimal?>($"SELECT CAST(ClosePrice AS DECIMAL(18,4)) FROM fn_LatestPrices({asOfDate}) WHERE SecurityID = {securityId}")
    //       .ToListAsync();
    //        return row.FirstOrDefault();

    //    }

    //    public async Task<List<(string, decimal)>> GetAllLatestPrices(DateTime asOfDate)
    //    {
    //        var rows = await _context.Database
    //            .SqlQuery<LatestPriceRow>($"SELECT SecurityID, ClosePrice FROM fn_LatestPrices({asOfDate})")
    //            .ToListAsync();
    //        return rows.Select(r => (r.SecurityID, r.ClosePrice)).ToList();
    //    }

    //    private class LatestPriceRow { public string SecurityID { get; set; } = ""; public decimal ClosePrice { get; set; } }

    //    public async Task<List<Trade>> GetAllTradesAsOf(DateTime asOfDate)
    //    {
    //        var result = new List<Trade>();
    //        var conn = _context.Database.GetDbConnection();
    //        bool wasClosed = conn.State == System.Data.ConnectionState.Closed;
    //        if (wasClosed) await conn.OpenAsync();

    //        using var cmd = conn.CreateCommand();
    //        cmd.CommandText = "usp_GetAllTradesAsOf";
    //        cmd.CommandType = System.Data.CommandType.StoredProcedure;
    //        cmd.Parameters.Add(new SqlParameter("@AsOfDate", asOfDate));

    //        using var reader = await cmd.ExecuteReaderAsync();
    //        while (await reader.ReadAsync())
    //        {
    //            result.Add(new Trade(
    //                reader.GetInt32(reader.GetOrdinal("TradeID")),
    //                reader.GetDateTime(reader.GetOrdinal("TradeDate")),
    //                reader.GetString(reader.GetOrdinal("SecurityID")),
    //                reader.GetDecimal(reader.GetOrdinal("Quantity")),
    //                reader.GetDecimal(reader.GetOrdinal("Price")),
    //                reader.GetString(reader.GetOrdinal("BuySell")) == "BUY" ? TradeType.Buy : TradeType.Sell
    //            ));
    //        }
    //        if (wasClosed) conn.Close();
    //        return result;
    //    }


    //}
    public class TradeRepository : ITradeRepository
    {
        private readonly VantageDbContext _context;
        public TradeRepository(VantageDbContext context) => _context = context;

        public async Task<List<Trade>> GetTradesAsOf(string securityId, DateTime asOfDate)
        {
            var result = new List<Trade>();
            var conn = _context.Database.GetDbConnection();
            bool wasClosed = conn.State == System.Data.ConnectionState.Closed;
            if (wasClosed) await conn.OpenAsync();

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
            if (wasClosed) conn.Close();
            return result;
        }

        public async Task<List<Trade>> GetAllTradesAsOf(DateTime asOfDate)
        {
            var result = new List<Trade>();
            var conn = _context.Database.GetDbConnection();
            bool wasClosed = conn.State == System.Data.ConnectionState.Closed;
            if (wasClosed) await conn.OpenAsync();

            using var cmd = conn.CreateCommand();
            cmd.CommandText = "usp_GetAllTradesAsOf";
            cmd.CommandType = System.Data.CommandType.StoredProcedure;
            cmd.Parameters.Add(new SqlParameter("@AsOfDate", asOfDate));

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                result.Add(new Trade(
                    reader.GetInt32(reader.GetOrdinal("TradeID")),
                    reader.GetDateTime(reader.GetOrdinal("TradeDate")),
                    reader.GetString(reader.GetOrdinal("SecurityID")),
                    Convert.ToDecimal(reader.GetInt32(reader.GetOrdinal("Quantity"))),
                    reader.GetDecimal(reader.GetOrdinal("Price")),
                    reader.GetString(reader.GetOrdinal("BuySell")) == "BUY" ? TradeType.Buy : TradeType.Sell
                ));
            }
            if (wasClosed) conn.Close();
            return result;
        }

        public async Task<decimal?> GetLatestPrice(string securityId, DateTime asOfDate)
        {
            var conn = _context.Database.GetDbConnection();
            bool wasClosed = conn.State == System.Data.ConnectionState.Closed;
            if (wasClosed) await conn.OpenAsync();

            using var cmd = conn.CreateCommand();
            cmd.CommandText = "SELECT ClosePrice FROM fn_LatestPrices(@AsOfDate) WHERE SecurityID = @SecurityID";
            cmd.Parameters.Add(new SqlParameter("@AsOfDate", asOfDate));
            cmd.Parameters.Add(new SqlParameter("@SecurityID", securityId));

            var result = await cmd.ExecuteScalarAsync();
            if (wasClosed) conn.Close();
            return result == null || result == DBNull.Value ? (decimal?)null : Convert.ToDecimal(result);
        }

        public async Task<List<(string SecurityId, decimal ClosePrice)>> GetAllLatestPrices(DateTime asOfDate)
        {
            var result = new List<(string, decimal)>();
            var conn = _context.Database.GetDbConnection();
            bool wasClosed = conn.State == System.Data.ConnectionState.Closed;
            if (wasClosed) await conn.OpenAsync();

            using var cmd = conn.CreateCommand();
            cmd.CommandText = "SELECT SecurityID, ClosePrice FROM fn_LatestPrices(@AsOfDate)";
            cmd.Parameters.Add(new SqlParameter("@AsOfDate", asOfDate));

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                result.Add((
                    reader.GetString(reader.GetOrdinal("SecurityID")),
                    //reader.GetDecimal(reader.GetOrdinal("ClosePrice"))
                    (decimal)reader.GetDouble(reader.GetOrdinal("ClosePrice"))
                ));
            }
            if (wasClosed) conn.Close();
            return result;
        }

        public async Task<List<VwTradeLedger>> GetFilteredTrades(string? securityId, int? traderId,string? assetClass, string? category, string? buySell, DateTime? from, DateTime? to)
        {
            var query = _context.VwTradeLedgers.AsQueryable();

            if (!string.IsNullOrEmpty(securityId)) query = query.Where(t => t.SecurityId == securityId);
            if (traderId.HasValue) query = query.Where(t => t.TraderId == traderId);
            if (!string.IsNullOrEmpty(assetClass)) query = query.Where(t => t.AssetClass == assetClass);
            if (!string.IsNullOrEmpty(category)) query = query.Where(t => t.Category == category);
            if (!string.IsNullOrEmpty(buySell)) query = query.Where(t => t.BuySell == buySell);
            //if (from.HasValue) query = query.Where(t => t.TradeDate >= from.Value.DateTime);
            //if (to.HasValue) query = query.Where(t => t.TradeDate <= to.Value.DateTime);
            if (from.HasValue)
            {
                var fromDate = DateOnly.FromDateTime(from.Value);
                query = query.Where(t => t.TradeDate >= fromDate);
            }

            if (to.HasValue)
            {
                var toDate = DateOnly.FromDateTime(to.Value);
                query = query.Where(t => t.TradeDate <= toDate);
            }
            return await query.OrderByDescending(t => t.TradeDate).ToListAsync();
        }

        public async Task<List<(DateTime PriceDate, decimal ClosePrice)>> GetPriceHistory(string securityId, DateTime asOfDate)
        {
            var result = new List<(DateTime, decimal)>();
            var conn = _context.Database.GetDbConnection();
            bool wasClosed = conn.State == System.Data.ConnectionState.Closed;
            if (wasClosed) await conn.OpenAsync();

            using var cmd = conn.CreateCommand();
            cmd.CommandText = "SELECT PriceDate, ClosePrice FROM EOD_Prices WHERE SecurityID = @SecurityID AND PriceDate <= @AsOfDate ORDER BY PriceDate ASC";
            cmd.Parameters.Add(new SqlParameter("@SecurityID", securityId));
            cmd.Parameters.Add(new SqlParameter("@AsOfDate", asOfDate));

            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
                //result.Add((reader.GetDateTime(0), reader.GetDecimal(1)));
                result.Add((reader.GetDateTime(0), Convert.ToDecimal(reader.GetValue(1))));

            if (wasClosed) conn.Close();
            return result;
        }


    }
}
