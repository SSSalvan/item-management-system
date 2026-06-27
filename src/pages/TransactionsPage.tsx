import { useState, useMemo } from "react";
import { Receipt, Search, TrendingUp, TrendingDown, RefreshCw, Download } from "lucide-react";
import { useDataStore } from "@/store/dataStore";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDateTime, downloadFile } from "@/lib/utils";
import type { TransactionType } from "@/types";

export default function TransactionsPage() {
  const { transactions } = useDataStore();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const filtered = useMemo(() => {
    let result = [...transactions];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) => t.itemName.toLowerCase().includes(q) || t.userName.toLowerCase().includes(q) || (t.note || "").toLowerCase().includes(q)
      );
    }
    if (typeFilter !== "all") result = result.filter((t) => t.type === typeFilter);
    return result;
  }, [transactions, search, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const exportCSV = () => {
    const headers = ["Date", "Item", "Type", "Quantity", "Balance", "Note", "User"];
    const rows = filtered.map((t) => [
      formatDateTime(t.createdAt),
      t.itemName,
      t.type,
      t.quantity,
      t.balanceAfter,
      t.note || "",
      t.userName,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    downloadFile(new Blob([csv], { type: "text/csv" }), "transactions.csv");
  };

  const typeIcon = (type: TransactionType) => {
    if (type === "stock_in") return <TrendingUp className="h-4 w-4 text-success" />;
    if (type === "stock_out") return <TrendingDown className="h-4 w-4 text-destructive" />;
    return <RefreshCw className="h-4 w-4 text-warning" />;
  };

  return (
    <div>
      <PageHeader
        title="Transactions"
        description={`${transactions.length} total transactions`}
        icon={Receipt}
        actions={
          <Button variant="outline" onClick={exportCSV}>
            <Download className="h-4 w-4" /> Export
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search transactions..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="stock_in">Stock In</SelectItem>
            <SelectItem value="stock_out">Stock Out</SelectItem>
            <SelectItem value="adjustment">Adjustment</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {paged.length === 0 ? (
        <EmptyState title="No transactions" description="Stock movements will appear here." />
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Date</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Balance After</TableHead>
                <TableHead>Note</TableHead>
                <TableHead>By</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(t.createdAt)}</TableCell>
                  <TableCell className="font-medium">{t.itemName}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {typeIcon(t.type)}
                      <Badge variant={t.type === "stock_in" ? "success" : t.type === "stock_out" ? "destructive" : "warning"}>
                        {t.type.replace("_", " ")}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className={t.quantity >= 0 ? "text-success font-medium" : "text-destructive font-medium"}>
                    {t.quantity > 0 ? "+" : ""}{t.quantity}
                  </TableCell>
                  <TableCell>{t.balanceAfter}</TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-xs truncate">{t.note || "—"}</TableCell>
                  <TableCell className="text-sm">{t.userName}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="flex items-center justify-between border-t px-4 py-3 text-sm text-muted-foreground">
            <span>
              {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of {filtered.length}
            </span>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
