import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { TrendingUp, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCurrentPrice } from "../hooks/use-current-price";
import { useClosePosition, useOpenPositions } from "../hooks/use-positions";
import { OrderSide } from "../types";
import type { PositionView } from "../types";

function PositionRow({
  position,
  index,
  onClose,
}: {
  position: PositionView;
  index: number;
  onClose: (pos: PositionView) => void;
}) {
  const isBuy = position.side === OrderSide.Buy;
  const isProfit = position.unrealizedPnl >= 0;

  return (
    <tr
      className="border-b border-border hover:bg-muted/20 transition-smooth"
      data-ocid={`positions.item.${index}`}
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm text-foreground">
            {position.symbol}
          </span>
          <Badge
            className={cn(
              "text-xs font-mono px-1.5 py-0",
              isBuy
                ? "bg-primary/15 text-primary border-primary/30"
                : "bg-secondary/15 text-secondary border-secondary/30",
            )}
          >
            {isBuy ? "BUY" : "SELL"}
          </Badge>
        </div>
      </td>
      <td className="px-4 py-3 font-mono text-sm text-muted-foreground">
        {position.lotSize.toFixed(2)}
      </td>
      <td className="px-4 py-3 font-mono text-sm text-foreground">
        ${position.entryPrice.toFixed(2)}
      </td>
      <td className="px-4 py-3 font-mono text-sm text-foreground">
        ${position.currentPrice.toFixed(2)}
      </td>
      <td
        className={cn(
          "px-4 py-3 font-mono text-sm font-bold",
          isProfit ? "text-primary" : "text-secondary",
        )}
      >
        {isProfit ? "+" : ""}${position.unrealizedPnl.toFixed(2)}
      </td>
      <td className="px-4 py-3 text-right">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0 text-muted-foreground hover:text-secondary hover:bg-secondary/10"
          onClick={() => onClose(position)}
          data-ocid={`positions.close_button.${index}`}
          aria-label="Close position"
        >
          <X className="w-3.5 h-3.5" />
        </Button>
      </td>
    </tr>
  );
}

export default function PositionsPage() {
  const { data: positions, isLoading } = useOpenPositions();
  const { data: price } = useCurrentPrice();
  const { mutate: closePosition, isPending } = useClosePosition();

  const [selectedPosition, setSelectedPosition] = useState<PositionView | null>(
    null,
  );

  const handleCloseConfirm = () => {
    if (!selectedPosition || !price) return;
    closePosition(
      { positionId: selectedPosition.id, closePrice: price },
      {
        onSuccess: () => {
          toast.success(`Position closed at $${price.toFixed(2)}`);
          setSelectedPosition(null);
        },
        onError: () => {
          toast.error("Failed to close position");
          setSelectedPosition(null);
        },
      },
    );
  };

  const totalPnl = positions?.reduce((sum, p) => sum + p.unrealizedPnl, 0) ?? 0;

  return (
    <div className="p-6 space-y-6" data-ocid="positions.page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-xl text-foreground">
            Open Positions
          </h1>
          <p className="font-body text-sm text-muted-foreground mt-0.5">
            {positions
              ? `${positions.length} position${positions.length !== 1 ? "s" : ""} open`
              : "Loading…"}
          </p>
        </div>
        {positions && positions.length > 0 && (
          <div className="text-right">
            <div className="metric-label">Total Unrealized P&L</div>
            <div
              className={cn(
                "font-mono font-bold text-xl",
                totalPnl >= 0 ? "text-primary" : "text-secondary",
              )}
            >
              {totalPnl >= 0 ? "+" : ""}${totalPnl.toFixed(2)}
            </div>
          </div>
        )}
      </div>

      <div className="card-elevated overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full bg-muted/40" />
            ))}
          </div>
        ) : !positions || positions.length === 0 ? (
          <div className="p-12 text-center" data-ocid="positions.empty_state">
            <TrendingUp className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <div className="font-display font-semibold text-foreground mb-1">
              No Open Positions
            </div>
            <div className="font-body text-sm text-muted-foreground">
              Head to the chart to place your first trade.
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full" data-ocid="positions.table">
              <thead>
                <tr className="border-b border-border bg-muted/20">
                  <th className="px-4 py-2.5 text-left font-display text-xs text-muted-foreground uppercase tracking-wide">
                    Symbol
                  </th>
                  <th className="px-4 py-2.5 text-left font-display text-xs text-muted-foreground uppercase tracking-wide">
                    Lots
                  </th>
                  <th className="px-4 py-2.5 text-left font-display text-xs text-muted-foreground uppercase tracking-wide">
                    Entry
                  </th>
                  <th className="px-4 py-2.5 text-left font-display text-xs text-muted-foreground uppercase tracking-wide">
                    Current
                  </th>
                  <th className="px-4 py-2.5 text-left font-display text-xs text-muted-foreground uppercase tracking-wide">
                    P&L
                  </th>
                  <th className="px-4 py-2.5 text-right font-display text-xs text-muted-foreground uppercase tracking-wide">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {positions.map((pos, i) => (
                  <PositionRow
                    key={pos.id.toString()}
                    position={pos}
                    index={i + 1}
                    onClose={setSelectedPosition}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Close confirmation dialog */}
      <AlertDialog
        open={!!selectedPosition}
        onOpenChange={(open) => !open && setSelectedPosition(null)}
      >
        <AlertDialogContent
          className="bg-card border-border"
          data-ocid="positions.close.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-foreground">
              Close Position
            </AlertDialogTitle>
            <AlertDialogDescription className="font-body text-muted-foreground">
              Close {selectedPosition?.symbol} {selectedPosition?.side} at
              current price{" "}
              <span className="font-mono font-bold text-foreground">
                ${price?.toFixed(2) ?? "—"}
              </span>
              ?
              <br />
              Unrealized P&L:{" "}
              <span
                className={cn(
                  "font-mono font-bold",
                  (selectedPosition?.unrealizedPnl ?? 0) >= 0
                    ? "text-primary"
                    : "text-secondary",
                )}
              >
                {(selectedPosition?.unrealizedPnl ?? 0) >= 0 ? "+" : ""}$
                {selectedPosition?.unrealizedPnl.toFixed(2)}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className="font-display rounded-sm"
              data-ocid="positions.close.cancel_button"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-display rounded-sm"
              onClick={handleCloseConfirm}
              disabled={isPending}
              data-ocid="positions.close.confirm_button"
            >
              {isPending ? "Closing…" : "Close Position"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
