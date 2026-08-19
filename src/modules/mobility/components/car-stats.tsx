"use client";

import { Calculator } from "lucide-react";
import { useState } from "react";
import {
  currencyFormatter,
  numberFormatter,
  percentageFormatter,
} from "@/common/formatters";
import { calculatePercentageChange } from "@/common/utils/math";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Inspection, Intervention, Refueling } from "@/db/types/mobility";
import { cn } from "@/lib/utils";
import { FuelPriceChart } from "@/modules/mobility/components/charts/fuel-price-chart";
import { OdometerChart } from "@/modules/mobility/components/charts/odometer-chart";
import {
  calculateAvgDistanceBeforeRefueling,
  calculateAvgFuelConsumption,
  calculateCumulativeDistance,
  calculateFuelConsumption,
  calculateFuelCost,
  calculatePricePerDistance,
  extractRefuelingPeriods,
} from "@/modules/mobility/utils";

export function CarStats({
  refuelings,
  interventions,
  inspections,
}: {
  refuelings: Refueling[];
  interventions: Intervention[];
  inspections: Inspection[];
}) {
  const [fuelConsumptionFormat, setFuelConsumptionFormat] = useState<
    "km/L" | "L/100km"
  >("km/L");

  const refuelingPeriods = extractRefuelingPeriods(refuelings);

  const stats = {
    fuelCost: {
      thisMonth: calculateFuelCost(refuelingPeriods.thisMonth).toDecimalPlaces(
        2,
      ),
      lastMonth: calculateFuelCost(refuelingPeriods.lastMonth).toDecimalPlaces(
        2,
      ),
      thisYear: calculateFuelCost(refuelingPeriods.thisYear).toDecimalPlaces(2),
      total: calculateFuelCost(refuelings).toDecimalPlaces(2),
    },
    distance: {
      average:
        calculateAvgDistanceBeforeRefueling(refuelings)?.toDecimalPlaces(2),
      thisYear: calculateCumulativeDistance(
        refuelingPeriods.thisYear,
      )?.toDecimalPlaces(2),
      lastYear: calculateCumulativeDistance(
        refuelingPeriods.lastYear,
      )?.toDecimalPlaces(2),
      total: calculateCumulativeDistance(refuelings)?.toDecimalPlaces(2),
    },
    fuelConsumption: {
      last: calculateFuelConsumption(refuelings.at(-1), refuelings.at(-2)),
      avg: calculateAvgFuelConsumption(refuelings),
      pricePerDistance: calculatePricePerDistance(refuelings),
    },
  };

  const fuelCostPercentageFromLastMonth = calculatePercentageChange(
    stats.fuelCost.lastMonth,
    stats.fuelCost.thisMonth,
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Item variant="outline" className="items-start">
          <ItemContent>
            <ItemTitle>Fuel costs</ItemTitle>
            <ItemDescription>
              <span className="text-foreground">
                {currencyFormatter.format(stats.fuelCost.thisMonth.toNumber())}
              </span>{" "}
              this month
            </ItemDescription>
            <ItemDescription>
              <span className="text-foreground">
                {currencyFormatter.format(stats.fuelCost.lastMonth.toNumber())}
              </span>{" "}
              last month
              {!stats.fuelCost.lastMonth.isZero() && (
                <>
                  ,{" "}
                  <span
                    className={cn({
                      "text-red-500":
                        fuelCostPercentageFromLastMonth.greaterThan(0),
                      "text-green-500":
                        fuelCostPercentageFromLastMonth.lessThan(0),
                    })}
                  >
                    {percentageFormatter.format(
                      fuelCostPercentageFromLastMonth.toNumber(),
                    )}
                  </span>
                </>
              )}
            </ItemDescription>
            <ItemDescription>
              <span className="text-foreground">
                {currencyFormatter.format(stats.fuelCost.thisYear.toNumber())}
              </span>{" "}
              this year
            </ItemDescription>
            <ItemDescription>
              <span className="text-foreground">
                {currencyFormatter.format(stats.fuelCost.total.toNumber())}
              </span>{" "}
              total
            </ItemDescription>
          </ItemContent>
        </Item>
        <Item variant="outline" className="items-start">
          <ItemContent>
            <ItemTitle>Distance driven</ItemTitle>
            {stats.distance.thisYear && (
              <ItemDescription>
                <span className="text-foreground">
                  {numberFormatter.format(stats.distance.thisYear.toNumber())}{" "}
                  km
                </span>{" "}
                this year
              </ItemDescription>
            )}
            {stats.distance.lastYear && (
              <ItemDescription>
                <span className="text-foreground">
                  {numberFormatter.format(stats.distance.lastYear.toNumber())}{" "}
                  km
                </span>{" "}
                last year
              </ItemDescription>
            )}
            {stats.distance.total && (
              <ItemDescription>
                <span className="text-foreground">
                  {numberFormatter.format(stats.distance.total.toNumber())} km
                </span>{" "}
                in total
              </ItemDescription>
            )}
            {stats.distance.average && (
              <ItemDescription>
                <span className="text-foreground">
                  {numberFormatter.format(stats.distance.average.toNumber())} km
                </span>{" "}
                avg. before refueling
              </ItemDescription>
            )}
          </ItemContent>
        </Item>
        <Item variant="outline" className="relative items-start">
          <ItemContent>
            <ItemTitle>Fuel consumption</ItemTitle>
            {stats.fuelConsumption.last && (
              <>
                <ItemDescription>
                  Last was{" "}
                  <span className="text-foreground">
                    {numberFormatter.format(
                      stats.fuelConsumption.last[fuelConsumptionFormat]
                        .toDecimalPlaces(2)
                        .toNumber(),
                    )}{" "}
                    {fuelConsumptionFormat}
                  </span>
                </ItemDescription>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      className="absolute top-3 right-3 text-foreground"
                      onClick={() =>
                        setFuelConsumptionFormat(
                          fuelConsumptionFormat === "km/L" ? "L/100km" : "km/L",
                        )
                      }
                    >
                      <Calculator />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Change unit of <br /> measurement
                  </TooltipContent>
                </Tooltip>
              </>
            )}
            {stats.fuelConsumption.avg && (
              <p className="text-sm text-muted-foreground">
                All-time avg. is{" "}
                <span className="text-foreground">
                  {numberFormatter.format(
                    stats.fuelConsumption.avg[fuelConsumptionFormat]
                      .toDecimalPlaces(2)
                      .toNumber(),
                  )}{" "}
                  {fuelConsumptionFormat}
                </span>
              </p>
            )}
            {stats.fuelConsumption.pricePerDistance && (
              <p className="text-sm text-muted-foreground">
                Price/Distance ratio is{" "}
                <span className="text-foreground">
                  {numberFormatter.format(
                    stats.fuelConsumption.pricePerDistance.toNumber(),
                  )}{" "}
                  €/km
                </span>
              </p>
            )}
          </ItemContent>
        </Item>
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="space-y-3">
          <ItemTitle>Fuel price</ItemTitle>
          <FuelPriceChart refuelings={refuelings} />
        </div>
        <div className="space-y-3">
          <ItemTitle>Trend</ItemTitle>
          <OdometerChart
            refuelings={refuelings}
            interventions={interventions}
            inspections={inspections}
          />
        </div>
      </div>
    </div>
  );
}
