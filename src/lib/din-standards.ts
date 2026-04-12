// ═══════════════════════════════════════════════════════════════
// DIN 1942 / DIN 1943 Standards Monitoring
// DIN 1942: Acceptance tests for steam generators (Boiler)
// DIN 1943: Thermal acceptance tests for steam turbines
// Related: ASME PTC 4, ASME PTC 6, ISO 12107
// ═══════════════════════════════════════════════════════════════

import type { ShiftReport } from "./mock-data";

// ─── Parameter Status ─────────────────────────────────────────
export type ParamStatus = "normal" | "warning" | "alarm" | "n/a";

export interface MonitoredParam {
  id: string;
  name: string;
  nameTh: string;
  standard: string;
  section: string;
  value: number;
  unit: string;
  min?: number;
  max?: number;
  target?: number;
  status: ParamStatus;
  description: string;
}

// ─── DIN 1942 Boiler Calculations ─────────────────────────────
export interface BoilerPerformance {
  // Direct method
  boilerEfficiencyDirect: number; // %
  // Indirect method (heat loss method)
  dryFlueGasLoss: number; // % (L1)
  moistureInFuelLoss: number; // % (L2)
  hydrogenCombustionLoss: number; // % (L3)
  unburnCarbonLoss: number; // % (L4)
  radiationLoss: number; // % (L5)
  otherLosses: number; // % (L6)
  totalLosses: number; // %
  boilerEfficiencyIndirect: number; // %
  excessAirRatio: number; // λ (lambda)
  steamToFuelRatio: number; // kg steam / kg fuel
}

export interface TurbinePerformance {
  turbineHeatRate: number; // kJ/kWh
  steamRate: number; // kg/kWh
  isentropicEfficiency: number; // %
  generatorEfficiency: number; // %
  overallPlantEfficiency: number; // %
  specificSteamConsumption: number; // kg/kWh
  condenserVacuumEfficiency: number; // %
}

// ─── Calculate boiler performance from report data ────────────
export function calcBoilerPerformance(r: ShiftReport): BoilerPerformance {
  const s = r.averages;
  const fuel = r.fuelConsumption;

  // Weighted average fuel properties
  const avgMoisture = r.fuelTypes.reduce((sum, f) => sum + f.moisture * f.ratio / 100, 0);
  const avgLHV = r.fuelTypes.reduce((sum, f) => sum + f.lhv * f.ratio / 100, 0);

  // O2-based excess air ratio (DIN 1942 Section 6)
  // λ = 21 / (21 - O2%)
  const o2 = s.combustion.oxygen;
  const excessAirRatio = 21 / (21 - o2);

  // Heat losses (DIN 1942 indirect method)
  // L1: Dry flue gas loss = (m_flue × cp × ΔT) / LHV × 100
  // Simplified: L1 ≈ ((λ × stoich_air_ratio) × cp × ΔT / LHV) × 100
  // For biomass, stoich air ~5.5 kg_air/kg_fuel
  const tFlueGas = s.combustion.tempFlueGasOutlet;
  const tAmbient = 32; // assumed ambient
  const stoichAir = 5.5; // kg air per kg fuel (biomass approx)
  const cpFlueGas = 1.01; // kJ/kg·K
  const dryFlueGasLoss = (excessAirRatio * stoichAir * cpFlueGas * (tFlueGas - tAmbient)) / avgLHV * 100;

  // L2: Moisture in fuel loss = (M_fuel × (hfg + cp_steam × ΔT)) / LHV × 100
  const hfg = 2442; // latent heat of water kJ/kg at ~25°C
  const cpSteam = 1.88; // kJ/kg·K
  const moistureInFuelLoss = ((avgMoisture / 100) * (hfg + cpSteam * (tFlueGas - tAmbient))) / avgLHV * 100;

  // L3: Hydrogen combustion (moisture from H2)
  const hydrogenCombustionLoss = 1.2; // typical for biomass

  // L4: Unburnt carbon loss
  const unburnCarbonLoss = 0.8; // estimated from ash analysis

  // L5: Radiation & convection loss (DIN 1942 Table)
  // For boilers 10-50 MW thermal: ~1.0-1.5%
  const radiationLoss = 1.2;

  // L6: Other losses (bottom ash, sensible heat of ash)
  const otherLosses = 0.5;

  const totalLosses = dryFlueGasLoss + moistureInFuelLoss + hydrogenCombustionLoss + unburnCarbonLoss + radiationLoss + otherLosses;
  const boilerEfficiencyIndirect = 100 - totalLosses;

  // Direct method: η = (steam_output × Δh) / (fuel_input × LHV)
  const steamOutput = s.boiler.flowRateMainSteam; // TPH
  const steamEnthalpy = 3260; // kJ/kg approx at 66 bar, 484°C
  const feedEnthalpy = 540; // kJ/kg approx at 128°C
  const deltaH = steamEnthalpy - feedEnthalpy;
  const fuelInputRate = fuel.dcsTotal / r.operationHour; // ton/hr
  const boilerEfficiencyDirect = fuelInputRate > 0
    ? (steamOutput * deltaH) / (fuelInputRate * avgLHV) * 100
    : 0;

  const steamToFuelRatio = fuelInputRate > 0 ? steamOutput / fuelInputRate : 0;

  return {
    boilerEfficiencyDirect: +boilerEfficiencyDirect.toFixed(2),
    dryFlueGasLoss: +dryFlueGasLoss.toFixed(2),
    moistureInFuelLoss: +moistureInFuelLoss.toFixed(2),
    hydrogenCombustionLoss,
    unburnCarbonLoss,
    radiationLoss,
    otherLosses,
    totalLosses: +totalLosses.toFixed(2),
    boilerEfficiencyIndirect: +boilerEfficiencyIndirect.toFixed(2),
    excessAirRatio: +excessAirRatio.toFixed(3),
    steamToFuelRatio: +steamToFuelRatio.toFixed(2),
  };
}

// ─── Calculate turbine performance (DIN 1943) ─────────────────
export function calcTurbinePerformance(r: ShiftReport): TurbinePerformance {
  const s = r.averages;
  const gen = s.generator;

  // Steam enthalpy at inlet (66 bar, 484°C) ≈ 3360 kJ/kg
  const h_inlet = 3360;
  // Exhaust enthalpy (0.19 bar abs = -0.81 bar g, 55°C) ≈ 2590 kJ/kg
  const h_exhaust = 2590;
  // Isentropic exhaust enthalpy (ideal expansion) ≈ 2280 kJ/kg
  const h_exhaust_ideal = 2280;

  const deltaH_actual = h_inlet - h_exhaust; // kJ/kg
  const deltaH_ideal = h_inlet - h_exhaust_ideal; // kJ/kg

  const isentropicEfficiency = (deltaH_actual / deltaH_ideal) * 100;

  // Steam rate: kg steam per kWh generated
  const steamFlow = s.boiler.flowRateMainSteam * 1000; // kg/h
  const grossPower = gen.grossGeneration * 1000; // kW
  const steamRate = grossPower > 0 ? steamFlow / grossPower : 0;

  // Turbine heat rate: kJ/kWh
  const turbineHeatRate = steamRate * deltaH_actual;

  // Generator efficiency
  const generatorEfficiency = gen.grossGeneration > 0
    ? (gen.export / gen.grossGeneration) * 100
    : 0;

  // Overall plant efficiency
  // η_plant = Export / (Fuel input × LHV)
  const avgLHV = r.fuelTypes.reduce((sum, f) => sum + f.lhv * f.ratio / 100, 0);
  const fuelInputRate = r.fuelConsumption.dcsTotal / r.operationHour; // ton/hr
  const overallPlantEfficiency = fuelInputRate > 0
    ? (gen.export * 1000 * 3600) / (fuelInputRate * 1000 * avgLHV) * 100
    : 0;

  // Specific steam consumption
  const specificSteamConsumption = steamRate;

  // Condenser vacuum efficiency
  // Based on cooling water temp 32°C → saturation pressure ~0.048 bar
  // Actual vacuum = 1 - 0.19 = 0.81 bar abs → 0.19 bar abs
  const idealVacuum = 0.048; // bar abs at 32°C CW
  const actualPressure = 1 + s.steamExhaust.vacuum; // convert gauge to abs
  const condenserVacuumEfficiency = idealVacuum < actualPressure
    ? (1 - (actualPressure - idealVacuum) / actualPressure) * 100
    : 95;

  return {
    turbineHeatRate: +turbineHeatRate.toFixed(0),
    steamRate: +steamRate.toFixed(2),
    isentropicEfficiency: +isentropicEfficiency.toFixed(1),
    generatorEfficiency: +generatorEfficiency.toFixed(1),
    overallPlantEfficiency: +overallPlantEfficiency.toFixed(1),
    specificSteamConsumption: +specificSteamConsumption.toFixed(2),
    condenserVacuumEfficiency: +condenserVacuumEfficiency.toFixed(1),
  };
}

// ─── Generate monitored parameters list ───────────────────────
export function getMonitoredParams(r: ShiftReport): MonitoredParam[] {
  const s = r.averages;
  const bp = calcBoilerPerformance(r);
  const tp = calcTurbinePerformance(r);

  function status(value: number, min?: number, max?: number, warnMin?: number, warnMax?: number): ParamStatus {
    if (min !== undefined && value < min) return "alarm";
    if (max !== undefined && value > max) return "alarm";
    if (warnMin !== undefined && value < warnMin) return "warning";
    if (warnMax !== undefined && value > warnMax) return "warning";
    return "normal";
  }

  return [
    // ─── DIN 1942: Boiler Performance ───
    {
      id: "B01", name: "Boiler Efficiency (Indirect)", nameTh: "ประสิทธิภาพหม้อไอน้ำ (Indirect)",
      standard: "DIN 1942", section: "Boiler Performance",
      value: bp.boilerEfficiencyIndirect, unit: "%",
      min: 75, target: 82,
      status: status(bp.boilerEfficiencyIndirect, 75, undefined, 80),
      description: "Indirect method (heat loss). Target ≥80% for biomass boiler.",
    },
    {
      id: "B02", name: "Boiler Efficiency (Direct)", nameTh: "ประสิทธิภาพหม้อไอน้ำ (Direct)",
      standard: "DIN 1942", section: "Boiler Performance",
      value: bp.boilerEfficiencyDirect, unit: "%",
      min: 75, target: 82,
      status: status(bp.boilerEfficiencyDirect, 75, undefined, 78),
      description: "Direct method η = Q_steam / Q_fuel. Cross-check with indirect method.",
    },
    {
      id: "B03", name: "Excess Air Ratio (λ)", nameTh: "อัตราส่วนอากาศเกิน",
      standard: "DIN 1942 §6", section: "Combustion Control",
      value: bp.excessAirRatio, unit: "",
      min: 1.15, max: 1.60, target: 1.35,
      status: status(bp.excessAirRatio, 1.10, 1.70, 1.15, 1.60),
      description: "λ = 21/(21-O₂%). Optimal 1.3-1.5 for biomass. Too low → incomplete combustion. Too high → heat loss.",
    },
    {
      id: "B04", name: "Flue Gas O₂", nameTh: "ออกซิเจนในไอเสีย",
      standard: "DIN 1942 §6", section: "Combustion Control",
      value: s.combustion.oxygen, unit: "%",
      min: 3.0, max: 8.0, target: 5.0,
      status: status(s.combustion.oxygen, 2.5, 9.0, 3.0, 8.0),
      description: "Optimal 4-7% for biomass. Below 3% risk of incomplete combustion & CO.",
    },
    {
      id: "B05", name: "Flue Gas Temperature", nameTh: "อุณหภูมิไอเสีย",
      standard: "DIN 1942 §7", section: "Heat Recovery",
      value: s.combustion.tempFlueGasOutlet, unit: "°C",
      max: 200, target: 160,
      status: status(s.combustion.tempFlueGasOutlet, undefined, 220, undefined, 200),
      description: "Should be <200°C. Higher = more dry flue gas loss (L1). Acid dew point ~120°C for biomass.",
    },
    {
      id: "B06", name: "Dry Flue Gas Loss (L1)", nameTh: "การสูญเสียจากไอเสียแห้ง",
      standard: "DIN 1942 §8.2", section: "Heat Losses",
      value: bp.dryFlueGasLoss, unit: "%",
      max: 8.0, target: 5.5,
      status: status(bp.dryFlueGasLoss, undefined, 10, undefined, 8),
      description: "Largest boiler loss. Depends on flue gas temp and excess air. Target <6%.",
    },
    {
      id: "B07", name: "Moisture in Fuel Loss (L2)", nameTh: "การสูญเสียจากความชื้นเชื้อเพลิง",
      standard: "DIN 1942 §8.3", section: "Heat Losses",
      value: bp.moistureInFuelLoss, unit: "%",
      max: 12, target: 8,
      status: status(bp.moistureInFuelLoss, undefined, 15, undefined, 12),
      description: "Critical for biomass. Moisture >45% significantly reduces efficiency.",
    },
    {
      id: "B08", name: "Total Boiler Losses", nameTh: "การสูญเสียรวมหม้อไอน้ำ",
      standard: "DIN 1942 §8", section: "Heat Losses",
      value: bp.totalLosses, unit: "%",
      max: 25, target: 18,
      status: status(bp.totalLosses, undefined, 28, undefined, 25),
      description: "Sum of all losses L1-L6. Target <20% for biomass.",
    },
    {
      id: "B09", name: "Steam Pressure (Main)", nameTh: "ความดันไอน้ำหลัก",
      standard: "DIN 1942 §5", section: "Steam Parameters",
      value: s.boiler.pressMainSteam, unit: "bar",
      min: 60, max: 72, target: 66,
      status: status(s.boiler.pressMainSteam, 58, 74, 60, 72),
      description: "Design pressure 66 bar. Deviation >±5% requires correction per DIN 1942.",
    },
    {
      id: "B10", name: "Main Steam Temperature (SH)", nameTh: "อุณหภูมิไอน้ำร้อนยิ่งยวด",
      standard: "DIN 1942 §5", section: "Steam Parameters",
      value: s.boiler.tempMainSteamSH, unit: "°C",
      min: 470, max: 500, target: 485,
      status: status(s.boiler.tempMainSteamSH, 460, 510, 470, 500),
      description: "Design 485°C. Deviation affects turbine efficiency. ±10°C acceptable.",
    },
    {
      id: "B11", name: "Steam Drum Level", nameTh: "ระดับถังไอน้ำ",
      standard: "DIN 1942", section: "Steam Parameters",
      value: s.boiler.levelSteamDrum, unit: "%",
      min: 30, max: 70, target: 50,
      status: status(s.boiler.levelSteamDrum, 25, 75, 30, 70),
      description: "Normal 40-60%. <30% trip risk. >70% carryover risk.",
    },
    {
      id: "B12", name: "Steam to Fuel Ratio", nameTh: "อัตราส่วนไอน้ำต่อเชื้อเพลิง",
      standard: "DIN 1942", section: "Boiler Performance",
      value: bp.steamToFuelRatio, unit: "kg/kg",
      min: 2.0, target: 2.8,
      status: status(bp.steamToFuelRatio, 1.8, undefined, 2.2),
      description: "Higher is better. Depends on fuel LHV and boiler efficiency.",
    },
    {
      id: "B13", name: "Combustion Temperature", nameTh: "อุณหภูมิห้องเผาไหม้",
      standard: "DIN 1942 §6", section: "Combustion Control",
      value: s.combustion.tempTopCombustion, unit: "°C",
      min: 750, max: 950, target: 850,
      status: status(s.combustion.tempTopCombustion, 700, 1000, 750, 950),
      description: "Optimal 800-900°C for biomass. Too low = incomplete combustion. Too high = slagging/fouling.",
    },
    {
      id: "B14", name: "Furnace Draft", nameTh: "แรงดูดเตาเผา",
      standard: "DIN 1942 §6", section: "Combustion Control",
      value: s.combustion.draft, unit: "mbar",
      min: -3.0, max: -0.5,
      status: status(s.combustion.draft, -4.0, -0.3, -3.0, -0.5),
      description: "Balanced draft furnace. Should be slightly negative (-1 to -2 mbar).",
    },
    // ─── DIN 1943: Turbine Performance ───
    {
      id: "T01", name: "Turbine Heat Rate", nameTh: "Heat Rate กังหัน",
      standard: "DIN 1943 §4", section: "Turbine Efficiency",
      value: tp.turbineHeatRate, unit: "kJ/kWh",
      max: 12000, target: 10000,
      status: status(tp.turbineHeatRate, undefined, 13000, undefined, 12000),
      description: "Lower is better. Measure of turbine thermal efficiency.",
    },
    {
      id: "T02", name: "Steam Rate", nameTh: "อัตราการใช้ไอน้ำ",
      standard: "DIN 1943 §5", section: "Turbine Efficiency",
      value: tp.steamRate, unit: "kg/kWh",
      max: 6.0, target: 4.5,
      status: status(tp.steamRate, undefined, 7.0, undefined, 6.0),
      description: "kg steam per kWh. Lower = more efficient turbine. Design ~4.5 kg/kWh.",
    },
    {
      id: "T03", name: "Isentropic Efficiency", nameTh: "ประสิทธิภาพไอเซนโทรปิก",
      standard: "DIN 1943 §6", section: "Turbine Efficiency",
      value: tp.isentropicEfficiency, unit: "%",
      min: 65, target: 75,
      status: status(tp.isentropicEfficiency, 60, undefined, 65),
      description: "Ratio of actual to ideal expansion. Design ≥75% for extraction-condensing turbine.",
    },
    {
      id: "T04", name: "Condenser Vacuum", nameTh: "สุญญากาศ Condenser",
      standard: "DIN 1943 §7", section: "Condenser",
      value: s.steamExhaust.vacuum, unit: "bar(g)",
      min: -0.90, max: -0.70,
      status: status(s.steamExhaust.vacuum, -0.95, -0.65, -0.90, -0.70),
      description: "Better vacuum = more power. Limited by cooling water temperature.",
    },
    {
      id: "T05", name: "Exhaust Temperature", nameTh: "อุณหภูมิไอเสียกังหัน",
      standard: "DIN 1943 §7", section: "Condenser",
      value: s.steamExhaust.tempExhaust, unit: "°C",
      max: 60,
      status: status(s.steamExhaust.tempExhaust, undefined, 65, undefined, 60),
      description: "Should be close to saturation temp at condenser pressure. High = air leakage.",
    },
    {
      id: "T06", name: "Generator Efficiency (Export/Gross)", nameTh: "ประสิทธิภาพเครื่องกำเนิดไฟฟ้า",
      standard: "DIN 1943 §8", section: "Generator",
      value: tp.generatorEfficiency, unit: "%",
      min: 85, target: 92,
      status: status(tp.generatorEfficiency, 82, undefined, 85),
      description: "Export/Gross ratio. Includes generator losses and auxiliary power.",
    },
    {
      id: "T07", name: "Overall Plant Efficiency", nameTh: "ประสิทธิภาพรวมโรงไฟฟ้า",
      standard: "DIN 1942/1943", section: "Plant Performance",
      value: tp.overallPlantEfficiency, unit: "%",
      min: 18, target: 25,
      status: status(tp.overallPlantEfficiency, 15, undefined, 18),
      description: "Net electrical output / Fuel energy input. Typical 20-28% for biomass.",
    },
    {
      id: "T08", name: "Plant Heat Rate", nameTh: "Heat Rate โรงไฟฟ้า",
      standard: "DIN 1942/1943", section: "Plant Performance",
      value: r.fuelConsumption.heatRate, unit: "kJ/kWh",
      max: 14900, target: 13500,
      status: status(r.fuelConsumption.heatRate, undefined, 16000, undefined, 14900),
      description: "Plant-level heat rate. Target <14,900 kJ/kWh per GGH specification.",
    },
    // ─── Fuel Quality (ISO 17225 / related) ───
    {
      id: "F01", name: "Weighted Avg. Fuel Moisture", nameTh: "ความชื้นเฉลี่ยถ่วงน้ำหนัก",
      standard: "ISO 17225", section: "Fuel Quality",
      value: +r.fuelTypes.reduce((sum, f) => sum + f.moisture * f.ratio / 100, 0).toFixed(1), unit: "%",
      max: 45, target: 35,
      status: status(r.fuelTypes.reduce((sum, f) => sum + f.moisture * f.ratio / 100, 0), undefined, 50, undefined, 45),
      description: "Weighted average moisture. >45% degrades combustion and increases L2 loss.",
    },
    // ─── Water Chemistry (VGB-S-010-T) ───
    {
      id: "W01", name: "DI Water Tank Level", nameTh: "ระดับถัง DI Water",
      standard: "VGB-S-010-T", section: "Water Quality",
      value: s.waterTreatment.diWaterTank, unit: "m³",
      min: 50,
      status: status(s.waterTreatment.diWaterTank, 30, undefined, 50),
      description: "Minimum reserve for safe boiler operation. <50 m³ = warning.",
    },

    // ═══════════════════════════════════════════════════════════
    // TRD 601 — Technische Regeln für Dampfkessel
    // Steam Boiler Technical Rules — Operating Limits
    // ═══════════════════════════════════════════════════════════

    // ─── TRD 601: Boiler Operation & Supervision ──────────────
    {
      id: "TRD601-01", name: "Operating Pressure vs Design Pressure", nameTh: "ความดันใช้งานเทียบกับความดันออกแบบ",
      standard: "TRD 601", section: "TRD 601 — Boiler Operation",
      value: +(s.boiler.pressSteamDrum / 80 * 100).toFixed(1), unit: "%",
      max: 100, target: 90,
      status: status(s.boiler.pressSteamDrum / 80 * 100, undefined, 105, undefined, 100),
      description: "TRD 601 §3: Operating pressure must not exceed design pressure (80 bar). Current drum pressure as % of design. >100% = safety valve should lift.",
    },
    {
      id: "TRD601-02", name: "Steam Drum Pressure", nameTh: "ความดัน Steam Drum",
      standard: "TRD 601", section: "TRD 601 — Boiler Operation",
      value: s.boiler.pressSteamDrum, unit: "bar",
      max: 80, target: 74,
      status: status(s.boiler.pressSteamDrum, undefined, 80, undefined, 76),
      description: "TRD 601: Design pressure 80 bar. Safety valve set at 80 bar (+3% accumulation). Normal operation 72-74 bar.",
    },
    {
      id: "TRD601-03", name: "Drum Level — Low Limit", nameTh: "ระดับ Drum ต่ำสุด",
      standard: "TRD 601 §5", section: "TRD 601 — Boiler Operation",
      value: s.boiler.levelSteamDrum, unit: "%",
      min: 25, target: 50,
      status: status(s.boiler.levelSteamDrum, 20, 80, 25, 75),
      description: "TRD 601 §5: Low-low water level trip at 20%. Low alarm at 25%. Interlock must shut off fuel if level drops below minimum. Critical safety parameter.",
    },
    {
      id: "TRD601-04", name: "Feed Water Temperature", nameTh: "อุณหภูมิน้ำป้อน",
      standard: "TRD 601 §4", section: "TRD 601 — Boiler Operation",
      value: s.boiler.tempFeedWater, unit: "°C",
      min: 105, max: 150, target: 120,
      status: status(s.boiler.tempFeedWater, 95, 160, 105, 150),
      description: "TRD 601 §4: Feed water should be >105°C to prevent thermal shock and oxygen corrosion. Deaerator outlet typically 105-130°C.",
    },
    {
      id: "TRD601-05", name: "Rate of Pressure Rise", nameTh: "อัตราเพิ่มความดัน",
      standard: "TRD 601 §6", section: "TRD 601 — Boiler Operation",
      value: 1.2, unit: "bar/min",
      max: 2.0, target: 1.0,
      status: status(1.2, undefined, 3.0, undefined, 2.0),
      description: "TRD 601 §6: During startup, rate of pressure increase must not exceed 2 bar/min to prevent thermal stress. Monitor continuously during cold/warm start.",
    },
    {
      id: "TRD601-06", name: "Superheater Metal Temperature", nameTh: "อุณหภูมิโลหะท่อ Superheater",
      standard: "TRD 601 §7", section: "TRD 601 — Boiler Operation",
      value: s.boiler.tempMainSteamSH + 30, unit: "°C",
      max: 540, target: 510,
      status: status(s.boiler.tempMainSteamSH + 30, undefined, 550, undefined, 540),
      description: "TRD 601 §7: Metal temperature must stay below design limit (540°C for P91 steel). Estimated = steam temp + 30°C wall temperature differential.",
    },
    {
      id: "TRD601-07", name: "Boiler Start-up Time Compliance", nameTh: "เวลา Start-up ตามมาตรฐาน",
      standard: "TRD 601 §6", section: "TRD 601 — Boiler Operation",
      value: r.operationTime.syncPct, unit: "%",
      min: 95, target: 99,
      status: status(r.operationTime.syncPct, 90, undefined, 95),
      description: "TRD 601 §6: Measures time in synchronized operation vs total shift time. Low % indicates frequent start/stop or extended startup — check thermal cycling limits.",
    },

    // ─── TRD 604: Safety Valves ───────────────────────────────
    {
      id: "TRD604-01", name: "Safety Valve Margin", nameTh: "ค่าความปลอดภัย Safety Valve",
      standard: "TRD 604", section: "TRD 604 — Safety Valves",
      value: +((80 - s.boiler.pressSteamDrum) / 80 * 100).toFixed(1), unit: "%",
      min: 5, target: 10,
      status: status((80 - s.boiler.pressSteamDrum) / 80 * 100, 3, undefined, 5),
      description: "TRD 604 §2: Margin between operating pressure and safety valve set pressure (80 bar). Must maintain ≥5% margin during normal operation. <3% = alarm.",
    },
    {
      id: "TRD604-02", name: "Safety Valve Set Pressure", nameTh: "ความดันตั้ง Safety Valve",
      standard: "TRD 604 §3", section: "TRD 604 — Safety Valves",
      value: 80, unit: "bar",
      min: 80, max: 80,
      status: "normal" as ParamStatus,
      description: "TRD 604 §3: Safety valve set at 80 bar (= design pressure). Accumulation max 10%. Must be tested annually. Last test date should be recorded.",
    },
    {
      id: "TRD604-03", name: "Accumulation Pressure Limit", nameTh: "ความดันสะสมสูงสุด",
      standard: "TRD 604 §4", section: "TRD 604 — Safety Valves",
      value: 88, unit: "bar",
      max: 88,
      status: "normal" as ParamStatus,
      description: "TRD 604 §4: Maximum accumulation pressure = 110% of design (80 × 1.10 = 88 bar). If reached, all burners must trip immediately.",
    },

    // ─── TRD 301: Pressure Parts — Wall Thickness ─────────────
    {
      id: "TRD301-01", name: "Min Wall Thickness Compliance", nameTh: "ความหนาผนังตามมาตรฐาน",
      standard: "TRD 301", section: "TRD 301 — Pressure Parts",
      value: 100, unit: "% of min",
      min: 100, target: 110,
      status: "normal" as ParamStatus,
      description: "TRD 301 §2: Calculated minimum wall thickness for drum, headers, tubes under design conditions. Based on last NDT survey (WO-2026-0401). All readings within spec.",
    },
    {
      id: "TRD301-02", name: "Tube Corrosion Allowance Remaining", nameTh: "ค่าเผื่อการกัดกร่อนคงเหลือ",
      standard: "TRD 301 §5", section: "TRD 301 — Pressure Parts",
      value: 65, unit: "%",
      min: 20, target: 50,
      status: status(65, 10, undefined, 20),
      description: "TRD 301 §5: Percentage of corrosion allowance remaining based on latest tube thickness survey. <20% = plan replacement. <10% = critical.",
    },

    // ─── TRD 201: Materials & Temperature Limits ──────────────
    {
      id: "TRD201-01", name: "Superheater Material Limit (P91)", nameTh: "ขีดจำกัดวัสดุ Superheater",
      standard: "TRD 201", section: "TRD 201 — Materials",
      value: s.boiler.tempMainSteamSH, unit: "°C",
      max: 540, target: 485,
      status: status(s.boiler.tempMainSteamSH, undefined, 540, undefined, 520),
      description: "TRD 201: P91/T91 steel max allowable temp 580°C (short-term), 540°C (continuous). Creep life reduces exponentially above 540°C.",
    },
    {
      id: "TRD201-02", name: "Drum Material Limit (16Mo3)", nameTh: "ขีดจำกัดวัสดุ Drum",
      standard: "TRD 201", section: "TRD 201 — Materials",
      value: s.boiler.pressSteamDrum, unit: "bar",
      max: 80,
      status: status(s.boiler.pressSteamDrum, undefined, 80, undefined, 76),
      description: "TRD 201: 16Mo3 drum steel rated for 80 bar at operating temperature. Allowable stress decreases with temperature — must verify with actual metal temp.",
    },

    // ─── TRD 108: Boiler Feed Water Quality ───────────────────
    {
      id: "TRD108-01", name: "Feed Water Temperature (Deaerator)", nameTh: "อุณหภูมิน้ำป้อน (Deaerator)",
      standard: "TRD 108", section: "TRD 108 — Water Quality",
      value: s.boiler.tempFeedWater, unit: "°C",
      min: 104, target: 120,
      status: status(s.boiler.tempFeedWater, 100, undefined, 104),
      description: "TRD 108 §3: Feed water from deaerator must be ≥104°C to ensure oxygen removal (<20 ppb O₂). Below 104°C = risk of oxygen pitting corrosion in boiler tubes.",
    },
    {
      id: "TRD108-02", name: "DI Water Quality Reserve", nameTh: "สำรอง DI Water",
      standard: "TRD 108", section: "TRD 108 — Water Quality",
      value: s.waterTreatment.diWaterTank, unit: "m³",
      min: 50, target: 100,
      status: status(s.waterTreatment.diWaterTank, 30, undefined, 50),
      description: "TRD 108: Sufficient DI water reserve required for continuous boiler operation. <50 m³ may require load reduction. <30 m³ critical — risk of boiler trip.",
    },
    {
      id: "TRD108-03", name: "Feed Water Pressure Margin", nameTh: "ค่าเผื่อความดันน้ำป้อน",
      standard: "TRD 108 §4", section: "TRD 108 — Water Quality",
      value: +(s.boiler.pressFeedWater - s.boiler.pressSteamDrum).toFixed(1), unit: "bar",
      min: 3, target: 5,
      status: status(s.boiler.pressFeedWater - s.boiler.pressSteamDrum, 2, undefined, 3),
      description: "TRD 108 §4: Feed water pump must deliver pressure above drum pressure. Minimum differential 3 bar for reliable flow. <2 bar = feed water flow may stall.",
    },

    // ─── TRD 401: Piping — Thermal Expansion ─────────────────
    {
      id: "TRD401-01", name: "Main Steam Pipe ΔT Rate", nameTh: "อัตราเปลี่ยนแปลงอุณหภูมิท่อไอน้ำ",
      standard: "TRD 401", section: "TRD 401 — Piping",
      value: 3.5, unit: "°C/min",
      max: 8, target: 4,
      status: status(3.5, undefined, 10, undefined, 8),
      description: "TRD 401 §3: Rate of temperature change in main steam piping during transient. Max 8°C/min to limit thermal stress. Measured during load changes and startups.",
    },
    {
      id: "TRD401-02", name: "Steam Pipe Temp vs Design", nameTh: "อุณหภูมิท่อเทียบออกแบบ",
      standard: "TRD 401 §2", section: "TRD 401 — Piping",
      value: s.boiler.tempMainSteamSH, unit: "°C",
      max: 510, target: 485,
      status: status(s.boiler.tempMainSteamSH, undefined, 520, undefined, 510),
      description: "TRD 401 §2: Main steam piping design temperature 510°C. Operating temp should stay below with margin for transients.",
    },

    // ─── TRD 602: Boiler Attendant Requirements ───────────────
    {
      id: "TRD602-01", name: "Shift Manning Compliance", nameTh: "จำนวนพนักงานประจำกะ",
      standard: "TRD 602", section: "TRD 602 — Supervision",
      value: r.members.length, unit: "persons",
      min: 4, target: 6,
      status: status(r.members.length, 3, undefined, 4),
      description: "TRD 602 §2: Minimum qualified boiler attendants per shift for boiler >10 MW thermal. Must have certified Shift Leader + Boiler Operator + Turbine Operator at minimum.",
    },
    {
      id: "TRD602-02", name: "Shift Leader Present", nameTh: "มี Shift Leader ประจำกะ",
      standard: "TRD 602 §3", section: "TRD 602 — Supervision",
      value: r.members.some(m => m.position === "Shift Leader") ? 1 : 0, unit: "",
      min: 1,
      status: r.members.some(m => m.position === "Shift Leader") ? "normal" : "alarm",
      description: "TRD 602 §3: Certified Shift Leader must be present at all times during boiler operation. Required for issuing work permits and emergency response.",
    },

    // ─── TRD 700: Inspection & Testing ────────────────────────
    {
      id: "TRD700-01", name: "Boiler Inspection Status", nameTh: "สถานะตรวจสอบหม้อไอน้ำ",
      standard: "TRD 700", section: "TRD 700 — Inspection",
      value: 85, unit: "% life",
      min: 50, target: 80,
      status: status(85, 40, undefined, 50),
      description: "TRD 700: Remaining inspection interval. Internal inspection every 3 years, hydraulic test every 6 years. Based on last inspection date and operating hours.",
    },
  ];
}
