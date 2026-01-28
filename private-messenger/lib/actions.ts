"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/db";
import { users, groups, groupMembers } from "@/db/schema";
import { nanoid } from "nanoid";
import { eq, and, count } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { messages } from "@/db/schema";
import { asc } from "drizzle-orm";

async function getDbUser(clerkId: string) {
    const existingUser = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);
    if (existingUser.length > 0) return existingUser[0];

    const user = await currentUser();
    const [newUser] = await db.insert(users).values({
        clerkId,
        email: user?.emailAddresses[0]?.emailAddress || "",
        firstName: user?.firstName || null,
        imageUrl: user?.imageUrl || null,
    }).returning();
    return newUser;
}

export async function createGroup(formData: FormData) {
    const { userId } = await auth();

    if (!userId) {
        return { error: "Unauthorized" };
    }

    const name = formData.get("name") as string;
    const description = formData.get("description") as string;

    if (!name || name.trim().length === 0) {
        return { error: "Group name is required" };
    }

    try {
        const dbUser = await getDbUser(userId);
        const dbUserId = dbUser.id;

        // Generate unique invite code
        const inviteCode = nanoid(8);

        // Create group
        const [newGroup] = await db.insert(groups).values({
            name: name.trim(),
            description: description?.trim() || null,
            inviteCode,
        }).returning();

        // Add creator as admin
        await db.insert(groupMembers).values({
            userId: dbUserId,
            groupId: newGroup.id,
            role: "admin",
        });

        revalidatePath("/dashboard");

        return {
            success: true,
            groupId: newGroup.id,
            inviteCode: newGroup.inviteCode
        };
    } catch (error) {
        console.error("Error creating group:", error);
        return { error: "Failed to create group" };
    }
}

export async function joinGroupByInviteCode(inviteCode: string) {
    const { userId } = await auth();

    if (!userId) {
        return { error: "Unauthorized" };
    }

    if (!inviteCode || inviteCode.trim().length === 0) {
        return { error: "Invite code is required" };
    }

    try {
        // Find group by invite code
        const [group] = await db.select().from(groups).where(eq(groups.inviteCode, inviteCode)).limit(1);

        if (!group) {
            return { error: "Invalid invite code" };
        }

        // Check if group has less than 10 members
        const [memberCount] = await db
            .select({ count: count() })
            .from(groupMembers)
            .where(eq(groupMembers.groupId, group.id));

        if (memberCount.count >= 10) {
            return { error: "Group is full (max 10 members)" };
        }

        const dbUser = await getDbUser(userId);
        const dbUserId = dbUser.id;

        // Check if user is already a member
        const existingMembership = await db
            .select()
            .from(groupMembers)
            .where(and(
                eq(groupMembers.userId, dbUserId),
                eq(groupMembers.groupId, group.id)
            ))
            .limit(1);

        if (existingMembership.length > 0) {
            return { error: "You are already a member of this group" };
        }

        // Add user as member
        await db.insert(groupMembers).values({
            userId: dbUserId,
            groupId: group.id,
            role: "member",
        });

        revalidatePath("/dashboard");

        return {
            success: true,
            groupId: group.id,
            groupName: group.name
        };
    } catch (error) {
        console.error("Error joining group:", error);
        return { error: "Failed to join group" };
    }
}

export async function getUserGroups() {
    const { userId } = await auth();

    if (!userId) {
        return { error: "Unauthorized" };
    }

    try {
        const dbUser = await getDbUser(userId);
        const dbUserId = dbUser.id;

        const userGroups = await db
            .select({
                id: groups.id,
                name: groups.name,
                description: groups.description,
                inviteCode: groups.inviteCode,
                createdAt: groups.createdAt,
                role: groupMembers.role,
            })
            .from(groupMembers)
            .innerJoin(groups, eq(groupMembers.groupId, groups.id))
            .where(eq(groupMembers.userId, dbUserId));

        return { groups: userGroups };
    } catch (error) {
        console.error("Error fetching user groups:", error);
        return { error: "Failed to fetch groups" };
    }
}

export async function deleteGroup(groupId: number) {
    const { userId } = await auth();

    if (!userId) {
        return { error: "Unauthorized" };
    }

    try {
        const dbUser = await getDbUser(userId);
        const dbUserId = dbUser.id;

        console.log("DEBUG: Delete Request Info", {
            clerkId: userId,
            dbUserId: dbUserId,
            passedGroupId: groupId,
            passedGroupIdType: typeof groupId
        });

        // Fetch ALL memberships for this user to see what's in the DB
        const allMemberships = await db
            .select()
            .from(groupMembers)
            .where(eq(groupMembers.userId, dbUserId));

        console.log("DEBUG: All User Memberships:", allMemberships);

        // Find the specific membership
        const membership = allMemberships.find(m => m.groupId === Number(groupId));

        console.log("DEBUG: Found target membership:", membership);

        if (!membership || membership.role !== "admin") {
            return { error: `Only admins can delete. Your current role: ${membership?.role || 'None'}` };
        }

        // Delete the group
        await db.delete(groups).where(eq(groups.id, Number(groupId)));

        revalidatePath("/dashboard");
        return { success: true };
    } catch (error) {
        console.error("Error deleting group:", error);
        return { error: "Failed to delete group" };
    }
}

export async function sendMessage(groupId: number, content: string) {
    const { userId } = await auth();
    if (!userId) return { error: "Unauthorized" };

    try {
        const dbUser = await getDbUser(userId);

        // Check membership
        const membership = await db.select().from(groupMembers).where(and(
            eq(groupMembers.userId, dbUser.id),
            eq(groupMembers.groupId, groupId)
        )).limit(1);

        if (membership.length === 0) return { error: "Not a group member" };

        await db.insert(messages).values({
            groupId,
            senderId: dbUser.id,
            content,
        });

        // revalidatePath(`/chat/${groupId}`);
        return { success: true };
    } catch (error) {
        console.error("Error sending message:", error);
        return { error: "Failed to send message" };
    }
}

export async function getMessages(groupId: number) {
    const { userId } = await auth();
    if (!userId) return { error: "Unauthorized" };

    try {
        const dbUser = await getDbUser(userId);

        // Check membership
        const membership = await db.select().from(groupMembers).where(and(
            eq(groupMembers.userId, dbUser.id),
            eq(groupMembers.groupId, groupId)
        )).limit(1);

        if (membership.length === 0) return { error: "Not a group member" };

        const allMessages = await db
            .select({
                id: messages.id,
                content: messages.content,
                createdAt: messages.createdAt,
                senderId: messages.senderId,
                senderName: users.firstName,
                senderImageUrl: users.imageUrl,
            })
            .from(messages)
            .innerJoin(users, eq(messages.senderId, users.id))
            .where(eq(messages.groupId, groupId))
            .orderBy(asc(messages.createdAt));

        return { messages: allMessages, currentDbUserId: dbUser.id };
    } catch (error) {
        console.error("Error fetching messages:", error);
        return { error: "Failed to fetch messages" };
    }
}

