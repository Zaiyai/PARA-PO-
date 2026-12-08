import { createClient as createSupabaseClient } from "@supabase/supabase-js";

type TimelineRow = {
  step_title: string;
  status: "completed" | "active" | "upcoming";
  event_at: string | null;
  description: string | null;
  officer_display: string | null;
  serial: string | null;
  location: string | null;
  note: string | null;
  sort_order: number;
};

type ReportRow = {
  id: number;
  created_at: string;
  body_number: string;
  reported_route: string | null;
  violation: string | null;
  narrative: string | null;
  status: string;
  fare_routes: { origin: string; destination: string } | null;
  report_timeline: TimelineRow[];
};

const STATUS_TITLES: Record<string, string> = {
  pending_review: "Complaint Received — Pending Review",
  under_toda_hearing: "Under TODA Arbitration Hearing",
  escalated_to_tmo: "Escalated to Taguig Traffic Management Office",
  resolved: "Resolved",
  rejected: "Rejected",
  duplicated: "Marked as Duplicate",
  cancelled: "Cancelled",
};

function failure(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function GET(request: Request) {
  const caseNumber = new URL(request.url).searchParams.get("case")?.trim() ?? "";
  const match = caseNumber.match(/^#?PP-TAG-(\d{4})-(\d+)$/i);
  if (!match) return failure("Enter a valid case number.", 400);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) {
    console.error("Missing public Supabase configuration for case lookup.");
    return failure("Case lookup is temporarily unavailable.", 500);
  }

  const supabase = createSupabaseClient(url, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await supabase
    .from("reports")
    .select(
      "id,created_at,body_number,reported_route,violation,narrative,status,fare_routes(origin,destination),report_timeline(step_title,status,event_at,description,officer_display,serial,location,note,sort_order)"
    )
    .eq("id", match[2])
    .order("sort_order", {
      referencedTable: "report_timeline",
      ascending: true,
    })
    .maybeSingle()
    .overrideTypes<ReportRow | null, { merge: false }>();

  if (error) {
    console.error("Unable to load public report dossier:", error.message);
    return failure("Case lookup failed. Please try again later.", 500);
  }
  const reportYear = data
    ? new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Manila",
        year: "numeric",
      }).format(new Date(data.created_at))
    : null;
  if (!data || reportYear !== match[1]) {
    return failure("No report matches that case number.", 404);
  }

  const filedAt = new Date(data.created_at);
  const routeLabel = data.fare_routes
    ? `${data.fare_routes.origin} to ${data.fare_routes.destination}`
    : data.reported_route ?? "Route not specified";
  const timeline = data.report_timeline.map((step) => ({
    title: step.step_title,
    timestamp: step.event_at
      ? new Date(step.event_at).toLocaleString()
      : step.status === "upcoming"
        ? "Upcoming"
        : "Pending",
    description: step.description ?? "",
    status: step.status,
    icon: step.status === "completed" ? "check" : "schedule",
    ...(step.serial ? { serial: step.serial } : {}),
    ...(step.location ? { location: step.location } : {}),
    ...(step.officer_display ? { badgeText: step.officer_display } : {}),
  }));
  const lastTimelineEvent = [...data.report_timeline].reverse().find(
    (step) => step.note || step.officer_display
  );
  const statusTitle = STATUS_TITLES[data.status];
  if (!statusTitle) {
    console.error(`Unsupported report status in case lookup: ${data.status}`);
    return failure("Case status is temporarily unavailable.", 500);
  }

  return Response.json({
    caseNumber: `PP-TAG-${match[1]}-${data.id}`,
    filedAt: filedAt.toLocaleString(),
    statusTitle,
    tricycleBody: data.body_number,
    terminalLabel: routeLabel,
    charterDeadline: "Within 72 hours",
    charterTarget: "Target: 72-Hour Resolution",
    violation: data.violation ?? "Reported incident",
    routeLabel: `Route: ${routeLabel}`,
    zoneLabel: "Taguig City",
    stageLabel: `${timeline.length} timeline events`,
    timeline,
    officerName:
      lastTimelineEvent?.officer_display ?? "Taguig POSO Dispatch Intake",
    officerInitials: "PD",
    officerUpdated: "Current status",
    officerNote:
      lastTimelineEvent?.note ??
      data.narrative ??
      "Your report is in the dispatch queue for review.",
  });
}
