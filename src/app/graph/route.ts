import { NextResponse } from "next/server";

/** Keep bookmarks to both views of the archived tree pointed at the live museum catalogue. */
export function GET(request: Request) {
  return NextResponse.redirect(new URL("/museum#contents", request.url), 307);
}
