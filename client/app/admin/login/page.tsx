"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, ShieldCheck } from "lucide-react";
import { useAdminLogin, useAdminMe } from "@/hooks/use-admin-auth";
import { ApiClientError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  phone: z.string().trim().min(5, "Telefon raqamni kiriting"),
  password: z.string().min(6, "Kamida 6 ta belgi"),
});
type FormValues = z.infer<typeof schema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const { data: admin, isLoading: meLoading } = useAdminMe();
  const login = useAdminLogin();
  const [error, setError] = React.useState<string | null>(null);

  const form = useForm<FormValues>({ resolver: zodResolver(schema) });

  React.useEffect(() => {
    if (admin) router.replace("/admin");
  }, [admin, router]);

  async function onSubmit(values: FormValues) {
    setError(null);
    try {
      await login.mutateAsync(values);
      toast.success("Xush kelibsiz!");
      router.replace("/admin");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Kirishda xatolik yuz berdi");
    }
  }

  if (meLoading) return null;

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/30 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-8 shadow-xl">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
            <ShieldCheck className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-xl font-bold">
            HOME<span className="text-primary">VIA</span> Admin
          </h1>
          <p className="text-sm text-muted-foreground">Boshqaruv paneliga kirish</p>
        </div>

        {error && <p className="mb-4 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="space-y-1.5">
            <Label>Telefon raqam</Label>
            <Input {...form.register("phone")} placeholder="+998901234567" autoFocus />
            {form.formState.errors.phone && <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label>Parol</Label>
            <Input type="password" {...form.register("password")} />
            {form.formState.errors.password && <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>}
          </div>
          <Button type="submit" size="lg" disabled={login.isPending} className="mt-2">
            {login.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Kirish
          </Button>
        </form>
      </div>
    </div>
  );
}
