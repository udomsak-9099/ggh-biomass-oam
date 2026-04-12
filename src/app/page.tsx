"use client";

import AppShell from "@/components/AppShell";
import { currentSnapshot, trendData, workOrders, equipmentList } from "@/lib/mock-data";
import {
  Zap,
  Flame,
  Gauge,
  Thermometer,
  Wind,
  Droplets,
  Fan,
  Clock,
  BarChart3,
  Users,
  Battery,
} from "lucide-react";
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
} from "recharts";

const FUEL_COLORS = ["#16a34a", "#f59e0b", "#3b82f6", "#8b5cf6", "#ec4899"];

export default function DashboardPage() {
  const r = currentSnapshot;
  const s = r.averages;
  const maintenanceCount = equipmentList.filter((e) => e.status === "maintenance").length;
  const openWOs = workOrders.filter((w) => w.status === "open" || w.status === "in-progress").length;

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div>
            <h2 className="text-xl font-bold">Plant Dashboard</h2>
            <p className="text-sm text-muted">GGH Biomass Power Plant — {r.formCode}</p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-muted flex items-center gap-1"><Clock className="w-4 h-4" />{r.date} · {r.shift} Shift ({r.timeIn}-{r.timeOut})</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">Team {r.team}</span>
          </div>
        </div>

        {/* Team */}
        <div className="bg-card rounded-xl border border-border p-3">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-muted" />
            <span className="text-sm font-semibold">Team {r.team} — {r.shift} Shift</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {r.members.map((m) => (
              <span key={m.name} className="px-2 py-1 bg-slate-50 rounded-lg text-xs">
                <span className="font-medium">{m.name}</span>
                <span className="text-muted ml-1">({m.position})</span>
              </span>
            ))}
          </div>
        </div>

        {/* ═══ GENERATOR ═══ */}
        <Section icon={<Zap className="w-4 h-4 text-green-600" />} title="Generator">
          <div className="grid grid-cols-3 gap-3">
            <KpiCard label="Gross Generation" value={s.generator.grossGeneration} unit="MW" color="green" />
            <KpiCard label="Export" value={s.generator.export} unit="MW" color="green" />
            <KpiCard label="Internal Load" value={s.generator.internalLoad} unit="MW" color="slate" />
          </div>
        </Section>

        {/* ═══ FUEL MIX ═══ */}
        <Section icon={<Flame className="w-4 h-4 text-amber-600" />} title="อัตราส่วนเชื้อเพลิง — Fuel Mix">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-card rounded-xl border border-border p-4 flex items-center justify-center">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={r.fuelTypes.map((f) => ({ name: f.name, value: f.ratio }))} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" label={({ name, value }) => `${name} ${value}%`}>
                    {r.fuelTypes.map((_, i) => <Cell key={i} fill={FUEL_COLORS[i]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-card rounded-xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-muted">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">เชื้อเพลิง</th>
                    <th className="px-3 py-2 text-right font-medium">สัดส่วน</th>
                    <th className="px-3 py-2 text-right font-medium">ความชื้น</th>
                    <th className="px-3 py-2 text-right font-medium">kg/m³</th>
                    <th className="px-3 py-2 text-right font-medium">LHV</th>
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
                      <td className="px-3 py-2 text-right text-xs">{f.lhv.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {/* Fuel Consumption Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
            <KpiCard label="DCS Total" value={r.fuelConsumption.dcsTotal} unit="Ton" color="amber" />
            <KpiCard label="Belt Total" value={r.fuelConsumption.beltTotal} unit="Ton" color="amber" />
            <KpiCard label="Heat Rate" value={r.fuelConsumption.heatRate.toLocaleString()} unit="kJ/kWh" color={r.fuelConsumption.heatRate > 14900 ? "red" : "green"} />
            <KpiCard label="Fuel Cost" value={r.fuelConsumption.fuelCost.thbPerKwh} unit="THB/kWh" color="slate" />
          </div>
        </Section>

        {/* ═══ COMBUSTION ═══ */}
        <Section icon={<Thermometer className="w-4 h-4 text-red-500" />} title="Combustion">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <KpiCard label="Top Combustion" value={s.combustion.tempTopCombustion} unit="°C" color="red" />
            <KpiCard label="Flue Gas Outlet" value={s.combustion.tempFlueGasOutlet} unit="°C" color="amber" />
            <KpiCard label="Draft" value={s.combustion.draft} unit="mbar" color="slate" />
            <KpiCard label="Oxygen (O₂)" value={s.combustion.oxygen} unit="%" color="blue" />
          </div>
          <div className="grid grid-cols-3 md:grid-cols-5 gap-3 mt-3">
            <FanCard label="ID Fan" value={s.combustion.idFan} />
            <FanCard label="FD1 Fan" value={s.combustion.fd1Fan} />
            <FanCard label="FD2 Fan" value={s.combustion.fd2Fan} />
            <FanCard label="SA Fan" value={s.combustion.saFan} />
            <FanCard label="RC Fan" value={s.combustion.rcFan} />
          </div>
        </Section>

        {/* ═══ BOILER ═══ */}
        <Section icon={<Gauge className="w-4 h-4 text-blue-600" />} title="Boiler">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <KpiCard label="Feed Water Press" value={s.boiler.pressFeedWater} unit="bar" color="blue" />
            <KpiCard label="Feed Water Temp" value={s.boiler.tempFeedWater} unit="°C" color="blue" />
            <KpiCard label="Feed Water Flow" value={s.boiler.flowRateFeedWater} unit="TPH" color="blue" />
            <KpiCard label="Steam Drum Level" value={s.boiler.levelSteamDrum} unit="%" color="green" />
            <KpiCard label="Steam Drum Press" value={s.boiler.pressSteamDrum} unit="bar" color="green" />
            <KpiCard label="Main Steam (LT)" value={s.boiler.tempMainSteamLT} unit="°C" color="amber" />
            <KpiCard label="Main Steam Press" value={s.boiler.pressMainSteam} unit="bar" color="green" />
            <KpiCard label="Main Steam (SH)" value={s.boiler.tempMainSteamSH} unit="°C" color="red" />
            <KpiCard label="Main Steam Flow" value={s.boiler.flowRateMainSteam} unit="TPH" color="green" />
          </div>
        </Section>

        {/* ═══ STEAM EXHAUST ═══ */}
        <Section icon={<Wind className="w-4 h-4 text-indigo-500" />} title="Steam Exhaust">
          <div className="grid grid-cols-2 gap-3">
            <KpiCard label="Temp Exhaust" value={s.steamExhaust.tempExhaust} unit="°C" color="slate" />
            <KpiCard label="Vacuum" value={s.steamExhaust.vacuum} unit="bar(g)" color="slate" />
          </div>
        </Section>

        {/* ═══ WATER TREATMENT ═══ */}
        <Section icon={<Droplets className="w-4 h-4 text-cyan-600" />} title="Water Treatment">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <KpiCard label="Clear Water Tank" value={s.waterTreatment.clearWaterTank} unit="m³" color="blue" />
            <KpiCard label="UF Water Tank" value={s.waterTreatment.ufWaterTank} unit="m³" color={s.waterTreatment.ufWaterTank < 15 ? "amber" : "blue"} />
            <KpiCard label="RO Water Tank" value={s.waterTreatment.roWaterTank} unit="m³" color="blue" />
            <KpiCard label="DI Water Tank" value={s.waterTreatment.diWaterTank} unit="m³" color="blue" />
          </div>
        </Section>

        {/* ═══ ELECTRICAL GENERATION ═══ */}
        <Section icon={<BarChart3 className="w-4 h-4 text-purple-600" />} title="Electrical Generation & Operation">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-card rounded-xl border border-border p-4">
              <h4 className="text-xs font-semibold text-muted mb-3">Generation vs Target</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={[
                  { name: "Generate", target: r.electrical.generatePower.target, actual: r.electrical.generatePower.actual },
                  { name: "Export", target: r.electrical.exportPower.target, actual: r.electrical.exportPower.actual },
                  { name: "Factory", target: r.electrical.factoryUsing.target, actual: r.electrical.factoryUsing.actual },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v) => `${v} kWh`} />
                  <Bar dataKey="target" fill="#cbd5e1" name="Target" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="actual" fill="#16a34a" name="Actual" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              <PctCard label="Generate Power" pct={r.electrical.generatePower.pct} actual={r.electrical.generatePower.actual} target={r.electrical.generatePower.target} />
              <PctCard label="Export Power" pct={r.electrical.exportPower.pct} actual={r.electrical.exportPower.actual} target={r.electrical.exportPower.target} />
              <PctCard label="Factory Using" pct={r.electrical.factoryUsing.pct} actual={r.electrical.factoryUsing.actual} target={r.electrical.factoryUsing.target} />
              <div className="bg-card rounded-xl border border-border p-3">
                <h4 className="text-xs font-semibold text-muted mb-2">Operation Time</h4>
                <div className="flex items-center gap-3">
                  <Battery className="w-5 h-5 text-green-600" />
                  <div className="flex-1">
                    <div className="flex justify-between text-sm">
                      <span>Sync ≥ 9MW</span>
                      <span className="font-bold text-green-700">{r.operationTime.syncAbove9MW} hrs ({r.operationTime.syncPct}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 mt-1">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: `${r.operationTime.syncPct}%` }} />
                    </div>
                  </div>
                </div>
                {r.operationTime.breakdown > 0 && (
                  <p className="text-xs text-red-600 mt-1">Breakdown: {r.operationTime.breakdown} hrs</p>
                )}
              </div>
            </div>
          </div>
        </Section>

        {/* ═══ TRENDS ═══ */}
        {trendData.length > 2 && (
          <Section icon={<BarChart3 className="w-4 h-4 text-green-600" />} title="Plant Readings Trend">
            <div className="bg-card rounded-xl border border-border p-4">
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="time" tick={{ fontSize: 9 }} />
                  <YAxis tick={{ fontSize: 10 }} domain={[8, 12]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="grossMW" stroke="#16a34a" strokeWidth={2} name="Gross MW" dot />
                  <Line type="monotone" dataKey="exportMW" stroke="#2563eb" strokeWidth={2} name="Export MW" dot />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Section>
        )}

        {/* ═══ QUICK STATUS ═══ */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="text-sm font-semibold mb-3">Equipment Status</h3>
            <div className="space-y-2">
              {[
                { label: "Running", count: equipmentList.filter((e) => e.status === "running").length, color: "bg-green-500" },
                { label: "Standby", count: equipmentList.filter((e) => e.status === "standby").length, color: "bg-blue-400" },
                { label: "Maintenance", count: maintenanceCount, color: "bg-amber-500" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <span className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="text-sm flex-1">{item.label}</span>
                  <span className="text-sm font-bold">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="text-sm font-semibold mb-3">Active Work Orders <span className="text-xs font-normal text-muted">({openWOs})</span></h3>
            <div className="space-y-2">
              {workOrders.filter((w) => w.status !== "completed").slice(0, 4).map((wo) => (
                <div key={wo.id} className="flex items-start gap-2 text-sm">
                  <span className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${wo.priority === "critical" ? "bg-red-500" : wo.priority === "high" ? "bg-amber-500" : "bg-blue-400"}`} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{wo.title}</p>
                    <p className="text-xs text-muted">{wo.id} · {wo.assignee}</p>
                  </div>
                  <span className="text-xs text-muted shrink-0">{wo.dueDate}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

// ─── Reusable Components ──────────────────────────────────────
function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="text-sm font-semibold text-muted mb-2 flex items-center gap-2">{icon} {title}</h3>
      {children}
    </section>
  );
}

function KpiCard({ label, value, unit, color }: { label: string; value: number | string; unit: string; color: string }) {
  const cm: Record<string, string> = {
    green: "bg-green-50 border-green-200 text-green-800",
    amber: "bg-amber-50 border-amber-200 text-amber-800",
    red: "bg-red-50 border-red-200 text-red-800",
    blue: "bg-blue-50 border-blue-200 text-blue-800",
    slate: "bg-slate-50 border-slate-200 text-slate-700",
  };
  return (
    <div className={`rounded-xl border p-3 ${cm[color] ?? cm.slate}`}>
      <p className="text-[11px] font-medium opacity-70 leading-tight">{label}</p>
      <p className="text-xl font-bold mt-0.5">{value}<span className="text-xs font-normal ml-1">{unit}</span></p>
    </div>
  );
}

function FanCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-card rounded-xl border border-border p-3 text-center">
      <Fan className="w-5 h-5 mx-auto text-muted mb-1 animate-spin" style={{ animationDuration: "3s" }} />
      <p className="text-xs text-muted">{label}</p>
      <p className="text-lg font-bold">{value}<span className="text-xs font-normal ml-0.5">Hz</span></p>
    </div>
  );
}

function PctCard({ label, pct, actual, target }: { label: string; pct: number; actual: number; target: number }) {
  const isGood = pct >= 98;
  return (
    <div className="bg-card rounded-xl border border-border p-3">
      <div className="flex justify-between items-center">
        <span className="text-sm">{label}</span>
        <span className={`text-sm font-bold ${isGood ? "text-green-700" : "text-red-600"}`}>{pct.toFixed(2)}%</span>
      </div>
      <div className="flex justify-between text-xs text-muted mt-1">
        <span>Target: {target.toLocaleString()} kWh</span>
        <span>Actual: {actual.toLocaleString()} kWh</span>
      </div>
    </div>
  );
}
