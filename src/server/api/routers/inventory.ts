import { createId } from "@paralleldrive/cuid2";
import { and, desc, eq, isNull, like, sql } from "drizzle-orm";
import { z } from "zod";
import {
	adminProcedure,
	createTRPCRouter,
	protectedProcedure,
} from "@/server/api/trpc";
import { product, stockLog } from "@/server/db/schema";

export const inventoryRouter = createTRPCRouter({
	// ── LIST ALL PRODUCTS ──
	list: protectedProcedure
		.input(
			z.object({
				category: z
					.enum(["gold", "silver", "diamond", "platinum", "gemstone", "other"])
					.optional(),
				stockStatus: z.enum(["available", "low", "out_of_stock"]).optional(),
				search: z.string().optional(),
				page: z.number().min(1).default(1),
				limit: z.number().min(1).max(100).default(20),
			}),
		)
		.query(async ({ ctx, input }) => {
			const offset = (input.page - 1) * input.limit;

			const conditions = [
				isNull(product.deletedAt),
				eq(product.isActive, true),
			];
			if (input.category) conditions.push(eq(product.category, input.category));
			if (input.stockStatus)
				conditions.push(eq(product.stockStatus, input.stockStatus));
			if (input.search)
				conditions.push(like(product.name, `%${input.search}%`));

			const [items, countResult] = await Promise.all([
				ctx.db
					.select()
					.from(product)
					.where(and(...conditions))
					.orderBy(desc(product.createdAt))
					.limit(input.limit)
					.offset(offset),
				ctx.db
					.select({ count: sql<number>`count(*)` })
					.from(product)
					.where(and(...conditions)),
			]);

			return {
				items,
				total: Number(countResult[0]?.count ?? 0),
				page: input.page,
				limit: input.limit,
			};
		}),

	// ── GET SINGLE PRODUCT ──
	getById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const item = await ctx.db
				.select()
				.from(product)
				.where(and(eq(product.id, input.id), isNull(product.deletedAt)))
				.limit(1);
			return item[0] ?? null;
		}),

	// ── CREATE PRODUCT ──
	create: adminProcedure
		.input(
			z.object({
				name: z.string().min(1),
				description: z.string().optional(),
				category: z.enum([
					"gold",
					"silver",
					"diamond",
					"platinum",
					"gemstone",
					"other",
				]),
				karat: z.enum(["24k", "22k", "18k"]).optional(),
				weightGrams: z.string().min(1),
				makingCharges: z.string().default("0"),
				basePrice: z.string().optional(),
				stockQty: z.number().min(0).default(0),
				lowStockThreshold: z.number().min(0).default(5),
				hsnCode: z.string().optional(),
				imageUrl: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const id = createId();
			const stockStatus =
				input.stockQty === 0
					? "out_of_stock"
					: input.stockQty <= input.lowStockThreshold
						? "low"
						: "available";

			await ctx.db.insert(product).values({
				id,
				...input,
				stockStatus,
				createdById: ctx.session.user.id,
			});

			if (input.stockQty > 0) {
				await ctx.db.insert(stockLog).values({
					id: createId(),
					productId: id,
					changedById: ctx.session.user.id,
					previousQty: 0,
					newQty: input.stockQty,
					changeQty: input.stockQty,
					reason: "Initial stock",
				});
			}

			return { id };
		}),

	// ── UPDATE PRODUCT ──
	update: adminProcedure
		.input(
			z.object({
				id: z.string(),
				name: z.string().min(1).optional(),
				description: z.string().optional(),
				category: z
					.enum(["gold", "silver", "diamond", "platinum", "gemstone", "other"])
					.optional(),
				karat: z.enum(["24k", "22k", "18k"]).optional(),
				weightGrams: z.string().optional(),
				makingCharges: z.string().optional(),
				basePrice: z.string().optional(),
				lowStockThreshold: z.number().min(0).optional(),
				hsnCode: z.string().optional(),
				imageUrl: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const { id, ...data } = input;
			await ctx.db
				.update(product)
				.set({ ...data, updatedAt: new Date() })
				.where(eq(product.id, id));
			return { success: true };
		}),

	// ── UPDATE STOCK ──
	updateStock: adminProcedure
		.input(
			z.object({
				productId: z.string(),
				newQty: z.number().min(0),
				reason: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const existing = await ctx.db
				.select()
				.from(product)
				.where(eq(product.id, input.productId))
				.limit(1);

			if (!existing[0]) throw new Error("Product not found");

			const previousQty = existing[0].stockQty;
			const changeQty = input.newQty - previousQty;
			const stockStatus =
				input.newQty === 0
					? "out_of_stock"
					: input.newQty <= existing[0].lowStockThreshold
						? "low"
						: "available";

			await ctx.db
				.update(product)
				.set({
					stockQty: input.newQty,
					stockStatus,
					updatedAt: new Date(),
				})
				.where(eq(product.id, input.productId));

			await ctx.db.insert(stockLog).values({
				id: createId(),
				productId: input.productId,
				changedById: ctx.session.user.id,
				previousQty,
				newQty: input.newQty,
				changeQty,
				reason: input.reason ?? "Manual update",
			});

			return { success: true };
		}),

	// ── DELETE PRODUCT (soft) ──
	delete: adminProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db
				.update(product)
				.set({ deletedAt: new Date(), isActive: false, updatedAt: new Date() })
				.where(eq(product.id, input.id));
			return { success: true };
		}),

	// ── STOCK LOGS ──
	stockLogs: protectedProcedure
		.input(z.object({ productId: z.string() }))
		.query(async ({ ctx, input }) => {
			return ctx.db
				.select()
				.from(stockLog)
				.where(eq(stockLog.productId, input.productId))
				.orderBy(desc(stockLog.createdAt))
				.limit(50);
		}),

	// ── LOW STOCK ALERTS ──
	lowStockItems: protectedProcedure.query(async ({ ctx }) => {
		return ctx.db
			.select()
			.from(product)
			.where(
				and(
					isNull(product.deletedAt),
					eq(product.isActive, true),
					sql`${product.stockQty} <= ${product.lowStockThreshold}`,
				),
			)
			.orderBy(product.stockQty);
	}),
});
