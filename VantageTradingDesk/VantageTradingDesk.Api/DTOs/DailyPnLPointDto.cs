namespace VantageTradingDesk.Api.DTOs
{
    public record DailyPnLPointDto(DateTime Date, decimal ClosePrice, decimal NetQuantity, decimal AverageCost, decimal RealizedPnL,decimal UnrealizedPnL, decimal TotalPnL);

}
