"use client";

import AppShell from "@/components/AppShell";
import { trendData, currentSnapshot, shiftReports, workOrders, equipmentList } from "@/lib/mock-data";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { FileText, Download, TrendingUp, Wrench, Flame, Zap } from "lucide-react";

const equipStatusData = [
  { name: "Running", value: equipmentList.filter((e) => e.status === "running").length, color: "#16a34a" },
  { name: "Standby", value: equipmentList.filter((e) => e.status === "standby").length, color: "#60a5fa" },
  { name: "Maintenance", value: equipmentList.filter((e) => e.status === "maintenance").length, color: "#f59e0b" },
];

const woStatusData = [
  { name: "Open", value: workOrders.filter((w) => w.status === "open").length, color: "#3b82f6" },
  { name: "In Progress", value: workOrders.filter((w) => w.status === "in-progress").length, color: "#f59e0b" },
  { name: "Completed", value: workOrders.filter((w) => w.status === "completed").length, color: "#16a34a" },
];

const monthlyGeneration = [
  { month: "Oct", mwh: 5800 },
  { month: "Nov", mwh: 5650 },
  { month: "Dec", mwh: 5900 },
  { month: "Jan", mwh: 5500 },
  { month: "Feb", mwh: 5200 },
  { month: "Mar", mwh: 6100 },
  { month: "Apr", mwh: 4200 },
];

export default function ReportsPage() {
  const r = currentSnapshot;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Reports & Analytics</h2>
            <p className="text-sm text-muted">รายงานและการวิเคราะห์ — Plant performance analysis</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors">
            <Download className="w-4 h-4" />
            Export PDF
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="bg-card rounded-xl border border-border p-4 text-center">
            <Zap className="w-5 h-5 mx-auto mb-1 text-green-600" />
            <p className="text-2xl font-bold">{r.averages.generator.grossGeneration}</p>
            <p className="text-xs text-muted">Gross MW (Avg)</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 text-center">
            <Zap className="w-5 h-5 mx-auto mb-1 text-blue-600" />
            <p className="text-2xl font-bold">{r.averages.generator.export}</p>
            <p className="text-xs text-muted">Export MW (Avg)</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 text-center">
            <Flame className="w-5 h-5 mx-auto mb-1 text-amber-600" />
            <p className="text-2xl font-bold">{r.fuelConsumption.heatRate.toLocaleString()}</p>
            <p className="text-xs text-muted">Heat Rate kJ/kWh</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 text-center">
            <TrendingUp className="w-5 h-5 mx-auto mb-1 text-green-600" />
            <p className="text-2xl font-bold">{r.electrical.exportPower.pct}%</p>
            <p className="text-xs text-muted">Export vs Target</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 text-center">
            <Wrench className="w-5 h-5 mx-auto mb-1 text-purple-600" />
            <p className="text-2xl font-bold">{r.operationTime.syncPct}%</p>
            <p className="text-xs text-muted">Sync ≥9MW</p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="text-sm font-semibold mb-3">Monthly Generation (MWh)</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyGeneration}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="mwh" fill="#16a34a" name="MWh" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="text-sm font-semibold mb-3">Readings Trend</h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 10 }} domain={[8, 12]} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="grossMW" stroke="#16a34a" name="Gross MW" dot strokeWidth={2} />
                <Line type="monotone" dataKey="exportMW" stroke="#2563eb" name="Export MW" dot strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Electrical vs Target */}
        <div className="bg-card rounded-xl border border-border p-4">
          <h3 className="text-sm font-semibold mb-3">Electrical Generation vs Target</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={[
              { name: "Generate", target: r.electrical.generatePower.target, actual: r.electrical.generatePower.actual },
              { name: "Export", target: r.electrical.exportPower.target, actual: r.electrical.exportPower.actual },
              { name: "Factory", target: r.electrical.factoryUsing.target, actual: r.electrical.factoryUsing.actual },
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v) => `${v} kWh`} />
              <Legend />
              <Bar dataKey="target" fill="#cbd5e1" name="Target (kWh)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="actual" fill="#16a34a" name="Actual (kWh)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="text-sm font-semibold mb-3">Equipment Status</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={equipStatusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {equipStatusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="text-sm font-semibold mb-3">Work Order Status</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={woStatusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {woStatusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Shift Reports Summary */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="p-4 border-b border-border">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Shift Reports Summary
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-muted">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Date</th>
                  <th className="px-4 py-2 text-left font-medium">Shift</th>
                  <th className="px-4 py-2 text-left font-medium">Team</th>
                  <th className="px-4 py-2 text-right font-medium">Gross MW</th>
                  <th className="px-4 py-2 text-right font-medium">Export MW</th>
                  <th className="px-4 py-2 text-right font-medium">DCS Ton</th>
                  <th className="px-4 py-2 text-right font-medium">Heat Rate</th>
                  <th className="px-4 py-2 text-right font-medium">Export %</th>
                  <th className="px-4 py-2 text-right font-medium">Sync %</th>
                </tr>
              </thead>
              <tbody>
                {[...shiftReports].reverse().map((sr) => (
                  <tr key={sr.id} className="border-t border-border hover:bg-slate-50">
                    <td className="px-4 py-2 font-medium">{sr.date}</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${sr.shift === "Day" ? "bg-amber-100 text-amber-800" : "bg-indigo-100 text-indigo-800"}`}>
                        {sr.shift}
                      </span>
                    </td>
                    <td className="px-4 py-2">Team {sr.team}</td>
                    <td className="px-4 py-2 text-right font-bold">{sr.averages.generator.grossGeneration}</td>
                    <td className="px-4 py-2 text-right text-green-700 font-medium">{sr.averages.generator.export}</td>
                    <td className="px-4 py-2 text-right">{sr.fuelConsumption.dcsTotal}</td>
                    <td className="px-4 py-2 text-right">
                      <span className={sr.fuelConsumption.heatRate > 14900 ? "text-red-600 font-medium" : "text-green-700"}>
                        {sr.fuelConsumption.heatRate.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right">
                      <span className={sr.electrical.exportPower.pct >= 98 ? "text-green-700 font-medium" : "text-red-600"}>
                        {sr.electrical.exportPower.pct}%
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right font-medium">{sr.operationTime.syncPct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
