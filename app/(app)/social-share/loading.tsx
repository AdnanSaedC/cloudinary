export default function Loading() {
    return <p>Loading...</p>
}
//Hey, the thing with Next.js is that they try to re-render everything on the server side. Since we are dependent on the dynamic thing of social share, which is dependent on auth, that is why we are giving this loading function. What will happen is that when Next.js tries to fetch and pre-render it, it will render this load thing instead of the social share thing. 