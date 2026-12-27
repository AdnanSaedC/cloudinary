import { SignIn } from "@clerk/nextjs";

export default function page() {
    return <SignIn />;
}
// What is happening is we can sign in/something can be there since we have added `[[` and `...`. If you go to sign in or sign in/anything, you will get this page.
// OK why we are going with this format is very simple If you go with a parenthesis and a sign in button it's going to work for let's say sign in slash something only 1 word is allowed
//Example: `sign in/doc sign in/sign in/doc sign in/node off right`. Only one word is allowed: `sign in/doc`. `doc 2` is not allowed when you add three dots inside the parenthesis.

// // Now you can go all the way up to `sign in/doc 1`, `doc 2`, `doc 3`, but the single alone `sign in` is not allowed. If you want to allow the single alone `sign in` also without any external suffix, you have to add another parenthesis. That is the same thing.
// - [slug] = Exactly one segment.
// - [...slug] = At least one segment.
// - [[...slug]] = Zero or more segments.