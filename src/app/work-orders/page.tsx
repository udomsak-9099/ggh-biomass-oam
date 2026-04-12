"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { workOrders, type WOStatus, type WOPriority } from "@/lib/mock-data";
import { Plus, Search, AlertTriangle, Clock, CheckCircle2, Circle, Wrench } from "lucide-react";

const statusConfig: Record<WOStatus, { label: string; icon: typeof Circle; class: string }> = {
  open: { label: "Open", icon: Circle, class: "text-blue-600 bg-blue-50" },
  "in-progress": { label: "In Progress", icon: Wrench, class: "text-amber-600 bg-amber-50" },
  completed: { label: "Completed", icon: CheckCircle2, class: "text-green-600 bg-green-50" },
  overdue: { label: "Overdue", icon: AlertTriangle, class: "text-red-600 bg-red-50" },
};

const priorityConfig: Record<WOPriority, { label: string; class: string }> = {
  critical: { label: "Critical", class: "bg-red-100 text-red-800" },
  high: { label: "High", class: "bg-amber-100 text-amber-800" },
  medium: { label: "Medium", class: "bg-blue-100 text-blue-800" },
  low: { label: "Low", class: "bg-slate-100 text-slate-700" },
};

export default function WorkOrdersPage() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<WOStatus | "all">("all");
  const [showForm, setShowForm] = useState(false);

  const filtered = workOrders.filter((wo) => {
    const matchSearch =
      wo.title.toLowerCase().includes(search.toLowerCase()) ||
      wo.id.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || wo.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Work Orders</h2>
            <p className="text-sm text-muted">ใบสั่งงานซ่อมบำรุง — Maintenance work orders</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors"
          >
            <Plus className="w-4 h-4" />
            New WO
          </button>
        </div>

        {/* New WO Form */}
        {showForm && (
          <div className="bg-card rounded-xl border border-primary/30 p-4 space-y-3">
            <h3 className="font-semibold text-sm">Create Work Order</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input placeholder="Title / รายละเอียดงาน" className="px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              <select className="px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-card">
                <option>Select Equipment</option>
                <option>BLR-01 Steam Boiler</option>
                <option>STG-01 Steam Turbine</option>
                <option>ESP-01 ID Fan</option>
                <option>FC-01 Fuel Conveyor A</option>
                <option>FWP-02 Feed Water Pump B</option>
              </select>
              <select className="px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-card">
                <option>Priority</option>
                <option>Critical</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
              <input placeholder="Assignee / ผู้รับผิดชอบ" className="px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
              <input type="date" className="px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-card" />
              <textarea placeholder="Description" rows={2} className="px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 md:col-span-2" />
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark">
                Create
              </button>
              <button onClick={() => setShowForm(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Search work orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {(["all", "open", "in-progress", "completed"] as const).map((s) => (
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

        {/* WO List */}
        <div className="space-y-3">
          {filtered.map((wo) => {
            const sc = statusConfig[wo.status];
            const StatusIcon = sc.icon;
            return (
              <div
                key={wo.id}
                className={`bg-card rounded-xl border p-4 ${
                  wo.priority === "critical" ? "border-red-200" : "border-border"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${sc.class}`}>
                    <StatusIcon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono text-muted">{wo.id}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${priorityConfig[wo.priority].class}`}>
                        {priorityConfig[wo.priority].label}
                      </span>
                    </div>
                    <h3 className="font-semibold mt-1">{wo.title}</h3>
                    <p className="text-sm text-muted mt-1">{wo.description}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted">
                      <span>Equipment: {wo.equipment}</span>
                      <span>Assignee: {wo.assignee}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Due: {wo.dueDate}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
