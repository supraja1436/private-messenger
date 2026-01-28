import db from "@/db";
import { urls } from "@/db/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ shortcode: string }> }
) {
    const { shortcode } = await params;

    const urlRecord = await db
        .select()
        .from(urls)
        .where(eq(urls.shortCode, shortcode))
        .limit(1);

    if (urlRecord.length === 0) {
        return NextResponse.next(); // Or redirect to 404 page
    }

    return redirect(urlRecord[0].originalUrl);
}
