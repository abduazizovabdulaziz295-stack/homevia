import Link from "next/link";
import { CompassIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container flex min-h-[70vh] flex-col items-center justify-center gap-5 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary">
        <CompassIcon className="h-9 w-9 text-muted-foreground" />
      </div>
      <div>
        <h1 className="text-6xl font-extrabold tracking-tight text-primary">404</h1>
        <p className="mt-2 text-lg font-semibold">Sahifa topilmadi</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Siz izlagan sahifa mavjud emas yoki boshqa manzilga ko&apos;chirilgan bo&apos;lishi mumkin.
        </p>
      </div>
      <div className="flex gap-3">
        <Button asChild>
          <Link href="/">Bosh sahifaga qaytish</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/products">Mahsulotlarni ko&apos;rish</Link>
        </Button>
      </div>
    </div>
  );
}
