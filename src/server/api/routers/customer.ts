import { createId } from "@paralleldrive/cuid2";
import { and, desc, eq, isNull, like, sql } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { bill, customer } from "@/server/db/schema";

export const customerRouter = createTRPCRouter({
	// ── LIST CUSTOMERS ──
	list: protectedProcedure
		.input(
			z.object({
				search: z.string().optional(),
				page: z.number().min(1).default(1),
				limit: z.number().min(1).max(100).default(20),
			}),
		)
		.query(async ({ ctx, input }) => {
			const offset = (input.page - 1) * input.limit;
			const conditions = [isNull(customer.deletedAt)];

			if (input.search) {
				conditions.push(
					sql`(${like(customer.name, `%${input.search}%`)} OR ${like(customer.phone, `%${input.search}%`)})`,
				);
			}

			const [items, countResult] = await Promise.all([
				ctx.db
					.select()
					.from(customer)
					.where(and(...conditions))
					.orderBy(desc(customer.createdAt))
					.limit(input.limit)
					.offset(offset),
				ctx.db
					.select({ count: sql<number>`count(*)` })
					.from(customer)
					.where(and(...conditions)),
			]);

			return {
				items,
				total: Number(countResult[0]?.count ?? 0),
				page: input.page,
				limit: input.limit,
			};
		}),

	// ── GET SINGLE ──
	getById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const item = await ctx.db
				.select()
				.from(customer)
				.where(and(eq(customer.id, input.id), isNull(customer.deletedAt)))
				.limit(1);
			return item[0] ?? null;
		}),

	// ── CREATE ──
	create: protectedProcedure
		.input(
			z.object({
				name: z.string().min(1),
				phone: z.string().min(10),
				email: z.string().email().optional(),
				address: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const id = createId();
			await ctx.db.insert(customer).values({
				id,
				...input,
				createdById: ctx.session.user.id,
			});
			return { id };
		}),

	// ── UPDATE ──
	update: protectedProcedure
		.input(
			z.object({
				id: z.string(),
				name: z.string().min(1).optional(),
				phone: z.string().min(10).optional(),
				email: z.string().email().optional(),
				address: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const { id, ...data } = input;
			await ctx.db
				.update(customer)
				.set({ ...data, updatedAt: new Date() })
				.where(eq(customer.id, id));
			return { success: true };
		}),

	// ── DELETE (soft) ──
	delete: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db
				.update(customer)
				.set({ deletedAt: new Date(), updatedAt: new Date() })
				.where(eq(customer.id, input.id));
			return { success: true };
		}),

	// ── PURCHASE HISTORY ──
	purchaseHistory: protectedProcedure
		.input(
			z.object({
				customerId: z.string(),
				page: z.number().min(1).default(1),
				limit: z.number().min(1).max(50).default(10),
			}),
		)
		.query(async ({ ctx, input }) => {
			const offset = (input.page - 1) * input.limit;
			const [items, countResult] = await Promise.all([
				ctx.db
					.select()
					.from(bill)
					.where(eq(bill.customerId, input.customerId))
					.orderBy(desc(bill.createdAt))
					.limit(input.limit)
					.offset(offset),
				ctx.db
					.select({ count: sql<number>`count(*)` })
					.from(bill)
					.where(eq(bill.customerId, input.customerId)),
			]);
			return {
				items,
				total: Number(countResult[0]?.count ?? 0),
			};
		}),
});
