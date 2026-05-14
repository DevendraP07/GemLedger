import { and, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { notification } from "@/server/db/schema";

export const notificationRouter = createTRPCRouter({
	// ── LIST NOTIFICATIONS ──
	list: protectedProcedure
		.input(
			z.object({
				unreadOnly: z.boolean().default(false),
				type: z.enum(["billing", "stock", "system", "offer"]).optional(),
				page: z.number().min(1).default(1),
				limit: z.number().min(1).max(50).default(20),
			}),
		)
		.query(async ({ ctx, input }) => {
			const offset = (input.page - 1) * input.limit;
			const conditions = [eq(notification.userId, ctx.session.user.id)];

			if (input.unreadOnly) conditions.push(eq(notification.isRead, false));
			if (input.type) conditions.push(eq(notification.type, input.type));

			const [items, countResult, unreadCount] = await Promise.all([
				ctx.db
					.select()
					.from(notification)
					.where(and(...conditions))
					.orderBy(desc(notification.createdAt))
					.limit(input.limit)
					.offset(offset),
				ctx.db
					.select({ count: sql<number>`count(*)` })
					.from(notification)
					.where(and(...conditions)),
				ctx.db
					.select({ count: sql<number>`count(*)` })
					.from(notification)
					.where(
						and(
							eq(notification.userId, ctx.session.user.id),
							eq(notification.isRead, false),
						),
					),
			]);

			return {
				items,
				total: Number(countResult[0]?.count ?? 0),
				unreadCount: Number(unreadCount[0]?.count ?? 0),
				page: input.page,
				limit: input.limit,
			};
		}),

	// ── MARK AS READ ──
	markRead: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db
				.update(notification)
				.set({ isRead: true, readAt: new Date() })
				.where(
					and(
						eq(notification.id, input.id),
						eq(notification.userId, ctx.session.user.id),
					),
				);
			return { success: true };
		}),

	// ── MARK ALL READ ──
	markAllRead: protectedProcedure.mutation(async ({ ctx }) => {
		await ctx.db
			.update(notification)
			.set({ isRead: true, readAt: new Date() })
			.where(
				and(
					eq(notification.userId, ctx.session.user.id),
					eq(notification.isRead, false),
				),
			);
		return { success: true };
	}),

	// ── UNREAD COUNT ──
	unreadCount: protectedProcedure.query(async ({ ctx }) => {
		const result = await ctx.db
			.select({ count: sql<number>`count(*)` })
			.from(notification)
			.where(
				and(
					eq(notification.userId, ctx.session.user.id),
					eq(notification.isRead, false),
				),
			);
		return Number(result[0]?.count ?? 0);
	}),
});
