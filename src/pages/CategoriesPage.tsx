import { useState } from "react";
import { FolderTree, Plus, Edit, Trash2, Package } from "lucide-react";
import { useDataStore } from "@/store/dataStore";
import { useAuthStore } from "@/store/authStore";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Category } from "@/types";

const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ec4899", "#06b6d4", "#ef4444", "#6366f1", "#14b8a6", "#f97316"];

export default function CategoriesPage() {
  const { categories, items, addCategory, updateCategory, deleteCategory } = useDataStore();
  const currentUser = useAuthStore((s) => s.currentUser);
  const canManage = currentUser?.role === "admin" || currentUser?.role === "manager";

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editCat, setEditCat] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: "", description: "", color: COLORS[0] });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const itemCount = (catId: string) => items.filter((i) => i.categoryId === catId).length;

  const openAdd = () => {
    setEditCat(null);
    setForm({ name: "", description: "", color: COLORS[Math.floor(Math.random() * COLORS.length)] });
    setDialogOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditCat(cat);
    setForm({ name: cat.name, description: cat.description || "", color: cat.color });
    setDialogOpen(true);
  };

  const save = () => {
    if (!form.name) return;
    if (editCat) {
      updateCategory(editCat.id, form);
    } else {
      addCategory(form);
    }
    setDialogOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Categories"
        description={`${categories.length} categories`}
        icon={FolderTree}
        actions={canManage && <Button onClick={openAdd}><Plus className="h-4 w-4" /> Add Category</Button>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {categories.map((cat) => (
          <Card key={cat.id} className="group relative transition-shadow hover:shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg text-white text-sm font-bold" style={{ backgroundColor: cat.color }}>
                    {cat.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold">{cat.name}</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Package className="h-3 w-3" /> {itemCount(cat.id)} items
                    </p>
                  </div>
                </div>
                {canManage && (
                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(cat)}>
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteId(cat.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>
              {cat.description && <p className="mt-3 text-sm text-muted-foreground">{cat.description}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editCat ? "Edit Category" : "New Category"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Category name" />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Optional description" rows={2} />
            </div>
            <div>
              <Label>Color</Label>
              <div className="flex flex-wrap gap-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setForm((f) => ({ ...f, color: c }))}
                    className={`h-8 w-8 rounded-full border-2 transition-transform ${form.color === c ? "scale-110 border-foreground" : "border-transparent"}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={save}>{editCat ? "Save" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(v) => !v && setDeleteId(null)}
        onConfirm={() => deleteId && deleteCategory(deleteId)}
        title="Delete category?"
        description="Items in this category will remain but lose their category reference."
        variant="destructive"
        confirmLabel="Delete"
      />
    </div>
  );
}
