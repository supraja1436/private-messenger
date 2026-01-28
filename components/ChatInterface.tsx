'use client';

import React, { useState, useRef, useEffect, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { sendMessage, getMessages } from '@/lib/actions';

interface Message {
    id: number;
    content: string;
    senderId: number;
    senderName: string | null;
    senderImageUrl: string | null;
    createdAt: Date;
}

interface ChatInterfaceProps {
    groupId: number;
    groupName: string;
}

import { ChevronLeft, Info } from 'lucide-react';
import Link from 'next/link';

export function ChatInterface({ groupId, groupName }: ChatInterfaceProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [currentUserId, setCurrentUserId] = useState<number | null>(null);
    const [inputValue, setInputValue] = useState('');
    const [isPending, startTransition] = useTransition();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [isInitialLoad, setIsInitialLoad] = useState(true);

    // Fetch messages with polling
    useEffect(() => {
        const fetchMessages = async () => {
            const result = await getMessages(groupId);
            if ('messages' in result && result.messages && result.currentDbUserId) {
                // @ts-ignore - formatting date
                setMessages(result.messages.map(m => ({ ...m, createdAt: new Date(m.createdAt) })));
                setCurrentUserId(result.currentDbUserId);
                setIsInitialLoad(false);
            }
        };

        fetchMessages();
        const interval = setInterval(fetchMessages, 3000); // Poll every 3 seconds

        return () => clearInterval(interval);
    }, [groupId]);

    // Auto-scroll to bottom
    useEffect(() => {
        if (scrollRef.current) {
            const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
            if (scrollContainer) {
                scrollContainer.scrollTop = scrollContainer.scrollHeight;
            }
        }
    }, [messages]);

    const handleSendMessage = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!inputValue.trim() || isPending) return;

        const text = inputValue;
        setInputValue('');

        startTransition(async () => {
            const result = await sendMessage(groupId, text);
            if ('error' in result) {
                console.error(result.error);
                setInputValue(text);
            } else {
                const refresh = await getMessages(groupId);
                if ('messages' in refresh) {
                    // @ts-ignore
                    setMessages(refresh.messages.map(m => ({ ...m, createdAt: new Date(m.createdAt) })));
                }
            }
        });
    };

    if (isInitialLoad) {
        return (
            <Card className="w-full max-w-2xl mx-auto h-[600px] flex items-center justify-center bg-zinc-900/50 border-zinc-800">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </Card>
        );
    }

    return (
        <Card className="w-full max-w-2xl mx-auto h-[600px] flex flex-col shadow-2xl border-zinc-800 bg-zinc-900/50 backdrop-blur-xl">
            <CardHeader className="border-b border-zinc-800 p-4 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                    <Link href="/dashboard">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full">
                            <ChevronLeft className="w-5 h-5" />
                        </Button>
                    </Link>
                    <CardTitle className="text-xl font-semibold flex items-center gap-2 text-zinc-100">
                        <span className="w-2 h-2 bg-green-500 rounded-full" />
                        {groupName}
                    </CardTitle>
                </div>
                <div className="text-[10px] text-zinc-500 bg-zinc-950/50 px-2 py-1 rounded border border-zinc-800">
                    ID: {groupId}
                </div>
            </CardHeader>


            <CardContent className="flex-1 p-0 overflow-hidden">
                <ScrollArea ref={scrollRef} className="h-full p-4">
                    <div className="flex flex-col gap-4">
                        {messages.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-zinc-500 mt-20">
                                <p>No messages yet. Say hi!</p>
                            </div>
                        ) : (
                            messages.map((message) => {
                                const isMe = message.senderId === currentUserId;
                                return (
                                    <div
                                        key={message.id}
                                        className={cn(
                                            "flex gap-3 max-w-[80%]",
                                            isMe ? "ml-auto flex-row-reverse" : "mr-auto"
                                        )}
                                    >
                                        <Avatar className="w-8 h-8 flex-shrink-0 border border-zinc-700">
                                            {message.senderImageUrl && <AvatarImage src={message.senderImageUrl} />}
                                            <AvatarFallback className="bg-zinc-800 text-zinc-400">
                                                {message.senderName?.[0] || '?'}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex flex-col gap-1">
                                            {!isMe && (
                                                <span className="text-[10px] text-zinc-500 ml-1">
                                                    {message.senderName}
                                                </span>
                                            )}
                                            <div
                                                className={cn(
                                                    "px-4 py-2 rounded-2xl text-sm transition-all duration-200",
                                                    isMe
                                                        ? "bg-blue-600 text-white rounded-tr-none hover:bg-blue-500"
                                                        : "bg-zinc-800 text-zinc-100 rounded-tl-none hover:bg-zinc-700 border border-zinc-700/50"
                                                )}
                                            >
                                                {message.content}
                                            </div>
                                            <span className={cn(
                                                "text-[10px] text-zinc-500",
                                                isMe ? "text-right" : "text-left"
                                            )}>
                                                {message.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </ScrollArea>
            </CardContent>

            <CardFooter className="p-4 border-t border-zinc-800 bg-zinc-900/80">
                <form
                    onSubmit={handleSendMessage}
                    className="flex w-full gap-2 items-center"
                >
                    <Input
                        placeholder="Type a message..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        disabled={isPending}
                        className="flex-1 bg-zinc-950 border-zinc-800 focus:ring-blue-600 focus:border-blue-600 text-zinc-100 placeholder:text-zinc-500 rounded-xl"
                    />
                    <Button
                        type="submit"
                        size="icon"
                        disabled={!inputValue.trim() || isPending}
                        className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl h-10 w-10 transition-all active:scale-95"
                    >
                        {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </Button>
                </form>
            </CardFooter>
        </Card>
    );
}
