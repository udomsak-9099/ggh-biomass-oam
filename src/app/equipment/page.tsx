"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { equipmentList, type EquipmentStatus } from "@/lib/mock-data";
import { Search, Filter } from "lucide-react";

const statusConfig: Record<EquipmentStatus, { label: string; class: string }> = {
  running: { label: "Running", class: "bg-green-100 text-green-800" },
  standby: { label: "Standby", class: "bg-blue-100 text-blue-800" },
  maintenance: { label: "Maintenance", class: "bg-amber-100 text-amber-800" },
  alarm: { label: "Alarm", class: "bg-red-100 text-red-800 animate-pulse" },
};

export default function EquipmentPage() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<EquipmentStatus | "all">("all");

  const filtered = equipmentList.filter((eq) => {
    const matchSearch =
      eq.name.toLowerCase().includes(search.toLowerCase()) ||
      eq.id.toLowerCase().includes(search.toLowerCase()) ||
      eq.nameTh.includes(search);
    const matchStatus = filterStatus === "all" || eq.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <AppShell>
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">Equipment Monitoring</h2>
          <p className="text-sm text-muted">การตรวจสอบอุปกรณ์ — All plant equipment status</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Search equipment..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted" />
            {(["all", "running", "standby", "maintenance", "alarm"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filterStatus === s
                    ? "bg-primary text-white"
                    : "bg-card border border-border text-muted hover:bg-slate-50"
                }`}
              >
                {s === "all" ? "All" : statusConfig[s].label}
              </button>
            ))}
          </div>
        </div>

        {/* Equipment Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((eq) => (
            <div
              key={eq.id}
              className={`bg-card rounded-xl border p-4 ${
                eq.status === "alarm" ? "border-red-300 ring-1 ring-red-200" : "border-border"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-xs text-muted font-mono">{eq.id}</p>
                  <h3 className="font-semibold">{eq.name}</h3>
                  <p className="text-xs text-muted">{eq.nameTh} · {eq.area}</p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusConfig[eq.status].class}`}
                >
                  {statusConfig[eq.status].label}
                </span>
              </div>

              {/* Params */}
              <div className="space-y-1.5 mb-3">
                {Object.entries(eq.params).map(([key, val]) => (
                  <div key={key} className="flex justify-between text-sm">
                    <span className="text-muted">{key}</span>
                    <span className="font-medium">{val}</span>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="flex justify-between text-xs text-muted pt-2 border-t border-border">
                <span>Run Hours: {eq.runHours.toLocaleString()}</span>
                <span>Next PM: {eq.nextPM}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
