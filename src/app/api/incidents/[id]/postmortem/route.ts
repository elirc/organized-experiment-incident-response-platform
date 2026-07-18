import { NextRequest, NextResponse } from "next/server";

import { jsonError } from "@/lib/http";
import { capturePostmortem } from "@/lib/platform";

interface Params {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: Params): Promise<NextResponse> {
  try {
    const { id } = await params;
    const body = (await request.json()) as {
      actorUserId: string;
      summary: string;
      rootCause: string;
      actionItems: string[];
    };
    const postmortem = await capturePostmortem({
      incidentId: id,
      actorUserId: body.actorUserId,
      summary: body.summary,
      rootCause: body.rootCause,
      actionItems: body.actionItems,
    });
    return NextResponse.json({ postmortem });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to capture postmortem.", 400);
  }
}

