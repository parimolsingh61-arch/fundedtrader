import { x as useCurrentPrice, r as reactExports, j as jsxRuntimeExports, a as cn, S as Skeleton, N as TrendingUp, O as OrderSide, E as Badge, B as Button, X } from "./index-DUL_dGSg.js";
import { A as AlertDialog, b as AlertDialogContent, c as AlertDialogHeader, d as AlertDialogTitle, e as AlertDialogDescription, f as AlertDialogFooter, g as AlertDialogCancel, h as AlertDialogAction } from "./alert-dialog-BuNB8L3i.js";
import { u as ue } from "./index-CxDx46te.js";
import { u as useOpenPositions, b as useClosePosition } from "./use-positions-WtbMkasF.js";
import "./index-Am17v3AW.js";
function PositionRow({
  position,
  index,
  onClose
}) {
  const isBuy = position.side === OrderSide.Buy;
  const isProfit = position.unrealizedPnl >= 0;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "tr",
    {
      className: "border-b border-border hover:bg-muted/20 transition-smooth",
      "data-ocid": `positions.item.${index}`,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-sm text-foreground", children: position.symbol }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Badge,
            {
              className: cn(
                "text-xs font-mono px-1.5 py-0",
                isBuy ? "bg-primary/15 text-primary border-primary/30" : "bg-secondary/15 text-secondary border-secondary/30"
              ),
              children: isBuy ? "BUY" : "SELL"
            }
          )
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 font-mono text-sm text-muted-foreground", children: position.lotSize.toFixed(2) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3 font-mono text-sm text-foreground", children: [
          "$",
          position.entryPrice.toFixed(2)
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("td", { className: "px-4 py-3 font-mono text-sm text-foreground", children: [
          "$",
          position.currentPrice.toFixed(2)
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "td",
          {
            className: cn(
              "px-4 py-3 font-mono text-sm font-bold",
              isProfit ? "text-primary" : "text-secondary"
            ),
            children: [
              isProfit ? "+" : "",
              "$",
              position.unrealizedPnl.toFixed(2)
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "px-4 py-3 text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            className: "h-7 w-7 p-0 text-muted-foreground hover:text-secondary hover:bg-secondary/10",
            onClick: () => onClose(position),
            "data-ocid": `positions.close_button.${index}`,
            "aria-label": "Close position",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "w-3.5 h-3.5" })
          }
        ) })
      ]
    }
  );
}
function PositionsPage() {
  const { data: positions, isLoading } = useOpenPositions();
  const { data: price } = useCurrentPrice();
  const { mutate: closePosition, isPending } = useClosePosition();
  const [selectedPosition, setSelectedPosition] = reactExports.useState(
    null
  );
  const handleCloseConfirm = () => {
    if (!selectedPosition || !price) return;
    closePosition(
      { positionId: selectedPosition.id, closePrice: price },
      {
        onSuccess: () => {
          ue.success(`Position closed at $${price.toFixed(2)}`);
          setSelectedPosition(null);
        },
        onError: () => {
          ue.error("Failed to close position");
          setSelectedPosition(null);
        }
      }
    );
  };
  const totalPnl = (positions == null ? void 0 : positions.reduce((sum, p) => sum + p.unrealizedPnl, 0)) ?? 0;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-6", "data-ocid": "positions.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display font-bold text-xl text-foreground", children: "Open Positions" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-body text-sm text-muted-foreground mt-0.5", children: positions ? `${positions.length} position${positions.length !== 1 ? "s" : ""} open` : "Loading…" })
      ] }),
      positions && positions.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-right", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "metric-label", children: "Total Unrealized P&L" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: cn(
              "font-mono font-bold text-xl",
              totalPnl >= 0 ? "text-primary" : "text-secondary"
            ),
            children: [
              totalPnl >= 0 ? "+" : "",
              "$",
              totalPnl.toFixed(2)
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "card-elevated overflow-hidden", children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "p-4 space-y-3", children: [1, 2, 3].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-12 w-full bg-muted/40" }, i)) }) : !positions || positions.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-12 text-center", "data-ocid": "positions.empty_state", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(TrendingUp, { className: "w-8 h-8 text-muted-foreground mx-auto mb-3" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-display font-semibold text-foreground mb-1", children: "No Open Positions" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "font-body text-sm text-muted-foreground", children: "Head to the chart to place your first trade." })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "w-full", "data-ocid": "positions.table", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { className: "border-b border-border bg-muted/20", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-left font-display text-xs text-muted-foreground uppercase tracking-wide", children: "Symbol" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-left font-display text-xs text-muted-foreground uppercase tracking-wide", children: "Lots" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-left font-display text-xs text-muted-foreground uppercase tracking-wide", children: "Entry" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-left font-display text-xs text-muted-foreground uppercase tracking-wide", children: "Current" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-left font-display text-xs text-muted-foreground uppercase tracking-wide", children: "P&L" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "px-4 py-2.5 text-right font-display text-xs text-muted-foreground uppercase tracking-wide", children: "Action" })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { children: positions.map((pos, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        PositionRow,
        {
          position: pos,
          index: i + 1,
          onClose: setSelectedPosition
        },
        pos.id.toString()
      )) })
    ] }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      AlertDialog,
      {
        open: !!selectedPosition,
        onOpenChange: (open) => !open && setSelectedPosition(null),
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          AlertDialogContent,
          {
            className: "bg-card border-border",
            "data-ocid": "positions.close.dialog",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogHeader, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogTitle, { className: "font-display text-foreground", children: "Close Position" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogDescription, { className: "font-body text-muted-foreground", children: [
                  "Close ",
                  selectedPosition == null ? void 0 : selectedPosition.symbol,
                  " ",
                  selectedPosition == null ? void 0 : selectedPosition.side,
                  " at current price",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono font-bold text-foreground", children: [
                    "$",
                    (price == null ? void 0 : price.toFixed(2)) ?? "—"
                  ] }),
                  "?",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
                  "Unrealized P&L:",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsxs(
                    "span",
                    {
                      className: cn(
                        "font-mono font-bold",
                        ((selectedPosition == null ? void 0 : selectedPosition.unrealizedPnl) ?? 0) >= 0 ? "text-primary" : "text-secondary"
                      ),
                      children: [
                        ((selectedPosition == null ? void 0 : selectedPosition.unrealizedPnl) ?? 0) >= 0 ? "+" : "",
                        "$",
                        selectedPosition == null ? void 0 : selectedPosition.unrealizedPnl.toFixed(2)
                      ]
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogFooter, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  AlertDialogCancel,
                  {
                    className: "font-display rounded-sm",
                    "data-ocid": "positions.close.cancel_button",
                    children: "Cancel"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  AlertDialogAction,
                  {
                    className: "bg-secondary text-secondary-foreground hover:bg-secondary/90 font-display rounded-sm",
                    onClick: handleCloseConfirm,
                    disabled: isPending,
                    "data-ocid": "positions.close.confirm_button",
                    children: isPending ? "Closing…" : "Close Position"
                  }
                )
              ] })
            ]
          }
        )
      }
    )
  ] });
}
export {
  PositionsPage as default
};
