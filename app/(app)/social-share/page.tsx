import { requireUser } from "../../../src/cloudinary/auth"
import SocialShareClient from "./SocialShareClient"
export default async function SocialSharePage() {
    await requireUser()
    return <SocialShareClient />
}