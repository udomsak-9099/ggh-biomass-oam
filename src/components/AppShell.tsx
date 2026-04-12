"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Cog,
  ClipboardList,
  BookOpen,
  Fuel,
  BarChart3,
  ShieldCheck,
  Menu,
  X,
  Leaf,
  Users,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", labelTh: "แดชบอร์ด", icon: LayoutDashboard },
  { href: "/standards", label: "Standards", labelTh: "มาตรฐาน", icon: ShieldCheck },
  { href: "/equipment", label: "Equipment", labelTh: "อุปกรณ์", icon: Cog },
  { href: "/work-orders", label: "Work Orders", labelTh: "ใบสั่งงาน", icon: ClipboardList },
  { href: "/shift-log", label: "Shift Log", labelTh: "บันทึกกะ", icon: BookOpen },
  { href: "/fuel", label: "Fuel & Parts", labelTh: "เชื้อเพลิง", icon: Fuel },
  { href: "/reports", label: "Reports", labelTh: "รายงาน", icon: BarChart3 },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar overlay on mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`sidebar-desktop fixed md:static inset-y-0 left-0 z-50 w-64 bg-sidebar-bg text-sidebar-text flex flex-col transform transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
            <Leaf className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-white text-lg leading-tight">GGH</h1>
            <p className="text-xs text-sidebar-text/70">Biomass Power Plant</p>
          </div>
          <button
            className="ml-auto md:hidden text-sidebar-text"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-sidebar-active text-white"
                    : "text-sidebar-text hover:bg-white/10 hover:text-white"
                }`}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
                <span className="text-xs opacity-60 ml-auto">{item.labelTh}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-white/10 text-xs text-sidebar-text/50">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span>500 Users Licensed</span>
          </div>
          <p className="mt-1">GGH O&M v1.0</p>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top header */}
        <header className="h-14 bg-card border-b border-border flex items-center px-4 gap-3 shrink-0">
          <button
            className="md:hidden text-muted"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <span className="text-sm font-medium text-muted">
              {navItems.find((n) => n.href === pathname)?.label ?? "GGH Biomass O&M"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              PLANT RUNNING
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="main-content flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="mobile-nav fixed bottom-0 left-0 right-0 bg-card border-t border-border z-30 px-2 py-1 justify-around items-center">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center py-1 px-2 text-[10px] font-medium transition-colors ${
                isActive ? "text-primary" : "text-muted"
              }`}
            >
              <item.icon className="w-5 h-5 mb-0.5" />
              {item.labelTh}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
