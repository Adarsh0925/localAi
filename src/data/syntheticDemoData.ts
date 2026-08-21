export interface VaultFile {
  id: string;
  name: string;
  category: 'Inspection Report' | 'P&ID Diagram' | 'Operating SOP' | 'Telemetry CSV' | 'Code Script' | 'Deliverable' | 'Photo / Camera Capture' | string;
  sizeBytes: number;
  uploadedAt: string;
  classification: 'CONFIDENTIAL' | 'SECRET' | 'RESTRICTED';
  description: string;
  sampleContent?: string;
  isSyntheticDemo: boolean;
  previewUrl?: string;
  dataUrl?: string;
}

export const SYNTHETIC_VAULT_FILES: VaultFile[] = [
  {
    id: 'file-insp-001',
    name: 'Scanned_UTG_Inspection_Report_C102.pdf',
    category: 'Inspection Report',
    sizeBytes: 1240000,
    uploadedAt: '2026-08-18 10:30:00',
    classification: 'CONFIDENTIAL',
    description: 'Scanned Ultrasonic Thickness Gauging (UTG) report for Column C-102 showing 10.8mm minimum thickness reading.',
    isSyntheticDemo: true,
    sampleContent: `BHARAT PETROCHEMICALS & REFINERIES LTD.
NDT & METALLURGY DIVISION - INSPECTION REPORT
REPORT NO: BPRL/NDT/2026/CRUDE-UTG-094
EQUIPMENT TAG: COLUMN C-102 (ATMOSPHERIC DISTILLATION COLUMN)
Nominal Thickness: 14.50 mm | Measured Minimum: 10.80 mm (Nozzle N-04)
Corrosion Rate: 0.74 mm/year | Status: Severe Wall Loss`,
  },
  {
    id: 'file-pid-002',
    name: 'PID_Refinery_Flash_Depressurization_Rev04.pdf',
    category: 'P&ID Diagram',
    sizeBytes: 3450000,
    uploadedAt: '2026-08-15 14:12:00',
    classification: 'SECRET',
    description: 'Piping & Instrumentation Diagram schematic showing ESDV-101, Control Valve FV-204, and PRV-301 safety relief loop.',
    isSyntheticDemo: true,
    sampleContent: `DRAWING NO: PID-REF-CDU-01-REV04
Line: 12"-HC-402-A1A (Flash Vapor Header)
Valves: ESDV-101 (Emergency Shutoff), FV-204 (Feed Control), PRV-301 (Safety Relief Set 5.2 bar)`,
  },
  {
    id: 'file-csv-003',
    name: 'refinery_boiler_telemetry_2026.csv',
    category: 'Telemetry CSV',
    sizeBytes: 489000,
    uploadedAt: '2026-08-20 09:00:00',
    classification: 'RESTRICTED',
    description: 'Time-series sensor telemetry containing turbine bearing vibration RMS (mm/s), steam temperature, and drum pressure.',
    isSyntheticDemo: true,
    sampleContent: `timestamp,vibration_rms,steam_temp_c,drum_pressure_bar
2026-08-18 01:00:00,3.42,502.1,84.1
2026-08-18 02:00:00,3.89,508.3,84.5
2026-08-18 03:20:00,8.94,548.1,91.2
2026-08-18 04:00:00,5.12,514.0,85.0
2026-08-18 05:00:00,4.10,506.2,84.3`,
  },
  {
    id: 'file-sop-004',
    name: 'SOP-REF-204_Pressure_Vessel_Corrosion_Limits.pdf',
    category: 'Operating SOP',
    sizeBytes: 890000,
    uploadedAt: '2026-08-01 08:00:00',
    classification: 'CONFIDENTIAL',
    description: 'Plant Standard Operating Procedure establishing 11.20 mm retirement thickness for Crude Distillation Column C-102.',
    isSyntheticDemo: true,
  },
];
