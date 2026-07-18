import { NextResponse } from "next/server";

import { jsonError } from "@/lib/http";
import { pollMockIntegrations } from "@/lib/platform";

export async function POST(): Promise<NextResponse> {
  try {
    const incidents = await pollMockIntegrations();
    return NextResponse.json({ incidents });
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Unable to poll integrations.", 500);
  }
}

