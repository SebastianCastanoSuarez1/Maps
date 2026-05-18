"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store";
import {
  LayoutDashboard,
  Search,
  Users,
  FileDown,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Target,
  List,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const navigationItems = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["ADMIN", "COMERCIAL"],
  },
  {
    name: "Buscar Negocios",
    href: "/search",
    icon: Search,
    roles: ["ADMIN", "COMERCIAL"],
  },
  {
    name: "Mis Leads",
    href: "/leads",
    icon: Target,
    roles: ["ADMIN", "COMERCIAL"],
  },
  {
    name: "Lista de Leads",
    href: "/leads/list",
    icon: List,
    roles: ["ADMIN", "COMERCIAL"],
  },
  {
    name: "Equipo",
    href: "/team",
    icon: Users,
    roles: ["ADMIN"],
  },
  {
    name: "Exportar",
    href: "/export",
    icon: FileDown,
    roles: ["ADMIN"],
  },
  {
    name: "Configuración",
    href: "/settings",
    icon: Settings,
    roles: ["ADMIN", "COMERCIAL"],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();

  const userRole = session?.user?.role || "COMERCIAL";
  const filteredNav = navigationItems.filter((item) =>
    item.roles.includes(userRole)
  );

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 h-screen bg-zinc-950 border-r border-zinc-800 transition-all duration-300",
          sidebarCollapsed ? "w-16" : "w-64"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-16 items-center justify-between border-b border-zinc-800 px-4">
            {!sidebarCollapsed && (
              <Link href="/dashboard" className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600">
                  <Target className="h-5 w-5 text-white" />
                </div>
                <span className="text-lg font-bold text-white">LocalLeads</span>
              </Link>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-zinc-800"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-2">
            {filteredNav.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              const Icon = item.icon;

              const linkContent = (
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-emerald-600 text-white"
                      : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {!sidebarCollapsed && <span>{item.name}</span>}
                </Link>
              );

              if (sidebarCollapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                    <TooltipContent side="right" className="bg-zinc-800 text-white border-zinc-700">
                      {item.name}
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return <div key={item.href}>{linkContent}</div>;
            })}
          </nav>

          {/* User section */}
          <div className="border-t border-zinc-800 p-4">
            {!sidebarCollapsed && session?.user && (
              <div className="mb-3">
                <p className="text-sm font-medium text-white truncate">
                  {session.user.name}
                </p>
                <p className="text-xs text-zinc-400 truncate">{session.user.email}</p>
                <span className="mt-1 inline-flex items-center rounded-full bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
                  {session.user.role === "ADMIN" ? "Administrador" : "Comercial"}
                </span>
              </div>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size={sidebarCollapsed ? "icon" : "default"}
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className={cn(
                    "text-zinc-400 hover:text-white hover:bg-zinc-800",
                    sidebarCollapsed ? "w-full" : "w-full justify-start gap-2"
                  )}
                >
                  <LogOut className="h-5 w-5" />
                  {!sidebarCollapsed && <span>Cerrar sesión</span>}
                </Button>
              </TooltipTrigger>
              {sidebarCollapsed && (
                <TooltipContent side="right" className="bg-zinc-800 text-white border-zinc-700">
                  Cerrar sesión
                </TooltipContent>
              )}
            </Tooltip>
          </div>
        </div>
      </aside>
    </TooltipProvider>
  );
}
