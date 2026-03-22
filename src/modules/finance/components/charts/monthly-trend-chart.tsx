"use client";

import { format, parseISO } from "date-fns";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import { currencyFormatter } from "@/common/formatters";
import { ChartEmptyStateMessage } from "@/components/empty-state/chart-empty-state-message";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { Transaction } from "@/db/types/finance";
import { generateMonthTrendChartData } from "@/modules/finance/utils";

const chartConfig = {
  amount: {
    label: "Amount",
  },
} satisfies ChartConfig;

export function MonthlyTrendChart({
  transactions,
  selectedMonth,
}: {
  transactions: Transaction[];
  selectedMonth: Date;
}) {
  const chartData = generateMonthTrendChartData({
    transactions,
    month: selectedMonth,
  });

  if (chartData.length < 2) {
    return <ChartEmptyStateMessage />;
  }

  return (
    <ChartContainer
      config={chartConfig}
      className="aspect-auto h-[380px] w-full"
    >
      <LineChart accessibilityLayer data={chartData} margin={{ left: 25 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="datetime" tick={false} axisLine={false} />
        <YAxis
          domain={["auto", "dataMax"]}
          tickLine={false}
          axisLine={false}
          tickFormatter={(tick) => currencyFormatter.format(tick)}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(value) => format(parseISO(value), "ccc dd")}
              hideIndicator
              className="w-[175px]"
            />
          }
        />
        <Line
          dataKey="amount"
          type="step"
          stroke="var(--foreground)"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ChartContainer>
  );
}
