export type Language = "en" | "fil";

export interface RouteTariff {
  id: string;
  brgy: "wbicutan" | "ubicutan" | "signal" | "fort" | "tipas";
  todaCode: string;
  distance: string;
  origin: string;
  destination: string;
  description: string;
  regular: number;
  discounted: number;
  special: number;
}

export interface TimelineStep {
  title: string;
  timestamp: string;
  description: string;
  status: "completed" | "active" | "upcoming";
  icon: string;
  badgeText?: string;
  serial?: string;
  location?: string;
}

export interface CaseDossier {
  caseNumber: string;
  filedAt: string;
  statusTitle: string;
  tricycleBody: string;
  terminalLabel: string;
  charterDeadline: string;
  charterTarget: string;
  violation: string;
  routeLabel: string;
  zoneLabel: string;
  stageLabel: string;
  timeline: TimelineStep[];
  officerName: string;
  officerInitials: string;
  officerUpdated: string;
  officerNote: string;
}

export const DEFAULT_CASE_DOSSIER: CaseDossier = {
  caseNumber: "PP-TAG-2025-8841",
  filedAt: "Oct 28, 2025 • 07:42 AM",
  statusTitle: "Under TODA Arbitration Hearing",
  tricycleBody: "WBNHS-087",
  terminalLabel: "Western Bicutan NHS - FTI",
  charterDeadline: "Day 3 of 3",
  charterTarget: "Target: 72-Hour Resolution",
  violation: "Refusal of 20% Student Discount & ₱15 Overcharge",
  routeLabel: "Route: WBNHS ⇄ FTI Commercial",
  zoneLabel: "Zone 4-A",
  stageLabel: "Stage 3 of 4",
  timeline: [
    {
      title: "Complaint Verified",
      timestamp: "Oct 28 • 08:15 AM",
      description:
        "Logged into Taguig City POSO Dispatch database. Incident footage cross-checked.",
      status: "completed",
      icon: "check",
      badgeText: "Verified by Officer R. Santos (ID #2409)",
    },
    {
      title: "Summons Transmitted",
      timestamp: "Oct 28 • 11:30 AM",
      description:
        "Official summons delivered to Western Bicutan TODA Headquarters. Operator notified.",
      status: "completed",
      icon: "mark_email_read",
      serial: "Serial: SUM-WB-8841-A",
    },
    {
      title: "Mediation Hearing",
      timestamp: "HAPPENING TODAY",
      description:
        "Grievance session scheduled at Brgy. Western Bicutan TODA Federation Hall. Driver & marshal present.",
      status: "active",
      icon: "record_voice_over",
      location: "TODA Hall, Zone 4, Western Bicutan",
    },
    {
      title: "Refund & Sanction Executed",
      timestamp: "Upcoming",
      description:
        "Overcharge refund remittance via GCash/Disbursement + Association suspension notice.",
      status: "upcoming",
      icon: "price_check",
    },
  ],
  officerName: "TODA Pres. R. Villanueva (Arbitration Desk)",
  officerInitials: "RV",
  officerUpdated: "Updated 2h ago",
  officerNote:
    "“Valid school ID from Taguig National Science HS was presented by commuter. Fare matrix clearly dictates ₱12 student special, not ₱27 full private rate. Driver acknowledges violation; formal reprimand underway.”",
};

export const EXTRA_CASES: Record<string, CaseDossier> = {
  "PP-TAG-2025-8841": DEFAULT_CASE_DOSSIER,
  "WBNHS-087": {
    ...DEFAULT_CASE_DOSSIER,
    caseNumber: "WBNHS-087",
    filedAt: "Today • 10:14 AM",
    statusTitle: "Resolved — Overcharge Refunded",
    charterDeadline: "Day 1 of 3",
    charterTarget: "Resolved within 4 Hours",
    violation: "Overcharge refunded to Grade 11 Student (₱25 excess returned)",
    stageLabel: "Stage 4 of 4",
    timeline: [
      {
        title: "Complaint Verified",
        timestamp: "Today • 08:20 AM",
        description:
          "Logged into Taguig City POSO Dispatch database. Sidecar stencil WBNHS-087 confirmed.",
        status: "completed",
        icon: "check",
        badgeText: "Verified by Officer R. Santos (ID #2409)",
      },
      {
        title: "Summons Transmitted",
        timestamp: "Today • 09:05 AM",
        description:
          "Western Bicutan TODA Marshal flagged Unit #042 at FTI Terminal.",
        status: "completed",
        icon: "mark_email_read",
        serial: "Serial: SUM-WB-0087-R",
      },
      {
        title: "Mediation Hearing",
        timestamp: "Today • 09:45 AM",
        description:
          "Driver acknowledged RA 11314 student discount mandate before TODA marshal.",
        status: "completed",
        icon: "record_voice_over",
        location: "TODA Hall, Zone 4, Western Bicutan",
      },
      {
        title: "Refund & Sanction Executed",
        timestamp: "Today • 10:14 AM",
        description:
          "₱25 excess fare returned to commuter and 1st offense warning logged.",
        status: "completed",
        icon: "price_check",
      },
    ],
  },
  "BGBY-2025-11": {
    ...DEFAULT_CASE_DOSSIER,
    caseNumber: "BGBY-2025-11",
    filedAt: "Yesterday • 03:30 PM",
    statusTitle: "Resolved — Conciliation Completed",
    tricycleBody: "BGBY-114",
    terminalLabel: "Bagumbayan TODA Terminal",
    charterDeadline: "Day 2 of 3",
    charterTarget: "Closed within 24 Hours",
    violation: "Service Refusal (Short-Trip Snubbing along M.L. Quezon St.)",
    routeLabel: "Route: Bagumbayan Mkt ⇄ Tenement",
    zoneLabel: "Zone 2-B",
    stageLabel: "Stage 4 of 4",
    officerName: "Brgy. Marshal E. Mendoza (Bagumbayan)",
    officerInitials: "EM",
    officerUpdated: "Updated yesterday",
    officerNote:
      "“Conciliation hearing held with Barangay Marshal regarding service refusal. Driver issued formal compliance undertaking.”",
    timeline: [
      {
        title: "Complaint Verified",
        timestamp: "Yesterday • 01:15 PM",
        description: "Incident report verified with Bagumbayan TODA dispatch log.",
        status: "completed",
        icon: "check",
        badgeText: "Verified by POSO Desk #112",
      },
      {
        title: "Summons Transmitted",
        timestamp: "Yesterday • 02:00 PM",
        description: "Driver and unit operator notified at Bagumbayan Public Market.",
        status: "completed",
        icon: "mark_email_read",
        serial: "Serial: SUM-BG-2025-11",
      },
      {
        title: "Mediation Hearing",
        timestamp: "Yesterday • 03:00 PM",
        description: "Conciliation conducted with Barangay Marshal present.",
        status: "completed",
        icon: "record_voice_over",
        location: "Bagumbayan TODA Outpost",
      },
      {
        title: "Refund & Sanction Executed",
        timestamp: "Yesterday • 03:30 PM",
        description: "Driver reprimanded and route compliance notice posted.",
        status: "completed",
        icon: "price_check",
      },
    ],
  },
};

export const ROUTE_RATES: Record<string, { reg: number; special: number }> = {
  "wbnhs-arca": { reg: 15, special: 40 },
  "wbnhs-smbicutan": { reg: 16, special: 45 },
  "wbnhs-marketmarket": { reg: 30, special: 80 },
  "wbnhs-tenement": { reg: 14, special: 35 },
  "wbnhs-napindan": { reg: 32, special: 85 },
  "dost-arca": { reg: 14, special: 35 },
  "dost-smbicutan": { reg: 14, special: 35 },
  "dost-marketmarket": { reg: 32, special: 85 },
  "dost-tenement": { reg: 12, special: 30 },
  "dost-napindan": { reg: 35, special: 90 },
  "signal-arca": { reg: 20, special: 50 },
  "signal-smbicutan": { reg: 22, special: 55 },
  "signal-marketmarket": { reg: 25, special: 65 },
  "signal-tenement": { reg: 18, special: 45 },
  "signal-napindan": { reg: 26, special: 70 },
  "bagumbayan-arca": { reg: 18, special: 45 },
  "bagumbayan-smbicutan": { reg: 20, special: 50 },
  "bagumbayan-marketmarket": { reg: 30, special: 80 },
  "bagumbayan-tenement": { reg: 14, special: 30 },
  "bagumbayan-napindan": { reg: 28, special: 75 },
  "tipas-arca": { reg: 28, special: 70 },
  "tipas-smbicutan": { reg: 30, special: 80 },
  "tipas-marketmarket": { reg: 22, special: 60 },
  "tipas-tenement": { reg: 25, special: 65 },
  "tipas-napindan": { reg: 15, special: 40 },
};

export const TARIFF_ROUTES: RouteTariff[] = [
  {
    id: "wbnhs-toda-04",
    brgy: "wbicutan",
    todaCode: "WBNHS-TODA #04",
    distance: "2.1 km",
    origin: "WBNHS Terminal",
    destination: "FTI Arca South",
    description: "Via Lot 1 & Sunshine Mall Bypass Road",
    regular: 15,
    discounted: 12,
    special: 40,
  },
  {
    id: "dost-toda-12",
    brgy: "wbicutan",
    todaCode: "DOST-TODA #12",
    distance: "1.8 km",
    origin: "DOST Compound",
    destination: "SM Bicutan Interchange",
    description: "Gen. Santos Avenue accessway to PNR footbridge",
    regular: 14,
    discounted: 11,
    special: 35,
  },
  {
    id: "csvtoda-08",
    brgy: "signal",
    todaCode: "CSVTODA #08",
    distance: "4.6 km",
    origin: "Signal Village",
    destination: "Market! Market! BGC",
    description: "Via C5 frontage & 32nd Ave connector",
    regular: 25,
    discounted: 20,
    special: 65,
  },
  {
    id: "bag-ten-toda-17",
    brgy: "ubicutan",
    todaCode: "BAG-TEN TODA #17",
    distance: "1.5 km",
    origin: "Bagumbayan Mkt",
    destination: "Tenement Taguig",
    description: "Direct service route along M.L. Quezon St.",
    regular: 14,
    discounted: 11,
    special: 30,
  },
  {
    id: "fbtoda-03",
    brgy: "fort",
    todaCode: "FBTODA #03",
    distance: "2.4 km",
    origin: "Pembo / C5 Gate",
    destination: "Market! Market! Terminal",
    description: "Via Sampaguita St. & 26th St. peripheral loop",
    regular: 16,
    discounted: 13,
    special: 45,
  },
  {
    id: "ittoda-09",
    brgy: "tipas",
    todaCode: "ITTODA #09",
    distance: "1.9 km",
    origin: "Ibayo Tipas Terminal",
    destination: "Napindan Ferry Rd",
    description: "Via Dr. A. Natividad St. & Tipas Public Plaza",
    regular: 15,
    discounted: 12,
    special: 40,
  },
];

export const ORIGIN_OPTIONS = [
  { value: "wbnhs", label: "Western Bicutan NHS (WBNHS Gate 1)" },
  { value: "dost", label: "DOST Compound Gen. Santos Ave" },
  { value: "signal", label: "Central Signal Village Terminal" },
  { value: "bagumbayan", label: "Bagumbayan Public Market" },
  { value: "tipas", label: "Ibayo Tipas TODA Terminal" },
];

export const DEST_OPTIONS = [
  { value: "arca", label: "FTI Arca South Terminal Loop" },
  { value: "smbicutan", label: "SM City Bicutan Interchange" },
  { value: "marketmarket", label: "Market! Market! Transport Hub" },
  { value: "tenement", label: "Tenement Veterans Complex" },
  { value: "napindan", label: "Napindan Ferry Terminal Road" },
];

export const TERMINAL_ZONES = [
  { value: "wbnhs-fti", label: "WBNHS – FTI Terminal (Western Bicutan)", baseTariff: 12 },
  { value: "dost-upper", label: "DOST Complex – Upper Bicutan Main TODA", baseTariff: 11 },
  { value: "signal-central", label: "Signal Village – Central Terminal", baseTariff: 15 },
  { value: "bagumbayan-mlq", label: "Bagumbayan – M.L. Quezon Ave Loop", baseTariff: 11 },
  { value: "tipas-market", label: "Ibayo Tipas – Taguig City Public Market", baseTariff: 12 },
  { value: "tenement-c5", label: "Tenement – C5 Arca South Crossing", baseTariff: 12 },
];

export const VIOLATION_CHIPS = [
  { id: "overcharging", label: "Overcharging (+₱10–₱20 above tariff)", defaultSelected: true },
  { id: "student-discount", label: "Refused 20% Student Discount", defaultSelected: true },
  { id: "reckless", label: "Reckless / Speeding", defaultSelected: false },
  { id: "snubbed", label: "Refused to Convey (Snubbed)", defaultSelected: false },
  { id: "colorum", label: "Colorum / Unregistered Plate", defaultSelected: false },
  { id: "other", label: "Other", defaultSelected: false },
];
