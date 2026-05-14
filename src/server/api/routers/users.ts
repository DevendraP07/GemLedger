import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import {
	adminProcedure,
	createTRPCRouter,
	protectedProcedure,
} from "@/server/api/trpc";
import { user } from "@/server/db/schema";

export const usersRouter = createTRPCRouter({
	// ── LIST USERS ──
	list: adminProcedure
		.input(
			z.object({
				role: z.enum(["admin", "cashier", "staff"]).optional(),
				isActive: z.boolean().optional(),
				search: z.string().optional(),
				page: z.number().min(1).default(1),
				limit: z.number().min(1).max(100).default(20),
			}),
		)
		.query(async ({ ctx, input }) => {
			const offset = (input.page - 1) * input.limit;
			const conditions = [isNull(user.deletedAt)];

			if (input.role) conditions.push(eq(user.role, input.role));
			if (input.isActive !== undefined)
				conditions.push(eq(user.isActive, input.isActive));
			if (input.search)
				conditions.push(
					sql`(${user.name} ILIKE ${`%${input.search}%`} OR ${user.email} ILIKE ${`%${input.search}%`})`,
				);

			const [items, countResult] = await Promise.all([
				ctx.db
					.select({
						id: user.id,
						name: user.name,
						email: user.email,
						role: user.role,
						phone: user.phone,
						address: user.address,
						isActive: user.isActive,
						createdAt: user.createdAt,
					})
					.from(user)
					.where(and(...conditions))
					.orderBy(desc(user.createdAt))
					.limit(input.limit)
					.offset(offset),
				ctx.db
					.select({ count: sql<number>`count(*)` })
					.from(user)
					.where(and(...conditions)),
			]);

			return {
				items,
				total: Number(countResult[0]?.count ?? 0),
				page: input.page,
				limit: input.limit,
			};
		}),

	// ── GET SINGLE USER ──
	getById: adminProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const result = await ctx.db
				.select({
					id: user.id,
					name: user.name,
					email: user.email,
					role: user.role,
					phone: user.phone,
					address: user.address,
					isActive: user.isActive,
					createdAt: user.createdAt,
				})
				.from(user)
				.where(eq(user.id, input.id))
				.limit(1);
			return result[0] ?? null;
		}),

	// ── UPDATE USER ROLE ──
	updateRole: adminProcedure
		.input(
			z.object({
				id: z.string(),
				role: z.enum(["admin", "cashier", "staff"]),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			await ctx.db
				.update(user)
				.set({ role: input.role, updatedAt: new Date() })
				.where(eq(user.id, input.id));
			return { success: true };
		}),

	// ── TOGGLE USER ACTIVE STATUS ──
	toggleActive: adminProcedure
		.input(z.object({ id: z.string(), isActive: z.boolean() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db
				.update(user)
				.set({ isActive: input.isActive, updatedAt: new Date() })
				.where(eq(user.id, input.id));
			return { success: true };
		}),

	// ── DELETE USER (soft) ──
	delete: adminProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			if (input.id === ctx.session.user.id) {
				throw new Error("Cannot delete your own account");
			}
			await ctx.db
				.update(user)
				.set({ deletedAt: new Date(), isActive: false, updatedAt: new Date() })
				.where(eq(user.id, input.id));
			return { success: true };
		}),

	// ── MY PROFILE ──
	myProfile: protectedProcedure.query(async ({ ctx }) => {
		const result = await ctx.db
			.select({
				id: user.id,
				name: user.name,
				email: user.email,
				role: user.role,
				phone: user.phone,
				address: user.address,
				isActive: user.isActive,
				createdAt: user.createdAt,
			})
			.from(user)
			.where(eq(user.id, ctx.session.user.id))
			.limit(1);
		return result[0] ?? null;
	}),

	// ── UPDATE MY PROFILE ──
	updateProfile: protectedProcedure
		.input(
			z.object({
				name: z.string().min(1).optional(),
				phone: z.string().optional(),
				address: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			await ctx.db
				.update(user)
				.set({ ...input, updatedAt: new Date() })
				.where(eq(user.id, ctx.session.user.id));
			return { success: true };
		}),
});
