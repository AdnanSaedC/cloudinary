import { NextRequest, NextResponse } from "next/server";
import { upload } from "@/src/cloudinary/upload";
import { auth } from '@clerk/nextjs/server';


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
        const formDate = await request.formData()
        const file = formDate.get("file") as File | null;

        if (!file) {
            return NextResponse.json({ error: "File not found" }, { status: 400 })
        }

        const result = await upload(file, {
            folder: "video-compressor"
        });

        return NextResponse.json(
            {
                publicId: result.public_id
            },
            { status: 200 }
        )
    } catch (error) {
        console.log("UPload image failed", error)
        return NextResponse.json({ error: "Upload image failed" }, { status: 500 })
    }
}