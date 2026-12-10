import { NextResponse } from "next/server";
import { getPublicComplements, getPublicMenu } from "@/lib/menu";

/** Cardápio + complementos frescos para o LiveMenu (sem cache). */
export const dynamic = "force-dynamic";

export async function GET() {
  const [menu, complements] = await Promise.all([
    getPublicMenu(),
    getPublicComplements(),
  ]);
  return NextResponse.json(
    { menu, complements },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
