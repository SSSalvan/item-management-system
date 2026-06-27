import { useState } from "react";
import { Truck, Plus, Edit, Trash2, Mail, Phone, MapPin, User } from "lucide-react";
import { useDataStore } from "@/store/dataStore";
import { useAuthStore } from "@/store/authStore";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import type { Supplier } from "@/types";

export default function SuppliersPage() {
  const { suppliers, items, addSupplier, updateSupplier, deleteSupplier } = useDataStore();
  const currentUser = useAuthStore((s) => s.currentUser);
  const canManage = currentUser?.role === "admin" || currentUser?.role === "manager";

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editSup, setEditSup] = useState<Supplier | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    contactPerson: "",
  });

  const itemCount = (supId: string) => items.filter((i) => i.supplierId === supId).length;

  const openAdd = () => {
    setEditSup(null);
    setForm({ name: "", email: "", phone: "", address: "", contactPerson: "" });
    setDialogOpen(true);
  };

  const openEdit = (sup: Supplier) => {
    setEditSup(sup);
    setForm({ name: sup.name, email: sup.email, phone: sup.phone, address: sup.address, contactPerson: sup.contactPerson });
    setDialogOpen(true);
  };

  const save = () => {
    if (!form.name) return;
    if (editSup) updateSupplier(editSup.id, form);
    else addSupplier(form);
    setDialogOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Suppliers"
        description={`${suppliers.length} suppliers`}
        icon={Truck}
        actions={canManage && <Button onClick={openAdd}><Plus className="h-4 w-4" /> Add Supplier</Button>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {suppliers.map((sup) => (
          <Card key={sup.id} className="group transition-shadow hover:shadow-md">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold">{sup.name}</p>
                    <p className="text-xs text-muted-foreground">{itemCount(sup.id)} items supplied</p>
                  </div>
                </div>
                {canManage && (
                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(sup)}>
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteId(sup.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>
              <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><User className="h-3.5 w-3.5" /> {sup.contactPerson}</p>
                <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> {sup.email}</p>
                <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> {sup.phone}</p>
                <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {sup.address}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editSup ? "Edit Supplier" : "New Supplier"}</DialogTitle></DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Company Name *</Label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <Label>Contact Person</Label>
              <Input value={form.contactPerson} onChange={(e) => setForm((f) => ({ ...f, contactPerson: e.target.value }))} />
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            </div>
            <div className="col-span-2">
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="col-span-2">
              <Label>Address</Label>
              <Input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={save}>{editSup ? "Save" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(v) => !v && setDeleteId(null)}
        onConfirm={() => deleteId && deleteSupplier(deleteId)}
        title="Delete supplier?"
        description="This will not affect existing items."
        variant="destructive"
        confirmLabel="Delete"
      />
    </div>
  );
}
