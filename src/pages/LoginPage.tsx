import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Boxes, Mail, Lock, ArrowRight } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState("admin@stockflow.io");
  const [password, setPassword] = useState("demo");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login(email, password);
    navigate("/");
  };

  const quickLogin = (userEmail: string) => {
    login(userEmail, "demo");
    navigate("/");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/10 p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/20">
            <Boxes className="h-8 w-8 text-primary-foreground" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight">StockFlow</h1>
            <p className="text-sm text-muted-foreground">Enterprise Item Management System</p>
          </div>
        </div>

        <Card className="shadow-xl">
          <CardContent className="pt-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label>Email</Label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9"
                    placeholder="you@company.com"
                    required
                  />
                </div>
              </div>
              <div>
                <Label>Password</Label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9"
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                Sign In <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {/* Demo accounts */}
            <div className="mt-6 border-t pt-4">
              <p className="mb-2 text-center text-xs font-medium text-muted-foreground">Quick demo login</p>
              <div className="flex flex-wrap justify-center gap-2">
                <button onClick={() => quickLogin("admin@stockflow.io")} className="transition-transform hover:scale-105">
                  <Badge variant="success">Admin</Badge>
                </button>
                <button onClick={() => quickLogin("sarah@stockflow.io")} className="transition-transform hover:scale-105">
                  <Badge variant="info">Manager</Badge>
                </button>
                <button onClick={() => quickLogin("steve@stockflow.io")} className="transition-transform hover:scale-105">
                  <Badge variant="warning">Staff</Badge>
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          © 2025 StockFlow. Demo build — no real authentication.
        </p>
      </div>
    </div>
  );
}
