"use client";

import { useState } from "react";
import AppShell from "@/components/AppShell";
import { shiftReports } from "@/lib/mock-data";
import { Sun, Moon, ChevronDown, ChevronUp, Users, Flame, Zap, Droplets, Battery } from "lucide-react";

export default function ShiftLogPage() {
  const [expandedId, setExpandedId] = useState<string | null>(shiftReports[shiftReports.length - 1]?.id ?? null);

  return (
    <AppShell>
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold">Shift Operation Report</h2>
          <p className="text-sm text-muted">FM013 — รายงานประจำกะ (GGH-FM-PD-013)</p>
        </div>

        <div className="space-y-3">
          {[...shiftReports].reverse().map((r) => {
            const isExpanded = expandedId === r.id;
            const s = r.averages;
            return (
              <div key={r.id} className="bg-card rounded-xl border border-border overflow-hidden">
                {/* Header */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : r.id)}
                  className="w-full flex items-center gap-3 p-4 text-left hover:bg-slate-50 transition-colors"
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${r.shift === "Day" ? "bg-amber-100 text-amber-700" : "bg-indigo-100 text-indigo-700"}`}>
                    {r.shift === "Day" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm">{r.date}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.shift === "Day" ? "bg-amber-100 text-amber-800" : "bg-indigo-100 text-indigo-800"}`}>
                        {r.shift} Shift ({r.timeIn}-{r.timeOut})
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">Team {r.team}</span>
                    </div>
                    <p className="text-xs text-muted mt-0.5">Reported by: {r.reportedBy}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-green-700">{s.generator.grossGeneration} MW</p>
                    <p className="text-xs text-muted">Export {s.generator.export} MW</p>
                  </div>
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-muted" /> : <ChevronDown className="w-4 h-4 text-muted" />}
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-0 border-t border-border space-y-4">
                    {/* Team */}
                    <div className="pt-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="w-4 h-4 text-muted" />
                        <span className="text-xs font-semibold text-muted">Team Members</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {r.members.map((m) => (
                          <span key={m.name} className="px-2 py-1 bg-slate-50 rounded text-xs">
                            {m.name} <span className="text-muted">({m.position})</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Generator */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Zap className="w-4 h-4 text-green-600" />
                        <span className="text-xs font-semibold text-muted">Generator (Avg)</span>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <MiniCard label="Gross" value={`${s.generator.grossGeneration} MW`} />
                        <MiniCard label="Export" value={`${s.generator.export} MW`} />
                        <MiniCard label="Internal Load" value={`${s.generator.internalLoad} MW`} />
                      </div>
                    </div>

                    {/* Fuel */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Flame className="w-4 h-4 text-amber-600" />
                        <span className="text-xs font-semibold text-muted">Fuel Mix & Consumption</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead className="bg-slate-50 text-muted">
                            <tr>
                              <th className="px-2 py-1.5 text-left">Fuel</th>
                              <th className="px-2 py-1.5 text-right">Ratio</th>
                              <th className="px-2 py-1.5 text-right">Moisture</th>
                              <th className="px-2 py-1.5 text-right">Density</th>
                              <th className="px-2 py-1.5 text-right">LHV (kJ/kg)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {r.fuelTypes.map((f) => (
                              <tr key={f.name} className="border-t border-border">
                                <td className="px-2 py-1.5 font-medium">{f.name} ({f.nameTh})</td>
                                <td className="px-2 py-1.5 text-right font-bold">{f.ratio}%</td>
                                <td className="px-2 py-1.5 text-right">{f.moisture}%</td>
                                <td className="px-2 py-1.5 text-right">{f.density}</td>
                                <td className="px-2 py-1.5 text-right">{f.lhv.toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
                        <MiniCard label="DCS Total" value={`${r.fuelConsumption.dcsTotal} Ton`} />
                        <MiniCard label="Belt Total" value={`${r.fuelConsumption.beltTotal} Ton`} />
                        <MiniCard label="Heat Rate" value={`${r.fuelConsumption.heatRate.toLocaleString()} kJ/kWh`} />
                        <MiniCard label="Cost" value={`${r.fuelConsumption.fuelCost.thbPerKwh} THB/kWh`} />
                      </div>
                    </div>

                    {/* Boiler & Combustion */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <span className="text-xs font-semibold text-muted">Combustion (Avg)</span>
                        <div className="grid grid-cols-2 gap-2 mt-1">
                          <MiniCard label="Top Comb." value={`${s.combustion.tempTopCombustion}°C`} />
                          <MiniCard label="O₂" value={`${s.combustion.oxygen}%`} />
                          <MiniCard label="Flue Gas" value={`${s.combustion.tempFlueGasOutlet}°C`} />
                          <MiniCard label="Draft" value={`${s.combustion.draft} mbar`} />
                        </div>
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-muted">Boiler (Avg)</span>
                        <div className="grid grid-cols-2 gap-2 mt-1">
                          <MiniCard label="Steam (SH)" value={`${s.boiler.tempMainSteamSH}°C`} />
                          <MiniCard label="Steam Press" value={`${s.boiler.pressMainSteam} bar`} />
                          <MiniCard label="Steam Flow" value={`${s.boiler.flowRateMainSteam} TPH`} />
                          <MiniCard label="Drum Level" value={`${s.boiler.levelSteamDrum}%`} />
                        </div>
                      </div>
                    </div>

                    {/* Water */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Droplets className="w-4 h-4 text-cyan-600" />
                        <span className="text-xs font-semibold text-muted">Water & Steam Consumption</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead className="bg-slate-50 text-muted">
                            <tr>
                              <th className="px-2 py-1.5 text-left">Item</th>
                              <th className="px-2 py-1.5 text-right">Target</th>
                              <th className="px-2 py-1.5 text-right">Used</th>
                              <th className="px-2 py-1.5 text-right">%</th>
                            </tr>
                          </thead>
                          <tbody>
                            {[
                              { label: "Demin", ...r.waterSteamConsumption.demin },
                              { label: "Feed Water", ...r.waterSteamConsumption.feedWater },
                              { label: "Steam", ...r.waterSteamConsumption.steam },
                              { label: "Make Up UF", ...r.waterSteamConsumption.makeUpUF },
                              { label: "Make Up CT", ...r.waterSteamConsumption.makeUpCoolingTower },
                            ].map((item) => (
                              <tr key={item.label} className="border-t border-border">
                                <td className="px-2 py-1.5 font-medium">{item.label}</td>
                                <td className="px-2 py-1.5 text-right">{item.target}</td>
                                <td className="px-2 py-1.5 text-right font-bold">{item.used}</td>
                                <td className="px-2 py-1.5 text-right">
                                  <span className={item.pct > 110 ? "text-amber-600 font-medium" : ""}>{item.pct}%</span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Water Production */}
                    <div>
                      <span className="text-xs font-semibold text-muted">Water Production</span>
                      <div className="grid grid-cols-3 md:grid-cols-5 gap-2 mt-1">
                        <MiniCard label="Raw Water" value={`${r.waterProduction.rawWater} m³`} />
                        <MiniCard label="Clarifier" value={`${r.waterProduction.clarifier} m³`} />
                        <MiniCard label="UF" value={`${r.waterProduction.uf} m³`} />
                        <MiniCard label="RO" value={`${r.waterProduction.ro} m³`} />
                        <MiniCard label="EDI" value={`${r.waterProduction.edi} m³`} />
                      </div>
                    </div>

                    {/* Electrical */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Battery className="w-4 h-4 text-purple-600" />
                        <span className="text-xs font-semibold text-muted">Electrical & Operation</span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        <MiniCard label="Generate" value={`${r.electrical.generatePower.actual.toLocaleString()} kWh (${r.electrical.generatePower.pct}%)`} />
                        <MiniCard label="Export" value={`${r.electrical.exportPower.actual.toLocaleString()} kWh (${r.electrical.exportPower.pct}%)`} />
                        <MiniCard label="Factory" value={`${r.electrical.factoryUsing.actual.toLocaleString()} kWh (${r.electrical.factoryUsing.pct}%)`} />
                      </div>
                      <div className="mt-2 bg-green-50 rounded-lg p-2 text-xs">
                        <span className="font-semibold text-green-800">Sync ≥ 9MW: {r.operationTime.syncAbove9MW} hrs ({r.operationTime.syncPct}%)</span>
                        {r.operationTime.breakdown > 0 && <span className="text-red-600 ml-3">Breakdown: {r.operationTime.breakdown} hrs</span>}
                      </div>
                    </div>

                    {/* Signatures */}
                    <div className="flex gap-4 text-xs text-muted pt-2 border-t border-border">
                      <span>Reported: {r.reportedBy}</span>
                      <span>Checked: {r.checkedBy}</span>
                      <span>Approved: {r.approvedBy}</span>
                    </div>

                    {/* Notes */}
                    {r.notes && (
                      <div className="bg-slate-50 rounded-lg p-2 text-sm">{r.notes}</div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}

function MiniCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-50 rounded-lg p-2">
      <p className="text-[10px] text-muted">{label}</p>
      <p className="text-sm font-bold">{value}</p>
    </div>
  );
}
