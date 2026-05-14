import { createId } from "@paralleldrive/cuid2";
import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { z } from "zod";
import {
	adminProcedure,
	createTRPCRouter,
	protectedProcedure,
} from "@/server/api/trpc";
import {
	bill,
	billItem,
	notification,
	product,
	stockLog,
} from "@/server/db/schema";

const billItemInput = z.object({
	productId: z.string().optional(),
	productName: z.string().min(1),
	category: z.enum([
		"gold",
		"silver",
		"diamond",
		"platinum",
		"gemstone",
		"other",
	]),
	karat: z.enum(["24k", "22k", "18k"]).optional(),
	weightGrams: z.string(),
	goldRatePerGram: z.string(),
	makingCharges: z.string(),
	quantity: z.number().min(1).default(1),
	unitPrice: z.string(),
	totalPrice: z.string(),
});

export const billingRouter = createTRPCRouter({
	// ── LIST BILLS ──
	list: protectedProcedure
		.input(
			z.object({
				status: z.enum(["draft", "completed", "cancelled"]).optional(),
				paymentMethod: z.enum(["cash", "card", "upi", "other"]).optional(),
				customerId: z.string().optional(),
				dateFrom: z.string().optional(),
				dateTo: z.string().optional(),
				search: z.string().optional(),
				page: z.number().min(1).default(1),
				limit: z.number().min(1).max(100).default(20),
			}),
		)
		.query(async ({ ctx, input }) => {
			const offset = (input.page - 1) * input.limit;
			const conditions: ReturnType<typeof eq>[] = [];

			if (input.status) conditions.push(eq(bill.status, input.status));
			if (input.paymentMethod)
				conditions.push(eq(bill.paymentMethod, input.paymentMethod));
			if (input.customerId)
				conditions.push(eq(bill.customerId, input.customerId));
			if (input.dateFrom)
				conditions.push(gte(bill.createdAt, new Date(input.dateFrom)));
			if (input.dateTo)
				conditions.push(lte(bill.createdAt, new Date(input.dateTo)));
			if (input.search)
				conditions.push(
					sql`${bill.invoiceNumber} ILIKE ${`%${input.search}%`}`,
				);

			const whereClause =
				conditions.length > 0 ? and(...conditions) : undefined;

			const [items, countResult] = await Promise.all([
				ctx.db
					.select()
					.from(bill)
					.where(whereClause)
					.orderBy(desc(bill.createdAt))
					.limit(input.limit)
					.offset(offset),
				ctx.db
					.select({ count: sql<number>`count(*)` })
					.from(bill)
					.where(whereClause),
			]);

			return {
				items,
				total: Number(countResult[0]?.count ?? 0),
				page: input.page,
				limit: input.limit,
			};
		}),

	// ── GET BILL WITH ITEMS ──
	getById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const billData = await ctx.db
				.select()
				.from(bill)
				.where(eq(bill.id, input.id))
				.limit(1);

			if (!billData[0]) return null;

			const items = await ctx.db
				.select()
				.from(billItem)
				.where(eq(billItem.billId, input.id));

			return { ...billData[0], items };
		}),

	// ── GENERATE INVOICE NUMBER ──
	generateInvoiceNumber: protectedProcedure.query(async ({ ctx }) => {
		const today = new Date();
		const prefix = `GL-${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, "0")}${String(today.getDate()).padStart(2, "0")}`;

		const latest = await ctx.db
			.select({ invoiceNumber: bill.invoiceNumber })
			.from(bill)
			.where(sql`${bill.invoiceNumber} LIKE ${`${prefix}%`}`)
			.orderBy(desc(bill.invoiceNumber))
			.limit(1);

		const seq = latest[0]
			? Number(latest[0].invoiceNumber.split("-").pop()) + 1
			: 1;

		return `${prefix}-${String(seq).padStart(4, "0")}`;
	}),

	// ── CREATE BILL ──
	create: protectedProcedure
		.input(
			z.object({
				invoiceNumber: z.string().min(1),
				customerId: z.string().optional(),
				goldRateId: z.string().optional(),
				items: z.array(billItemInput).min(1),
				subtotal: z.string(),
				discountAmount: z.string().default("0"),
				discountPercent: z.string().default("0"),
				gstPercent: z.string().default("3"),
				gstAmount: z.string().default("0"),
				makingChargesTotal: z.string().default("0"),
				totalAmount: z.string(),
				paymentMethod: z.enum(["cash", "card", "upi", "other"]),
				paymentStatus: z.enum(["paid", "pending", "failed"]).default("paid"),
				notes: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const billId = createId();
			const { items, ...billData } = input;

			// Create bill
			await ctx.db.insert(bill).values({
				id: billId,
				...billData,
				cashierId: ctx.session.user.id,
				status: "completed",
			});

			// Create bill items and update stock
			for (const item of items) {
				await ctx.db.insert(billItem).values({
					id: createId(),
					billId,
					...item,
				});

				// Deduct stock if productId provided
				if (item.productId) {
					const existing = await ctx.db
						.select()
						.from(product)
						.where(eq(product.id, item.productId))
						.limit(1);

					if (existing[0]) {
						const newQty = Math.max(0, existing[0].stockQty - item.quantity);
						const stockStatus =
							newQty === 0
								? "out_of_stock"
								: newQty <= existing[0].lowStockThreshold
									? "low"
									: "available";

						await ctx.db
							.update(product)
							.set({ stockQty: newQty, stockStatus, updatedAt: new Date() })
							.where(eq(product.id, item.productId));

						await ctx.db.insert(stockLog).values({
							id: createId(),
							productId: item.productId,
							changedById: ctx.session.user.id,
							previousQty: existing[0].stockQty,
							newQty,
							changeQty: -item.quantity,
							reason: `Sold via bill ${billData.invoiceNumber}`,
						});

						// Low stock notification
						if (stockStatus === "low" || stockStatus === "out_of_stock") {
							await ctx.db.insert(notification).values({
								id: createId(),
								userId: ctx.session.user.id,
								type: "stock",
								title: "Low Stock Alert",
								message: `${item.productName} stock is ${stockStatus === "out_of_stock" ? "out of stock" : "running low"} (${newQty} remaining)`,
								entityId: item.productId,
							});
						}
					}
				}
			}

			// Billing notification
			await ctx.db.insert(notification).values({
				id: createId(),
				userId: ctx.session.user.id,
				type: "billing",
				title: "Bill Generated",
				message: `Invoice ${billData.invoiceNumber} of ₹${billData.totalAmount} generated successfully`,
				entityId: billId,
			});

			return { id: billId, invoiceNumber: billData.invoiceNumber };
		}),

	// ── CANCEL BILL ──
	cancel: adminProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db
				.update(bill)
				.set({ status: "cancelled", updatedAt: new Date() })
				.where(eq(bill.id, input.id));
			return { success: true };
		}),

	// ── DAILY SUMMARY ──
	dailySummary: protectedProcedure
		.input(z.object({ date: z.string().optional() }))
		.query(async ({ ctx, input }) => {
			const date = input.date ? new Date(input.date) : new Date();
			const start = new Date(date);
			start.setHours(0, 0, 0, 0);
			const end = new Date(date);
			end.setHours(23, 59, 59, 999);

			const result = await ctx.db
				.select({
					count: sql<number>`count(*)`,
					total: sql<number>`coalesce(sum(${bill.totalAmount}), 0)`,
				})
				.from(bill)
				.where(
					and(
						eq(bill.status, "completed"),
						gte(bill.createdAt, start),
						lte(bill.createdAt, end),
					),
				);

			return {
				billCount: Number(result[0]?.count ?? 0),
				totalRevenue: Number(result[0]?.total ?? 0),
			};
		}),
});
