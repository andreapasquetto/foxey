import { format, formatISO, parseISO } from "date-fns";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { currencyFormatter } from "@/common/formatters";
import { ChartEmptyStateMessage } from "@/components/empty-state/chart-empty-state-message";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { Refueling } from "@/db/types/mobility";

const chartConfig = {
  price: {
    label: "Price",
  },
} satisfies ChartConfig;

export function FuelPriceChart({ refuelings }: { refuelings: Refueling[] }) {
  if (!refuelings.length) {
    return <ChartEmptyStateMessage />;
  }

  const chartData = refuelings.map((refueling) => ({
    datetime: formatISO(refueling.transaction.datetime),
    price: refueling.price,
  }));

  return (
    <ChartContainer
      config={chartConfig}
      className="aspect-auto h-[350px] w-full"
    >
      <LineChart accessibilityLayer data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="datetime" tick={false} axisLine={false} />
        <YAxis
          domain={["auto", "auto"]}
          tickFormatter={(value) => currencyFormatter.format(Number(value))}
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              labelFormatter={(value) =>
                format(parseISO(value), "ccc, dd MMM y")
              }
              hideIndicator
              className="w-[175px]"
            />
          }
        />
        <Line
          dataKey="price"
          type="linear"
          stroke="var(--foreground)"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ChartContainer>
  );
}
