import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  AlertTriangle,
  PackageX,
  Tags,
  DollarSign,
  ArrowRight,
  ArrowUpCircle,
  ArrowDownCircle,
  SlidersHorizontal,
  TrendingUp,
  Boxes,
  Activity,
} from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { StatCard } from "@/components/common/StatCard";
import { PageHeader } from "@/components/common/PageHeader";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { useDataStore } from "@/store/dataStore";
import {
  formatCurrency,
  formatNumber,
  timeAgo,
} from "@/lib/utils";
import type { TransactionType } from "@/types";

/* -------------------------------------------------------------------------- */
/*                              Static config                                 */
/* -------------------------------------------------------------------------- */

const STATUS_COLORS: Record<string, string> = {
  Active: "#10b981",
  Inactive: "#94a3b8",
  Discontinued: "#ef4444",
};

const TRANSACTION_META: Record<
  TransactionType,
  { label: string; variant: "success" | "destructive" | "warning"; icon: typeof ArrowUpCircle }
> = {
  stock_in: { label: "Stock In", variant: "success", icon: ArrowUpCircle },
  stock_out: { label: "Stock Out", variant: "destructive", icon: ArrowDownCircle },
  adjustment: { label: "Adjustment", variant: "warning", icon: SlidersHorizontal },
};

const AXIS_TICK_STYLE = {
  fontSize: 12,
  fill: "rgb(148 163 184)",
};

/** Local date key (YYYY-MM-DD) that is immune to UTC timezone drift. */
function localDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(date.getDate()).padStart(2, "0")}`;
}

/* -------------------------------------------------------------------------- */
/*                           Shared chart tooltip                             */
/* -------------------------------------------------------------------------- */

interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  payload?: Record<string, unknown> & { name?: string; color?: string };
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-md">
      {label !== undefined && (
        <p className="mb-1 font-semibold text-foreground">{label}</p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-muted-foreground">{entry.name}</span>
            <span className="ml-auto font-medium text-foreground">
              {formatNumber(Number(entry.value ?? 0))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Dashboard page                                */
/* -------------------------------------------------------------------------- */

export default function Dashboard() {
  const navigate = useNavigate();
  const items = useDataStore((s) => s.items);
  const categories = useDataStore((s) => s.categories);
  const suppliers = useDataStore((s) => s.suppliers);
  const transactions = useDataStore((s) => s.transactions);

  /* ----------------------------- Derived metrics ------------------------- */

  const metrics = useMemo(() => {
    const totalItems = items.length;
    const outOfStock = items.filter((i) => i.quantity === 0).length;
    const lowStock = items.filter(
      (i) => i.quantity > 0 && i.quantity <= i.reorderLevel
    ).length;
    const totalValue = items.reduce(
      (sum, i) => sum + i.sellPrice * i.quantity,
      0
    );
    const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);
    const monthAgo = Date.now() - 30 * 86400000;
    const newThisMonth = items.filter(
      (i) => new Date(i.createdAt).getTime() >= monthAgo
    ).length;

    return {
      totalItems,
      outOfStock,
      lowStock,
      totalValue,
      totalUnits,
      newThisMonth,
    };
  }, [items]);

  const lowStockAlerts = useMemo(
    () =>
      items
        .filter((i) => i.quantity <= i.reorderLevel)
        .sort((a, b) => a.quantity - b.quantity)
        .slice(0, 6),
    [items]
  );

  const recentTransactions = useMemo(
    () =>
      [...transactions]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .slice(0, 5),
    [transactions]
  );

  const categoryData = useMemo(
    () =>
      categories
        .map((cat) => ({
          name: cat.name,
          count: items.filter((i) => i.categoryId === cat.id).length,
          color: cat.color,
        }))
        .filter((c) => c.count > 0)
        .sort((a, b) => b.count - a.count),
    [items, categories]
  );

  const statusData = useMemo(() => {
    const active = items.filter((i) => i.status === "active").length;
    const inactive = items.filter((i) => i.status === "inactive").length;
    const discontinued = items.filter(
      (i) => i.status === "discontinued"
    ).length;
    return [
      { name: "Active", value: active },
      { name: "Inactive", value: inactive },
      { name: "Discontinued", value: discontinued },
    ].filter((s) => s.value > 0);
  }, [items]);

  const stockMovement = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days: {
      key: string;
      label: string;
      "Stock In": number;
      "Stock Out": number;
      Adjustments: number;
    }[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      days.push({
        key: localDateKey(d),
        label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        "Stock In": 0,
        "Stock Out": 0,
        Adjustments: 0,
      });
    }

    const byKey = new Map(days.map((d) => [d.key, d]));
    for (const t of transactions) {
      const key = localDateKey(new Date(t.createdAt));
      const entry = byKey.get(key);
      if (!entry) continue;
      if (t.type === "stock_in") entry["Stock In"] += t.quantity;
      else if (t.type === "stock_out") entry["Stock Out"] += t.quantity;
      else entry.Adjustments += Math.abs(t.quantity);
    }

    return days;
  }, [transactions]);

  /* -------------------------------- Render ------------------------------- */

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Real-time overview of your inventory health and activity."
        icon={LayoutDashboard}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate("/reports")}>
              <Activity className="mr-2 h-4 w-4" />
              Reports
            </Button>
            <Button onClick={() => navigate("/inventory")}>
              <Boxes className="mr-2 h-4 w-4" />
              Manage Inventory
            </Button>
          </>
        }
      />

      {/* ------------------------------ Stat cards --------------------------- */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          title="Total Items"
          value={formatNumber(metrics.totalItems)}
          icon={Package}
          change={`+${metrics.newThisMonth} this month`}
          changeType="positive"
          color="text-primary bg-primary/10"
        />
        <StatCard
          title="Low Stock"
          value={formatNumber(metrics.lowStock)}
          icon={AlertTriangle}
          change="At or below reorder level"
          changeType="negative"
          color="text-warning bg-warning/10"
        />
        <StatCard
          title="Out of Stock"
          value={formatNumber(metrics.outOfStock)}
          icon={PackageX}
          change="Requires restock"
          changeType="negative"
          color="text-destructive bg-destructive/10"
        />
        <StatCard
          title="Categories"
          value={formatNumber(categories.length)}
          icon={Tags}
          change={`${suppliers.length} suppliers`}
          changeType="neutral"
          color="text-blue-500 bg-blue-500/10"
        />
        <StatCard
          title="Total Value"
          value={formatCurrency(metrics.totalValue)}
          icon={DollarSign}
          change={`${formatNumber(metrics.totalUnits)} units in stock`}
          changeType="positive"
          color="text-success bg-success/10"
        />
      </div>

      {/* --------------------- Charts row (bar + pie) ------------------------ */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Items by Category</CardTitle>
            <CardDescription>
              Distribution of catalog items across product categories
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={categoryData}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgb(226 232 240)"
                />
                <XAxis
                  dataKey="name"
                  tick={AXIS_TICK_STYLE}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                  height={50}
                />
                <YAxis
                  tick={AXIS_TICK_STYLE}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: "rgb(148 163 184 / 0.08)" }}
                  content={<ChartTooltip />}
                />
                <Bar dataKey="count" name="Items" radius={[6, 6, 0, 0]}>
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Stock Status</CardTitle>
            <CardDescription>
              Active vs. inactive vs. discontinued items
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={2}
                  stroke="rgb(255 255 255)"
                  strokeWidth={2}
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* --------------------------- Stock movement -------------------------- */}
      <Card>
        <CardHeader>
          <CardTitle>Stock Movement</CardTitle>
          <CardDescription>
            Units moved over the last 7 days by transaction type
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={stockMovement}
              margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="rgb(226 232 240)"
              />
              <XAxis
                dataKey="label"
                tick={AXIS_TICK_STYLE}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={AXIS_TICK_STYLE}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<ChartTooltip />} />
              <Legend
                iconType="circle"
                wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
              />
              <Line
                type="monotone"
                dataKey="Stock In"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="Stock Out"
                stroke="#ef4444"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="Adjustments"
                stroke="#f59e0b"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* --------------- Recent transactions + low stock alerts ------------- */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Recent transactions */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div className="space-y-1.5">
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Latest inventory movements</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/transactions")}
            >
              View all
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {recentTransactions.length === 0 ? (
              <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
                No transactions recorded yet.
              </div>
            ) : (
              <Table containerClassName="overflow-x-auto">
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead className="text-right">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTransactions.map((t) => {
                    const meta = TRANSACTION_META[t.type];
                    const TxnIcon = meta.icon;
                    return (
                      <TableRow key={t.id}>
                        <TableCell className="font-medium">
                          {t.itemName}
                        </TableCell>
                        <TableCell>
                          <Badge variant={meta.variant}>
                            <TxnIcon className="h-3 w-3" />
                            {meta.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {t.type === "stock_out" ? "-" : "+"}
                          {formatNumber(t.quantity)}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {t.userName}
                        </TableCell>
                        <TableCell
                          className="text-right text-muted-foreground"
                          title={new Date(t.createdAt).toLocaleString()}
                        >
                          {timeAgo(t.createdAt)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Low stock alerts */}
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div className="space-y-1.5">
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-warning" />
                Stock Alerts
              </CardTitle>
              <CardDescription>Items at or below reorder level</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/inventory")}
            >
              Manage
            </Button>
          </CardHeader>
          <CardContent>
            {lowStockAlerts.length === 0 ? (
              <div className="flex h-40 flex-col items-center justify-center gap-2 text-center">
                <TrendingUp className="h-8 w-8 text-success" />
                <p className="text-sm font-medium text-foreground">
                  All stock levels healthy
                </p>
                <p className="text-xs text-muted-foreground">
                  No items require reordering right now.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {lowStockAlerts.map((item) => {
                  const category = categories.find(
                    (c) => c.id === item.categoryId
                  );
                  const isOut = item.quantity === 0;
                  const ratio =
                    item.reorderLevel > 0
                      ? Math.min(1, item.quantity / item.reorderLevel)
                      : 0;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => navigate(`/items/${item.id}`)}
                        className="group w-full rounded-lg border border-transparent p-2 text-left transition-colors hover:border-border hover:bg-muted/40"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            {category && (
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{ backgroundColor: category.color }}
                              />
                            )}
                            <span className="truncate text-sm font-medium text-foreground">
                              {item.name}
                            </span>
                          </div>
                          <Badge
                            variant={isOut ? "destructive" : "warning"}
                            className="shrink-0 tabular-nums"
                          >
                            {item.quantity} / {item.reorderLevel}
                          </Badge>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className={`h-full rounded-full ${
                              isOut ? "bg-destructive" : "bg-warning"
                            }`}
                            style={{ width: `${ratio * 100}%` }}
                          />
                        </div>
                        <p className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                          <span>{isOut ? "Out of stock" : "Low stock"}</span>
                          <span className="tabular-nums">
                            {formatNumber(item.quantity)} on hand
                          </span>
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
