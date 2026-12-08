export type ReportStatus =
  | "Pending Review"
  | "Under TODA Hearing"
  | "Escalated to TMO"
  | "Resolved";

export interface AdminReport {
  id: string;
  filedAt: string;
  bodyNumber: string;
  todaCode: string;
  barangay: string;
  violation: string;
  violationCategory: string;
  overcharge: string;
  status: ReportStatus;
  route: string;
  narrative: string;
  complainantLabel: string;
  evidence: { label: string; src: string }[];
}

export type TodaStanding = "Good Standing" | "Probation" | "Suspended";

export interface TodaRecord {
  code: string;
  name: string;
  district: "District 1" | "District 2";
  barangay: string;
  president: string;
  unitsCount: number;
  status: TodaStanding;
  activeComplaints: number;
  location: string;
  contact: string;
  hours: string;
  unitsLabel: string;
  tarifa: string;
  inspection: string;
  incidents: string;
}

export type FareStatus = "Verified" | "Pending Review" | "Flagged";

export interface FareRouteRecord {
  code: string;
  route: string;
  routeDisplay: string;
  via: string;
  barangayKey:
    | "western-bicutan"
    | "signal-village"
    | "bagumbayan"
    | "tuktukan"
    | "ligid-tipas"
    | "upper-bicutan";
  distance: string;
  regular: number;
  discount: number;
  solo: number;
  ordinance: string;
  inspection: string;
  reports: string;
  status: FareStatus;
}

export interface AdminRoleRecord {
  id: string;
  name: string;
  roleTitle: string;
  department: string;
  accessLevel: "Super Admin" | "Moderator" | "Dispatcher" | "Read-Only Audit";
  status: "Active" | "Inactive";
}

export interface AuditChange {
  id: string;
  summary: string;
  meta: string;
  dotColor: "primary" | "secondary" | "outline";
}

export const ADMIN_ASSETS = {
  avatarUrl:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuDAnNcmc8Dt21UljhrpR5Y-cdyDnz-6OIAFlpkFykqbo_j3kJVzGAm3Drqz7JVxKhf-2gutaaKIHf8H12-3JpezE7OHDgi5bq2RrYUvrxlNtBaQOu8JRG0tZsr6-2DBCGrtYSVlD6zA3JJ8rI5BFs49zJRVQnsIKMnYP40_oFHkLChpnOW1LTTL1qOZ0vzj_tyWH-TJBwG1QrFRSby35QmNia4vySb9GyW-QXcW6ps_",
  tfrbSealUrl:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuBga5j-Dc87jSK1TMey-TmcRZxoBgwbBcAK0rkOV6NeXWi6xvjEPNoAvOSrB5bjk7Kt2Y6K1EbNo3UVVwo5Mbok1yJvgVpD4jYAEqJj3flDcCzXVGExDy0Rqjc1qzZvMquey4yfKJq-NqlSLF1ekDtuIVM5IH-YJBE7TgyguacgJV_upZHII6lyhtHjt4RSUWC5mbRi7qMhKb7a89Sa0mwkpTUQGzGlS-exIASXBOjA",
  evidenceSidecarUrl:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuAJS20tetNQ_AQKr3xDI3arGznMNzA8Yi0EnNGX-HljusbhwEjW3CVul3vFUiNuE0SWWePXCRGHMQrso6PzcNQtjD_sA0ik50bB9TFpnShlqcBA3tFLDhbzSmOgUGvL7BSPFJBnpeyhZarNk199lw3DFRWGk-gpwmitCPu67-M2wn2xh1heqY75YDHwtrZ787hc38QyyEkFQ5DUDiNjIptCeIb8_XK03UkTMqAJp0_I",
  evidenceStudentIdUrl:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuC_Zc_DmcLeOoqNNLCFuY_x7EZSkDEF1OlzBa1fWsX5gK2oTHRBo3j9ksjoWrB86nhmIAEigGc7CWzeC4JeuAKealOc5kQdJ13zYUHlxFtRXvmAhRMwheMY7tnhvlkuOHPsrEZT80ebfusYVflDe_V_bBx5fADVp8AvEu5h9Uo38p45mA9LUp-3T_ulOGx3U1Qdn0kXEuXXjUQacKv9rw_wDb7YhlpLPV4uYnLlRdgA",
};

export const INITIAL_ADMIN_REPORTS: AdminReport[] = [
  {
    id: "#PP-TAG-2025-8841",
    filedAt: "Oct 28, 07:42 AM",
    bodyNumber: "WBNHS-087",
    todaCode: "WBNHS-TODA",
    barangay: "Western Bicutan",
    violation: "Refused 20% Student Discount + Overcharging",
    violationCategory: "Refused 20% Student Discount",
    overcharge: "+₱23.00",
    status: "Under TODA Hearing",
    route: "WBNHS Gate 1 to FTI Terminal",
    narrative:
      "Driver charged ₱35 from WBNHS to FTI even after presenting senior high school ID.",
    complainantLabel: "Anonymous Complainant",
    evidence: [
      { label: "Sidecar Body_No.jpg", src: ADMIN_ASSETS.evidenceSidecarUrl },
      { label: "Student_ID.jpg", src: ADMIN_ASSETS.evidenceStudentIdUrl },
    ],
  },
  {
    id: "#PP-TAG-2025-8840",
    filedAt: "Oct 28, 07:15 AM",
    bodyNumber: "SIG-042",
    todaCode: "SIG-TODA",
    barangay: "Signal Village",
    violation: "Overcharging (₱50 vs ₱25)",
    violationCategory: "Overcharging",
    overcharge: "+₱25.00",
    status: "Pending Review",
    route: "Signal Village Plaza to C5 Waterfun",
    narrative:
      "Driver demanded ₱50 for a solo trip normally priced at ₱25 on the official TODA fare matrix.",
    complainantLabel: "Verified Commuter",
    evidence: [
      { label: "Sidecar Body_No.jpg", src: ADMIN_ASSETS.evidenceSidecarUrl },
    ],
  },
  {
    id: "#PP-TAG-2025-8839",
    filedAt: "Oct 27, 06:50 PM",
    bodyNumber: "DOST-114",
    todaCode: "DOST-TODA",
    barangay: "Upper Bicutan",
    violation: "Refusal to Convey (Snubbed)",
    violationCategory: "Refusal to Convey",
    overcharge: "—",
    status: "Escalated to TMO",
    route: "DOST Compound to Bicutan Market",
    narrative:
      "Driver refused to convey commuter carrying groceries despite empty sidecar.",
    complainantLabel: "Anonymous Complainant",
    evidence: [
      { label: "Sidecar Body_No.jpg", src: ADMIN_ASSETS.evidenceSidecarUrl },
    ],
  },
  {
    id: "#PP-TAG-2025-8838",
    filedAt: "Oct 27, 05:20 PM",
    bodyNumber: "BAT-024",
    todaCode: "BATODA",
    barangay: "Bagumbayan",
    violation: "Refused 20% Student Discount",
    violationCategory: "Refused 20% Student Discount",
    overcharge: "+₱3.00",
    status: "Resolved",
    route: "Bagumbayan Proper to Lower Bicutan",
    narrative:
      "Student discount honored after TODA marshal intervention; ₱3.00 refunded.",
    complainantLabel: "Verified Commuter",
    evidence: [
      { label: "Student_ID.jpg", src: ADMIN_ASSETS.evidenceStudentIdUrl },
    ],
  },
  {
    id: "#PP-TAG-2025-8837",
    filedAt: "Oct 27, 03:10 PM",
    bodyNumber: "TUK-019",
    todaCode: "TUK-TODA",
    barangay: "Tuktukan",
    violation: "Reckless Driving / Speeding",
    violationCategory: "Reckless Driving",
    overcharge: "—",
    status: "Under TODA Hearing",
    route: "Tuktukan Bayan to Vista Mall Taguig",
    narrative: "Reckless swerving and overspeeding along Levi Mariano Ave.",
    complainantLabel: "Anonymous Complainant",
    evidence: [
      { label: "Sidecar Body_No.jpg", src: ADMIN_ASSETS.evidenceSidecarUrl },
    ],
  },
  {
    id: "#PP-TAG-2025-8836",
    filedAt: "Oct 27, 01:05 PM",
    bodyNumber: "TIP-008",
    todaCode: "TIP-TODA",
    barangay: "Ligid-Tipas",
    violation: "Colorum / Unregistered Plate",
    violationCategory: "Colorum",
    overcharge: "+₱15.00",
    status: "Pending Review",
    route: "Ligid-Tipas to Pateros Boundary",
    narrative:
      "Operating without valid Taguig TFRB franchise sticker and overcharging ₱15.",
    complainantLabel: "Verified Commuter",
    evidence: [
      { label: "Sidecar Body_No.jpg", src: ADMIN_ASSETS.evidenceSidecarUrl },
    ],
  },
];

export const INITIAL_TODA_REGISTRY: TodaRecord[] = [
  {
    code: "WBNHS-TODA",
    name: "Western Bicutan NHS TODA",
    district: "District 2",
    barangay: "Western Bicutan",
    president: "Pres. R. Villanueva",
    unitsCount: 142,
    status: "Good Standing",
    activeComplaints: 2,
    location: "WBNHS Gate 1 to FTI Terminal, Zone 4-A",
    contact: "(02) 8789-3200 loc 402",
    hours: "Mon-Sat, 6:00 AM - 8:00 PM",
    unitsLabel: "142 Registered Sidecars",
    tarifa: "2025 Official Tarifa: Verified & Posted",
    inspection: "Last Inspection: Oct 15, 2025",
    incidents: "19 total reports this month • 94.7% resolved within 72h",
  },
  {
    code: "SIG-TODA",
    name: "Signal Village TODA",
    district: "District 2",
    barangay: "Central Signal",
    president: "Pres. E. Mendoza",
    unitsCount: 210,
    status: "Probation",
    activeComplaints: 5,
    location: "Signal Village Market to C5 Service Rd, Zone 2-B",
    contact: "(02) 8837-4410 loc 118",
    hours: "Mon-Sun, 5:30 AM - 9:00 PM",
    unitsLabel: "210 Registered Sidecars",
    tarifa: "2025 Official Tarifa: Partial Compliance (84%)",
    inspection: "Last Inspection: Oct 02, 2025",
    incidents: "34 total reports this month • 76.5% resolved within 72h",
  },
  {
    code: "DOST-TODA",
    name: "DOST Compound TODA",
    district: "District 2",
    barangay: "Upper Bicutan",
    president: "Pres. L. Bautista",
    unitsCount: 88,
    status: "Good Standing",
    activeComplaints: 0,
    location: "DOST Main Gate to Bicutan Interchange, Zone 3-A",
    contact: "(02) 8838-9102 loc 205",
    hours: "Mon-Sat, 6:00 AM - 7:30 PM",
    unitsLabel: "88 Registered Sidecars",
    tarifa: "2025 Official Tarifa: Verified & Posted",
    inspection: "Last Inspection: Oct 18, 2025",
    incidents: "4 total reports this month • 100% resolved within 72h",
  },
  {
    code: "BATODA",
    name: "Bagumbayan TODA",
    district: "District 1",
    barangay: "Bagumbayan",
    president: "Pres. A. Dela Cruz",
    unitsCount: 142,
    status: "Good Standing",
    activeComplaints: 1,
    location: "Bagumbayan Plaza to Manuel L. Quezon Ave, Zone 1-C",
    contact: "(02) 8839-2214 loc 310",
    hours: "Mon-Sat, 6:00 AM - 8:00 PM",
    unitsLabel: "142 Registered Sidecars",
    tarifa: "2025 Official Tarifa: Verified & Posted",
    inspection: "Last Inspection: Oct 11, 2025",
    incidents: "11 total reports this month • 90.9% resolved within 72h",
  },
  {
    code: "TUK-TODA",
    name: "Tuktukan Poblacion TODA",
    district: "District 1",
    barangay: "Tuktukan",
    president: "Pres. J. Reyes",
    unitsCount: 95,
    status: "Suspended",
    activeComplaints: 4,
    location: "Tuktukan Barangay Hall to Levi Mariano Ave, Zone 1-A",
    contact: "(02) 8642-1190 loc 104",
    hours: "Mon-Fri, 7:00 AM - 5:00 PM",
    unitsLabel: "95 Registered Sidecars",
    tarifa: "2025 Official Tarifa: Pending Re-inspection",
    inspection: "Last Inspection: Sep 24, 2025",
    incidents: "28 total reports this month • 64.2% resolved within 72h",
  },
  {
    code: "TIP-TODA",
    name: "Ligid-Tipas TODA",
    district: "District 1",
    barangay: "Ligid-Tipas",
    president: "Pres. C. Soriano",
    unitsCount: 64,
    status: "Good Standing",
    activeComplaints: 0,
    location: "Tipas Church Terminal to Cayetano Blvd, Zone 1-D",
    contact: "(02) 8643-5521 loc 209",
    hours: "Mon-Sat, 6:00 AM - 8:00 PM",
    unitsLabel: "64 Registered Sidecars",
    tarifa: "2025 Official Tarifa: Verified & Posted",
    inspection: "Last Inspection: Oct 19, 2025",
    incidents: "3 total reports this month • 100% resolved within 72h",
  },
];

export const INITIAL_FARE_ROUTES: FareRouteRecord[] = [
  {
    code: "WBNHS-TODA #04",
    route: "WBNHS Gate 1 ⇄ FTI Arca South",
    routeDisplay: "WBNHS Gate 1 -> FTI Arca South",
    via: "Via Lot 1 & Sunshine Mall Bypass Road • 2.1 km",
    barangayKey: "western-bicutan",
    distance: "2.1 km",
    regular: 15.0,
    discount: 12.0,
    solo: 40.0,
    ordinance: "Taguig Ord. No. 2025-04",
    inspection: "Oct 15, 2025",
    reports: "6 incidents flagged",
    status: "Verified",
  },
  {
    code: "DOST-TODA #12",
    route: "DOST Compound ⇄ SM Bicutan Interchange",
    routeDisplay: "DOST Compound -> SM Bicutan Interchange",
    via: "Via General Santos Ave & Bicutan Exit • 1.8 km",
    barangayKey: "upper-bicutan",
    distance: "1.8 km",
    regular: 14.0,
    discount: 11.0,
    solo: 35.0,
    ordinance: "Taguig Ord. No. 2025-04",
    inspection: "Oct 12, 2025",
    reports: "2 incidents flagged",
    status: "Verified",
  },
  {
    code: "CSVTODA #08",
    route: "Signal Village ⇄ Market! Market! BGC",
    routeDisplay: "Signal Village -> Market! Market! BGC",
    via: "Via C-5 Service Road & McKinley Pkwy • 4.6 km",
    barangayKey: "signal-village",
    distance: "4.6 km",
    regular: 25.0,
    discount: 20.0,
    solo: 65.0,
    ordinance: "Taguig Ord. No. 2025-04",
    inspection: "Oct 02, 2025",
    reports: "4 incidents flagged",
    status: "Pending Review",
  },
  {
    code: "BAG-TEN #17",
    route: "Bagumbayan Mkt ⇄ Tenement Taguig",
    routeDisplay: "Bagumbayan Mkt -> Tenement Taguig",
    via: "Via MLQ Street & East Service Rd • 1.5 km",
    barangayKey: "bagumbayan",
    distance: "1.5 km",
    regular: 14.0,
    discount: 11.0,
    solo: 30.0,
    ordinance: "Taguig Ord. No. 2025-04",
    inspection: "Oct 10, 2025",
    reports: "1 incident flagged",
    status: "Verified",
  },
  {
    code: "TUK-TODA #03",
    route: "Tuktukan Poblacion ⇄ Vista Mall Taguig",
    routeDisplay: "Tuktukan Poblacion -> Vista Mall Taguig",
    via: "Via Levi Mariano Ave & Cayetano Blvd • 2.4 km",
    barangayKey: "tuktukan",
    distance: "2.4 km",
    regular: 16.0,
    discount: 13.0,
    solo: 45.0,
    ordinance: "Taguig Ord. No. 2025-04",
    inspection: "Sep 28, 2025",
    reports: "11 incidents flagged",
    status: "Flagged",
  },
  {
    code: "TIP-TODA #09",
    route: "Ligid-Tipas ⇄ Taguig City Hall",
    routeDisplay: "Ligid-Tipas -> Taguig City Hall",
    via: "Via Dr. A. Santos & Gen. Luna St • 1.9 km",
    barangayKey: "ligid-tipas",
    distance: "1.9 km",
    regular: 15.0,
    discount: 12.0,
    solo: 35.0,
    ordinance: "Taguig Ord. No. 2025-04",
    inspection: "Oct 14, 2025",
    reports: "0 incidents flagged",
    status: "Verified",
  },
];

export const INITIAL_ADMIN_ROLES: AdminRoleRecord[] = [
  {
    id: "role-1",
    name: "Dir. M. Santos",
    roleTitle: "TFRB Chief",
    department: "TFRB Executive",
    accessLevel: "Super Admin",
    status: "Active",
  },
  {
    id: "role-2",
    name: "Engr. R. Pascual",
    roleTitle: "TMO Operations",
    department: "Traffic Mgmt.",
    accessLevel: "Moderator",
    status: "Active",
  },
  {
    id: "role-3",
    name: "J. Mendoza",
    roleTitle: "POSO Night Dispatch",
    department: "POSO Command",
    accessLevel: "Dispatcher",
    status: "Active",
  },
  {
    id: "role-4",
    name: "WBNHS Capstone Support",
    roleTitle: "System Audit",
    department: "External QA",
    accessLevel: "Read-Only Audit",
    status: "Active",
  },
];

export const INITIAL_AUDIT_CHANGES: AuditChange[] = [
  {
    id: "audit-1",
    summary: "Updated RA 11314 discount enforcement",
    meta: "Today, 09:14 AM • Dir. M. Santos",
    dotColor: "primary",
  },
  {
    id: "audit-2",
    summary: "Added POSO Night Dispatch role",
    meta: "Yesterday, 06:42 PM • Engr. R. Pascual",
    dotColor: "secondary",
  },
  {
    id: "audit-3",
    summary: "Synced Taguig Ord. No. 2025-04",
    meta: "Mar 28, 11:05 AM • System Auto-Sync",
    dotColor: "outline",
  },
];

export const ANALYTICS_DATASETS = {
  "30d": {
    label: "Oct 2025 (Last 30 Days)",
    totalComplaints: "167",
    totalDelta: "+12% vs last mo",
    avgResolution: "18.4 hrs",
    slaBadge: "Within 72h SLA",
    ra11314Compliance: "91.4%",
    refundsIssued: "₱18,450",
    resolvedCount: "134 cases resolved",
    peakLabel: "Oct 14–20 (44 reports)",
    resolutionRate: "89.8%",
    slaRate: "94.7%",
    tmoEscalated: "3",
    weeklyTrend: [
      { label: "Oct 1–6", filed: 31, resolved: 27, filedPct: 62, resolvedPct: 54 },
      { label: "Oct 7–13", filed: 38, resolved: 34, filedPct: 76, resolvedPct: 68 },
      { label: "Oct 14–20", filed: 44, resolved: 39, filedPct: 88, resolvedPct: 78 },
      { label: "Oct 21–27", filed: 34, resolved: 32, filedPct: 68, resolvedPct: 64 },
      { label: "Oct 28–30", filed: 20, resolved: 18, filedPct: 40, resolvedPct: 36 },
    ],
    violations: [
      {
        label: "Refused 20% Student/PWD/Senior Discount",
        pct: 42,
        cases: 70,
        barClass: "bg-primary-container",
      },
      {
        label: "Overcharging Above Matrix",
        pct: 31,
        cases: 52,
        barClass: "bg-secondary-container",
      },
      {
        label: "Refusal to Convey / Snubbed",
        pct: 14,
        cases: 23,
        barClass: "bg-surface-tint",
      },
      {
        label: "Reckless Driving / Speeding",
        pct: 8,
        cases: 13,
        barClass: "bg-error",
      },
      {
        label: "Colorum / Unregistered Plate",
        pct: 5,
        cases: 9,
        barClass: "bg-tertiary-container",
      },
    ],
  },
  "90d": {
    label: "Q3 2025 (Last 90 Days)",
    totalComplaints: "482",
    totalDelta: "-4% vs Q2",
    avgResolution: "21.2 hrs",
    slaBadge: "Within 72h SLA",
    ra11314Compliance: "89.8%",
    refundsIssued: "₱51,280",
    resolvedCount: "438 cases resolved",
    peakLabel: "Aug 18–24 (49 reports)",
    resolutionRate: "90.9%",
    slaRate: "93.2%",
    tmoEscalated: "9",
    weeklyTrend: [
      { label: "Jul", filed: 148, resolved: 134, filedPct: 74, resolvedPct: 67 },
      { label: "Aug W1–2", filed: 92, resolved: 83, filedPct: 82, resolvedPct: 74 },
      { label: "Aug W3–4", filed: 88, resolved: 80, filedPct: 79, resolvedPct: 71 },
      { label: "Sep W1–2", filed: 81, resolved: 75, filedPct: 72, resolvedPct: 66 },
      { label: "Sep W3–4", filed: 73, resolved: 66, filedPct: 65, resolvedPct: 58 },
    ],
  },
  ytd: {
    label: "Year to Date (2025)",
    totalComplaints: "1,429",
    totalDelta: "+8% coverage",
    avgResolution: "19.6 hrs",
    slaBadge: "Within 72h SLA",
    ra11314Compliance: "92.1%",
    refundsIssued: "₱149,620",
    resolvedCount: "1,312 cases resolved",
    peakLabel: "Jun Opening (195 reports)",
    resolutionRate: "91.8%",
    slaRate: "95.1%",
    tmoEscalated: "18",
    weeklyTrend: [
      { label: "Q1", filed: 310, resolved: 288, filedPct: 68, resolvedPct: 63 },
      { label: "Q2", filed: 372, resolved: 341, filedPct: 82, resolvedPct: 75 },
      { label: "Jul", filed: 185, resolved: 169, filedPct: 74, resolvedPct: 68 },
      { label: "Aug–Sep", filed: 395, resolved: 364, filedPct: 86, resolvedPct: 80 },
      { label: "Oct", filed: 167, resolved: 150, filedPct: 52, resolvedPct: 47 },
    ],
  },
} as const;
