import { NextRequest, NextResponse } from "next/server";

import { actorFromRequest, jsonError } from "@/lib/http";
import { getDashboardSnapshot } from "@/lib/platform";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const actorId = actorFromRequest(request);
    const snapshot = await getDashboardSnapshot(actorId);
    return NextResponse.json({ incidents: snapshot.incidents });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to list incidents.", 500);
  }
}

