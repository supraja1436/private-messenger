"use client";

import { useState } from "react";
import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";

export default function Header() {
  return (
    <header className="flex justify-between items-center p-4 border-b border-gray-700">
      <div className="text-lg font-bold">LinkShortURL</div>
      <div className="flex gap-4">
        <SignedOut>
          <SignInButton mode="modal">
            <button className="border border-white px-4 py-2 rounded hover:bg-white hover:text-black">
              Sign In
            </button>
          </SignInButton>

          <SignUpButton mode="modal">
            <button className="border border-white px-4 py-2 rounded hover:bg-white hover:text-black">
              Sign Up
            </button>
          </SignUpButton>
        </SignedOut>

        <SignedIn>
          <UserButton />
        </SignedIn>
      </div>
    </header>
  );
}
