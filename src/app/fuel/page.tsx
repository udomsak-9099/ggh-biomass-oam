"use client";

import AppShell from "@/components/AppShell";
import { currentSnapshot, shiftReports, spareParts } from "@/lib/mock-data";
import { Flame, Package, AlertTriangle, Scale } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const FUEL_COLORS = ["#16a34a", "#f59e0b", "#3b82f6", "#8b5cf6"];

export default function FuelPage() {
  const r = currentSnapshot;
  const lowStockParts = spareParts.filter((p) => p.qty < p.minQty);

  // Weight scale data for chart
  const wsData = [
    { name: "Woodchip", value: r.fuelConsumption.weightScale.woodchip },
    { name: "Rootchip GGH", value: r.fuelConsumption.weightScale.rootchipGGH },
    { name: "Rootchip Recv", value: r.fuelConsumption.weightScale.rootchipReceive },
    { name: "EFB", value: r.fuelConsumption.weightScale.efb },
    { name: "Coconut", value: r.fuelConsumption.weightScale.coconut },
  ].filter((d) => d.value > 0);

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold">Fuel & Spare Parts</h2>
          <p className="text-sm text-muted">เชื้อเพลิงและอะไหล่ — Fuel consumption & inventory</p>
        </div>

        {/* Fuel Mix Overview */}
        <div className="bg-card rounded-xl border border-border p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-600" />
            Fuel Mix — {r.date} ({r.shift} Shift)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={r.fuelTypes.map((f) => ({ name: f.name, value: f.ratio }))} cx="50%" cy="50%" innerRadius={45} outerRadius={80} dataKey="value" label={({ name, value }) => `${name} ${value}%`}>
                    {r.fuelTypes.map((_, i) => <Cell key={i} fill={FUEL_COLORS[i]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-muted">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">เชื้อเพลิง</th>
                    <th className="px-3 py-2 text-right font-medium">สัดส่วน</th>
                    <th className="px-3 py-2 text-right font-medium">ความชื้น</th>
                    <th className="px-3 py-2 text-right font-medium">kg/m³</th>
                    <th className="px-3 py-2 text-right font-medium">LHV kJ/kg</th>
                  </tr>
                </thead>
                <tbody>
                  {r.fuelTypes.map((f, i) => (
                    <tr key={f.name} className="border-t border-border">
                      <td className="px-3 py-2">
                        <span className="inline-block w-2.5 h-2.5 rounded-full mr-2" style={{ background: FUEL_COLORS[i] }} />
                        {f.name} <span className="text-xs text-muted">({f.nameTh})</span>
                      </td>
                      <td className="px-3 py-2 text-right font-bold">{f.ratio}%</td>
                      <td className="px-3 py-2 text-right"><span className={f.moisture > 40 ? "text-amber-600 font-medium" : ""}>{f.moisture}%</span></td>
                      <td className="px-3 py-2 text-right">{f.density}</td>
                      <td className="px-3 py-2 text-right">{f.lhv.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Consumption Summary */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-xs text-amber-700 font-medium">DCS Total</p>
            <p className="text-2xl font-bold text-amber-800">{r.fuelConsumption.dcsTotal}<span className="text-sm font-normal ml-1">Ton</span></p>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <p className="text-xs text-blue-700 font-medium">Belt Total</p>
            <p className="text-2xl font-bold text-blue-800">{r.fuelConsumption.beltTotal}<span className="text-sm font-normal ml-1">Ton</span></p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-600 font-medium">Belt kg/kWh</p>
            <p className="text-2xl font-bold text-slate-800">{r.fuelConsumption.beltKgPerKwh}</p>
          </div>
          <div className={`rounded-xl p-4 border ${r.fuelConsumption.heatRate > 14900 ? "bg-red-50 border-red-200" : "bg-green-50 border-green-200"}`}>
            <p className="text-xs font-medium">Heat Rate</p>
            <p className="text-xl font-bold">{r.fuelConsumption.heatRate.toLocaleString()}<span className="text-xs font-normal ml-1">kJ/kWh</span></p>
            <p className="text-[10px] text-muted">Target: &lt;14,900</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="text-xs text-slate-600 font-medium">Fuel Cost</p>
            <p className="text-2xl font-bold text-slate-800">{r.fuelConsumption.fuelCost.thbPerKwh}<span className="text-sm font-normal ml-1">THB/kWh</span></p>
          </div>
        </div>

        {/* Weight Scale Chart */}
        <div className="bg-card rounded-xl border border-border p-4">
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Scale className="w-4 h-4" />
            Weight Scale — Fuel Used (Ton)
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={wsData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={100} />
              <Tooltip formatter={(v) => `${v} Ton`} />
              <Bar dataKey="value" fill="#f59e0b" name="Tons" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Belt Data */}
        <div className="bg-card rounded-xl border border-border p-4">
          <h3 className="text-sm font-semibold mb-3">Belt Conveyor Readings</h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-50 rounded-lg p-3 text-center">
              <p className="text-xs text-muted">Belt 1</p>
              <p className="text-xl font-bold">{r.fuelConsumption.belt1} <span className="text-xs font-normal">Ton</span></p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3 text-center">
              <p className="text-xs text-muted">Belt 2</p>
              <p className="text-xl font-bold">{r.fuelConsumption.belt2} <span className="text-xs font-normal">Ton</span></p>
            </div>
            <div className="bg-amber-50 rounded-lg p-3 text-center">
              <p className="text-xs text-muted">Total</p>
              <p className="text-xl font-bold text-amber-800">{r.fuelConsumption.beltTotal} <span className="text-xs font-normal">Ton</span></p>
            </div>
          </div>
        </div>

        {/* Spare Parts */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Package className="w-4 h-4" />
              Spare Parts Inventory
            </h3>
            {lowStockParts.length > 0 && (
              <span className="flex items-center gap-1 text-xs text-red-600 font-medium">
                <AlertTriangle className="w-3 h-3" />
                {lowStockParts.length} items below minimum
              </span>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-muted">
                <tr>
                  <th className="px-4 py-2 text-left font-medium">Part ID</th>
                  <th className="px-4 py-2 text-left font-medium">Name</th>
                  <th className="px-4 py-2 text-left font-medium">Equipment</th>
                  <th className="px-4 py-2 text-right font-medium">Qty</th>
                  <th className="px-4 py-2 text-right font-medium">Min</th>
                  <th className="px-4 py-2 text-left font-medium">Location</th>
                </tr>
              </thead>
              <tbody>
                {spareParts.map((p) => {
                  const isLow = p.qty < p.minQty;
                  return (
                    <tr key={p.id} className={`border-t border-border ${isLow ? "bg-red-50" : "hover:bg-slate-50"}`}>
                      <td className="px-4 py-2 font-mono text-xs">{p.id}</td>
                      <td className="px-4 py-2 font-medium">{p.name}</td>
                      <td className="px-4 py-2 text-muted">{p.equipment}</td>
                      <td className={`px-4 py-2 text-right font-bold ${isLow ? "text-red-600" : ""}`}>{p.qty} {p.unit}</td>
                      <td className="px-4 py-2 text-right text-muted">{p.minQty} {p.unit}</td>
                      <td className="px-4 py-2">{p.location}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
