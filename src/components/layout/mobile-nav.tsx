"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Scale, LogOut } from "lucide-react";
import { NavLinks } from "./nav-links";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useAuthStore } from "@/stores/auth-store";

function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <div className="flex h-5 w-5 flex-col justify-center gap-[5px]">
      <motion.span
        animate={open ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
        className="block h-[2px] w-5 origin-center bg-foreground"
        transition={{ duration: 0.2 }}
      />
      <motion.span
        animate={open ? { opacity: 0 } : { opacity: 1 }}
        className="block h-[2px] w-5 bg-foreground"
        transition={{ duration: 0.1 }}
      />
      <motion.span
        animate={open ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
        className="block h-[2px] w-5 origin-center bg-foreground"
        transition={{ duration: 0.2 }}
      />
    </div>
  );
}

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const { t } = useDictionary();
  const { user, isAuthenticated, logout } = useAuthStore();

  const handleLogout = async () => {
    setOpen(false);
    await logout();
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen(!open)}
        aria-label="Menu"
        className="lg:hidden"
      >
        <HamburgerIcon open={open} />
      </Button>
      <SheetContent side="left" className="w-72 p-0">
        <SheetHeader className="border-b p-4">
          <SheetTitle className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-gold" />
            <span className="font-bold">GLegal</span>
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-col h-[calc(100%-65px)]">
          <div className="flex-1 p-4">
            <NavLinks orientation="vertical" onNavigate={() => setOpen(false)} />
          </div>

          <div className="border-t p-4 space-y-3">
            {isAuthenticated && user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs">
                      {user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  className="w-full"
                  render={<Link href="/dashboard" />}
                  onClick={() => setOpen(false)}
                >
                  {t("nav.dashboard")}
                </Button>
                <Button
                  variant="ghost"
                  className="w-full text-destructive"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  {t("nav.logout")}
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <Button
                  className="w-full"
                  render={<Link href="/login" />}
                  onClick={() => setOpen(false)}
                >
                  {t("nav.login")}
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  render={<Link href="/register" />}
                  onClick={() => setOpen(false)}
                >
                  {t("nav.register")}
                </Button>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
