import { requireUser } from "../../../src/cloudinary/auth"
import VideoUploadClient from "./VideoUploadClient"

export default async function VideoUploadPage() {
    await requireUser()
    return <VideoUploadClient />
}
