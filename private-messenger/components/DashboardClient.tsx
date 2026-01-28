'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, MessageSquare, Copy, Check, LogOut } from "lucide-react";
import { createGroup, deleteGroup } from "@/lib/actions";
import { useRouter } from "next/navigation";
import Link from 'next/link';
import { SignOutButton } from '@clerk/nextjs';
import { Trash2 } from "lucide-react";

export interface Group {
    id: number;
    name: string;
    description: string | null;
    inviteCode: string | null;
    role: "admin" | "member";
}

export function DashboardClient({ initialGroups, userName }: { initialGroups: Group[], userName: string }) {
    const [groups] = useState(initialGroups);
    const [groupName, setGroupName] = useState('');
    const [loading, setLoading] = useState(false);
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const router = useRouter();

    const handleCreateGroup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!groupName.trim()) return;

        setLoading(true);
        const formData = new FormData();
        formData.append('name', groupName);

        const result = await createGroup(formData);
        if (result.success) {
            router.refresh();
            setGroupName('');
        } else {
            alert(result.error);
        }
        setLoading(false);
    };

    const handleDeleteGroup = async (groupId: number) => {
        if (!confirm("Are you sure you want to delete this chat room? This action cannot be undone.")) return;

        setLoading(true);
        const result = await deleteGroup(groupId);
        if (result.success) {
            router.refresh();
        } else {
            alert(result.error);
        }
        setLoading(false);
    };

    const copyToClipboard = (code: string) => {
        const url = `${window.location.origin}/chat/${code}`;
        navigator.clipboard.writeText(url);
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(null), 2000);
    };

    return (
        <div className="w-full max-w-6xl mx-auto space-y-8 pb-12">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-white mb-1">
                        Welcome back, <span className="text-blue-500">{userName}</span>
                    </h1>
                    <p className="text-zinc-400">Manage your private groups and start chatting.</p>
                </div>
                <div className="flex gap-2">
                    <SignOutButton>
                        <Button variant="outline" className="border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-300">
                            <LogOut className="w-4 h-4 mr-2" /> Sign Out
                        </Button>
                    </SignOutButton>
                </div>
            </header>

            <div className="grid md:grid-cols-2 gap-6">
                {/* Create Group */}
                <Card className="bg-zinc-900/40 border-zinc-800 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white text-xl">
                            <Plus className="w-5 h-5 text-blue-500" /> Create a New Group
                        </CardTitle>
                        <CardDescription className="text-zinc-500">
                            Start a new private conversation space.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleCreateGroup} className="space-y-4">
                            <Input
                                placeholder="Group Name (e.g. Family Chat)"
                                value={groupName}
                                onChange={(e) => setGroupName(e.target.value)}
                                className="bg-zinc-950 border-zinc-800 text-white placeholder:text-zinc-600 focus:ring-blue-500 rounded-xl"
                                disabled={loading}
                            />
                            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl" disabled={loading}>
                                {loading ? 'Creating...' : 'Create Group'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Info Card */}
                <Card className="bg-zinc-900/40 border-zinc-800 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-white text-xl">
                            <MessageSquare className="w-5 h-5 text-green-500" /> Share your chat
                        </CardTitle>
                        <CardDescription className="text-zinc-500">
                            Creating a group generates a unique link. Anyone with the link can join your conversation instantly.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center justify-center p-6">
                        <p className="text-zinc-400 italic text-sm text-center">
                            &quot;Privacy first: All messages are encrypted in transit and shared only with group members.&quot;
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Groups List */}
            <div className="space-y-4">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <MessageSquare className="w-6 h-6 text-blue-500" /> Your Chat Rooms
                </h2>

                {groups.length === 0 ? (
                    <div className="p-12 border-2 border-dashed border-zinc-800 rounded-2xl text-center">
                        <p className="text-zinc-500">You haven&apos;t created any groups yet. Create one above!</p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {groups.map((group) => (
                            <Card key={group.id} className="group hover:border-blue-500/50 transition-all duration-300 bg-zinc-900/40 border-zinc-800 overflow-hidden shadow-lg">
                                <CardHeader className="pb-3 px-6 pt-6">
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="text-white group-hover:text-blue-400 transition-colors">
                                            {group.name}
                                        </CardTitle>
                                        <div className="flex items-center gap-2">
                                            <span className={cn(
                                                "text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold",
                                                group.role === 'admin' ? "bg-amber-500/10 text-amber-500" : "bg-zinc-700/50 text-zinc-400"
                                            )}>
                                                {group.role}
                                            </span>
                                            {group.role === 'admin' && (
                                                <button
                                                    onClick={() => handleDeleteGroup(group.id)}
                                                    className="text-zinc-600 hover:text-red-500 transition-colors"
                                                    title="Delete Group"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <CardDescription className="text-zinc-500 line-clamp-1">
                                        {group.description || 'No description'}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="px-6 pb-4">
                                    {group.inviteCode && (
                                        <div className="flex items-center justify-between text-xs bg-zinc-950/50 p-2 rounded-lg border border-zinc-800/50">
                                            <span className="text-zinc-500 truncate mr-2">Link: <span className="text-zinc-300 font-mono">.../chat/{group.inviteCode}</span></span>
                                            <button
                                                onClick={() => copyToClipboard(group.inviteCode!)}
                                                className="text-zinc-500 hover:text-white transition-colors flex-shrink-0 flex items-center gap-1"
                                            >
                                                {copiedCode === group.inviteCode ? (
                                                    <><Check className="w-3 h-3 text-green-500" /> Copied</>
                                                ) : (
                                                    <><Copy className="w-3 h-3" /> Copy Link</>
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </CardContent>
                                <CardFooter className="px-6 pb-6 pt-0">
                                    <Link href={`/chat/${group.inviteCode}`} className="w-full">
                                        <Button className="w-full bg-zinc-800 hover:bg-blue-600 text-white rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group-hover:shadow-[0_0_15px_-5px_rgba(59,130,246,0.5)]">
                                            Open Chat <MessageSquare className="w-4 h-4 ml-1 opacity-50 group-hover:opacity-100" />
                                        </Button>
                                    </Link>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function cn(...inputs: (string | boolean | undefined | null)[]) {
    return inputs.filter(Boolean).join(' ');
}
