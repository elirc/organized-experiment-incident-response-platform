import { NextRequest, NextResponse } from "next/server";

import { jsonError } from "@/lib/http";
import { transitionIncident } from "@/lib/platform";
import { IncidentState } from "@/lib/types";

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: Params): Promise<NextResponse> {
  try {
    const { id } = await params;
    const body = (await request.json()) as {
      actorUserId: string;
      toState: IncidentState;
      note?: string;
    };
    const incident = await transitionIncident({
      incidentId: id,
      actorUserId: body.actorUserId,
      toState: body.toState,
      note: body.note,
    });
    return NextResponse.json({ incident });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to transition incident.", 400);
  }
}

