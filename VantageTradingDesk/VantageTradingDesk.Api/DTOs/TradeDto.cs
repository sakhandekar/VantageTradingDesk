namespace VantageTradingDesk.Api.DTOs
{
    public record TradeDto(int TradeId, DateOnly TradeDate, string TraderName, string SecurityId,string SecurityName, string AssetClass, string Category, string BuySell,decimal Quantity, decimal Price);

}
