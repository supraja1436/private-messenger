import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-24 bg-zinc-950 text-white">
      <h1 className="text-4xl font-bold mb-8">Private Messenger</h1>
      <SignedOut>
        <SignInButton mode="modal">
          <button className="bg-white text-black px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition">
            Sign In to Join
          </button>
        </SignInButton>
      </SignedOut>
      <SignedIn>
        <div className="flex flex-col items-center gap-4">
          <p className="text-xl">Authentication successful</p>
          <UserButton afterSignOutUrl="/" />
          <Link href="/dashboard" className="text-blue-400 hover:underline">
            Go to Dashboard
          </Link>
        </div>
      </SignedIn>
    </div>
  );
}
