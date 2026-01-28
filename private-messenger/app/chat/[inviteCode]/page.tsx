import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ChatInterface } from "@/components/ChatInterface";
import { db } from "@/db";
import { groups, groupMembers, users } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { currentUser } from "@clerk/nextjs/server";

export default async function InviteChatPage({ params }: { params: { inviteCode: string } }) {
    const { userId } = await auth();

    if (!userId) {
        redirect("/");
    }

    const inviteCode = params.inviteCode;

    // Find the group by invite code
    const [group] = await db.select().from(groups).where(eq(groups.inviteCode, inviteCode)).limit(1);

    if (!group) {
        redirect("/dashboard");
    }

    // Get DB user
    const dbUser = await db.select().from(users).where(eq(users.clerkId, userId)).limit(1);
    let dbUserId: number;

    if (dbUser.length === 0) {
        // Create user if they don't exist in DB yet
        const clerkUser = await currentUser();
        const [newUser] = await db.insert(users).values({
            clerkId: userId,
            email: clerkUser?.emailAddresses[0]?.emailAddress || "",
            firstName: clerkUser?.firstName || null,
            imageUrl: clerkUser?.imageUrl || null,
        }).returning();
        dbUserId = newUser.id;
    } else {
        dbUserId = dbUser[0].id;
    }

    // Check if user is already a member
    const [membership] = await db
        .select()
        .from(groupMembers)
        .where(and(
            eq(groupMembers.userId, dbUserId),
            eq(groupMembers.groupId, group.id)
        ))
        .limit(1);

    if (!membership) {
        // Auto-join the user if they have the link
        await db.insert(groupMembers).values({
            userId: dbUserId,
            groupId: group.id,
            role: "member",
        });
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 p-4 md:p-8">
            <ChatInterface groupId={group.id} groupName={group.name} />
        </div>
    );
}
