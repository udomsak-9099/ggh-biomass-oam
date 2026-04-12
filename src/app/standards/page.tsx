"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { currentSnapshot } from "@/lib/mock-data";
import {
  calcBoilerPerformance,
  calcTurbinePerformance,
  getMonitoredParams,
  type ParamStatus,
} from "@/lib/din-standards";
import {
  ShieldCheck,
  AlertTriangle,
  CircleAlert,
  CheckCircle2,
  Flame,
  Gauge,
  Zap,
  Droplets,
  Filter,
  Info,
  Shield,
  Wrench,
  HardHat,
  ClipboardCheck,
  Thermometer,
  PipetteIcon,
} from "lucide-react";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";

const statusConfig: Record<ParamStatus, { label: string; color: string; bg: string; icon: typeof CheckCircle2 }> = {
  normal: { label: "Normal", color: "text-green-700", bg: "bg-green-50 border-green-200", icon: CheckCircle2 },
  warning: { label: "Warning", color: "text-amber-700", bg: "bg-amber-50 border-amber-200", icon: AlertTriangle },
  alarm: { label: "Alarm", color: "text-red-700", bg: "bg-red-50 border-red-200", icon: CircleAlert },
  "n/a": { label: "N/A", color: "text-slate-500", bg: "bg-slate-50 border-slate-200", icon: Info },
};

const sectionIcons: Record<string, typeof Flame> = {
  "Boiler Performance": Gauge,
  "Combustion Control": Flame,
  "Heat Recovery": Flame,
  "Heat Losses": Flame,
  "Steam Parameters": Gauge,
  "Turbine Efficiency": Zap,
  "Condenser": Zap,
  "Generator": Zap,
  "Plant Performance": Zap,
  "Fuel Quality": Flame,
  "Water Quality": Droplets,
  "TRD 601 — Boiler Operation": Shield,
  "TRD 604 — Safety Valves": ShieldCheck,
  "TRD 301 — Pressure Parts": Wrench,
  "TRD 201 — Materials": Thermometer,
  "TRD 108 — Water Quality": PipetteIcon,
  "TRD 401 — Piping": Gauge,
  "TRD 602 — Supervision": HardHat,
  "TRD 700 — Inspection": ClipboardCheck,
};

export default function StandardsPage() {
  const r = currentSnapshot;
  const bp = calcBoilerPerformance(r);
  const tp = calcTurbinePerformance(r);
  const params = getMonitoredParams(r);
  const [filterStatus, setFilterStatus] = useState<ParamStatus | "all">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = filterStatus === "all" ? params : params.filter((p) => p.status === filterStatus);
  const alarmCount = params.filter((p) => p.status === "alarm").length;
  const warningCount = params.filter((p) => p.status === "warning").length;
  const normalCount = params.filter((p) => p.status === "normal").length;

  // Group by section
  const sections = [...new Set(params.map((p) => p.section))];

  // Losses chart data
  const lossesData = [
    { name: "Dry Flue Gas (L1)", value: bp.dryFlueGasLoss, fill: "#ef4444" },
    { name: "Moisture Fuel (L2)", value: bp.moistureInFuelLoss, fill: "#f59e0b" },
    { name: "H₂ Combustion (L3)", value: bp.hydrogenCombustionLoss, fill: "#3b82f6" },
    { name: "Unburnt C (L4)", value: bp.unburnCarbonLoss, fill: "#8b5cf6" },
    { name: "Radiation (L5)", value: bp.radiationLoss, fill: "#ec4899" },
    { name: "Other (L6)", value: bp.otherLosses, fill: "#6b7280" },
  ];

  // Radar data for key performance
  const radarData = [
    { metric: "Boiler η", value: bp.boilerEfficiencyIndirect, max: 100 },
    { metric: "Turbine η", value: tp.isentropicEfficiency, max: 100 },
    { metric: "Generator η", value: tp.generatorEfficiency, max: 100 },
    { metric: "Plant η", value: tp.overallPlantEfficiency, max: 40 },
    { metric: "Vacuum", value: Math.abs(r.averages.steamExhaust.vacuum) * 100, max: 100 },
    { metric: "Combustion", value: Math.min(r.averages.combustion.tempTopCombustion / 10, 100), max: 100 },
  ];

  return (
    <AppShell>
      <div className="space-y-5">
        {/* Header */}
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-primary" />
            Standards Monitoring
          </h2>
          <p className="text-sm text-muted">DIN 1942 (Boiler) · DIN 1943 (Turbine) · ISO 17225 · VGB-S-010-T</p>
        </div>

        {/* Status Summary */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
            <CheckCircle2 className="w-6 h-6 mx-auto text-green-600 mb-1" />
            <p className="text-2xl font-bold text-green-800">{normalCount}</p>
            <p className="text-xs text-green-700">Normal</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center">
            <AlertTriangle className="w-6 h-6 mx-auto text-amber-600 mb-1" />
            <p className="text-2xl font-bold text-amber-800">{warningCount}</p>
            <p className="text-xs text-amber-700">Warning</p>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
            <CircleAlert className="w-6 h-6 mx-auto text-red-600 mb-1" />
            <p className="text-2xl font-bold text-red-800">{alarmCount}</p>
            <p className="text-xs text-red-700">Alarm</p>
          </div>
        </div>

        {/* Key Performance Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Efficiency Radar */}
          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="text-sm font-semibold mb-2">Plant Efficiency Overview</h3>
            <ResponsiveContainer width="100%" height={250}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10 }} />
                <PolarRadiusAxis tick={{ fontSize: 9 }} domain={[0, 100]} />
                <Radar dataKey="value" stroke="#16a34a" fill="#16a34a" fillOpacity={0.3} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Boiler Heat Losses */}
          <div className="bg-card rounded-xl border border-border p-4">
            <h3 className="text-sm font-semibold mb-2">
              DIN 1942 — Boiler Heat Losses
              <span className="ml-2 text-xs font-normal text-muted">Total: {bp.totalLosses}%</span>
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={lossesData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 10 }} unit="%" />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 9 }} width={120} />
                <Tooltip formatter={(v) => `${v}%`} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {lossesData.map((d, i) => (
                    <Cell key={i} fill={d.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Key Numbers */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <KpiBox label="Boiler Efficiency" sublabel="DIN 1942 Indirect" value={bp.boilerEfficiencyIndirect} unit="%" good={bp.boilerEfficiencyIndirect >= 80} />
          <KpiBox label="Turbine Isentropic η" sublabel="DIN 1943" value={tp.isentropicEfficiency} unit="%" good={tp.isentropicEfficiency >= 70} />
          <KpiBox label="Excess Air Ratio (λ)" sublabel="DIN 1942 §6" value={bp.excessAirRatio} unit="" good={bp.excessAirRatio >= 1.15 && bp.excessAirRatio <= 1.60} />
          <KpiBox label="Overall Plant η" sublabel="DIN 1942+1943" value={tp.overallPlantEfficiency} unit="%" good={tp.overallPlantEfficiency >= 20} />
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted" />
          {(["all", "alarm", "warning", "normal"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filterStatus === s ? "bg-primary text-white" : "bg-card border border-border text-muted hover:bg-slate-50"
              }`}
            >
              {s === "all" ? `All (${params.length})` : `${s.charAt(0).toUpperCase() + s.slice(1)} (${params.filter((p) => p.status === s).length})`}
            </button>
          ))}
        </div>

        {/* Parameter Cards by Section */}
        {sections.map((section) => {
          const sectionParams = filtered.filter((p) => p.section === section);
          if (sectionParams.length === 0) return null;
          const SIcon = sectionIcons[section] || Gauge;
          return (
            <div key={section}>
              <h3 className="text-sm font-semibold text-muted mb-2 flex items-center gap-2">
                <SIcon className="w-4 h-4" />
                {section}
              </h3>
              <div className="space-y-2">
                {sectionParams.map((p) => {
                  const sc = statusConfig[p.status];
                  const StatusIcon = sc.icon;
                  const isExpanded = expandedId === p.id;
                  return (
                    <div key={p.id} className={`rounded-xl border p-3 ${sc.bg}`}>
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : p.id)}
                        className="w-full flex items-center gap-3 text-left"
                      >
                        <StatusIcon className={`w-5 h-5 shrink-0 ${sc.color}`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-muted">{p.id}</span>
                            <span className="text-xs px-1.5 py-0.5 rounded bg-white/60 font-medium">{p.standard}</span>
                          </div>
                          <p className="font-semibold text-sm">{p.name}</p>
                          <p className="text-xs text-muted">{p.nameTh}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className={`text-xl font-bold ${sc.color}`}>
                            {p.value}
                            <span className="text-xs font-normal ml-1">{p.unit}</span>
                          </p>
                          {p.target !== undefined && (
                            <p className="text-[10px] text-muted">Target: {p.target} {p.unit}</p>
                          )}
                          {(p.min !== undefined || p.max !== undefined) && (
                            <p className="text-[10px] text-muted">
                              Range: {p.min ?? "—"} ~ {p.max ?? "—"} {p.unit}
                            </p>
                          )}
                        </div>
                      </button>
                      {isExpanded && (
                        <div className="mt-2 pt-2 border-t border-current/10 text-sm">
                          <p>{p.description}</p>
                          {p.target !== undefined && (
                            <div className="mt-2">
                              <div className="flex justify-between text-xs mb-1">
                                <span>{p.min ?? 0} {p.unit}</span>
                                <span className="font-medium">Target: {p.target}</span>
                                <span>{p.max ?? 100} {p.unit}</span>
                              </div>
                              <div className="w-full bg-white/50 rounded-full h-3 relative">
                                <div
                                  className={`h-3 rounded-full ${p.status === "normal" ? "bg-green-500" : p.status === "warning" ? "bg-amber-500" : "bg-red-500"}`}
                                  style={{
                                    width: `${Math.min(100, Math.max(5, ((p.value - (p.min ?? 0)) / ((p.max ?? 100) - (p.min ?? 0))) * 100))}%`,
                                  }}
                                />
                                {/* Target marker */}
                                <div
                                  className="absolute top-0 w-0.5 h-3 bg-slate-800"
                                  style={{
                                    left: `${((p.target - (p.min ?? 0)) / ((p.max ?? 100) - (p.min ?? 0))) * 100}%`,
                                  }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Standards Reference */}
        <div className="bg-card rounded-xl border border-border p-4">
          <h3 className="text-sm font-semibold mb-2">Reference Standards</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-50 rounded-lg p-2">
              <p className="font-bold">DIN 1942</p>
              <p className="text-muted">Acceptance tests for steam generators — Boiler efficiency, heat losses, combustion</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-2">
              <p className="font-bold">DIN 1943</p>
              <p className="text-muted">Thermal acceptance tests for steam turbines — Heat rate, isentropic efficiency</p>
            </div>
            <div className="bg-green-50 rounded-lg p-2 border border-green-200">
              <p className="font-bold text-green-800">TRD 601 — Boiler Operation</p>
              <p className="text-green-700">Operating limits, pressure/level protection, startup rates, metal temperature limits</p>
            </div>
            <div className="bg-green-50 rounded-lg p-2 border border-green-200">
              <p className="font-bold text-green-800">TRD 604 — Safety Valves</p>
              <p className="text-green-700">Safety valve set pressure, accumulation limits, margin monitoring</p>
            </div>
            <div className="bg-green-50 rounded-lg p-2 border border-green-200">
              <p className="font-bold text-green-800">TRD 301 — Pressure Parts</p>
              <p className="text-green-700">Wall thickness calculation, corrosion allowance, NDT requirements</p>
            </div>
            <div className="bg-green-50 rounded-lg p-2 border border-green-200">
              <p className="font-bold text-green-800">TRD 201 — Materials</p>
              <p className="text-green-700">Material temperature limits (P91, 16Mo3), creep life, allowable stress</p>
            </div>
            <div className="bg-green-50 rounded-lg p-2 border border-green-200">
              <p className="font-bold text-green-800">TRD 108 — Water Quality</p>
              <p className="text-green-700">Feed water quality, deaeration, DI water reserve, pump differential pressure</p>
            </div>
            <div className="bg-green-50 rounded-lg p-2 border border-green-200">
              <p className="font-bold text-green-800">TRD 401 — Piping</p>
              <p className="text-green-700">Thermal expansion, temperature change rate limits, design temperature compliance</p>
            </div>
            <div className="bg-green-50 rounded-lg p-2 border border-green-200">
              <p className="font-bold text-green-800">TRD 602 — Supervision</p>
              <p className="text-green-700">Minimum qualified staff per shift, Shift Leader requirement, certification</p>
            </div>
            <div className="bg-green-50 rounded-lg p-2 border border-green-200">
              <p className="font-bold text-green-800">TRD 700 — Inspection</p>
              <p className="text-green-700">Periodic inspection intervals, hydraulic testing, remaining life assessment</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-2">
              <p className="font-bold">ISO 17225</p>
              <p className="text-muted">Solid biofuels — Fuel specifications and classes</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-2">
              <p className="font-bold">VGB-S-010-T</p>
              <p className="text-muted">Feed water, boiler water, steam quality for power plants</p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function KpiBox({ label, sublabel, value, unit, good }: { label: string; sublabel: string; value: number; unit: string; good: boolean }) {
  return (
    <div className={`rounded-xl border p-3 ${good ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"}`}>
      <p className="text-[10px] text-muted">{sublabel}</p>
      <p className="text-xs font-medium opacity-80">{label}</p>
      <p className={`text-2xl font-bold ${good ? "text-green-800" : "text-amber-800"}`}>
        {value}<span className="text-xs font-normal ml-1">{unit}</span>
      </p>
    </div>
  );
}
