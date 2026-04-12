// ═══════════════════════════════════════════════════════════════
// GGH-FM-PD-013 Shift Operation Report Data Model
// Based on actual GGH Biomass Power Plant report format
// ═══════════════════════════════════════════════════════════════

// ─── Team Members ─────────────────────────────────────────────
export interface TeamMember {
  name: string;
  position: string;
}

// ─── Fuel Types & Mix ─────────────────────────────────────────
export interface FuelType {
  name: string;
  nameTh: string;
  ratio: number; // %
  moisture: number; // %
  density: number; // kg/m³
  lhv: number; // kJ/kg
}

export interface FuelConsumption {
  dcsTotal: number; // tons (DCS reading)
  belt1: number; // tons
  belt2: number; // tons
  beltTotal: number; // tons
  beltKgPerKwh: number;
  weightScale: {
    woodchip: number;
    rootchipGGH: number;
    rootchipReceive: number;
    efb: number;
    coconut: number;
  };
  fuelCost: {
    thbPerKwh: number;
    thbPerKcal: number;
  };
  heatRate: number; // kJ/kWh
}

// ─── Generator ────────────────────────────────────────────────
export interface Generator {
  grossGeneration: number; // MW
  export: number; // MW
  internalLoad: number; // MW
}

// ─── Steam Exhaust ────────────────────────────────────────────
export interface SteamExhaust {
  tempExhaust: number; // °C
  vacuum: number; // bar(g)
}

// ─── Combustion ───────────────────────────────────────────────
export interface Combustion {
  tempTopCombustion: number; // °C
  draft: number; // mbar
  oxygen: number; // %
  tempFlueGasOutlet: number; // °C
  idFan: number; // Hz
  fd1Fan: number; // Hz
  fd2Fan: number; // Hz
  saFan: number; // Hz
  rcFan: number; // Hz
}

// ─── Boiler ───────────────────────────────────────────────────
export interface Boiler {
  pressFeedWater: number; // bar
  tempFeedWater: number; // °C
  flowRateFeedWater: number; // TPH
  levelSteamDrum: number; // %
  pressSteamDrum: number; // bar
  tempMainSteamLT: number; // °C
  pressMainSteam: number; // bar
  tempMainSteamSH: number; // °C
  flowRateMainSteam: number; // TPH
}

// ─── Water Treatment ──────────────────────────────────────────
export interface WaterTreatment {
  clearWaterTank: number; // m³
  ufWaterTank: number; // m³
  roWaterTank: number; // m³
  diWaterTank: number; // m³
}

// ─── Water & Steam Consumption ────────────────────────────────
export interface WaterSteamConsumption {
  demin: { target: number; used: number; pct: number };
  feedWater: { target: number; used: number; pct: number };
  steam: { target: number; used: number; pct: number };
  drainClarifier: number;
  clearWaterTankLevel: { start: number; end: number };
  makeUpUF: { target: number; used: number; pct: number };
  makeUpCoolingTower: { target: number; used: number; pct: number };
  drainCoolingTower: number;
  serviceWater: number;
}

// ─── Water Production ─────────────────────────────────────────
export interface WaterProduction {
  rawWater: number; // m³
  clarifier: number; // m³
  uf: number; // m³
  ro: number; // m³
  edi: number; // m³
}

// ─── Electrical Generation ────────────────────────────────────
export interface ElectricalGeneration {
  generatePower: { target: number; actual: number; pct: number };
  exportPower: { target: number; actual: number; pct: number };
  importPower: number;
  factoryUsing: { target: number; actual: number; pct: number };
}

// ─── Operation Time ───────────────────────────────────────────
export interface OperationTime {
  syncAbove9MW: number; // hrs
  syncBelow9MW: number;
  islandMode: number;
  breakdown: number;
  powerLoss: number;
  totalHours: number;
  syncPct: number; // %
}

// ─── Plant Conditions (time series per shift) ─────────────────
export interface PlantReadings {
  time: string;
  fuelMix: FuelType[];
  generator: Generator;
  steamExhaust: SteamExhaust;
  combustion: Combustion;
  boiler: Boiler;
  waterTreatment: WaterTreatment;
}

// ─── Full Shift Report (FM013) ────────────────────────────────
export interface ShiftReport {
  id: string;
  formCode: string;
  date: string;
  team: string;
  shift: "Day" | "Night";
  timeIn: string;
  timeOut: string;
  operationHour: number;
  members: TeamMember[];
  fuelTypes: FuelType[];
  fuelConsumption: FuelConsumption;
  readings: PlantReadings[]; // multiple readings per shift
  averages: PlantReadings; // shift averages
  waterSteamConsumption: WaterSteamConsumption;
  waterProduction: WaterProduction;
  electrical: ElectricalGeneration;
  operationTime: OperationTime;
  reportedBy: string;
  checkedBy: string;
  approvedBy: string;
  notes: string;
}

// ═══════════════════════════════════════════════════════════════
// ACTUAL DATA — FM013 Team D, 11/4/2026 Night Shift
// ═══════════════════════════════════════════════════════════════

export const shiftReports: ShiftReport[] = [
  {
    id: "FM013-20260411-N",
    formCode: "GGH-FM-PD-013",
    date: "2026-04-11",
    team: "D",
    shift: "Night",
    timeIn: "20:00",
    timeOut: "08:00",
    operationHour: 12,
    members: [
      { name: "Mr.Aseed Kolabanlong", position: "Shift Leader" },
      { name: "Mr.Attapol Tehyor", position: "Boiler" },
      { name: "Mr.Rohim Tamphu", position: "Turbine" },
      { name: "Mr.Jirapus Sallesh", position: "Water Treatment" },
      { name: "Mr.Akekawat Madkhao", position: "Fuel & Ash" },
      { name: "Mr.Rosalee Idayee", position: "Loader" },
    ],
    fuelTypes: [
      { name: "Woodchip", nameTh: "ไม้สับ", ratio: 25, moisture: 37.91, density: 310.37, lhv: 10006.17 },
      { name: "Root chip receive", nameTh: "ตอไม้สับรับซื้อ", ratio: 40, moisture: 29.13, density: 173.31, lhv: 11229.55 },
      { name: "EFB", nameTh: "ทะลายปาล์ม", ratio: 35, moisture: 45.97, density: 159.42, lhv: 8207.13 },
    ],
    fuelConsumption: {
      dcsTotal: 205.87,
      belt1: 76.10,
      belt2: 184.33,
      beltTotal: 261.59,
      beltKgPerKwh: 2.08,
      weightScale: {
        woodchip: 65.40,
        rootchipGGH: 0,
        rootchipReceive: 104.64,
        efb: 91.56,
        coconut: 0,
      },
      fuelCost: { thbPerKwh: 2.19, thbPerKcal: 0.40 },
      heatRate: 20487.40,
    },
    readings: [
      {
        time: "23:00",
        fuelMix: [
          { name: "Woodchip", nameTh: "ไม้สับ", ratio: 25, moisture: 36.78, density: 304.34, lhv: 10006.17 },
          { name: "Root chip receive", nameTh: "ตอไม้สับรับซื้อ", ratio: 40, moisture: 27.04, density: 173.91, lhv: 11229.55 },
          { name: "EFB", nameTh: "ทะลายปาล์ม", ratio: 35, moisture: 45.90, density: 159.42, lhv: 8207.13 },
        ],
        generator: { grossGeneration: 10.50, export: 9.53, internalLoad: 0.91 },
        steamExhaust: { tempExhaust: 53.70, vacuum: -0.82 },
        combustion: { tempTopCombustion: 846.60, draft: -1.02, oxygen: 2.50, tempFlueGasOutlet: 163.40, idFan: 28.10, fd1Fan: 28.30, fd2Fan: 28.90, saFan: 26.40, rcFan: 42.70 },
        boiler: { pressFeedWater: 77.10, tempFeedWater: 119.40, flowRateFeedWater: 36.10, levelSteamDrum: 49.13, pressSteamDrum: 74.30, tempMainSteamLT: 337.10, pressMainSteam: 67.10, tempMainSteamSH: 483.10, flowRateMainSteam: 46.19 },
        waterTreatment: { clearWaterTank: 594.00, ufWaterTank: 11.74, roWaterTank: 29.97, diWaterTank: 112.98 },
      },
      {
        time: "03:00",
        fuelMix: [
          { name: "Woodchip", nameTh: "ไม้สับ", ratio: 25, moisture: 38.14, density: 309.87, lhv: 10006.17 },
          { name: "Root chip receive", nameTh: "ตอไม้สับรับซื้อ", ratio: 40, moisture: 29.15, density: 166.66, lhv: 11229.55 },
          { name: "EFB", nameTh: "ทะลายปาล์ม", ratio: 35, moisture: 46.26, density: 154.58, lhv: 8207.13 },
        ],
        generator: { grossGeneration: 10.40, export: 9.36, internalLoad: 0.90 },
        steamExhaust: { tempExhaust: 53.40, vacuum: -0.82 },
        combustion: { tempTopCombustion: 814.50, draft: -1.09, oxygen: 2.10, tempFlueGasOutlet: 164.30, idFan: 27.90, fd1Fan: 28.30, fd2Fan: 28.90, saFan: 30.10, rcFan: 42.70 },
        boiler: { pressFeedWater: 75.50, tempFeedWater: 120.50, flowRateFeedWater: 38.60, levelSteamDrum: 51.42, pressSteamDrum: 72.60, tempMainSteamLT: 335.20, pressMainSteam: 65.20, tempMainSteamSH: 477.40, flowRateMainSteam: 46.26 },
        waterTreatment: { clearWaterTank: 639.00, ufWaterTank: 14.86, roWaterTank: 30.21, diWaterTank: 114.96 },
      },
      {
        time: "07:00",
        fuelMix: [
          { name: "Woodchip", nameTh: "ไม้สับ", ratio: 25, moisture: 38.80, density: 316.90, lhv: 10006.17 },
          { name: "Root chip receive", nameTh: "ตอไม้สับรับซื้อ", ratio: 40, moisture: 31.19, density: 179.35, lhv: 11229.55 },
          { name: "EFB", nameTh: "ทะลายปาล์ม", ratio: 35, moisture: 45.75, density: 164.25, lhv: 8207.13 },
        ],
        generator: { grossGeneration: 10.40, export: 9.40, internalLoad: 0.91 },
        steamExhaust: { tempExhaust: 53.40, vacuum: -0.83 },
        combustion: { tempTopCombustion: 805.50, draft: -1.03, oxygen: 2.40, tempFlueGasOutlet: 167.50, idFan: 29.60, fd1Fan: 30.30, fd2Fan: 30.90, saFan: 26.90, rcFan: 42.70 },
        boiler: { pressFeedWater: 75.40, tempFeedWater: 120.50, flowRateFeedWater: 35.90, levelSteamDrum: 52.03, pressSteamDrum: 72.60, tempMainSteamLT: 338.90, pressMainSteam: 65.30, tempMainSteamSH: 485.50, flowRateMainSteam: 45.86 },
        waterTreatment: { clearWaterTank: 641.25, ufWaterTank: 17.03, roWaterTank: 27.51, diWaterTank: 117.80 },
      },
    ],
    averages: {
      time: "เฉลี่ย",
      fuelMix: [
        { name: "Woodchip", nameTh: "ไม้สับ", ratio: 25, moisture: 37.91, density: 310.37, lhv: 10006.17 },
        { name: "Root chip receive", nameTh: "ตอไม้สับรับซื้อ", ratio: 40, moisture: 29.13, density: 173.31, lhv: 11229.55 },
        { name: "EFB", nameTh: "ทะลายปาล์ม", ratio: 35, moisture: 45.97, density: 159.42, lhv: 8207.13 },
      ],
      generator: { grossGeneration: 10.43, export: 9.43, internalLoad: 0.91 },
      steamExhaust: { tempExhaust: 53.50, vacuum: -0.82 },
      combustion: { tempTopCombustion: 822.20, draft: -1.05, oxygen: 2.33, tempFlueGasOutlet: 165.07, idFan: 28.53, fd1Fan: 28.97, fd2Fan: 29.57, saFan: 27.80, rcFan: 42.70 },
      boiler: { pressFeedWater: 76.00, tempFeedWater: 120.13, flowRateFeedWater: 36.87, levelSteamDrum: 50.86, pressSteamDrum: 73.17, tempMainSteamLT: 337.07, pressMainSteam: 65.87, tempMainSteamSH: 482.00, flowRateMainSteam: 46.10 },
      waterTreatment: { clearWaterTank: 624.75, ufWaterTank: 14.54, roWaterTank: 29.23, diWaterTank: 115.25 },
    },
    waterSteamConsumption: {
      demin: { target: 24.00, used: 21.60, pct: 90.00 },
      feedWater: { target: 484.80, used: 542.59, pct: 111.92 },
      steam: { target: 484.80, used: 552.75, pct: 114.02 },
      drainClarifier: 102.70,
      clearWaterTankLevel: { start: 2.83, end: 2.85 },
      makeUpUF: { target: 300.00, used: 222.00, pct: 74.00 },
      makeUpCoolingTower: { target: 780.00, used: 312.00, pct: 40.00 },
      drainCoolingTower: 0.00,
      serviceWater: 5.13,
    },
    waterProduction: {
      rawWater: 436.00,
      clarifier: 538.70,
      uf: 142.50,
      ro: 45.60,
      edi: 28.50,
    },
    electrical: {
      generatePower: { target: 120000, actual: 125970, pct: 104.98 },
      exportPower: { target: 108000, actual: 113163.10, pct: 104.78 },
      importPower: 0,
      factoryUsing: { target: 12000, actual: 11000, pct: 91.67 },
    },
    operationTime: {
      syncAbove9MW: 12.00,
      syncBelow9MW: 0,
      islandMode: 0,
      breakdown: 0,
      powerLoss: 0,
      totalHours: 12,
      syncPct: 99.99,
    },
    reportedBy: "K. Aseed",
    checkedBy: "D. Pongpol",
    approvedBy: "R. Panatda",
    notes: "Normal operation. Export 104.78% above target. Heat Rate 20,487.40 kJ/kWh.",
  },
  // ─── Day shift 12/4/2026 (from user's earlier message) ───
  {
    id: "FM013-20260412-D",
    formCode: "GGH-FM-PD-013",
    date: "2026-04-12",
    team: "A",
    shift: "Day",
    timeIn: "08:00",
    timeOut: "20:00",
    operationHour: 12,
    members: [
      { name: "คุณสุรศักดิ์", position: "Shift Leader" },
      { name: "คุณวิชัย", position: "Boiler" },
      { name: "คุณประเสริฐ", position: "Turbine" },
      { name: "คุณสมชาย", position: "Water Treatment" },
      { name: "คุณอำนาจ", position: "Fuel & Ash" },
      { name: "คุณธนกฤต", position: "Loader" },
    ],
    fuelTypes: [
      { name: "Woodchip", nameTh: "ไม้สับ", ratio: 25, moisture: 40.11, density: 308.67, lhv: 9800 },
      { name: "Root chip GGH", nameTh: "ตอไม้สับ GGH", ratio: 40, moisture: 30.29, density: 167.47, lhv: 16772 },
      { name: "EFB", nameTh: "ทะลายปาล์ม", ratio: 35, moisture: 46.31, density: 152.38, lhv: 8207 },
    ],
    fuelConsumption: {
      dcsTotal: 198.50,
      belt1: 72.30,
      belt2: 178.60,
      beltTotal: 250.90,
      beltKgPerKwh: 1.98,
      weightScale: {
        woodchip: 62.10,
        rootchipGGH: 0,
        rootchipReceive: 98.40,
        efb: 88.00,
        coconut: 0,
      },
      fuelCost: { thbPerKwh: 2.15, thbPerKcal: 0.39 },
      heatRate: 19800,
    },
    readings: [
      {
        time: "11:00",
        fuelMix: [
          { name: "Woodchip", nameTh: "ไม้สับ", ratio: 25, moisture: 39.80, density: 310.20, lhv: 9800 },
          { name: "Root chip GGH", nameTh: "ตอไม้สับ GGH", ratio: 40, moisture: 30.10, density: 168.50, lhv: 16772 },
          { name: "EFB", nameTh: "ทะลายปาล์ม", ratio: 35, moisture: 46.50, density: 153.10, lhv: 8207 },
        ],
        generator: { grossGeneration: 10.50, export: 9.445, internalLoad: 0.949 },
        steamExhaust: { tempExhaust: 55.30, vacuum: -0.81 },
        combustion: { tempTopCombustion: 838.30, draft: -1.09, oxygen: 2.80, tempFlueGasOutlet: 160.00, idFan: 27.90, fd1Fan: 34.80, fd2Fan: 33.00, saFan: 22.90, rcFan: 42.60 },
        boiler: { pressFeedWater: 77.70, tempFeedWater: 128.20, flowRateFeedWater: 52.90, levelSteamDrum: 49.49, pressSteamDrum: 73.70, tempMainSteamLT: 341.80, pressMainSteam: 66.40, tempMainSteamSH: 484.50, flowRateMainSteam: 46.47 },
        waterTreatment: { clearWaterTank: 650.25, ufWaterTank: 14.50, roWaterTank: 38.59, diWaterTank: 108.20 },
      },
      {
        time: "15:00",
        fuelMix: [
          { name: "Woodchip", nameTh: "ไม้สับ", ratio: 25, moisture: 40.11, density: 308.67, lhv: 9800 },
          { name: "Root chip GGH", nameTh: "ตอไม้สับ GGH", ratio: 40, moisture: 30.29, density: 167.47, lhv: 16772 },
          { name: "EFB", nameTh: "ทะลายปาล์ม", ratio: 35, moisture: 46.31, density: 152.38, lhv: 8207 },
        ],
        generator: { grossGeneration: 10.50, export: 9.445, internalLoad: 0.949 },
        steamExhaust: { tempExhaust: 55.30, vacuum: -0.81 },
        combustion: { tempTopCombustion: 838.30, draft: -1.09, oxygen: 2.80, tempFlueGasOutlet: 160.00, idFan: 27.90, fd1Fan: 34.80, fd2Fan: 33.00, saFan: 22.90, rcFan: 42.60 },
        boiler: { pressFeedWater: 77.70, tempFeedWater: 128.20, flowRateFeedWater: 52.90, levelSteamDrum: 49.49, pressSteamDrum: 73.70, tempMainSteamLT: 341.80, pressMainSteam: 66.40, tempMainSteamSH: 484.50, flowRateMainSteam: 46.47 },
        waterTreatment: { clearWaterTank: 650.25, ufWaterTank: 14.50, roWaterTank: 38.59, diWaterTank: 108.20 },
      },
    ],
    averages: {
      time: "เฉลี่ย",
      fuelMix: [
        { name: "Woodchip", nameTh: "ไม้สับ", ratio: 25, moisture: 40.11, density: 308.67, lhv: 9800 },
        { name: "Root chip GGH", nameTh: "ตอไม้สับ GGH", ratio: 40, moisture: 30.29, density: 167.47, lhv: 16772 },
        { name: "EFB", nameTh: "ทะลายปาล์ม", ratio: 35, moisture: 46.31, density: 152.38, lhv: 8207 },
      ],
      generator: { grossGeneration: 10.50, export: 9.445, internalLoad: 0.949 },
      steamExhaust: { tempExhaust: 55.30, vacuum: -0.81 },
      combustion: { tempTopCombustion: 838.30, draft: -1.09, oxygen: 2.80, tempFlueGasOutlet: 160.00, idFan: 27.90, fd1Fan: 34.80, fd2Fan: 33.00, saFan: 22.90, rcFan: 42.60 },
      boiler: { pressFeedWater: 77.70, tempFeedWater: 128.20, flowRateFeedWater: 52.90, levelSteamDrum: 49.49, pressSteamDrum: 73.70, tempMainSteamLT: 341.80, pressMainSteam: 66.40, tempMainSteamSH: 484.50, flowRateMainSteam: 46.47 },
      waterTreatment: { clearWaterTank: 650.25, ufWaterTank: 14.50, roWaterTank: 38.59, diWaterTank: 108.20 },
    },
    waterSteamConsumption: {
      demin: { target: 24.00, used: 22.80, pct: 95.00 },
      feedWater: { target: 484.80, used: 530.00, pct: 109.33 },
      steam: { target: 484.80, used: 545.00, pct: 112.42 },
      drainClarifier: 98.50,
      clearWaterTankLevel: { start: 2.85, end: 2.90 },
      makeUpUF: { target: 300.00, used: 235.00, pct: 78.33 },
      makeUpCoolingTower: { target: 780.00, used: 340.00, pct: 43.59 },
      drainCoolingTower: 0,
      serviceWater: 4.80,
    },
    waterProduction: {
      rawWater: 450.00,
      clarifier: 545.00,
      uf: 148.00,
      ro: 48.50,
      edi: 30.00,
    },
    electrical: {
      generatePower: { target: 120000, actual: 126000, pct: 105.00 },
      exportPower: { target: 108000, actual: 113340, pct: 104.94 },
      importPower: 0,
      factoryUsing: { target: 12000, actual: 11388, pct: 94.90 },
    },
    operationTime: {
      syncAbove9MW: 12.00,
      syncBelow9MW: 0,
      islandMode: 0,
      breakdown: 0,
      powerLoss: 0,
      totalHours: 12,
      syncPct: 100,
    },
    reportedBy: "สุรศักดิ์",
    checkedBy: "D. Pongpol",
    approvedBy: "R. Panatda",
    notes: "Fuel mix: Woodchip 25% / Rootchip GGH 40% / EFB 35%. DI Water Tank level OK 108.2 m³.",
  },
];

// ─── Current/Latest snapshot (most recent report averages) ────
export const currentSnapshot = shiftReports[shiftReports.length - 1];

// ─── Trend Data (combine readings from reports) ───────────────
export const trendData = shiftReports.flatMap((r) =>
  r.readings.map((rd) => ({
    time: `${r.date.slice(5)} ${rd.time}`,
    grossMW: rd.generator.grossGeneration,
    exportMW: rd.generator.export,
    steamFlow: rd.boiler.flowRateMainSteam,
    steamTemp: rd.boiler.tempMainSteamSH,
    o2: rd.combustion.oxygen,
    combustionTemp: rd.combustion.tempTopCombustion,
  }))
);

// ─── Equipment List ───────────────────────────────────────────
export type EquipmentStatus = "running" | "standby" | "maintenance" | "alarm";

export interface Equipment {
  id: string;
  name: string;
  nameTh: string;
  area: string;
  status: EquipmentStatus;
  runHours: number;
  nextPM: string;
  params: Record<string, string>;
}

const avg = currentSnapshot.averages;

export const equipmentList: Equipment[] = [
  {
    id: "BLR-01",
    name: "Steam Boiler",
    nameTh: "หม้อไอน้ำ",
    area: "Boiler Island",
    status: "running",
    runHours: 42560,
    nextPM: "2026-05-01",
    params: {
      "Steam Drum Press": `${avg.boiler.pressSteamDrum} bar`,
      "Steam Drum Level": `${avg.boiler.levelSteamDrum}%`,
      "Main Steam (SH)": `${avg.boiler.tempMainSteamSH}°C`,
      "Main Steam Press": `${avg.boiler.pressMainSteam} bar`,
      "Steam Flow": `${avg.boiler.flowRateMainSteam} TPH`,
      "Feed Water Flow": `${avg.boiler.flowRateFeedWater} TPH`,
    },
  },
  {
    id: "STG-01",
    name: "Steam Turbine Generator",
    nameTh: "กังหันไอน้ำ",
    area: "Turbine Hall",
    status: "running",
    runHours: 42100,
    nextPM: "2026-04-28",
    params: {
      "Gross": `${avg.generator.grossGeneration} MW`,
      "Export": `${avg.generator.export} MW`,
      "Internal Load": `${avg.generator.internalLoad} MW`,
      "Exhaust Temp": `${avg.steamExhaust.tempExhaust}°C`,
      "Vacuum": `${avg.steamExhaust.vacuum} bar(g)`,
    },
  },
  {
    id: "ID-FAN", name: "ID Fan", nameTh: "พัดลมดูด", area: "Combustion", status: "running", runHours: 39800, nextPM: "2026-04-18",
    params: { "Frequency": `${avg.combustion.idFan} Hz`, "Flue Gas Outlet": `${avg.combustion.tempFlueGasOutlet}°C` },
  },
  {
    id: "FD1-FAN", name: "FD1 Fan", nameTh: "พัดลมเป่า 1", area: "Combustion", status: "running", runHours: 38500, nextPM: "2026-05-15",
    params: { "Frequency": `${avg.combustion.fd1Fan} Hz` },
  },
  {
    id: "FD2-FAN", name: "FD2 Fan", nameTh: "พัดลมเป่า 2", area: "Combustion", status: "running", runHours: 37200, nextPM: "2026-05-15",
    params: { "Frequency": `${avg.combustion.fd2Fan} Hz` },
  },
  {
    id: "SA-FAN", name: "SA Fan", nameTh: "พัดลมอากาศทุติยภูมิ", area: "Combustion", status: "running", runHours: 36000, nextPM: "2026-06-01",
    params: { "Frequency": `${avg.combustion.saFan} Hz` },
  },
  {
    id: "RC-FAN", name: "RC Fan", nameTh: "พัดลมหมุนเวียน", area: "Combustion", status: "running", runHours: 35000, nextPM: "2026-06-01",
    params: { "Frequency": `${avg.combustion.rcFan} Hz` },
  },
  {
    id: "BF-01", name: "Bag Filter", nameTh: "ถุงกรองฝุ่น", area: "Emission Control", status: "running", runHours: 35000, nextPM: "2026-05-20",
    params: { "ΔP": "1.8 kPa", "Outlet Dust": "18 mg/Nm³" },
  },
  {
    id: "CT-01", name: "Cooling Tower", nameTh: "หอหล่อเย็น", area: "Cooling System", status: "running", runHours: 38000, nextPM: "2026-06-15",
    params: { "Make Up": "312 Ton", "Drain": "0 Ton" },
  },
  {
    id: "FC-01", name: "Fuel Conveyor (Belt 1)", nameTh: "สายพาน 1", area: "Fuel Handling", status: "running", runHours: 28000, nextPM: "2026-04-20",
    params: { "Total": `${currentSnapshot.fuelConsumption.belt1} Ton` },
  },
  {
    id: "FC-02", name: "Fuel Conveyor (Belt 2)", nameTh: "สายพาน 2", area: "Fuel Handling", status: "running", runHours: 27000, nextPM: "2026-04-20",
    params: { "Total": `${currentSnapshot.fuelConsumption.belt2} Ton` },
  },
  {
    id: "FWP-01", name: "Feed Water Pump A", nameTh: "ปั๊มน้ำป้อน A", area: "Boiler Island", status: "running", runHours: 40000, nextPM: "2026-05-10",
    params: { "Pressure": `${avg.boiler.pressFeedWater} bar`, "Flow": `${avg.boiler.flowRateFeedWater} TPH` },
  },
  {
    id: "FWP-02", name: "Feed Water Pump B", nameTh: "ปั๊มน้ำป้อน B", area: "Boiler Island", status: "maintenance", runHours: 38500, nextPM: "2026-04-15",
    params: { "Note": "Seal replacement" },
  },
  {
    id: "WTP-01", name: "Water Treatment Plant", nameTh: "ระบบผลิตน้ำ", area: "Water Treatment", status: "running", runHours: 41000, nextPM: "2026-06-01",
    params: {
      "Clear Water": `${avg.waterTreatment.clearWaterTank} m³`,
      "UF": `${avg.waterTreatment.ufWaterTank} m³`,
      "RO": `${avg.waterTreatment.roWaterTank} m³`,
      "DI": `${avg.waterTreatment.diWaterTank} m³`,
    },
  },
];

// ─── Work Orders ──────────────────────────────────────────────
export type WOStatus = "open" | "in-progress" | "completed" | "overdue";
export type WOPriority = "critical" | "high" | "medium" | "low";

export interface WorkOrder {
  id: string;
  title: string;
  equipment: string;
  priority: WOPriority;
  status: WOStatus;
  assignee: string;
  createdAt: string;
  dueDate: string;
  description: string;
}

export const workOrders: WorkOrder[] = [
  { id: "WO-2026-0412", title: "ID Fan — Inspect Bearing & Alignment", equipment: "ID-FAN", priority: "high", status: "open", assignee: "ช่างสมชาย", createdAt: "2026-04-12", dueDate: "2026-04-14", description: "Preventive inspection on ID Fan bearing." },
  { id: "WO-2026-0410", title: "Feed Water Pump B Seal Replacement", equipment: "FWP-02", priority: "high", status: "in-progress", assignee: "ช่างวิชัย", createdAt: "2026-04-10", dueDate: "2026-04-15", description: "Mechanical seal leaking." },
  { id: "WO-2026-0405", title: "Fuel Conveyor A — Belt Alignment", equipment: "FC-01", priority: "medium", status: "in-progress", assignee: "ช่างประเสริฐ", createdAt: "2026-04-05", dueDate: "2026-04-20", description: "Belt tracking off-center." },
  { id: "WO-2026-0401", title: "Boiler Tube Thickness Survey", equipment: "BLR-01", priority: "medium", status: "completed", assignee: "NDT Co.", createdAt: "2026-04-01", dueDate: "2026-04-10", description: "Annual tube thickness measurement — all OK." },
  { id: "WO-2026-0328", title: "Cooling Tower Fill Replacement", equipment: "CT-01", priority: "low", status: "open", assignee: "ช่างสมชาย", createdAt: "2026-03-28", dueDate: "2026-06-15", description: "Plan fill media replacement." },
];

// ─── Spare Parts ──────────────────────────────────────────────
export interface SparePart {
  id: string;
  name: string;
  equipment: string;
  qty: number;
  minQty: number;
  unit: string;
  location: string;
}

export const spareParts: SparePart[] = [
  { id: "SP-001", name: "Mechanical Seal — FWP", equipment: "FWP-01/02", qty: 2, minQty: 2, unit: "set", location: "WH-A1" },
  { id: "SP-002", name: "Bearing 6316 — ID Fan", equipment: "ID-FAN", qty: 4, minQty: 2, unit: "pcs", location: "WH-A2" },
  { id: "SP-003", name: "Filter Bag", equipment: "BF-01", qty: 50, minQty: 100, unit: "pcs", location: "WH-B1" },
  { id: "SP-004", name: "Conveyor Belt Splice Kit", equipment: "FC-01/02", qty: 3, minQty: 2, unit: "set", location: "WH-A3" },
  { id: "SP-005", name: "Grate Bar — Stoker", equipment: "BLR-01", qty: 20, minQty: 30, unit: "pcs", location: "WH-C1" },
  { id: "SP-006", name: "Safety Valve Spring", equipment: "BLR-01", qty: 4, minQty: 2, unit: "pcs", location: "WH-A1" },
  { id: "SP-007", name: "CT Fill Media Pack", equipment: "CT-01", qty: 0, minQty: 10, unit: "pack", location: "WH-D1" },
  { id: "SP-008", name: "RO Membrane", equipment: "WTP-01", qty: 6, minQty: 4, unit: "pcs", location: "WH-D2" },
];
