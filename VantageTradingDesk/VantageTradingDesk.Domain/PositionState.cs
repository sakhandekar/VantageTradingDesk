using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace VantageTradingDesk.Domain
{
    internal class PositionState
    {
        public decimal NetQuantity { get; private set; }
        public decimal AverageCost { get; private set; }
        public decimal RealizedPnL { get; private set; }
        public List<string> Flags { get; } = new();

        public void ApplyBuy(decimal qty, decimal price)
        {
            var newQty = NetQuantity + qty;
            AverageCost = newQty == 0 ? 0 : Math.Round(((NetQuantity * AverageCost) + (qty * price)) / newQty,4); //test cases wont run for ths rounded to 4.
            NetQuantity = newQty;
        }

        public void ApplySell(decimal qty, decimal price)
        {
            RealizedPnL += (price - AverageCost) * qty;
            NetQuantity -= qty;
            if (NetQuantity < 0 && !Flags.Contains("SHORT_POSITION_DETECTED"))
                Flags.Add("SHORT_POSITION_DETECTED");
        }

    }
}
