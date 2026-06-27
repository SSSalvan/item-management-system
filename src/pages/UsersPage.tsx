import { Users as UsersIcon, Shield, ShieldCheck, ShieldAlert } from "lucide-react";
import { useDataStore } from "@/store/dataStore";
import { useAuthStore } from "@/store/authStore";
import { PageHeader } from "@/components/common/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { formatDate } from "@/lib/utils";
import type { UserRole } from "@/types";

const roleConfig: Record<UserRole, { label: string; icon: any; variant: string; permissions: string }> = {
  admin: {
    label: "Administrator",
    icon: ShieldCheck,
    variant: "success",
    permissions: "Full access — manage items, users, settings, and all operations",
  },
  manager: {
    label: "Manager",
    icon: Shield,
    variant: "info",
    permissions: "Manage items, categories, suppliers, stock operations, and reports",
  },
  staff: {
    label: "Staff",
    icon: ShieldAlert,
    variant: "warning",
    permissions: "View items, process stock in/out, view transactions",
  },
};

export default function UsersPage() {
  const { users } = useDataStore();
  const currentUser = useAuthStore((s) => s.currentUser);

  // RBAC: only admin can access
  if (currentUser?.role !== "admin") {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <ShieldAlert className="h-12 w-12 text-muted-foreground" />
        <p className="mt-4 text-lg font-semibold">Access Denied</p>
        <p className="mt-1 text-sm text-muted-foreground">You need administrator privileges to view this page.</p>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Users" description={`${users.length} team members`} icon={UsersIcon} />

      {/* Role overview cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {(Object.keys(roleConfig) as UserRole[]).map((role) => {
          const cfg = roleConfig[role];
          const Icon = cfg.icon;
          const count = users.filter((u) => u.role === role).length;
          return (
            <Card key={role}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-${cfg.variant === "info" ? "blue-500" : cfg.variant}/10`}>
                    <Icon className={`h-5 w-5 text-${cfg.variant === "info" ? "blue-500" : cfg.variant}`} />
                  </div>
                  <div>
                    <p className="font-semibold">{cfg.label}</p>
                    <p className="text-xs text-muted-foreground">{count} {count === 1 ? "user" : "users"}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">{cfg.permissions}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => {
              const cfg = roleConfig[u.role as UserRole];
              return (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar><AvatarFallback>{u.name.charAt(0)}</AvatarFallback></Avatar>
                      <div>
                        <p className="font-medium">{u.name} {u.id === currentUser?.id && <span className="text-xs text-muted-foreground">(you)</span>}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={cfg.variant as any}>{cfg.label}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(u.createdAt)}</TableCell>
                  <TableCell><Badge variant="success">Active</Badge></TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
