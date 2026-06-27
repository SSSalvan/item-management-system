import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Edit,
  Trash2,
  MapPin,
  Tag,
  Building2,
  AlertTriangle,
} from "lucide-react";
import { useDataStore } from "@/store/dataStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { formatCurrency, formatDateTime, timeAgo } from "@/lib/utils";

export default function ItemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items, categories, suppliers, transactions } = useDataStore();

  const item = items.find((i) => i.id === id);
  if (!item) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Package className="h-12 w-12 text-muted-foreground" />
        <p className="mt-4 text-lg font-semibold">Item not found</p>
        <Button className="mt-4" onClick={() => navigate("/items")}>Back to Items</Button>
      </div>
    );
  }

  const category = categories.find((c) => c.id === item.categoryId);
  const supplier = suppliers.find((s) => s.id === item.supplierId);
  const itemTxns = transactions.filter((t) => t.itemId === item.id);
  const margin = ((item.sellPrice - item.costPrice) / item.sellPrice) * 100;
  const isLow = item.quantity <= item.reorderLevel && item.quantity > 0;
  const isOut = item.quantity === 0;

  return (
    <div>
      <Button variant="ghost" size="sm" onClick={() => navigate("/items")} className="mb-4">
        <ArrowLeft className="h-4 w-4" /> Back to Items
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-primary/10 text-2xl font-bold text-primary">
                  {item.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h1 className="text-2xl font-bold">{item.name}</h1>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="font-mono">{item.sku}</Badge>
                        <Badge variant={item.status === "active" ? "success" : item.status === "inactive" ? "secondary" : "destructive"}>
                          {item.status}
                        </Badge>
                        {isOut && <Badge variant="destructive">Out of Stock</Badge>}
                        {isLow && <Badge variant="warning">Low Stock</Badge>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" onClick={() => navigate("/items")}>
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {item.description && (
                    <p className="mt-3 text-sm text-muted-foreground">{item.description}</p>
                  )}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">Cost Price</p>
                  <p className="mt-1 text-lg font-bold">{formatCurrency(item.costPrice)}</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">Sell Price</p>
                  <p className="mt-1 text-lg font-bold">{formatCurrency(item.sellPrice)}</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">Margin</p>
                  <p className="mt-1 text-lg font-bold text-success">{margin.toFixed(1)}%</p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">In Stock</p>
                  <p className={`mt-1 text-lg font-bold ${isOut ? "text-destructive" : isLow ? "text-warning" : ""}`}>
                    {item.quantity}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Transaction history */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Transaction History</CardTitle>
            </CardHeader>
            <CardContent>
              {itemTxns.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">No transactions yet</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Balance</TableHead>
                      <TableHead>Note</TableHead>
                      <TableHead>By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {itemTxns.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="text-xs text-muted-foreground">{formatDateTime(t.createdAt)}</TableCell>
                        <TableCell>
                          <Badge variant={t.type === "stock_in" ? "success" : t.type === "stock_out" ? "destructive" : "warning"}>
                            {t.type.replace("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className={t.quantity >= 0 ? "text-success" : "text-destructive"}>
                          {t.quantity > 0 ? "+" : ""}{t.quantity}
                        </TableCell>
                        <TableCell>{t.balanceAfter}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{t.note || "—"}</TableCell>
                        <TableCell className="text-sm">{t.userName}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Details</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground"><Tag className="h-4 w-4" /> Category</span>
                <span className="flex items-center gap-2 font-medium">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: category?.color }} />
                  {category?.name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground"><Package className="h-4 w-4" /> Brand</span>
                <span className="font-medium">{item.brand}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground"><Building2 className="h-4 w-4" /> Supplier</span>
                <span className="font-medium">{supplier?.name || "—"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground"><MapPin className="h-4 w-4" /> Location</span>
                <span className="font-medium">{item.location}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Barcode</span>
                <span className="font-mono text-xs">{item.barcode}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Reorder Level</span>
                <span className="font-medium">{item.reorderLevel}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Created</span>
                <span className="font-medium">{timeAgo(item.createdAt)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Updated</span>
                <span className="font-medium">{timeAgo(item.updatedAt)}</span>
              </div>
            </CardContent>
          </Card>

          {(isLow || isOut) && (
            <Card className="border-warning/30 bg-warning/5">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-warning shrink-0" />
                  <div>
                    <p className="font-medium text-warning">
                      {isOut ? "Out of Stock" : "Low Stock Alert"}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {isOut
                        ? "This item is currently out of stock. Consider restocking."
                        : `Only ${item.quantity} units left (reorder at ${item.reorderLevel}).`}
                    </p>
                    <Button size="sm" className="mt-3" onClick={() => navigate("/inventory")}>
                      <TrendingUp className="h-4 w-4" /> Restock
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
