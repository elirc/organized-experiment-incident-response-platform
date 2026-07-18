import { NextRequest, NextResponse } from "next/server";

import { jsonError } from "@/lib/http";
import { escalateIncident } from "@/lib/platform";

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: Params): Promise<NextResponse> {
  try {
    const { id } = await params;
    const body = (await request.json()) as {
      actorUserId: string;
      reason?: string;
      idempotencyKey?: string;
    };
    const incident = await escalateIncident({
      incidentId: id,
      actorUserId: body.actorUserId,
      reason: body.reason,
      idempotencyKey: body.idempotencyKey,
    });
    return NextResponse.json({ incident });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to escalate incident.", 400);
  }
}

