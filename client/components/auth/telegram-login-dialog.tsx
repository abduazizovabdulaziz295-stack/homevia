"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Send, Loader2, ShieldCheck, ArrowLeft, RotateCcw } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useUIStore } from "@/store/ui-store";
import { useCartStore } from "@/store/cart-store";
import { api, ApiClientError } from "@/lib/api";
import {
  useStartAuth,
  useSessionStatus,
  useVerifyLoginId,
  useVerifyCode,
  useCompleteProfile,
} from "@/hooks/use-telegram-auth";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShimmerButton } from "@/components/magicui/shimmer-button";

type Step = "start" | "waiting_telegram" | "enter_login_id" | "enter_code" | "create_profile" | "success";

const profileSchema = z.object({
  firstName: z.string().trim().min(2, "Kamida 2 ta belgi"),
  lastName: z.string().trim().optional(),
  phone: z.string().trim().regex(/^\+?\d{9,15}$/, "Telefon raqam noto'g'ri"),
  city: z.string().trim().min(2, "Shaharni kiriting").default("Toshkent"),
  address: z.string().trim().min(3, "Manzilni kiriting"),
});
type ProfileForm = z.infer<typeof profileSchema>;

export function TelegramLoginDialog() {
  const isOpen = useUIStore((s) => s.isLoginOpen);
  const setOpen = useUIStore((s) => s.setLoginOpen);
  const queryClient = useQueryClient();
  const cartItems = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clear);

  const [step, setStep] = React.useState<Step>("start");
  const [sessionToken, setSessionToken] = React.useState<string | null>(null);
  const [deepLink, setDeepLink] = React.useState<string | null>(null);
  const [loginId, setLoginId] = React.useState("");
  const [code, setCode] = React.useState("");
  const [profileTicket, setProfileTicket] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const startAuth = useStartAuth();
  const verifyLoginId = useVerifyLoginId();
  const verifyCode = useVerifyCode();
  const completeProfile = useCompleteProfile();

  const { data: sessionStatus } = useSessionStatus(sessionToken, step === "waiting_telegram");

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { city: "Toshkent" },
  });

  React.useEffect(() => {
    if (sessionStatus?.status === "LOGIN_ID_SENT" && step === "waiting_telegram") {
      setStep("enter_login_id");
    }
  }, [sessionStatus, step]);

  function reset() {
    setStep("start");
    setSessionToken(null);
    setDeepLink(null);
    setLoginId("");
    setCode("");
    setProfileTicket(null);
    setError(null);
    profileForm.reset({ city: "Toshkent" });
  }

  async function finalizeSuccess() {
    setStep("success");
    await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });

    if (cartItems.length > 0) {
      try {
        await api.post("/cart/merge", {
          items: cartItems.map((i) => ({ productId: i.productId, quantity: i.quantity, color: i.color })),
        });
      } catch {
        // non-fatal — local cart still drives checkout
      }
    }

    toast.success("Saytga muvaffaqiyatli kirdingiz!");
    setTimeout(() => {
      setOpen(false);
      setTimeout(reset, 300);
    }, 1200);
  }

  async function handleBegin() {
    setError(null);
    try {
      const res = await startAuth.mutateAsync();
      setSessionToken(res.data.sessionToken);
      setDeepLink(res.data.telegramDeepLink);
      setStep("waiting_telegram");
      if (res.data.telegramDeepLink) {
        window.open(res.data.telegramDeepLink, "_blank", "noopener,noreferrer");
      }
    } catch {
      setError("Sessiya yaratib bo'lmadi. Qaytadan urinib ko'ring.");
    }
  }

  async function handleSubmitLoginId() {
    if (!sessionToken || loginId.trim().length < 4) return;
    setError(null);
    try {
      await verifyLoginId.mutateAsync({ sessionToken, loginId: loginId.trim().toUpperCase() });
      setStep("enter_code");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Login ID noto'g'ri");
    }
  }

  async function handleSubmitCode() {
    if (!sessionToken || code.trim().length !== 6) return;
    setError(null);
    try {
      const res = await verifyCode.mutateAsync({ sessionToken, code: code.trim() });
      if (res.data.isNewUser && res.data.profileTicket) {
        setProfileTicket(res.data.profileTicket);
        setStep("create_profile");
      } else {
        await finalizeSuccess();
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Kod noto'g'ri");
    }
  }

  async function handleCompleteProfile(values: ProfileForm) {
    if (!profileTicket) return;
    setError(null);
    try {
      await completeProfile.mutateAsync({ profileTicket, ...values });
      await finalizeSuccess();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Profil yaratib bo'lmadi");
    }
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setOpen(open);
        if (!open) setTimeout(reset, 300);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="h-5 w-5 text-primary" /> Telegram orqali kirish
          </DialogTitle>
          <DialogDescription>
            {step === "start" && "Xavfsiz va tezkor autentifikatsiya — parolsiz."}
            {step === "waiting_telegram" && "Telegram botini oching va davom eting."}
            {step === "enter_login_id" && "Botdan olgan LOGIN ID'ni kiriting."}
            {step === "enter_code" && "Botdan olgan 6 xonali tasdiqlash kodini kiriting."}
            {step === "create_profile" && "Ro'yxatdan o'tishni yakunlash uchun ma'lumotlaringizni kiriting."}
            {step === "success" && "Tizimga kirish muvaffaqiyatli yakunlandi."}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <p className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
        )}

        {step === "start" && (
          <div className="flex flex-col items-center gap-5 py-4 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <Send className="h-7 w-7 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">
              Tizimga kirish uchun Telegram botimiz orqali bir martalik ID va tasdiqlash kodi yuboriladi.
            </p>
            <ShimmerButton className="w-full" onClick={handleBegin} disabled={startAuth.isPending}>
              {startAuth.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Telegram orqali boshlash
            </ShimmerButton>
          </div>
        )}

        {step === "waiting_telegram" && (
          <div className="flex flex-col items-center gap-5 py-4 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              Telegram ochilmadimi? Quyidagi tugmani bosing, botga <strong>/start</strong> buyrug&apos;i avtomatik yuboriladi.
            </p>
            {deepLink && (
              <Button asChild variant="outline" className="w-full">
                <a href={deepLink} target="_blank" rel="noreferrer">
                  <Send className="h-4 w-4" /> Botni qayta ochish
                </a>
              </Button>
            )}
            <button
              onClick={reset}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3 w-3" /> Ortga
            </button>
          </div>
        )}

        {step === "enter_login_id" && (
          <div className="flex flex-col gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="loginId">Login ID</Label>
              <Input
                id="loginId"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value.toUpperCase())}
                placeholder="A7K92P"
                maxLength={8}
                className="h-14 text-center text-2xl font-bold tracking-[0.3em]"
                onKeyDown={(e) => e.key === "Enter" && handleSubmitLoginId()}
                autoFocus
              />
            </div>
            <Button onClick={handleSubmitLoginId} disabled={verifyLoginId.isPending || loginId.length < 4} size="lg">
              {verifyLoginId.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Tasdiqlash
            </Button>
            <button onClick={reset} className="mx-auto flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
              <RotateCcw className="h-3 w-3" /> Boshidan boshlash
            </button>
          </div>
        )}

        {step === "enter_code" && (
          <div className="flex flex-col gap-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="code">Tasdiqlash kodi</Label>
              <Input
                id="code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="482931"
                maxLength={6}
                inputMode="numeric"
                className="h-14 text-center text-2xl font-bold tracking-[0.3em]"
                onKeyDown={(e) => e.key === "Enter" && handleSubmitCode()}
                autoFocus
              />
            </div>
            <Button onClick={handleSubmitCode} disabled={verifyCode.isPending || code.length !== 6} size="lg">
              {verifyCode.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Kirish
            </Button>
            <button onClick={reset} className="mx-auto flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
              <RotateCcw className="h-3 w-3" /> Boshidan boshlash
            </button>
          </div>
        )}

        {step === "create_profile" && (
          <form onSubmit={profileForm.handleSubmit(handleCompleteProfile)} className="flex flex-col gap-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Ism</Label>
                <Input {...profileForm.register("firstName")} placeholder="Aziz" />
                {profileForm.formState.errors.firstName && (
                  <p className="text-xs text-destructive">{profileForm.formState.errors.firstName.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>Familiya</Label>
                <Input {...profileForm.register("lastName")} placeholder="Karimov" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Telefon raqam</Label>
              <Input {...profileForm.register("phone")} placeholder="+998901234567" />
              {profileForm.formState.errors.phone && (
                <p className="text-xs text-destructive">{profileForm.formState.errors.phone.message}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Shahar</Label>
                <Input {...profileForm.register("city")} placeholder="Toshkent" />
              </div>
              <div className="space-y-1.5">
                <Label>Manzil</Label>
                <Input {...profileForm.register("address")} placeholder="Chilonzor 10" />
              </div>
            </div>
            {profileForm.formState.errors.address && (
              <p className="text-xs text-destructive">{profileForm.formState.errors.address.message}</p>
            )}
            <Button type="submit" size="lg" disabled={completeProfile.isPending} className="mt-2">
              {completeProfile.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Profilni yaratish
            </Button>
          </form>
        )}

        {step === "success" && (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
              <ShieldCheck className="h-8 w-8 text-success" />
            </div>
            <p className="font-medium">Xush kelibsiz!</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
