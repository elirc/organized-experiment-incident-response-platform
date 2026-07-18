import { NextRequest, NextResponse } from "next/server";

import { jsonError } from "@/lib/http";
import { ingestAlert, IngestAlertInput } from "@/lib/platform";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const payload = (await request.json()) as IngestAlertInput;
    const incident = await ingestAlert(payload);
    return NextResponse.json({ incident });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to ingest alert.", 400);
  }
}

