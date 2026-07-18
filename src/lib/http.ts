import { NextRequest, NextResponse } from "next/server";

export function actorFromRequest(request: NextRequest): string {
  return request.nextUrl.searchParams.get("as") ?? "u-alice";
}

export function jsonError(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

