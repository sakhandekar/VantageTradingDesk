using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace VantageTradingDesk.Domain
{
    public record SecurityInfo(string SecurityId, string SecurityName, string AssetClass, string Category,decimal? FaceValue, string? CouponRatePct, DateTime? MaturityDate, decimal StartPrice);

}
