import { SignIn } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
// Hey the thing is the sign in component requires the current URL which you cannot have since next year tries to prefetch this on the server and return the same thing to the client when they ask for it when the next year try to create a static file of this entire sign in button it fail because it doesn't know the dynamic URL since our like we are using something like this which has a which is parentheses double parentheses so it's a dynamic URL so it won't work that is why we are going for this one what happens in case of suspenses while low while creating the static HTML file in the server side it will use this fall back division and while fetching in for the customer in real world it will use for the sign in once they got the enough data which in our case is URL 

export default async function SignInPage() {
    const { userId } = await auth();
    if (userId) redirect("/home");

    return <Suspense fallback={<div>Loading sign-in...</div>}>
        <SignIn />
    </Suspense>;
}
// What is happening is we can sign in/something can be there since we have added `[[` and `...`. If you go to sign in or sign in/anything, you will get this page.
// OK why we are going with this format is very simple If you go with a parenthesis and a sign in button it's going to work for let's say sign in slash something only 1 word is allowed
//Example: `sign in/doc sign in/sign in/doc sign in/node off right`. Only one word is allowed: `sign in/doc`. `doc 2` is not allowed when you add three dots inside the parenthesis.

// // Now you can go all the way up to `sign in/doc 1`, `doc 2`, `doc 3`, but the single alone `sign in` is not allowed. If you want to allow the single alone `sign in` also without any external suffix, you have to add another parenthesis. That is the same thing.
// - [slug] = Exactly one segment.
// - [...slug] = At least one segment.
// - [[...slug]] = Zero or more segments.
