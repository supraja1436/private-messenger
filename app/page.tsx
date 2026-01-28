"use client";

import React, { useState } from "react";
import { useUser, SignInButton } from "@clerk/nextjs";
import { shortenUrl } from "@/lib/actions";

const HomePage = () => {
  const { isSignedIn } = useUser();

  const [isOpen, setIsOpen] = useState(false);
  const [inputUrl, setInputUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");

  const handleOpen = () => setIsOpen(true);

  const handleClose = () => {
    setIsOpen(false);
    setInputUrl("");
    setShortUrl("");
  };

  const handleShorten = async () => {
    if (!inputUrl.trim()) return;

    try {
      const result = await shortenUrl(inputUrl);
      const url = `${window.location.origin}/${result.shortCode}`;
      setShortUrl(url);
    } catch (error) {
      console.error("Error shortening URL:", error);
    }
  };

  return (
    <div className="bg-black text-white min-h-screen">
      {/* Hero Section */}
      <section className="text-center py-24 px-4 bg-gradient-to-b from-zinc-900 to-black">
        <h2 className="text-4xl md:text-5xl font-extrabold mb-6 tracking-tight">
          Shorten Your Links, <br />
          Amplify Your Reach
        </h2>
        <p className="text-gray-400 mb-10 max-w-2xl mx-auto">
          Create short, memorable links in seconds. Track analytics and manage
          all your URLs from one powerful dashboard.
        </p>
        <div className="flex justify-center gap-4">
          {!isSignedIn ? (
            <SignInButton mode="modal">
              <button className="bg-white text-black px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition">
                Get Started Free
              </button>
            </SignInButton>
          ) : (
            <button
              onClick={handleOpen}
              className="bg-white text-black px-6 py-3 rounded-lg font-medium hover:bg-gray-200 transition"
            >
              Get Started Free
            </button>
          )}
          <button className="border border-gray-600 text-gray-300 px-6 py-3 rounded-lg hover:bg-zinc-900 transition">
            Learn More
          </button>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4">
        <h3 className="text-3xl font-bold text-center mb-4">
          Powerful Features for Modern Links
        </h3>
        <p className="text-gray-400 text-center mb-14">
          Everything you need to manage, track, and optimize your links.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {[
            "Easy Link Shortening",
            "Detailed Analytics",
            "Secure & Private",
            "Lightning Fast",
          ].map((title, index) => (
            <div
              key={index}
              className="p-6 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-600 transition"
            >
              <div className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center font-bold mb-4">
                {index + 1}
              </div>
              <h4 className="text-lg font-semibold mb-2">{title}</h4>
              <p className="text-gray-400 text-sm">
                Professional-grade tools designed for modern link management.
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-4 bg-zinc-900">
        <h3 className="text-3xl font-bold text-center mb-4">How It Works</h3>
        <p className="text-gray-400 text-center mb-14">
          Get started in three simple steps
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-5xl mx-auto">
          {["Sign Up", "Shorten", "Share & Track"].map((step, index) => (
            <div key={index} className="text-center">
              <div className="w-12 h-12 bg-white text-black rounded-full mx-auto mb-4 flex items-center justify-center font-bold">
                {index + 1}
              </div>
              <h4 className="text-xl font-semibold mb-2">{step}</h4>
              <p className="text-gray-400 text-sm">
                Simple and fast workflow for everyone.
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center">
          <h3 className="text-3xl font-bold mb-4">
            Ready to Transform Your Links?
          </h3>
          <p className="text-gray-400 mb-8">
            Join thousands of users who trust our platform.
          </p>
          {!isSignedIn ? (
            <SignInButton mode="modal">
              <button className="bg-white text-black px-8 py-3 rounded-lg font-medium hover:bg-gray-200 transition">
                Start Shortening Now
              </button>
            </SignInButton>
          ) : (
            <button
              onClick={handleOpen}
              className="bg-white text-black px-8 py-3 rounded-lg font-medium hover:bg-gray-200 transition"
            >
              Start Shortening Now
            </button>
          )}
        </div>
      </section>

      {/* POPUP MODAL */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center px-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md p-6 relative">
            <button
              onClick={handleClose}
              className="absolute top-3 right-4 text-gray-400 hover:text-white text-xl"
            >
              ×
            </button>

            <h3 className="text-xl font-bold mb-4">Shorten your link</h3>

            <input
              type="text"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              placeholder="Paste your long URL here"
              className="w-full bg-black border border-zinc-700 rounded-lg px-4 py-3 text-white mb-4 focus:outline-none focus:border-white"
            />

            <button
              onClick={handleShorten}
              className="w-full bg-white text-black py-3 rounded-lg font-medium hover:bg-gray-200 transition"
            >
              Short
            </button>

            {shortUrl && (
              <div className="mt-4 bg-black border border-zinc-700 rounded-lg p-3 text-sm break-all">
                {shortUrl}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
