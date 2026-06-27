import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  Plus,
  Search,
  Download,
  Upload,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  PackageX,
  X,
} from "lucide-react";
import { useDataStore } from "@/store/dataStore";
import { useAuthStore } from "@/store/authStore";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { formatCurrency, cn, downloadFile } from "@/lib/utils";
import type { Item, ItemStatus, SortConfig } from "@/types";

const PAGE_SIZES = [10, 25, 50];

function StockBadge({ item }: { item: Item }) {
  if (item.quantity === 0)
    return <Badge variant="destructive">Out of Stock</Badge>;
  if (item.quantity <= item.reorderLevel)
    return <Badge variant="warning">Low Stock ({item.quantity})</Badge>;
  return <Badge variant="success">{item.quantity} in stock</Badge>;
}

export default function ItemsPage() {
  const navigate = useNavigate();
  const { items, categories, suppliers, addItem, updateItem, deleteItems } = useDataStore();
  const currentUser = useAuthStore((s) => s.currentUser);
  const canDelete = currentUser?.role === "admin" || currentUser?.role === "manager";

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: "name", direction: "asc" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<Item | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string[]>([]);

  const filtered = useMemo(() => {
    let result = [...items];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.sku.toLowerCase().includes(q) ||
          i.barcode.includes(q) ||
          i.brand.toLowerCase().includes(q)
      );
    }
    if (categoryFilter !== "all")
      result = result.filter((i) => i.categoryId === categoryFilter);
    if (supplierFilter !== "all")
      result = result.filter((i) => i.supplierId === supplierFilter);
    if (statusFilter !== "all")
      result = result.filter((i) => i.status === statusFilter);
    if (stockFilter !== "all") {
      if (stockFilter === "out") result = result.filter((i) => i.quantity === 0);
      else if (stockFilter === "low")
        result = result.filter((i) => i.quantity > 0 && i.quantity <= i.reorderLevel);
      else if (stockFilter === "in")
        result = result.filter((i) => i.quantity > i.reorderLevel);
    }

    result.sort((a, b) => {
      const dir = sortConfig.direction === "asc" ? 1 : -1;
      let av: any, bv: any;
      if (sortConfig.key === "category") {
        av = categories.find((c) => c.id === a.categoryId)?.name || "";
        bv = categories.find((c) => c.id === b.categoryId)?.name || "";
      } else if (sortConfig.key === "price") {
        av = a.sellPrice;
        bv = b.sellPrice;
      } else {
        av = (a as any)[sortConfig.key];
        bv = (b as any)[sortConfig.key];
      }
      if (typeof av === "string") return av.localeCompare(bv) * dir;
      return ((av || 0) - (bv || 0)) * dir;
    });

    return result;
  }, [items, search, categoryFilter, supplierFilter, statusFilter, stockFilter, sortConfig, categories]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (key: string) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (paged.every((i) => selected.has(i.id))) {
      const next = new Set(selected);
      paged.forEach((i) => next.delete(i.id));
      setSelected(next);
    } else {
      const next = new Set(selected);
      paged.forEach((i) => next.add(i.id));
      setSelected(next);
    }
  };

  const openAdd = () => {
    setEditItem(null);
    setDialogOpen(true);
  };

  const openEdit = (item: Item) => {
    setEditItem(item);
    setDialogOpen(true);
  };

  const handleDelete = (ids: string[]) => {
    setDeleteTarget(ids);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    deleteItems(deleteTarget);
    setSelected(new Set());
  };

  const exportCSV = () => {
    const headers = ["Name", "SKU", "Barcode", "Category", "Brand", "Cost Price", "Sell Price", "Quantity", "Reorder Level", "Location", "Status"];
    const rows = filtered.map((i) => [
      i.name,
      i.sku,
      i.barcode,
      categories.find((c) => c.id === i.categoryId)?.name || "",
      i.brand,
      i.costPrice,
      i.sellPrice,
      i.quantity,
      i.reorderLevel,
      i.location,
      i.status,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    downloadFile(new Blob([csv], { type: "text/csv" }), "items.csv");
  };

  const SortHeader = ({ keyName, label, className }: { keyName: string; label: string; className?: string }) => (
    <TableHead className={className}>
      <button onClick={() => toggleSort(keyName)} className="flex items-center gap-1 hover:text-foreground">
        {label}
        {sortConfig.key === keyName ? (
          sortConfig.direction === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
        ) : (
          <ArrowUpDown className="h-3 w-3 opacity-40" />
        )}
      </button>
    </TableHead>
  );

  return (
    <div>
      <PageHeader
        title="Items"
        description={`${items.length} items in inventory`}
        icon={Package}
        actions={
          <>
            <Button variant="outline" onClick={exportCSV}>
              <Download className="h-4 w-4" /> Export
            </Button>
            <Button onClick={openAdd}>
              <Plus className="h-4 w-4" /> Add Item
            </Button>
          </>
        }
      />

      {/* Toolbar */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search name, SKU, barcode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={supplierFilter} onValueChange={setSupplierFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Supplier" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Suppliers</SelectItem>
              {suppliers.map((s) => (
                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="discontinued">Discontinued</SelectItem>
            </SelectContent>
          </Select>
          <Select value={stockFilter} onValueChange={setStockFilter}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Stock" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stock</SelectItem>
              <SelectItem value="in">In Stock</SelectItem>
              <SelectItem value="low">Low Stock</SelectItem>
              <SelectItem value="out">Out of Stock</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Bulk actions bar */}
      {selected.size > 0 && (
        <div className="mb-3 flex items-center gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-2">
          <span className="text-sm font-medium">{selected.size} selected</span>
          <div className="flex-1" />
          {canDelete && (
            <Button variant="destructive" size="sm" onClick={() => handleDelete([...selected])}>
              <Trash2 className="h-3.5 w-3.5" /> Delete Selected
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())}>
            <X className="h-3.5 w-3.5" /> Clear
          </Button>
        </div>
      )}

      {/* Table */}
      {paged.length === 0 ? (
        <EmptyState
          title="No items found"
          description="Try adjusting your filters or add a new item to get started."
          action={<Button onClick={openAdd}><Plus className="h-4 w-4" /> Add Item</Button>}
        />
      ) : (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-12">
                  <Checkbox
                    checked={paged.length > 0 && paged.every((i) => selected.has(i.id))}
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
                <SortHeader keyName="name" label="Item" />
                <SortHeader keyName="sku" label="SKU" />
                <SortHeader keyName="category" label="Category" />
                <SortHeader keyName="brand" label="Brand" />
                <SortHeader keyName="quantity" label="Stock" />
                <SortHeader keyName="price" label="Price" />
                <TableHead>Status</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((item) => {
                const cat = categories.find((c) => c.id === item.categoryId);
                return (
                  <TableRow key={item.id} className="cursor-pointer" onClick={() => navigate(`/items/${item.id}`)}>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Checkbox checked={selected.has(item.id)} onCheckedChange={() => toggleSelect(item.id)} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-xs font-semibold text-muted-foreground">
                          {item.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-xs text-muted-foreground">{item.brand}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{item.sku}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cat?.color }} />
                        {cat?.name || "—"}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{item.brand}</TableCell>
                    <TableCell><StockBadge item={item} /></TableCell>
                    <TableCell className="font-medium">{formatCurrency(item.sellPrice)}</TableCell>
                    <TableCell>
                      <Badge
                        variant={item.status === "active" ? "success" : item.status === "inactive" ? "secondary" : "destructive"}
                      >
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => navigate(`/items/${item.id}`)}>
                            <Eye className="h-4 w-4" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openEdit(item)}>
                            <Edit className="h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          {canDelete && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive" onClick={() => handleDelete([item.id])}>
                                <Trash2 className="h-4 w-4" /> Delete
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {/* Pagination */}
          <div className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Rows per page:</span>
              <Select value={String(pageSize)} onValueChange={(v) => { setPageSize(Number(v)); setPage(1); }}>
                <SelectTrigger className="h-8 w-[70px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_SIZES.map((s) => (
                    <SelectItem key={s} value={String(s)}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="ml-2">
                {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of {filtered.length}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>
                Previous
              </Button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const p = i + 1;
                return (
                  <Button
                    key={p}
                    variant={p === page ? "default" : "outline"}
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </Button>
                );
              })}
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                Next
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Dialog */}
      <ItemFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        item={editItem}
        onSave={(data) => {
          if (editItem) {
            updateItem(editItem.id, data);
          } else {
            addItem(data as Omit<Item, "id" | "createdAt" | "updatedAt">);
          }
          setDialogOpen(false);
        }}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={confirmDelete}
        title={`Delete ${deleteTarget.length > 1 ? `${deleteTarget.length} items` : "item"}?`}
        description="This action cannot be undone. The item(s) will be permanently removed."
        confirmLabel="Delete"
        variant="destructive"
      />
    </div>
  );
}

// Inline form dialog component
function ItemFormDialog({
  open,
  onOpenChange,
  item,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  item: Item | null;
  onSave: (data: Partial<Item>) => void;
}) {
  const { categories, suppliers } = useDataStore();
  const [form, setForm] = useState<Partial<Item>>(item || {});

  // Reset form when dialog opens
  useMemo(() => {
    if (open) setForm(item || {});
  }, [open, item]);

  const set = (key: keyof Item, value: any) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = () => {
    onSave({
      ...form,
      costPrice: Number(form.costPrice) || 0,
      sellPrice: Number(form.sellPrice) || 0,
      quantity: Number(form.quantity) || 0,
      reorderLevel: Number(form.reorderLevel) || 10,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{item ? "Edit Item" : "Add New Item"}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Label>Item Name *</Label>
            <Input value={form.name || ""} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Wireless Headphones" />
          </div>
          <div>
            <Label>SKU *</Label>
            <Input value={form.sku || ""} onChange={(e) => set("sku", e.target.value)} placeholder="ELE-0012" />
          </div>
          <div>
            <Label>Barcode</Label>
            <Input value={form.barcode || ""} onChange={(e) => set("barcode", e.target.value)} placeholder="0000000000000" />
          </div>
          <div>
            <Label>Category *</Label>
            <Select value={form.categoryId || ""} onValueChange={(v) => set("categoryId", v)}>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Brand</Label>
            <Input value={form.brand || ""} onChange={(e) => set("brand", e.target.value)} placeholder="Brand name" />
          </div>
          <div>
            <Label>Cost Price</Label>
            <Input type="number" step="0.01" value={form.costPrice ?? ""} onChange={(e) => set("costPrice", e.target.value)} placeholder="0.00" />
          </div>
          <div>
            <Label>Sell Price</Label>
            <Input type="number" step="0.01" value={form.sellPrice ?? ""} onChange={(e) => set("sellPrice", e.target.value)} placeholder="0.00" />
          </div>
          <div>
            <Label>Quantity</Label>
            <Input type="number" value={form.quantity ?? ""} onChange={(e) => set("quantity", e.target.value)} placeholder="0" />
          </div>
          <div>
            <Label>Reorder Level</Label>
            <Input type="number" value={form.reorderLevel ?? ""} onChange={(e) => set("reorderLevel", e.target.value)} placeholder="10" />
          </div>
          <div>
            <Label>Supplier</Label>
            <Select value={form.supplierId || ""} onValueChange={(v) => set("supplierId", v)}>
              <SelectTrigger><SelectValue placeholder="Select supplier" /></SelectTrigger>
              <SelectContent>
                {suppliers.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Location</Label>
            <Input value={form.location || ""} onChange={(e) => set("location", e.target.value)} placeholder="Warehouse A" />
          </div>
          <div>
            <Label>Status</Label>
            <Select value={form.status || "active"} onValueChange={(v) => set("status", v as ItemStatus)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="discontinued">Discontinued</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="col-span-2">
            <Label>Description</Label>
            <Textarea value={form.description || ""} onChange={(e) => set("description", e.target.value)} placeholder="Optional description..." rows={2} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave}>{item ? "Save Changes" : "Add Item"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
