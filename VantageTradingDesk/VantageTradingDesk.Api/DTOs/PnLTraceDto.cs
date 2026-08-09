namespace VantageTradingDesk.Api.DTOs
{
    public record PnLTraceDto(string SecurityId, decimal FinalNetQuantity, decimal FinalAverageCost,decimal FinalRealizedPnL, decimal? FinalUnrealizedPnL, decimal? FinalTotalPnL,List<string> Warnings, List<TraceStepDto> Steps);

}
