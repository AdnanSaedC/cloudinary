import { SignUp } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import { Suspense } from "react";

export default async function SignUpPage() {
    const { userId } = await auth();
    if (userId) redirect("/home");

    return <Suspense fallback={<div>Loading sign-in...</div>}>
        <SignUp />
    </Suspense>;
}
