"use client";

import { format, parseISO } from "date-fns";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartEmptyStateMessage } from "@/components/empty-state/chart-empty-state-message";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { Transaction } from "@/db/types/finance";
import { generateYearIncomeExpensesSavingsChartData } from "@/modules/finance/utils";

const chartConfig = {
  income: {
    label: "Income",
  },
  expenses: {
    label: "Expenses",
  },
  savings: {
    label: "Savings",
  },
} satisfies ChartConfig;

export function YearlyIncomeExpensesSavingsChart({
  transactions,
  selectedYear,
}: {
  transactions: Transaction[];
  selectedYear: Date;
}) {
  if (!transactions.length) {
    return <ChartEmptyStateMessage />;
  }

  const chartData = generateYearIncomeExpensesSavingsChartData({
    transactions,
    year: selectedYear,
  });

  return (
    <ChartContainer
      config={chartConfig}
      className="aspect-auto h-[380px] w-full"
    >
      <BarChart accessibilityLayer data={chartData}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tick={false} axisLine={false} />
        <YAxis tickLine={false} axisLine={false} domain={[0, "dataMax"]} />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(value) => format(parseISO(value), "MMMM")}
              className="w-[175px]"
            />
          }
        />
        <Bar dataKey="income" fill="var(--chart-2)" radius={2} />
        <Bar dataKey="expenses" fill="var(--chart-5)" radius={2} />
        <Bar dataKey="savings" fill="var(--chart-3)" radius={2} />
      </BarChart>
    </ChartContainer>
  );
}
