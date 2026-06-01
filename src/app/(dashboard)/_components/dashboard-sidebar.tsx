"use client";

import {
  LayoutDashboard,
  CalendarDays,
  FileText,
  MessageSquare,
  CreditCard,
  Star,
  UserCircle,
  Briefcase,
  CalendarClock,
  Users,
  PenTool,
  Building2,
  ChevronLeft,
  ChevronRight,
  Scale,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SidebarNavItem } from "./sidebar-nav-item";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useChatStore } from "@/stores/chat-store";
import { cn } from "@/lib/utils";

interface DashboardSidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
  mobile?: boolean;
  onNavigate?: () => void;
}

const clientNavItems = [
  { href: "/dashboard", icon: LayoutDashboard, labelKey: "dashboard.overview", exact: true },
  { href: "/dashboard/appointments", icon: CalendarDays, labelKey: "dashboard.appointments" },
  { href: "/dashboard/documents", icon: FileText, labelKey: "dashboard.documents" },
  { href: "/dashboard/signatures", icon: PenTool, labelKey: "signatures.title" },
  { href: "/dashboard/messages", icon: MessageSquare, labelKey: "dashboard.messages", hasBadge: true },
  { href: "/dashboard/payments", icon: CreditCard, labelKey: "dashboard.payments" },
  { href: "/dashboard/reviews", icon: Star, labelKey: "dashboard.reviews" },
  { href: "/dashboard/profile", icon: UserCircle, labelKey: "dashboard.profile" },
];

const lawyerNavItems = [
  { href: "/lawyer", icon: LayoutDashboard, labelKey: "dashboard.overview", exact: true },
  { href: "/lawyer/services", icon: Briefcase, labelKey: "lawyer.services" },
  { href: "/lawyer/availability", icon: CalendarClock, labelKey: "lawyer.availability" },
  { href: "/lawyer/appointments", icon: CalendarDays, labelKey: "dashboard.appointments" },
  { href: "/lawyer/clients", icon: Users, labelKey: "lawyer.clients" },
  { href: "/lawyer/documents", icon: FileText, labelKey: "dashboard.documents" },
  { href: "/lawyer/signatures", icon: PenTool, labelKey: "lawyer.signatures" },
  { href: "/lawyer/messages", icon: MessageSquare, labelKey: "dashboard.messages", hasBadge: true },
  { href: "/lawyer/profile", icon: UserCircle, labelKey: "dashboard.profile" },
];

const firmNavItems = [
  { href: "/firm", icon: Building2, labelKey: "dashboard.overview", exact: true },
  { href: "/firm/profile", icon: Building2, labelKey: "firm.profile" },
  { href: "/firm/members", icon: Users, labelKey: "firm.members" },
  { href: "/lawyer/services", icon: Briefcase, labelKey: "lawyer.services" },
  { href: "/lawyer/appointments", icon: CalendarDays, labelKey: "dashboard.appointments" },
  { href: "/lawyer/documents", icon: FileText, labelKey: "dashboard.documents" },
  { href: "/lawyer/messages", icon: MessageSquare, labelKey: "dashboard.messages", hasBadge: true },
  { href: "/lawyer/profile", icon: UserCircle, labelKey: "dashboard.profile" },
];

export function DashboardSidebar({
  collapsed = false,
  onToggle,
  mobile = false,
  onNavigate,
}: DashboardSidebarProps) {
  const { t } = useDictionary();
  const chatUnread = useChatStore((s) => s.unreadCount);
  const pathname = usePathname();

  const isFirm = pathname.startsWith("/firm");
  const isLawyer = pathname.startsWith("/lawyer");
  const navItems = isFirm ? firmNavItems : isLawyer ? lawyerNavItems : clientNavItems;

  return (
    <div
      className={cn(
        "flex flex-col bg-sidebar/80 backdrop-blur-lg border-r border-sidebar-border",
        mobile
          ? "w-full h-full"
          : collapsed
            ? "w-16 hidden md:flex"
            : "w-64 hidden md:flex",
        "transition-all duration-300",
      )}
    >
      <div className={cn("flex items-center gap-2 p-4 border-b border-sidebar-border", collapsed && "justify-center")}>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary flex-shrink-0">
          <Scale className="h-4 w-4 text-primary-foreground" />
        </div>
        {!collapsed && <span className="font-bold text-lg tracking-tight">GLegal</span>}
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => (
          <SidebarNavItem
            key={item.href}
            href={item.href}
            icon={item.icon}
            label={t(item.labelKey)}
            badge={item.hasBadge ? chatUnread : undefined}
            collapsed={collapsed && !mobile}
            exact={item.exact}
            onClick={onNavigate}
          />
        ))}
      </nav>

      {!mobile && (
        <div className="p-3 border-t border-sidebar-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            className="w-full justify-center"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
