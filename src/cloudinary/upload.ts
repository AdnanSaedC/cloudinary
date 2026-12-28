// cloudinary config
import { v2 as cloudinary } from 'cloudinary';
import { error } from 'console';

cloudinary.config({
    //We are adding "next" in front of the cloud name because we are okay if this thing goes into the frontend part, but we are not okay with API key and API secrets. 
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET // Click 'View Credentials' below to copy your API secret
})

interface CloudinaryImageUploadResult {
    public_id: string;
    [key: string]: any
}

interface CloudinaryVideoUploadResult {
    public_id: string;
    bytes: number;
    duration?: number
    [key: string]: any
}

export const upload = async (file: File, parameter: any) => {
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const result = await new Promise<CloudinaryImageUploadResult | CloudinaryVideoUploadResult>(
        (resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                parameter,
                // when it finish doing its task it will call any one opfg the function
                (error, result) => {
                    if (error) reject(error)
                    else {
                        if (result) resolve(result)
                        else reject(new Error('Cloudinary upload returned no result'))
                    }
                    //its like resolve the result which is promise
                }
            )
            uploadStream.end(buffer)
        }
    )

    return result
}