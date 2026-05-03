"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Hand, BookOpen, Users, LayoutDashboard, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

const links = [
  { href: "/dashboard", label: "Início", icon: LayoutDashboard },
  { href: "/persons", label: "Pessoas", icon: Users },
  { href: "/prayers", label: "Orações", icon: BookOpen },
];

export function Navbar({ userName }: { userName?: string | null }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-stone-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2 font-serif text-lg font-semibold text-stone-900">
          <Hand className="h-5 w-5 text-amber-500" />
          Prayers
        </Link>

        {/* Nav links */}
        <nav className="hidden sm:flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                pathname === href
                  ? "bg-stone-100 text-stone-900"
                  : "text-stone-500 hover:text-stone-900 hover:bg-stone-50"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>

        {/* User */}
        <div className="flex items-center gap-2">
          {userName && (
            <span className="hidden text-sm text-stone-500 sm:block">{userName}</span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-stone-500"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sair</span>
          </Button>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="flex sm:hidden border-t border-stone-100 bg-white">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors",
              pathname === href ? "text-stone-900" : "text-stone-400"
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
