import { useState, useMemo } from "react";
import {
  FileBarChart,
  Download,
  TrendingUp,
  Package,
  AlertTriangle,
  DollarSign,
  Boxes,
} from "lucide-react";
import { useDataStore } from "@/store/dataStore";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart,
  Bar,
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
import { formatCurrency, formatNumber, downloadFile } from "@/lib/utils";

export default function ReportsPage() {
  const { items, categories, suppliers, transactions, settings } = useDataStore();
  const [reportType, setReportType] = useState("inventory");

  const stats = useMemo(() => {
    const totalValue = items.reduce((s, i) => s + i.sellPrice * i.quantity, 0);
    const totalCost = items.reduce((s, i) => s + i.costPrice * i.quantity, 0);
    const lowStock = items.filter((i) => i.quantity > 0 && i.quantity <= i.reorderLevel);
    const outStock = items.filter((i) => i.quantity === 0);
    return { totalValue, totalCost, potentialProfit: totalValue - totalCost, lowStock, outStock };
  }, [items]);

  const categoryData = useMemo(() =>
    categories.map((c) => ({
      name: c.name,
      items: items.filter((i) => i.categoryId === c.id).length,
      value: items.filter((i) => i.categoryId === c.id).reduce((s, i) => s + i.sellPrice * i.quantity, 0),
      color: c.color,
    })).sort((a, b) => b.items - a.items),
  [items, categories]);

  const supplierData = useMemo(() =>
    suppliers.map((s) => ({
      name: s.name,
      items: items.filter((i) => i.supplierId === s.id).length,
    })).sort((a, b) => b.items - a.items),
  [items, suppliers]);

  const exportReport = () => {
    let csv = "";
    if (reportType === "inventory") {
      csv = "Name,SKU,Category,Brand,Quantity,Cost Price,Sell Price,Total Value,Status\n";
      items.forEach((i) => {
        const cat = categories.find((c) => c.id === i.categoryId)?.name || "";
        csv += `"${i.name}","${i.sku}","${cat}","${i.brand}",${i.quantity},${i.costPrice},${i.sellPrice},${(i.sellPrice * i.quantity).toFixed(2)},${i.status}\n`;
      });
    } else if (reportType === "stock_alert") {
      csv = "Name,SKU,Quantity,Reorder Level,Status\n";
      [...stats.lowStock, ...stats.outStock].forEach((i) => {
        csv += `"${i.name}","${i.sku}",${i.quantity},${i.reorderLevel},${i.quantity === 0 ? "Out of Stock" : "Low Stock"}\n`;
      });
    } else {
      csv = "Date,Item,Type,Quantity,Balance,User\n";
      transactions.forEach((t) => {
        csv += `"${t.createdAt}","${t.itemName}","${t.type}",${t.quantity},${t.balanceAfter},"${t.userName}"\n`;
      });
    }
    downloadFile(new Blob([csv], { type: "text/csv" }), `report_${reportType}_${Date.now()}.csv`);
  };

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        description="Insights into your inventory performance"
        icon={FileBarChart}
        actions={
          <>
            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="inventory">Inventory Report</SelectItem>
                <SelectItem value="stock_alert">Stock Alert Report</SelectItem>
                <SelectItem value="transactions">Transaction Report</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={exportReport}>
              <Download className="h-4 w-4" /> Export Report
            </Button>
          </>
        }
      />

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Inventory Value" value={formatCurrency(stats.totalValue, settings.currency)} icon={DollarSign} color="text-success bg-success/10" change="Based on sell price" />
        <StatCard title="Total Cost" value={formatCurrency(stats.totalCost, settings.currency)} icon={Boxes} color="text-blue-500 bg-blue-500/10" change="Based on cost price" />
        <StatCard title="Potential Profit" value={formatCurrency(stats.potentialProfit, settings.currency)} icon={TrendingUp} color="text-primary bg-primary/10" change={`${stats.totalValue > 0 ? ((stats.potentialProfit / stats.totalValue) * 100).toFixed(1) : 0}% margin`} changeType="positive" />
        <StatCard title="Stock Alerts" value={stats.lowStock.length + stats.outStock.length} icon={AlertTriangle} color="text-warning bg-warning/10" change={`${stats.outStock.length} out, ${stats.lowStock.length} low`} changeType="negative" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Category breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Items by Category</CardTitle>
            <CardDescription>Value distribution across categories</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="items" radius={[4, 4, 0, 0]}>
                  {categoryData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Value pie chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Value Distribution</CardTitle>
            <CardDescription>Inventory value by category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={categoryData.filter((d) => d.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={50}
                  paddingAngle={2}
                >
                  {categoryData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => formatCurrency(val, settings.currency)}
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Supplier breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Items by Supplier</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={supplierData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="items" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Low stock report */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Stock Alerts</CardTitle>
            <CardDescription>{stats.lowStock.length + stats.outStock.length} items need attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-[250px] space-y-2 overflow-y-auto">
              {[...stats.outStock, ...stats.lowStock].slice(0, 12).map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border p-2.5">
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">SKU: {item.sku}</p>
                  </div>
                  <Badge variant={item.quantity === 0 ? "destructive" : "warning"}>
                    {item.quantity === 0 ? "Out" : `${item.quantity} left`}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
