namespace VantageTradingDesk.Api.DTOs
{
    public record TraceStepDto(int TradeId, DateTime TradeDate, string BuySell, decimal Quantity, decimal Price,decimal RunningNetQuantity, decimal RunningAverageCost,decimal RunningRealizedPnL);

}
