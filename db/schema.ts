import { pgTable, text, timestamp, serial, integer, index, unique, foreignKey } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const urls = pgTable("urls", {
    id: serial("id").primaryKey(),
    originalUrl: text("original_url").notNull(),
    shortCode: text("short_code").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow(),
    userId: text("user_id"),
});

export const users = pgTable('users', {
    id: serial('id').primaryKey(),
    clerkId: text('clerk_id').notNull().unique(),
    email: text('email').notNull(),
    firstName: text('first_name'),
    imageUrl: text('image_url'),
    createdAt: timestamp('created_at').defaultNow(),
});

export const groups = pgTable('groups', {
    id: serial('id').primaryKey(),
    name: text('name').notNull(),
    description: text('description'),
    inviteCode: text('invite_code').unique(),
    createdAt: timestamp('created_at').defaultNow(),
});

export const groupMembers = pgTable('group_members', {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
    groupId: integer('group_id').references(() => groups.id, { onDelete: 'cascade' }).notNull(),
    role: text('role').$type<'admin' | 'member'>().default('member').notNull(),
    joinedAt: timestamp('joined_at').defaultNow(),
}, (table) => ({
    unq: unique().on(table.userId, table.groupId),
}));

export const messages = pgTable('messages', {
    id: serial('id').primaryKey(),
    groupId: integer('group_id').notNull(),
    senderId: integer('sender_id').notNull(),
    content: text('content').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
    membershipFk: foreignKey({
        columns: [table.groupId, table.senderId],
        foreignColumns: [groupMembers.groupId, groupMembers.userId],
    }).onDelete('cascade'),
    groupTimeIdx: index('group_time_idx').on(table.groupId, table.createdAt),
}));

export const usersRelations = relations(users, ({ many }) => ({
    groups: many(groupMembers),
    messages: many(messages),
}));

export const groupsRelations = relations(groups, ({ many }) => ({
    members: many(groupMembers),
    messages: many(messages),
}));

export const groupMembersRelations = relations(groupMembers, ({ one }) => ({
    user: one(users, {
        fields: [groupMembers.userId],
        references: [users.id],
    }),
    group: one(groups, {
        fields: [groupMembers.groupId],
        references: [groups.id],
    }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
    group: one(groups, {
        fields: [messages.groupId],
        references: [groups.id],
    }),
    sender: one(users, {
        fields: [messages.senderId],
        references: [users.id],
    }),
}));
