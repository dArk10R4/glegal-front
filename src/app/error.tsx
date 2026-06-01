"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RotateCcw, Home } from "lucide-react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10">
          <AlertTriangle className="h-10 w-10 text-destructive" />
        </div>
        <h1 className="mb-2 text-2xl font-bold tracking-tight">
          Xəta baş verdi
        </h1>
        <p className="mb-8 text-muted-foreground">
          Gözlənilməz xəta baş verdi. Zəhmət olmasa yenidən cəhd edin.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button onClick={reset}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Yenidən Cəhd Et
          </Button>
          <Button variant="outline" render={<Link href="/" />}>
            <Home className="mr-2 h-4 w-4" />
            Ana Səhifə
          </Button>
        </div>
      </div>
    </main>
  );
}
