import { format, formatDuration, intervalToDuration } from "date-fns";
import { Decimal } from "decimal.js";
import { Clock, Notebook, Route } from "lucide-react";
import { numberFormatter } from "@/common/formatters";
import { EmptyStateMessage } from "@/components/empty-state/empty-state-message";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import type { Intervention } from "@/db/types/mobility";

export function InterventionList({
  interventions,
}: {
  interventions: Intervention[];
}) {
  if (!interventions.length) {
    return (
      <EmptyStateMessage message="No intervention has been done on this car (yet)." />
    );
  }

  const recordsWithCalculations = interventions
    .map((intervention, i, interventions) => ({
      ...intervention,
      distance:
        i === 0
          ? null
          : numberFormatter.format(
              new Decimal(intervention.odometer)
                .sub(interventions[i - 1].odometer)
                .toNumber(),
            ),
      elapsedTime:
        i === 0
          ? null
          : intervalToDuration({
              start: interventions[i - 1].datetime,
              end: intervention.datetime,
            }),
    }))
    .toReversed();

  return (
    <div className="space-y-3">
      {recordsWithCalculations.slice(0, 3).map((record) => (
        <Item key={record.id} variant="outline" className="relative">
          {record.notes && (
            <div className="absolute top-2 right-2">
              <Dialog>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Notebook />
                      </Button>
                    </DialogTrigger>
                  </TooltipTrigger>
                  <TooltipContent>View notes</TooltipContent>
                </Tooltip>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Notes</DialogTitle>
                    <DialogDescription>
                      {format(record.datetime, "ccc y-MM-dd HH:mm")}
                    </DialogDescription>
                  </DialogHeader>
                  <pre className="max-w-full text-wrap">{record.notes}</pre>
                </DialogContent>
              </Dialog>
            </div>
          )}
          <ItemContent>
            <ItemDescription>
              {format(record.datetime, "ccc y-MM-dd HH:mm")}
            </ItemDescription>
            <ItemTitle>
              {numberFormatter.format(Number(record.odometer))} km
            </ItemTitle>
            <div className="flex flex-wrap items-center gap-x-3 text-muted-foreground sm:justify-center sm:gap-x-6">
              {record.distance !== null && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Route className="size-4" />
                  {record.distance} km
                </div>
              )}
              {!!record.elapsedTime && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="size-4" />
                  {formatDuration(record.elapsedTime, {
                    format: ["years", "months", "days"],
                  })}
                </div>
              )}
            </div>
          </ItemContent>
        </Item>
      ))}
    </div>
  );
}
