import { NextRequest, NextResponse } from "next/server";

import { actorFromRequest, jsonError } from "@/lib/http";
import { getIncidentDetail } from "@/lib/platform";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, { params }: Params): Promise<NextResponse> {
  try {
    const { id } = await params;
    const actorId = actorFromRequest(request);
    const detail = await getIncidentDetail(id, actorId);
    return NextResponse.json(detail);
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to load incident.", 400);
  }
}

