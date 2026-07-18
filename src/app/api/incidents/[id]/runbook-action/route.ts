import { NextRequest, NextResponse } from "next/server";

import { jsonError } from "@/lib/http";
import { executeRunbookAction } from "@/lib/platform";

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: Params): Promise<NextResponse> {
  try {
    const { id } = await params;
    const body = (await request.json()) as {
      actorUserId: string;
      runbookId: string;
      actionId: string;
      idempotencyKey?: string;
    };
    const incident = await executeRunbookAction({
      incidentId: id,
      actorUserId: body.actorUserId,
      runbookId: body.runbookId,
      actionId: body.actionId,
      idempotencyKey: body.idempotencyKey,
    });
    return NextResponse.json({ incident });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to execute runbook action.", 400);
  }
}

