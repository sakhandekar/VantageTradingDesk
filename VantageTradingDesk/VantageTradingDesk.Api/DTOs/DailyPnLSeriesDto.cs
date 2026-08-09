namespace VantageTradingDesk.Api.DTOs
{
    public record DailyPnLSeriesDto(string SecurityId, List<DailyPnLPointDto> Points);

}
