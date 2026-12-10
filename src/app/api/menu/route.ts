import { NextResponse } from "next/server";
import { getPublicMenu } from "@/lib/menu";

/** Cardápio fresco para o LiveMenu (sem cache). */
export const dynamic = "force-dynamic";

export async function GET() {
  const menu = await getPublicMenu();
  return NextResponse.json(menu, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
