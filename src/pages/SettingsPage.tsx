import { useState } from "react";
import { Settings as SettingsIcon, Building2, Palette, DollarSign, Database, Save, Moon, Sun } from "lucide-react";
import { useDataStore } from "@/store/dataStore";
import { useAuthStore } from "@/store/authStore";
import { useUIStore } from "@/store/uiStore";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";

const CURRENCIES = [
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan" },
  { code: "IDR", symbol: "Rp", name: "Indonesian Rupiah" },
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
];

export default function SettingsPage() {
  const { settings, updateSettings } = useDataStore();
  const currentUser = useAuthStore((s) => s.currentUser);
  const { theme, setTheme } = useUIStore();
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  const canAccess = currentUser?.role === "admin" || currentUser?.role === "manager";
  if (!canAccess) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <SettingsIcon className="h-12 w-12 text-muted-foreground" />
        <p className="mt-4 text-lg font-semibold">Access Denied</p>
        <p className="mt-1 text-sm text-muted-foreground">You need manager or admin privileges.</p>
      </div>
    );
  }

  const handleSave = () => {
    updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <PageHeader title="Settings" description="Configure your inventory system" icon={SettingsIcon} />

      <Tabs defaultValue="company">
        <TabsList>
          <TabsTrigger value="company">Company</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="currency">Currency</TabsTrigger>
          <TabsTrigger value="data">Data</TabsTrigger>
        </TabsList>

        {/* Company */}
        <TabsContent value="company">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Building2 className="h-4 w-4" /> Company Information</CardTitle>
              <CardDescription>This appears on reports and invoices</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label>Company Name</Label>
                  <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
                </div>
                <div className="col-span-2">
                  <Label>Address</Label>
                  <Textarea value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} rows={2} />
                </div>
                <div>
                  <Label>Tax Rate (%)</Label>
                  <Input type="number" step="0.1" value={form.taxRate} onChange={(e) => setForm((f) => ({ ...f, taxRate: Number(e.target.value) }))} />
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSave}>
                <Save className="h-4 w-4" /> {saved ? "Saved!" : "Save Changes"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Appearance */}
        <TabsContent value="appearance">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Palette className="h-4 w-4" /> Appearance</CardTitle>
              <CardDescription>Customize how the app looks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="flex items-center gap-3">
                  {theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                  <div>
                    <p className="font-medium">Dark Mode</p>
                    <p className="text-xs text-muted-foreground">Toggle between light and dark theme</p>
                  </div>
                </div>
                <Switch checked={theme === "dark"} onCheckedChange={(v) => setTheme(v ? "dark" : "light")} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Currency */}
        <TabsContent value="currency">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><DollarSign className="h-4 w-4" /> Currency Settings</CardTitle>
              <CardDescription>Set the default currency for prices and reports</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Currency</Label>
                <Select
                  value={form.currency}
                  onValueChange={(v) => {
                    const c = CURRENCIES.find((c) => c.code === v)!;
                    setForm((f) => ({ ...f, currency: v, currencySymbol: c.symbol }));
                  }}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((c) => (
                      <SelectItem key={c.code} value={c.code}>{c.symbol} {c.name} ({c.code})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="rounded-lg bg-muted/50 p-4">
                <p className="text-xs text-muted-foreground">Preview</p>
                <p className="mt-1 text-lg font-bold">{form.currencySymbol}1,234.56</p>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSave}><Save className="h-4 w-4" /> Save</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Data */}
        <TabsContent value="data">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><Database className="h-4 w-4" /> Data Management</CardTitle>
              <CardDescription>Backup and reset your data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div>
                  <p className="font-medium">Export All Data</p>
                  <p className="text-xs text-muted-foreground">Download a JSON backup of all inventory data</p>
                </div>
                <Button variant="outline" onClick={() => {
                  const data = JSON.stringify({ items: useDataStore.getState().items, categories: useDataStore.getState().categories, suppliers: useDataStore.getState().suppliers, transactions: useDataStore.getState().transactions }, null, 2);
                  const blob = new Blob([data], { type: "application/json" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `stockflow_backup_${Date.now()}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}>Export</Button>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-destructive/20 p-4">
                <div>
                  <p className="font-medium text-destructive">Reset All Data</p>
                  <p className="text-xs text-muted-foreground">Clear all data and restore demo content</p>
                </div>
                <Button
                  variant="destructive"
                  onClick={() => {
                    localStorage.removeItem("stockflow-data");
                    localStorage.removeItem("stockflow-auth");
                    window.location.reload();
                  }}
                >Reset</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
