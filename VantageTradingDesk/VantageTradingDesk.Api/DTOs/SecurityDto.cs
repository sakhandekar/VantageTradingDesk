namespace VantageTradingDesk.Api.DTOs
{
    public record SecurityDto(string SecurityId, string SecurityName, string AssetClass, string Category, decimal? FaceValue, string? CouponRatePct, DateTime? MaturityDate, decimal StartPrice);

}
