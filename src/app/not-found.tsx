import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Scale, Search, Home, BookOpen } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <Scale className="h-10 w-10 text-muted-foreground" />
        </div>
        <h1 className="mb-2 text-4xl font-bold tracking-tight">404</h1>
        <p className="mb-8 text-lg text-muted-foreground">
          Bu səhifə tapılmadı. Axtardığınız səhifə köçürülmüş və ya silinmiş
          ola bilər.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button render={<Link href="/" />}>
            <Home className="mr-2 h-4 w-4" />
            Ana Səhifə
          </Button>
          <Button variant="outline" render={<Link href="/lawyers" />}>
            <Search className="mr-2 h-4 w-4" />
            Vəkil Axtar
          </Button>
          <Button variant="outline" render={<Link href="/blog" />}>
            <BookOpen className="mr-2 h-4 w-4" />
            Bloq
          </Button>
        </div>
      </div>
    </main>
  );
}
