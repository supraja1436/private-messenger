import { clerkMiddleware } from "@clerk/nextjs/server";

console.log("Messenger Middleware Running");

export default clerkMiddleware();

export const config = {
    matcher: [
        '/((?!.*\\..*|_next).*)',
        '/',
        '/(api|trpc)(.*)',
    ],
};

