import { NextRequest, NextResponse } from "next/server";
import { db } from "@/src/prisma/db";

// This will be used to connect to the database and make necessary changes in the database. 

export async function GET(request: NextRequest) {
    try {
        const videos = await db.orm.public.Video
            .orderBy((v) => v.createdAt.asc())
            .all();
        return NextResponse.json(videos);
    } catch (error) {
        return NextResponse.json({ error: "Error fetching videos" }, { status: 500 });
    }
}