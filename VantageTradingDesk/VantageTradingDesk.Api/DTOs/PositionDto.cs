namespace VantageTradingDesk.Api.DTOs
{
    public record PositionDto(string SecurityId, decimal NetQuantity, decimal AverageCost, List<string> Warnings);
}
//Forgot to comment the older code