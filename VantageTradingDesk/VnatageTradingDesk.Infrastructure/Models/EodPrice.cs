using System;
using System.Collections.Generic;

namespace VantageTradingDesk.Infrastructure.Models;

public partial class EodPrice
{
    public string SecurityId { get; set; } = null!;

    public DateOnly PriceDate { get; set; }

    public double ClosePrice { get; set; }

    public virtual Security Security { get; set; } = null!;
}
