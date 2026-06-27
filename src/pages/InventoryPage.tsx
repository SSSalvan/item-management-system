import { useState } from "react";
import {
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Search,
  Package,
} from "lucide-react";
import { useDataStore } from "@/store/dataStore";
import { useAuthStore } from "@/store/authStore";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TransactionType } from "@/types";

export default function InventoryPage() {
  const { items, categories, stockOperation, transactions } = useDataStore();
  const currentUser = useAuthStore((s) => s.currentUser);
  const [selectedItemId, setSelectedItemId] = useState("");
  const [operation, setOperation] = useState<TransactionType>("stock_in");
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [search, setSearch] = useState("");

  const selectedItem = items.find((i) => i.id === selectedItemId);
  const recentTxns = transactions.slice(0, 8);

  const filteredItems = search
    ? items.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()) || i.sku.toLowerCase().includes(search.toLowerCase()))
    : items;

  const handleSubmit = () => {
    if (!selectedItemId || quantity <= 0) return;
    stockOperation(selectedItemId, operation, quantity, note, currentUser!);
    setNote("");
    setQuantity(1);
  };

  const ops: { type: TransactionType; label: string; icon: any; variant: string }[] = [
    { type: "stock_in", label: "Stock In", icon: TrendingUp, variant: "success" },
    { type: "stock_out", label: "Stock Out", icon: TrendingDown, variant: "destructive" },
    { type: "adjustment", label: "Adjustment", icon: RefreshCw, variant: "warning" },
  ];

  return (
    <div>
      <PageHeader
        title="Stock Control"
        description="Manage stock movements and adjustments"
        icon={ArrowLeftRight}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">New Stock Operation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Operation type */}
              <div>
                <Label>Operation Type</Label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {ops.map((op) => {
                    const Icon = op.icon;
                    return (
                      <button
                        key={op.type}
                        onClick={() => setOperation(op.type)}
                        className={`flex flex-col items-center gap-2 rounded-lg border-2 p-3 transition-colors ${
                          operation === op.type
                            ? op.variant === "success"
                              ? "border-success bg-success/5 text-success"
                              : op.variant === "destructive"
                              ? "border-destructive bg-destructive/5 text-destructive"
                              : "border-warning bg-warning/5 text-warning"
                            : "border-border hover:border-muted-foreground/40"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        <span className="text-xs font-medium">{op.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Item selector */}
              <div>
                <Label>Select Item</Label>
                <div className="relative mt-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search items..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="mb-2 pl-9"
                  />
                </div>
                <Select value={selectedItemId} onValueChange={(v) => { setSelectedItemId(v); setSearch(""); }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose an item..." />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredItems.map((i) => {
                      const cat = categories.find((c) => c.id === i.categoryId);
                      return (
                        <SelectItem key={i.id} value={i.id}>
                          {i.name} — {i.sku} ({i.quantity} in stock)
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {selectedItem && (
                <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Package className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{selectedItem.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Current stock: <span className="font-semibold">{selectedItem.quantity}</span>
                      {" · "}Reorder at: {selectedItem.reorderLevel}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>
                    {operation === "adjustment" ? "Adjustment Amount (+/-)" : "Quantity"}
                  </Label>
                  <Input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    min={1}
                  />
                </div>
                <div>
                  <Label>Preview</Label>
                  <div className="flex h-9 items-center rounded-md border bg-muted/30 px-3 text-sm">
                    {selectedItem ? (
                      <span>
                        {selectedItem.quantity}
                        {operation === "stock_in" && ` → ${selectedItem.quantity + quantity}`}
                        {operation === "stock_out" && ` → ${Math.max(0, selectedItem.quantity - quantity)}`}
                        {operation === "adjustment" && ` → ${Math.max(0, selectedItem.quantity + quantity)}`}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <Label>Note (optional)</Label>
                <Textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add a note for this transaction..."
                  rows={2}
                />
              </div>

              <Button onClick={handleSubmit} disabled={!selectedItemId} className="w-full">
                Confirm {operation === "stock_in" ? "Stock In" : operation === "stock_out" ? "Stock Out" : "Adjustment"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent activity */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent Operations</CardTitle>
            </CardHeader>
            <CardContent>
              {recentTxns.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">No operations yet</p>
              ) : (
                <div className="space-y-3">
                  {recentTxns.map((t) => (
                    <div key={t.id} className="flex items-start gap-3 border-b pb-3 last:border-0 last:pb-0">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          t.type === "stock_in"
                            ? "bg-success/10 text-success"
                            : t.type === "stock_out"
                            ? "bg-destructive/10 text-destructive"
                            : "bg-warning/10 text-warning"
                        }`}
                      >
                        {t.type === "stock_in" ? (
                          <TrendingUp className="h-4 w-4" />
                        ) : t.type === "stock_out" ? (
                          <TrendingDown className="h-4 w-4" />
                        ) : (
                          <RefreshCw className="h-4 w-4" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{t.itemName}</p>
                        <p className="text-xs text-muted-foreground">
                          {t.quantity > 0 ? "+" : ""}{t.quantity} units · Balance: {t.balanceAfter}
                        </p>
                        <p className="text-[10px] text-muted-foreground">{t.userName}</p>
                      </div>
                      <Badge variant={t.type === "stock_in" ? "success" : t.type === "stock_out" ? "destructive" : "warning"}>
                        {t.type.replace("_", " ")}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
