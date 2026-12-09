import { NextResponse } from "next/server";

export function GET(request: Request) {
  const home = new URL(request.url);
  home.pathname = "/";
  return NextResponse.redirect(home, 308);
}
