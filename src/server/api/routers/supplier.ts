import { createId } from "@paralleldrive/cuid2";
import { and, desc, eq, isNull, like, sql } from "drizzle-orm";
import { z } from "zod";
import {
	adminProcedure,
	createTRPCRouter,
	protectedProcedure,
} from "@/server/api/trpc";
import { purchaseOrder, purchaseOrderItem, supplier } from "@/server/db/schema";

export const supplierRouter = createTRPCRouter({
	// ── LIST SUPPLIERS ──
	list: protectedProcedure
		.input(
			z.object({
				status: z.enum(["active", "inactive"]).optional(),
				search: z.string().optional(),
				page: z.number().min(1).default(1),
				limit: z.number().min(1).max(100).default(20),
			}),
		)
		.query(async ({ ctx, input }) => {
			const offset = (input.page - 1) * input.limit;
			const conditions = [isNull(supplier.deletedAt)];

			if (input.status) conditions.push(eq(supplier.status, input.status));
			if (input.search)
				conditions.push(like(supplier.name, `%${input.search}%`));

			const [items, countResult] = await Promise.all([
				ctx.db
					.select()
					.from(supplier)
					.where(and(...conditions))
					.orderBy(desc(supplier.createdAt))
					.limit(input.limit)
					.offset(offset),
				ctx.db
					.select({ count: sql<number>`count(*)` })
					.from(supplier)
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
				.from(supplier)
				.where(and(eq(supplier.id, input.id), isNull(supplier.deletedAt)))
				.limit(1);
			return item[0] ?? null;
		}),

	// ── CREATE ──
	create: adminProcedure
		.input(
			z.object({
				name: z.string().min(1),
				contactName: z.string().optional(),
				phone: z.string().optional(),
				email: z.string().email().optional(),
				address: z.string().optional(),
				gstNumber: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const id = createId();
			await ctx.db.insert(supplier).values({
				id,
				...input,
				createdById: ctx.session.user.id,
			});
			return { id };
		}),

	// ── UPDATE ──
	update: adminProcedure
		.input(
			z.object({
				id: z.string(),
				name: z.string().min(1).optional(),
				contactName: z.string().optional(),
				phone: z.string().optional(),
				email: z.string().email().optional(),
				address: z.string().optional(),
				gstNumber: z.string().optional(),
				status: z.enum(["active", "inactive"]).optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const { id, ...data } = input;
			await ctx.db
				.update(supplier)
				.set({ ...data, updatedAt: new Date() })
				.where(eq(supplier.id, id));
			return { success: true };
		}),

	// ── DELETE (soft) ──
	delete: adminProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db
				.update(supplier)
				.set({ deletedAt: new Date(), updatedAt: new Date() })
				.where(eq(supplier.id, input.id));
			return { success: true };
		}),

	// ── LIST PURCHASE ORDERS ──
	listPurchaseOrders: protectedProcedure
		.input(
			z.object({
				supplierId: z.string().optional(),
				status: z.enum(["pending", "received", "cancelled"]).optional(),
				page: z.number().min(1).default(1),
				limit: z.number().min(1).max(100).default(20),
			}),
		)
		.query(async ({ ctx, input }) => {
			const offset = (input.page - 1) * input.limit;
			const conditions = [];

			if (input.supplierId)
				conditions.push(eq(purchaseOrder.supplierId, input.supplierId));
			if (input.status) conditions.push(eq(purchaseOrder.status, input.status));

			const whereClause =
				conditions.length > 0 ? and(...conditions) : undefined;

			const [items, countResult] = await Promise.all([
				ctx.db
					.select()
					.from(purchaseOrder)
					.where(whereClause)
					.orderBy(desc(purchaseOrder.createdAt))
					.limit(input.limit)
					.offset(offset),
				ctx.db
					.select({ count: sql<number>`count(*)` })
					.from(purchaseOrder)
					.where(whereClause),
			]);

			return {
				items,
				total: Number(countResult[0]?.count ?? 0),
			};
		}),

	// ── CREATE PURCHASE ORDER ──
	createPurchaseOrder: adminProcedure
		.input(
			z.object({
				supplierId: z.string(),
				expectedDate: z.string().optional(),
				notes: z.string().optional(),
				items: z
					.array(
						z.object({
							productId: z.string().optional(),
							productName: z.string().min(1),
							quantity: z.number().min(1),
							unitPrice: z.string(),
							totalPrice: z.string(),
						}),
					)
					.min(1),
				totalAmount: z.string(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const poId = createId();
			const today = new Date();
			const poNumber = `PO-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}-${createId().slice(0, 6).toUpperCase()}`;

			await ctx.db.insert(purchaseOrder).values({
				id: poId,
				poNumber,
				supplierId: input.supplierId,
				totalAmount: input.totalAmount,
				expectedDate: input.expectedDate
					? new Date(input.expectedDate)
					: undefined,
				notes: input.notes,
				createdById: ctx.session.user.id,
			});

			await ctx.db.insert(purchaseOrderItem).values(
				input.items.map((item) => ({
					id: createId(),
					purchaseOrderId: poId,
					...item,
				})),
			);

			return { id: poId, poNumber };
		}),

	// ── UPDATE PURCHASE ORDER STATUS ──
	updatePurchaseOrderStatus: adminProcedure
		.input(
			z.object({
				id: z.string(),
				status: z.enum(["pending", "received", "cancelled"]),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			await ctx.db
				.update(purchaseOrder)
				.set({
					status: input.status,
					receivedDate: input.status === "received" ? new Date() : undefined,
					updatedAt: new Date(),
				})
				.where(eq(purchaseOrder.id, input.id));
			return { success: true };
		}),
});
