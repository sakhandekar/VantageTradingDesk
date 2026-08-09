namespace VantageTradingDesk.Api.DTOs
{
    //public record PnLDto(string SecurityId, decimal NetQuantity, decimal AverageCost,decimal RealizedPnL, decimal? UnrealizedPnL, decimal? TotalPnL, List<string> Warnings);

    public record PnLDto(string SecurityId, decimal NetQuantity, decimal AverageCost,decimal RealizedPnL, decimal? UnrealizedPnL, decimal? TotalPnL, List<string> Warnings);


}
