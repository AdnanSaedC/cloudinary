import { NextRequest, NextResponse } from "next/server";
import { upload } from "@/src/cloudinary/upload";
import { auth } from '@clerk/nextjs/server';
import { db } from "@/src/prisma/db";

export async function POST(request: NextRequest) {
    try {
        const { userId } = await auth()
        if (!userId) {
            return NextResponse.json(
                {
                    error: "Unauthorized"
                },
                {
                    status: 401
                }
            )
        }

        if (
            !process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
            !process.env.CLOUDINARY_API_KEY ||
            !process.env.CLOUDINARY_API_SECRET
        ) {
            return NextResponse.json({ error: "Cloudinary credentials not found" }, { status: 500 })
        }

        const formData = await request.formData();
        const file = formData.get("file") as File | null;
        const title = formData.get("title") as string;
        const description = formData.get("description") as string;

        // we have planned to get this from frontend
        const originalSize = formData.get("originalSize") as string;

        if (!file) {
            return NextResponse.json({ error: "File not found" }, { status: 400 })
        }
        const videoParameter = {
            resource_type: "video",
            folder: "video-uploads",
            transformation: [
                { quality: "auto", fetch_format: "mp4" },
            ]
        }
        const result = await upload(file, videoParameter)

        const video = await db.orm.public.Video.create({
            title,
            description,
            publicId: result.public_id,
            originalSize: originalSize,
            compressedSize: String(result.bytes),
            duration: result.duration || 0,
            updatedAt: new Date()
        })
        return NextResponse.json(video)
    } catch (error) {
        console.log("UPload video failed", error)
        return NextResponse.json({ error: "UPload video failed" }, { status: 500 })
    }
}