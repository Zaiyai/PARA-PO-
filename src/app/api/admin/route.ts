import { NextResponse } from "next/server";
import { createAdminDatabaseClient } from "@/lib/supabase/admin";
import { getAdminUser } from "@/lib/supabase/require-admin";
import type {
  AdminReport,
  FareRouteRecord,
  ReportStatus,
  TodaRecord,
} from "@/lib/admin-data";

type Resource = "reports" | "todas" | "fare-routes";

const REPORT_STATUS_TO_DB: Record<ReportStatus, string> = {
  "Pending Review": "pending_review",
  "Under TODA Hearing": "under_toda_hearing",
  "Escalated to TMO": "escalated_to_tmo",
  Resolved: "resolved",
  Rejected: "rejected",
  Duplicated: "duplicated",
  Cancelled: "cancelled",
};

const REPORT_STATUS_FROM_DB: Record<string, ReportStatus> = {
  pending_review: "Pending Review",
  under_toda_hearing: "Under TODA Hearing",
  escalated_to_tmo: "Escalated to TMO",
  resolved: "Resolved",
  rejected: "Rejected",
  duplicated: "Duplicated",
  cancelled: "Cancelled",
};

const FARE_STATUS_TO_DB = {
  Verified: "verified",
  "Pending Review": "pending_review",
  Flagged: "flagged",
} as const;

const FARE_STATUS_FROM_DB = {
  verified: "Verified",
  pending_review: "Pending Review",
  flagged: "Flagged",
} as const;

type ReportRow = {
  id: number;
  created_at: string;
  body_number: string;
  reported_route: string | null;
  violation: string | null;
  narrative: string | null;
  status: string;
  overcharge_amount: number | null;
  keep_anonymous: boolean;
  complainant_label: string | null;
  fare_routes:
    | {
        origin: string;
        destination: string;
        toda: { code: string; barangay: string } | null;
      }
    | null;
  report_evidence: {
    file_name: string | null;
    label: string | null;
    storage_path: string;
  }[];
};

type TodaRow = {
  code: string;
  name: string;
  district: TodaRecord["district"];
  barangay: string;
  president: string;
  units_count: number;
  status: TodaRecord["status"];
  active_complaints: number;
  location: string;
  contact: string;
  hours: string;
  units_label: string;
  tarifa: string;
  inspection: string;
  incidents: string;
};

type FareRouteRow = {
  code: string;
  origin: string;
  destination: string;
  via: string | null;
  barangay: string | null;
  distance_kms: number | null;
  regular_fare: number;
  discounted_fare: number | null;
  solo_fare: number | null;
  ordinance: string | null;
  inspection_date: string | null;
  status: keyof typeof FARE_STATUS_FROM_DB;
  toda: { code: string; barangay: string } | null;
};

function failure(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function getResource(request: Request): Resource | null {
  const resource = new URL(request.url).searchParams.get("resource");
  return resource === "reports" ||
    resource === "todas" ||
    resource === "fare-routes"
    ? resource
    : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toReport(row: ReportRow): AdminReport {
  const filedDate = new Date(row.created_at);
  const year = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    year: "numeric",
  }).format(filedDate);
  const status = REPORT_STATUS_FROM_DB[row.status];
  if (!status) throw new Error(`Unsupported report status: ${row.status}`);
  return {
    id: `#PP-TAG-${year}-${row.id}`,
    filedAt: filedDate.toLocaleString("en-US", {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }),
    bodyNumber: row.body_number,
    todaCode: row.fare_routes?.toda?.code ?? "Unassigned TODA",
    barangay: row.fare_routes?.toda?.barangay ?? "Taguig City",
    violation: row.violation ?? "Reported incident",
    violationCategory: row.violation ?? "Other",
    overcharge:
      row.overcharge_amount === null
        ? "—"
        : `+₱${Number(row.overcharge_amount).toFixed(2)}`,
    status,
    route: row.fare_routes
      ? `${row.fare_routes.origin} to ${row.fare_routes.destination}`
      : row.reported_route ?? "Route not specified",
    narrative: row.narrative ?? "",
    complainantLabel:
      row.complainant_label ??
      (row.keep_anonymous ? "Anonymous Complainant" : "Verified Commuter"),
    evidence: row.report_evidence.map((evidence) => ({
      label: evidence.label ?? evidence.file_name ?? "Submitted evidence",
      src: evidence.storage_path,
    })),
  };
}

function toToda(row: TodaRow): TodaRecord {
  return {
    code: row.code,
    name: row.name,
    district: row.district,
    barangay: row.barangay,
    president: row.president,
    unitsCount: row.units_count,
    status: row.status,
    activeComplaints: row.active_complaints,
    location: row.location,
    contact: row.contact,
    hours: row.hours,
    unitsLabel: row.units_label,
    tarifa: row.tarifa,
    inspection: row.inspection,
    incidents: row.incidents,
  };
}

function toFareRoute(row: FareRouteRow): FareRouteRecord {
  const distance = row.distance_kms === null ? "" : `${row.distance_kms} km`;
  const barangay = (row.toda?.barangay ?? row.barangay ?? "").toLowerCase();
  const barangayKey: FareRouteRecord["barangayKey"] =
    barangay.includes("western")
      ? "western-bicutan"
      : barangay.includes("signal")
        ? "signal-village"
        : barangay.includes("bagumbayan")
          ? "bagumbayan"
          : barangay.includes("tuktukan")
            ? "tuktukan"
            : barangay.includes("tipas") || barangay.includes("ligid")
              ? "ligid-tipas"
              : "upper-bicutan";
  return {
    code: row.code,
    route: `${row.origin} ⇄ ${row.destination}`,
    routeDisplay: `${row.origin} -> ${row.destination}`,
    via: row.via ?? "",
    barangayKey,
    distance,
    regular: Number(row.regular_fare),
    discount: Number(row.discounted_fare ?? row.regular_fare * 0.8),
    solo: Number(row.solo_fare ?? 0),
    ordinance: row.ordinance ?? "",
    inspection: row.inspection_date ?? "Not inspected",
    reports: "0 incidents flagged",
    status: FARE_STATUS_FROM_DB[row.status],
  };
}

async function authorizeAdmin() {
  const { user, error } = await getAdminUser();
  if (error) {
    console.error("Unable to verify Supabase admin session:", error.message);
    return { response: failure("Unable to verify your session.", 401) };
  }
  if (!user) {
    return { response: failure("Admin access is required.", 403) };
  }
  return { response: null };
}

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return isRecord(body) ? body : null;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const authorization = await authorizeAdmin();
  if (authorization.response) return authorization.response;

  const resource = getResource(request);
  if (!resource) return failure("Unknown resource.");

  const supabase = createAdminDatabaseClient();

  if (resource === "reports") {
    const { data, error } = await supabase
      .from("reports")
      .select(
        "id, created_at, body_number, reported_route, violation, narrative, status, overcharge_amount, keep_anonymous, complainant_label, fare_routes(origin,destination,toda(code,barangay)), report_evidence(file_name,label,storage_path)"
      )
      .order("created_at", { ascending: false })
      .overrideTypes<ReportRow[], { merge: false }>();
    if (error) {
      console.error("Failed to load reports:", error.message);
      return failure("Unable to load reports.", 500);
    }
    return NextResponse.json((data as ReportRow[]).map(toReport));
  }

  if (resource === "todas") {
    const { data, error } = await supabase
      .from("toda")
      .select(
        "code,name,district,barangay,president,units_count,status,active_complaints,location,contact,hours,units_label,tarifa,inspection,incidents"
      )
      .order("name");
    if (error) {
      console.error("Failed to load TODAs:", error.message);
      return failure("Unable to load TODAs.", 500);
    }
    return NextResponse.json((data as TodaRow[]).map(toToda));
  }

  const { data, error } = await supabase
    .from("fare_routes")
    .select(
      "code,origin,destination,via,barangay,distance_kms,regular_fare,discounted_fare,solo_fare,ordinance,inspection_date,status,toda(code,barangay)"
    )
    .order("code")
    .overrideTypes<FareRouteRow[], { merge: false }>();
  if (error) {
    console.error("Failed to load fare routes:", error.message);
    return failure("Unable to load fare routes.", 500);
  }
  return NextResponse.json((data as FareRouteRow[]).map(toFareRoute));
}

export async function POST(request: Request) {
  const authorization = await authorizeAdmin();
  if (authorization.response) return authorization.response;
  const resource = getResource(request);
  const body = await readJson(request);
  if (!resource || !body) return failure("Invalid resource or request body.");

  const supabase = createAdminDatabaseClient();

  if (resource === "todas") {
    const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const district = body.district;
    const barangay = typeof body.barangay === "string" ? body.barangay.trim() : "";
    if (
      !code ||
      !name ||
      !barangay ||
      (district !== "District 1" && district !== "District 2") ||
      (typeof body.unitsCount === "number" &&
        (!Number.isInteger(body.unitsCount) || body.unitsCount < 0))
    ) {
      return failure("TODA code, name, barangay, and district are required.");
    }

    const values = {
      code,
      name,
      district,
      barangay,
      president: typeof body.president === "string" ? body.president : "Pres. TBD",
      units_count:
        typeof body.unitsCount === "number" && Number.isInteger(body.unitsCount)
          ? body.unitsCount
          : 50,
      status: "Good Standing",
      active_complaints: 0,
      location:
        typeof body.location === "string" && body.location.trim()
          ? body.location.trim()
          : "Main Barangay Terminal",
      contact: "(02) 8555-7676",
      hours: "Mon-Sat, 6:00 AM - 8:00 PM",
      units_label: `${typeof body.unitsCount === "number" ? body.unitsCount : 50} Registered Sidecars`,
      tarifa: "Official Tarifa: Pending verification",
      inspection: "Not inspected",
      incidents: "0 reports this month",
    };
    const { data, error } = await supabase
      .from("toda")
      .insert(values)
      .select(
        "code,name,district,barangay,president,units_count,status,active_complaints,location,contact,hours,units_label,tarifa,inspection,incidents"
      )
      .single();
    if (error) {
      console.error("Failed to create TODA:", error.message);
      return failure("Unable to create TODA. Check that its code is unique.", 500);
    }
    return NextResponse.json(toToda(data as TodaRow), { status: 201 });
  }

  if (resource === "fare-routes") {
    const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    const origin = typeof body.origin === "string" ? body.origin.trim() : "";
    const destination =
      typeof body.destination === "string" ? body.destination.trim() : "";
    const todaCode = typeof body.todaCode === "string" ? body.todaCode : "";
    const regularFare = Number(body.regular);
    const soloFare = Number(body.solo);
    if (
      !code ||
      !origin ||
      !destination ||
      !todaCode ||
      !Number.isFinite(regularFare) ||
      regularFare < 0 ||
      !Number.isFinite(soloFare) ||
      soloFare < 0
    ) {
      return failure("Route, TODA, and valid non-negative fares are required.");
    }
    const { data: toda, error: todaError } = await supabase
      .from("toda")
      .select("id,barangay")
      .eq("code", todaCode)
      .maybeSingle();
    if (todaError || !toda) {
      console.error("Failed to find route TODA:", todaError?.message);
      return failure("The selected TODA could not be found.", 400);
    }
    const distanceText = typeof body.distance === "string" ? body.distance : "";
    const distance = Number.parseFloat(distanceText);
    const row = {
      code,
      toda_id: toda.id,
      origin,
      destination,
      via: typeof body.via === "string" ? body.via : null,
      barangay: toda.barangay,
      distance_kms: Number.isFinite(distance) ? distance : null,
      regular_fare: regularFare,
      discounted_fare: Math.round(regularFare * 0.8 * 100) / 100,
      solo_fare: soloFare,
      ordinance:
        typeof body.ordinance === "string" && body.ordinance
          ? body.ordinance
          : "Taguig Ord. No. 2025-04",
      status: "verified",
    };
    const { data, error } = await supabase
      .from("fare_routes")
      .insert(row)
      .select(
        "code,origin,destination,via,barangay,distance_kms,regular_fare,discounted_fare,solo_fare,ordinance,inspection_date,status,toda(code,barangay)"
      )
      .single()
      .overrideTypes<FareRouteRow, { merge: false }>();
    if (error) {
      console.error("Failed to create fare route:", error.message);
      return failure("Unable to create fare route. Check that its code is unique.", 500);
    }
    return NextResponse.json(toFareRoute(data), { status: 201 });
  }

  return failure("Incident reports can only be created through the public report form.", 405);
}

export async function PATCH(request: Request) {
  const authorization = await authorizeAdmin();
  if (authorization.response) return authorization.response;
  const resource = getResource(request);
  const body = await readJson(request);
  if (!resource || !body) return failure("Invalid resource or request body.");
  const supabase = createAdminDatabaseClient();

  if (resource === "reports") {
    const id = typeof body.id === "string" ? body.id.match(/-(\d+)$/)?.[1] : null;
    const status = body.status;
    if (
      !id ||
      typeof status !== "string" ||
      !Object.hasOwn(REPORT_STATUS_TO_DB, status)
    ) {
      return failure("A valid report ID and status are required.");
    }
    const { data, error } = await supabase
      .from("reports")
      .update({ status: REPORT_STATUS_TO_DB[status as ReportStatus] })
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) {
      console.error("Failed to update report:", error.message);
      return failure("Unable to update report.", 500);
    }
    if (!data) return failure("Report not found.", 404);
    return NextResponse.json({ ok: true });
  }

  if (resource === "todas") {
    const code = typeof body.code === "string" ? body.code : "";
    const status = body.status;
    if (
      !code ||
      (status !== "Good Standing" && status !== "Probation" && status !== "Suspended")
    ) {
      return failure("A valid TODA code and standing are required.");
    }
    const { data, error } = await supabase
      .from("toda")
      .update({ status })
      .eq("code", code)
      .select("code")
      .maybeSingle();
    if (error) {
      console.error("Failed to update TODA:", error.message);
      return failure("Unable to update TODA standing.", 500);
    }
    if (!data) return failure("TODA not found.", 404);
    return NextResponse.json({ ok: true });
  }

  const code = typeof body.code === "string" ? body.code : "";
  const updates: Record<string, string | number> = {};
  if (typeof body.regular === "number" && Number.isFinite(body.regular) && body.regular >= 0) {
    updates.regular_fare = body.regular;
    updates.discounted_fare = Math.round(body.regular * 0.8 * 100) / 100;
  }
  if (typeof body.solo === "number" && Number.isFinite(body.solo) && body.solo >= 0) {
    updates.solo_fare = body.solo;
  }
  if (
    typeof body.status === "string" &&
    Object.hasOwn(FARE_STATUS_TO_DB, body.status)
  ) {
    updates.status = FARE_STATUS_TO_DB[body.status as FareRouteRecord["status"]];
  }
  if (!code || Object.keys(updates).length === 0) {
    return failure("A route code and valid fare or status updates are required.");
  }
  const { data, error } = await supabase
    .from("fare_routes")
    .update(updates)
    .eq("code", code)
    .select("code")
    .maybeSingle();
  if (error) {
    console.error("Failed to update fare route:", error.message);
    return failure("Unable to update fare route.", 500);
  }
  if (!data) return failure("Fare route not found.", 404);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const authorization = await authorizeAdmin();
  if (authorization.response) return authorization.response;
  const resource = getResource(request);
  const body = await readJson(request);
  if (!resource || !body) return failure("Invalid resource or request body.");
  const supabase = createAdminDatabaseClient();

  if (resource === "todas") {
    const code = typeof body.code === "string" ? body.code : "";
    if (!code) return failure("A TODA code is required.");
    const { data, error } = await supabase
      .from("toda")
      .delete()
      .eq("code", code)
      .select("code")
      .maybeSingle();
    if (error) {
      console.error("Failed to delete TODA:", error.message);
      return failure("Unable to delete TODA. Remove its fare routes first.", 409);
    }
    if (!data) return failure("TODA not found.", 404);
    return NextResponse.json({ ok: true });
  }

  if (resource === "fare-routes") {
    const code = typeof body.code === "string" ? body.code : "";
    if (!code) return failure("A route code is required.");
    const { data, error } = await supabase
      .from("fare_routes")
      .delete()
      .eq("code", code)
      .select("code")
      .maybeSingle();
    if (error) {
      console.error("Failed to delete fare route:", error.message);
      return failure("Unable to delete fare route.", 500);
    }
    if (!data) return failure("Fare route not found.", 404);
    return NextResponse.json({ ok: true });
  }

  const id = typeof body.id === "string" ? body.id.match(/-(\d+)$/)?.[1] : null;
  if (!id) return failure("A valid report ID is required.");
  const { data, error } = await supabase
    .from("reports")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Failed to delete report:", error.message);
    return failure("Unable to delete report.", 500);
  }
  if (!data) return failure("Report not found.", 404);
  return NextResponse.json({ ok: true });
}
