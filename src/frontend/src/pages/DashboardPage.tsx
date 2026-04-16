import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAccount, useCreateAccount } from "../hooks/use-account";
import { useCurrentPrice } from "../hooks/use-current-price";
import {
  useCandles,
  useClosePosition,
  useOpenPositions,
  usePlaceOrder,
} from "../hooks/use-positions";
import {
  AccountStatus,
  type Candle,
  OrderSide,
  OrderType,
  Phase,
  type PlaceOrderRequest,
  type PositionView,
  Timeframe,
} from "../types";

// ─── TradingView Lightweight Charts types ────────────────────────────────────

/* eslint-disable @typescript-eslint/no-explicit-any */
declare const LightweightCharts: any;

// ─── Candlestick Chart (TradingView) ─────────────────────────────────────────

function CandlestickChart({
  candles,
  currentPrice,
  loading,
}: {
  candles: Candle[];
  currentPrice: number;
  loading: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);
  const seriesRef = useRef<any>(null);
  const priceLineRef = useRef<any>(null);
  const [chartReady, setChartReady] = useState(false);

  // Wait for the CDN script to make LightweightCharts available
  useEffect(() => {
    if (typeof LightweightCharts !== "undefined") {
      setChartReady(true);
      return;
    }
    const id = setInterval(() => {
      if (typeof LightweightCharts !== "undefined") {
        clearInterval(id);
        setChartReady(true);
      }
    }, 100);
    return () => clearInterval(id);
  }, []);

  // Create chart once the library is ready and the container is mounted
  useEffect(() => {
    if (!chartReady || !containerRef.current) return;

    const chart = LightweightCharts.createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
      layout: {
        background: { type: "solid", color: "#0a0a0a" },
        textColor: "#d1d5db",
        fontFamily: "JetBrains Mono, monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.04)" },
        horzLines: { color: "rgba(255,255,255,0.04)" },
      },
      crosshair: {
        mode: 1, // Normal
        vertLine: {
          color: "rgba(255,255,255,0.15)",
          labelBackgroundColor: "#1a1a1a",
        },
        horzLine: {
          color: "rgba(255,255,255,0.15)",
          labelBackgroundColor: "#1a1a1a",
        },
      },
      rightPriceScale: {
        borderColor: "rgba(255,255,255,0.08)",
        textColor: "#94a3b8",
      },
      timeScale: {
        borderColor: "rgba(255,255,255,0.08)",
        textColor: "#94a3b8",
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const candleSeries = chart.addCandlestickSeries({
      upColor: "#22c55e",
      downColor: "#ef4444",
      borderUpColor: "#22c55e",
      borderDownColor: "#ef4444",
      wickUpColor: "#22c55e",
      wickDownColor: "#ef4444",
    });

    chartRef.current = chart;
    seriesRef.current = candleSeries;

    // Resize observer
    const ro = new ResizeObserver(() => {
      if (containerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
      priceLineRef.current = null;
    };
  }, [chartReady]);

  // Update candlestick data when candles change
  useEffect(() => {
    if (!seriesRef.current || candles.length === 0) return;

    const sorted = [...candles]
      .map((c) => ({
        time: Math.floor(Number(c.time) / 1_000_000_000) as any,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
      }))
      .sort((a, b) => a.time - b.time);

    seriesRef.current.setData(sorted);
    chartRef.current?.timeScale().fitContent();
  }, [candles]);

  // Update current price line
  useEffect(() => {
    if (!seriesRef.current || currentPrice <= 0) return;

    if (priceLineRef.current) {
      seriesRef.current.removePriceLine(priceLineRef.current);
    }

    priceLineRef.current = seriesRef.current.createPriceLine({
      price: currentPrice,
      color: "#facc15",
      lineStyle: 2, // Dashed
      lineWidth: 1,
      axisLabelVisible: true,
      title: "Current",
    });
  }, [currentPrice]);

  if (loading) {
    return (
      <div
        className="w-full h-full flex items-center justify-center rounded-sm"
        style={{ background: "#0a0a0a" }}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <span className="font-mono text-xs text-muted-foreground">
            Loading chart…
          </span>
        </div>
      </div>
    );
  }

  if (!chartReady) {
    return (
      <div
        className="w-full h-full flex items-center justify-center rounded-sm"
        style={{ background: "#0a0a0a" }}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <span className="font-mono text-xs text-muted-foreground">
            Initializing TradingView…
          </span>
        </div>
      </div>
    );
  }

  if (!loading && candles.length === 0) {
    return (
      <div
        className="w-full h-full flex items-center justify-center rounded-sm"
        style={{ background: "#0a0a0a" }}
      >
        <span className="font-mono text-xs text-muted-foreground">
          No candle data available
        </span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full rounded-sm"
      aria-label="XAU/USD TradingView price chart"
      data-ocid="dashboard.chart.canvas_target"
    />
  );
}

// ─── Order Modal ──────────────────────────────────────────────────────────────

function OrderModal({
  open,
  onClose,
  defaultSide,
  currentPrice,
}: {
  open: boolean;
  onClose: () => void;
  defaultSide: OrderSide;
  currentPrice: number;
}) {
  const [side, setSide] = useState<OrderSide>(defaultSide);
  const [entryPrice, setEntryPrice] = useState(currentPrice.toFixed(2));
  const [lotSize, setLotSize] = useState("0.01");
  const [stopLoss, setStopLoss] = useState("");
  const [takeProfit, setTakeProfit] = useState("");
  const [orderType, setOrderType] = useState<OrderType>(OrderType.Market);
  const { mutateAsync: placeOrder, isPending } = usePlaceOrder();

  useEffect(() => {
    setSide(defaultSide);
    setEntryPrice(currentPrice.toFixed(2));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultSide, currentPrice]);

  const handleSubmit = async () => {
    const req: PlaceOrderRequest = {
      symbol: "XAU/USD",
      side,
      orderType,
      entryPrice: Number.parseFloat(entryPrice),
      lotSize: Number.parseFloat(lotSize),
      stopLoss: stopLoss ? Number.parseFloat(stopLoss) : undefined,
      takeProfit: takeProfit ? Number.parseFloat(takeProfit) : undefined,
    };
    try {
      await placeOrder(req);
      toast.success(`${side} order placed for XAU/USD`, {
        description: `${lotSize} lots @ ${entryPrice}`,
      });
      onClose();
    } catch (e) {
      toast.error("Order failed", { description: String(e) });
    }
  };

  const isBuy = side === OrderSide.Buy;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="bg-card border-border w-full max-w-sm"
        data-ocid="dashboard.order.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-foreground flex items-center gap-2">
            Place Order
            <Badge
              className={cn(
                "text-xs font-mono",
                isBuy
                  ? "bg-primary/15 text-primary border-primary/30"
                  : "bg-secondary/15 text-secondary border-secondary/30",
              )}
              variant="outline"
            >
              {side}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {/* Side toggle */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSide(OrderSide.Buy)}
              className={cn(
                "py-2 rounded-sm font-display text-sm font-semibold transition-smooth border",
                side === OrderSide.Buy
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-transparent text-muted-foreground border-border hover:border-primary/40",
              )}
              data-ocid="dashboard.order.buy_toggle"
            >
              BUY
            </button>
            <button
              type="button"
              onClick={() => setSide(OrderSide.Sell)}
              className={cn(
                "py-2 rounded-sm font-display text-sm font-semibold transition-smooth border",
                side === OrderSide.Sell
                  ? "bg-secondary text-secondary-foreground border-secondary"
                  : "bg-transparent text-muted-foreground border-border hover:border-secondary/40",
              )}
              data-ocid="dashboard.order.sell_toggle"
            >
              SELL
            </button>
          </div>

          <div className="space-y-1">
            <Label className="metric-label">Symbol</Label>
            <Input
              value="XAU/USD"
              readOnly
              className="bg-muted/20 border-border font-mono text-sm text-muted-foreground"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="metric-label">Entry Price</Label>
              <Input
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="bg-muted/20 border-border font-mono text-sm"
                data-ocid="dashboard.order.entry_input"
              />
            </div>
            <div className="space-y-1">
              <Label className="metric-label">Lot Size</Label>
              <Input
                value={lotSize}
                onChange={(e) => setLotSize(e.target.value)}
                className="bg-muted/20 border-border font-mono text-sm"
                data-ocid="dashboard.order.lotsize_input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="metric-label">Stop Loss</Label>
              <Input
                placeholder="Optional"
                value={stopLoss}
                onChange={(e) => setStopLoss(e.target.value)}
                className="bg-muted/20 border-border font-mono text-sm"
                data-ocid="dashboard.order.stoploss_input"
              />
            </div>
            <div className="space-y-1">
              <Label className="metric-label">Take Profit</Label>
              <Input
                placeholder="Optional"
                value={takeProfit}
                onChange={(e) => setTakeProfit(e.target.value)}
                className="bg-muted/20 border-border font-mono text-sm"
                data-ocid="dashboard.order.takeprofit_input"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label className="metric-label">Order Type</Label>
            <Select
              value={orderType}
              onValueChange={(v) => setOrderType(v as OrderType)}
            >
              <SelectTrigger
                className="bg-muted/20 border-border font-mono text-sm"
                data-ocid="dashboard.order.type_select"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value={OrderType.Market}>Market</SelectItem>
                <SelectItem value={OrderType.Pending}>Pending</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="border-border text-muted-foreground"
              data-ocid="dashboard.order.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isPending}
              className={cn(
                "font-display font-semibold",
                isBuy
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/90",
              )}
              data-ocid="dashboard.order.submit_button"
            >
              {isPending ? "Placing…" : `Place ${side}`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Position Row ─────────────────────────────────────────────────────────────

function PositionRow({
  position,
  index,
  currentPrice,
}: {
  position: PositionView;
  index: number;
  currentPrice: number;
}) {
  const { mutateAsync: closePosition, isPending } = useClosePosition();
  const isBuy = position.side === OrderSide.Buy;
  const pnl = position.unrealizedPnl;

  const handleClose = async () => {
    try {
      await closePosition({
        positionId: position.id,
        closePrice: currentPrice,
      });
      toast.success("Position closed", {
        description: `XAU/USD ${position.side} — P&L: ${pnl >= 0 ? "+" : ""}$${pnl.toFixed(2)}`,
      });
    } catch (e) {
      toast.error("Failed to close position", { description: String(e) });
    }
  };

  return (
    <tr
      className="border-b border-border/50 hover:bg-muted/10 transition-smooth"
      data-ocid={`dashboard.positions.item.${index}`}
    >
      <td className="py-2.5 px-3 font-mono text-xs text-foreground">XAU/USD</td>
      <td className="py-2.5 px-3">
        <Badge
          variant="outline"
          className={cn(
            "text-xs font-mono px-1.5",
            isBuy
              ? "text-primary border-primary/30 bg-primary/10"
              : "text-secondary border-secondary/30 bg-secondary/10",
          )}
        >
          {position.side}
        </Badge>
      </td>
      <td className="py-2.5 px-3 font-mono text-xs text-muted-foreground">
        {position.entryPrice.toFixed(2)}
      </td>
      <td className="py-2.5 px-3 font-mono text-xs text-muted-foreground">
        {position.currentPrice.toFixed(2)}
      </td>
      <td className="py-2.5 px-3 font-mono text-xs text-muted-foreground">
        {position.lotSize.toFixed(2)}
      </td>
      <td
        className={cn(
          "py-2.5 px-3 font-mono text-xs font-semibold",
          pnl >= 0 ? "text-primary" : "text-secondary",
        )}
      >
        {pnl >= 0 ? "+" : ""}${pnl.toFixed(2)}
      </td>
      <td className="py-2.5 px-3">
        <button
          type="button"
          onClick={handleClose}
          disabled={isPending}
          className="p-1 rounded-sm text-muted-foreground hover:text-secondary hover:bg-secondary/10 transition-smooth disabled:opacity-40"
          aria-label="Close position"
          data-ocid={`dashboard.positions.close_button.${index}`}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </td>
    </tr>
  );
}

// ─── Phase Badge ──────────────────────────────────────────────────────────────

function PhaseBadge({ phase }: { phase: Phase }) {
  const map: Record<Phase, { label: string; cls: string }> = {
    [Phase.Phase1]: {
      label: "Phase 1",
      cls: "text-accent border-accent/30 bg-accent/10",
    },
    [Phase.Phase2]: {
      label: "Phase 2",
      cls: "text-primary border-primary/30 bg-primary/10",
    },
    [Phase.Funded]: {
      label: "Funded",
      cls: "bg-primary text-primary-foreground border-primary",
    },
  };
  const config = map[phase];
  return (
    <Badge variant="outline" className={cn("font-display text-xs", config.cls)}>
      {config.label}
    </Badge>
  );
}

// ─── Timeframe tabs ───────────────────────────────────────────────────────────

const TIMEFRAMES: { label: string; value: Timeframe }[] = [
  { label: "1H", value: Timeframe.H1 },
  { label: "4H", value: Timeframe.H4 },
  { label: "1D", value: Timeframe.D1 },
  { label: "1W", value: Timeframe.W1 },
];

// ─── Main Dashboard Page ──────────────────────────────────────────────────────

export default function DashboardPage() {
  const { data: account, isLoading: accountLoading } = useAccount();
  const { data: price = 0 } = useCurrentPrice();
  const { data: positions = [], isLoading: positionsLoading } =
    useOpenPositions();
  const { mutateAsync: createAccount, isPending: creatingAccount } =
    useCreateAccount();

  const [timeframe, setTimeframe] = useState<Timeframe>(Timeframe.H1);
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderSide, setOrderSide] = useState<OrderSide>(OrderSide.Buy);

  const { data: candles = [], isLoading: candlesLoading } = useCandles(
    timeframe,
    BigInt(100),
  );

  const totalUnrealizedPnl = positions.reduce((s, p) => s + p.unrealizedPnl, 0);
  const profitPct = account
    ? ((account.balance - account.startingBalance) / account.startingBalance) *
      100
    : 0;

  const openOrder = (side: OrderSide) => {
    setOrderSide(side);
    setOrderOpen(true);
  };

  const handleCreateAccount = async () => {
    try {
      await createAccount();
      toast.success("Trading account created!");
    } catch (e) {
      toast.error("Failed to create account", { description: String(e) });
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0" data-ocid="dashboard.page">
      {/* ── Payment Banner ── */}
      {account?.status === AccountStatus.PendingPayment && (
        <div
          className="flex items-center justify-between px-4 py-2.5 bg-secondary/10 border-b border-secondary/30"
          data-ocid="dashboard.payment.banner"
        >
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
            <span className="font-display text-sm font-semibold text-secondary">
              Activate your challenge for $30
            </span>
            <span className="hidden sm:block font-body text-xs text-muted-foreground">
              — Unlock live trading access with your one-time fee
            </span>
          </div>
          <Link to="/payment" data-ocid="dashboard.payment.activate_button">
            <Button
              size="sm"
              className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-display text-xs h-7"
            >
              Activate Now
            </Button>
          </Link>
        </div>
      )}

      {/* ── Stats Bar ── */}
      <div className="bg-card border-b border-border px-4 py-3">
        {accountLoading ? (
          <div className="flex gap-6">
            {(["a", "b", "c", "d"] as const).map((k) => (
              <Skeleton key={k} className="h-8 w-28 bg-muted/40" />
            ))}
          </div>
        ) : account ? (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div className="flex items-center gap-2">
              <PhaseBadge phase={account.phase} />
              <span className="font-mono text-2xl font-bold text-foreground">
                $
                {account.balance.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </span>
              <span className="metric-label hidden sm:block">Balance</span>
            </div>
            <div className="hidden sm:block w-px h-6 bg-border" />
            <div>
              <span className="metric-label">Equity</span>
              <span className="ml-1.5 font-mono text-sm font-semibold text-foreground">
                $
                {account.equity.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
            <div>
              <span className="metric-label">Unrealized P&amp;L</span>
              <span
                className={cn(
                  "ml-1.5 font-mono text-sm font-semibold",
                  totalUnrealizedPnl >= 0 ? "text-primary" : "text-secondary",
                )}
              >
                {totalUnrealizedPnl >= 0 ? "+" : ""}$
                {totalUnrealizedPnl.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="metric-label">Total P&amp;L</span>
              <span
                className={cn(
                  "ml-1.5 font-mono text-sm font-semibold",
                  account.totalPnl >= 0 ? "text-primary" : "text-secondary",
                )}
              >
                {account.totalPnl >= 0 ? "+" : ""}${account.totalPnl.toFixed(2)}
                <span className="text-xs text-muted-foreground ml-1">
                  ({profitPct >= 0 ? "+" : ""}
                  {profitPct.toFixed(2)}%)
                </span>
              </span>
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="font-mono text-sm font-bold text-foreground">
                {price > 0 ? price.toFixed(2) : "—"}
              </span>
              <span className="metric-label">XAU/USD</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <span className="font-body text-sm text-muted-foreground">
              No trading account yet.
            </span>
            <Button
              size="sm"
              onClick={handleCreateAccount}
              disabled={creatingAccount}
              className="bg-primary text-primary-foreground font-display h-7 text-xs"
              data-ocid="dashboard.create_account_button"
            >
              {creatingAccount ? "Creating…" : "Create Account"}
            </Button>
          </div>
        )}
      </div>

      {/* ── Main Content ── */}
      <div className="flex flex-1 min-h-0 flex-col lg:flex-row gap-0">
        {/* Chart + Positions column */}
        <div className="flex flex-col flex-1 min-h-0">
          {/* Chart area */}
          <div
            className="border-b border-border flex flex-col"
            style={{ height: "420px", background: "#0a0a0a" }}
          >
            {/* Chart toolbar */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-border/40">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold text-foreground">
                  XAU/USD
                </span>
                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              </div>
              <div
                className="flex items-center gap-1"
                data-ocid="dashboard.chart.timeframe_tabs"
              >
                {TIMEFRAMES.map((tf) => (
                  <button
                    type="button"
                    key={tf.value}
                    onClick={() => setTimeframe(tf.value)}
                    className={cn(
                      "px-2.5 py-1 rounded-sm font-mono text-xs transition-smooth",
                      timeframe === tf.value
                        ? "bg-primary/20 text-primary border border-primary/30"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/20",
                    )}
                    data-ocid={`dashboard.chart.timeframe.${tf.label.toLowerCase()}`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Canvas */}
            <div className="flex-1 min-h-0 p-2">
              <CandlestickChart
                candles={candles as Candle[]}
                currentPrice={price}
                loading={candlesLoading}
              />
            </div>
          </div>

          {/* Buy / Sell buttons */}
          {account && account.status === AccountStatus.Active && (
            <div className="grid grid-cols-2 gap-0 border-b border-border">
              <button
                type="button"
                onClick={() => openOrder(OrderSide.Buy)}
                className="py-3.5 bg-primary/10 hover:bg-primary/20 text-primary font-display font-bold text-sm border-r border-border transition-smooth active:bg-primary/30"
                data-ocid="dashboard.buy_button"
              >
                ▲ BUY XAU/USD
              </button>
              <button
                type="button"
                onClick={() => openOrder(OrderSide.Sell)}
                className="py-3.5 bg-secondary/10 hover:bg-secondary/20 text-secondary font-display font-bold text-sm transition-smooth active:bg-secondary/30"
                data-ocid="dashboard.sell_button"
              >
                ▼ SELL XAU/USD
              </button>
            </div>
          )}

          {/* Open Positions table */}
          <div className="flex-1 bg-background overflow-auto">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-card/50">
              <span className="font-display font-semibold text-sm text-foreground">
                Open Positions
              </span>
              {positions.length > 0 && (
                <Badge
                  variant="outline"
                  className="font-mono text-xs text-muted-foreground"
                >
                  {positions.length}
                </Badge>
              )}
            </div>

            {positionsLoading ? (
              <div className="p-4 space-y-2">
                {(["a", "b", "c"] as const).map((k) => (
                  <Skeleton key={k} className="h-8 w-full bg-muted/30" />
                ))}
              </div>
            ) : positions.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-12 text-center"
                data-ocid="dashboard.positions.empty_state"
              >
                <div className="w-10 h-10 rounded-full bg-muted/20 flex items-center justify-center mb-3">
                  <span className="text-lg">📊</span>
                </div>
                <p className="font-display font-semibold text-sm text-foreground">
                  No open positions
                </p>
                <p className="font-body text-xs text-muted-foreground mt-1">
                  Use the Buy or Sell buttons above to open a trade
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full" data-ocid="dashboard.positions.table">
                  <thead>
                    <tr className="border-b border-border/40">
                      {[
                        "Symbol",
                        "Side",
                        "Entry",
                        "Current",
                        "Lots",
                        "P&L",
                        "",
                      ].map((h) => (
                        <th
                          key={h}
                          className="py-2 px-3 text-left metric-label text-xs"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {positions.map((pos, i) => (
                      <PositionRow
                        key={pos.id.toString()}
                        position={pos}
                        index={i + 1}
                        currentPrice={price}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right panel — Phase Progress */}
        {account && (
          <div className="w-full lg:w-64 xl:w-72 bg-card border-t lg:border-t-0 lg:border-l border-border flex flex-col">
            <PhasePanel
              account={account}
              positions={positions}
              currentPrice={price}
              onBuy={() => openOrder(OrderSide.Buy)}
              onSell={() => openOrder(OrderSide.Sell)}
            />
          </div>
        )}
      </div>

      {/* Order Modal */}
      <OrderModal
        open={orderOpen}
        onClose={() => setOrderOpen(false)}
        defaultSide={orderSide}
        currentPrice={price}
      />
    </div>
  );
}

// ─── Phase Panel ──────────────────────────────────────────────────────────────

import { usePhaseProgress } from "../hooks/use-account";

function PhasePanel({
  account,
  positions,
  currentPrice,
  onBuy,
  onSell,
}: {
  account: import("../types").TradingAccountView;
  positions: PositionView[];
  currentPrice: number;
  onBuy: () => void;
  onSell: () => void;
}) {
  const { data: progress } = usePhaseProgress();
  const totalUnrealizedPnl = positions.reduce((s, p) => s + p.unrealizedPnl, 0);

  const phaseLabel =
    account.phase === Phase.Phase1
      ? "Phase 1 Challenge"
      : account.phase === Phase.Phase2
        ? "Phase 2 Challenge"
        : "Funded Account";

  const profitTargetPct =
    progress?.profitTargetPct ?? (account.phase === Phase.Phase1 ? 8 : 5);
  const currentProfitPct = progress?.currentProfitPct ?? 0;
  const progressPct = Math.min(100, (currentProfitPct / profitTargetPct) * 100);

  return (
    <div className="flex flex-col h-full" data-ocid="dashboard.phase.panel">
      <div className="px-4 py-3 border-b border-border">
        <div className="font-display font-bold text-sm text-foreground">
          {phaseLabel}
        </div>
      </div>

      <div className="flex-1 px-4 py-4 space-y-5 overflow-auto">
        {/* Target */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="metric-label">Profit Target</span>
            <span className="font-mono text-xs font-semibold text-foreground">
              {profitTargetPct}%
            </span>
          </div>
          <div className="h-1.5 bg-muted/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="font-mono text-xs text-muted-foreground">
              Progress
            </span>
            <span
              className={cn(
                "font-mono text-xs font-semibold",
                currentProfitPct >= 0 ? "text-primary" : "text-secondary",
              )}
            >
              {currentProfitPct >= 0 ? "+" : ""}
              {currentProfitPct.toFixed(2)}%
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="space-y-3 border-t border-border pt-4">
          <StatRow
            label="Balance"
            value={`$${account.balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
          />
          <StatRow
            label="Equity"
            value={`$${account.equity.toLocaleString("en-US", { minimumFractionDigits: 2 })}`}
            highlight={
              account.equity >= account.startingBalance ? "profit" : "loss"
            }
          />
          <StatRow
            label="Unrealized P&L"
            value={`${totalUnrealizedPnl >= 0 ? "+" : ""}$${totalUnrealizedPnl.toFixed(2)}`}
            highlight={totalUnrealizedPnl >= 0 ? "profit" : "loss"}
          />
          <StatRow
            label="Profitable Days"
            value={account.profitableDays.toString()}
          />
          {progress && (
            <>
              <StatRow
                label="Min Profitable Days"
                value={progress.minProfitableDays.toString()}
              />
              <StatRow
                label="Max Drawdown"
                value={`${progress.maxDrawdownPct.toFixed(1)}%`}
              />
              <StatRow
                label="Daily Drawdown"
                value={`${progress.dailyDrawdownPct.toFixed(1)}%`}
                highlight={
                  progress.isDailyDrawdownViolated ? "loss" : undefined
                }
              />
            </>
          )}
        </div>

        {/* Live Price */}
        <div className="border-t border-border pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="metric-label">XAU/USD</span>
            </div>
            <span className="font-mono text-sm font-bold text-foreground">
              {currentPrice > 0 ? currentPrice.toFixed(2) : "—"}
            </span>
          </div>
        </div>
      </div>

      {/* Buy / Sell CTA for desktop panel */}
      {account.status === AccountStatus.Active && (
        <div className="p-3 border-t border-border grid grid-cols-2 gap-2">
          <Button
            onClick={onBuy}
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-display font-bold h-10"
            data-ocid="dashboard.panel.buy_button"
          >
            Buy
          </Button>
          <Button
            onClick={onSell}
            className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-display font-bold h-10"
            data-ocid="dashboard.panel.sell_button"
          >
            Sell
          </Button>
        </div>
      )}
    </div>
  );
}

function StatRow({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: "profit" | "loss";
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="metric-label">{label}</span>
      <span
        className={cn(
          "font-mono text-xs font-semibold",
          highlight === "profit" && "text-primary",
          highlight === "loss" && "text-secondary",
          !highlight && "text-foreground",
        )}
      >
        {value}
      </span>
    </div>
  );
}
