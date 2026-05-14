import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { z } from "zod";
import {
	adminProcedure,
	createTRPCRouter,
	protectedProcedure,
} from "@/server/api/trpc";
import { bill, billItem, customer, product } from "@/server/db/schema";

export const reportsRouter = createTRPCRouter({
	// ── SALES SUMMARY (daily / weekly / monthly) ──
	salesSummary: adminProcedure
		.input(
			z.object({
				period: z.enum(["daily", "weekly", "monthly"]).default("daily"),
				dateFrom: z.string().optional(),
				dateTo: z.string().optional(),
			}),
		)
		.query(async ({ ctx, input }) => {
			const now = new Date();
			let start: Date;
			let end: Date = new Date(now);
			end.setHours(23, 59, 59, 999);

			if (input.dateFrom && input.dateTo) {
				start = new Date(input.dateFrom);
				end = new Date(input.dateTo);
				end.setHours(23, 59, 59, 999);
			} else {
				if (input.period === "daily") {
					start = new Date(now);
					start.setHours(0, 0, 0, 0);
				} else if (input.period === "weekly") {
					start = new Date(now);
					start.setDate(now.getDate() - 7);
				} else {
					start = new Date(now);
					start.setDate(1);
					start.setHours(0, 0, 0, 0);
				}
			}

			const [summary, byPaymentMethod, byCategory] = await Promise.all([
				// Overall summary
				ctx.db
					.select({
						totalBills: sql<number>`count(*)`,
						totalRevenue: sql<number>`coalesce(sum(${bill.totalAmount}), 0)`,
						totalGst: sql<number>`coalesce(sum(${bill.gstAmount}), 0)`,
						totalDiscount: sql<number>`coalesce(sum(${bill.discountAmount}), 0)`,
					})
					.from(bill)
					.where(
						and(
							eq(bill.status, "completed"),
							gte(bill.createdAt, start),
							lte(bill.createdAt, end),
						),
					),

				// By payment method
				ctx.db
					.select({
						method: bill.paymentMethod,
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
					)
					.groupBy(bill.paymentMethod),

				// By category (from bill items)
				ctx.db
					.select({
						category: billItem.category,
						count: sql<number>`count(*)`,
						total: sql<number>`coalesce(sum(${billItem.totalPrice}), 0)`,
					})
					.from(billItem)
					.innerJoin(bill, eq(billItem.billId, bill.id))
					.where(
						and(
							eq(bill.status, "completed"),
							gte(bill.createdAt, start),
							lte(bill.createdAt, end),
						),
					)
					.groupBy(billItem.category),
			]);

			return {
				period: input.period,
				dateRange: { start, end },
				summary: summary[0],
				byPaymentMethod,
				byCategory,
			};
		}),

	// ── REVENUE TREND (last N days) ──
	revenueTrend: adminProcedure
		.input(z.object({ days: z.number().min(7).max(90).default(30) }))
		.query(async ({ ctx, input }) => {
			const start = new Date();
			start.setDate(start.getDate() - input.days);
			start.setHours(0, 0, 0, 0);

			const result = await ctx.db
				.select({
					date: sql<string>`DATE(${bill.createdAt})`,
					totalRevenue: sql<number>`coalesce(sum(${bill.totalAmount}), 0)`,
					billCount: sql<number>`count(*)`,
				})
				.from(bill)
				.where(and(eq(bill.status, "completed"), gte(bill.createdAt, start)))
				.groupBy(sql`DATE(${bill.createdAt})`)
				.orderBy(sql`DATE(${bill.createdAt})`);

			return result;
		}),

	// ── INVENTORY REPORT ──
	inventoryReport: adminProcedure.query(async ({ ctx }) => {
		const [products, lowStock, outOfStock, byCategory] = await Promise.all([
			ctx.db
				.select({
					total: sql<number>`count(*)`,
					totalValue: sql<number>`coalesce(sum(${product.basePrice}), 0)`,
				})
				.from(product)
				.where(eq(product.isActive, true)),

			ctx.db
				.select({ count: sql<number>`count(*)` })
				.from(product)
				.where(and(eq(product.isActive, true), eq(product.stockStatus, "low"))),

			ctx.db
				.select({ count: sql<number>`count(*)` })
				.from(product)
				.where(
					and(
						eq(product.isActive, true),
						eq(product.stockStatus, "out_of_stock"),
					),
				),

			ctx.db
				.select({
					category: product.category,
					count: sql<number>`count(*)`,
					totalStock: sql<number>`coalesce(sum(${product.stockQty}), 0)`,
				})
				.from(product)
				.where(eq(product.isActive, true))
				.groupBy(product.category),
		]);

		return {
			totalProducts: Number(products[0]?.total ?? 0),
			totalValue: Number(products[0]?.totalValue ?? 0),
			lowStockCount: Number(lowStock[0]?.count ?? 0),
			outOfStockCount: Number(outOfStock[0]?.count ?? 0),
			byCategory,
		};
	}),

	// ── TOP SELLING PRODUCTS ──
	topProducts: adminProcedure
		.input(
			z.object({
				limit: z.number().min(1).max(20).default(10),
				dateFrom: z.string().optional(),
				dateTo: z.string().optional(),
			}),
		)
		.query(async ({ ctx, input }) => {
			const conditions = [eq(bill.status, "completed")];
			if (input.dateFrom)
				conditions.push(gte(bill.createdAt, new Date(input.dateFrom)));
			if (input.dateTo)
				conditions.push(lte(bill.createdAt, new Date(input.dateTo)));

			return ctx.db
				.select({
					productName: billItem.productName,
					category: billItem.category,
					totalQty: sql<number>`sum(${billItem.quantity})`,
					totalRevenue: sql<number>`sum(${billItem.totalPrice})`,
				})
				.from(billItem)
				.innerJoin(bill, eq(billItem.billId, bill.id))
				.where(and(...conditions))
				.groupBy(billItem.productName, billItem.category)
				.orderBy(desc(sql`sum(${billItem.totalPrice})`))
				.limit(input.limit);
		}),

	// ── TOP CUSTOMERS ──
	topCustomers: adminProcedure
		.input(z.object({ limit: z.number().min(1).max(20).default(10) }))
		.query(async ({ ctx, input }) => {
			return ctx.db
				.select({
					customerId: bill.customerId,
					totalBills: sql<number>`count(*)`,
					totalSpent: sql<number>`sum(${bill.totalAmount})`,
				})
				.from(bill)
				.where(
					and(
						eq(bill.status, "completed"),
						sql`${bill.customerId} IS NOT NULL`,
					),
				)
				.groupBy(bill.customerId)
				.orderBy(desc(sql`sum(${bill.totalAmount})`))
				.limit(input.limit);
		}),

	// ── CASHIER PERFORMANCE ──
	cashierPerformance: adminProcedure
		.input(
			z.object({
				dateFrom: z.string().optional(),
				dateTo: z.string().optional(),
			}),
		)
		.query(async ({ ctx, input }) => {
			const conditions = [eq(bill.status, "completed")];
			if (input.dateFrom)
				conditions.push(gte(bill.createdAt, new Date(input.dateFrom)));
			if (input.dateTo)
				conditions.push(lte(bill.createdAt, new Date(input.dateTo)));

			return ctx.db
				.select({
					cashierId: bill.cashierId,
					totalBills: sql<number>`count(*)`,
					totalRevenue: sql<number>`sum(${bill.totalAmount})`,
				})
				.from(bill)
				.where(and(...conditions))
				.groupBy(bill.cashierId)
				.orderBy(desc(sql`sum(${bill.totalAmount})`));
		}),

	// ── PLATFORM DASHBOARD STATS ──
	dashboardStats: protectedProcedure.query(async ({ ctx }) => {
		const today = new Date();
		today.setHours(0, 0, 0, 0);
		const monthStart = new Date();
		monthStart.setDate(1);
		monthStart.setHours(0, 0, 0, 0);

		const [
			todayStats,
			monthStats,
			totalCustomers,
			totalProducts,
			lowStockCount,
		] = await Promise.all([
			ctx.db
				.select({
					bills: sql<number>`count(*)`,
					revenue: sql<number>`coalesce(sum(${bill.totalAmount}), 0)`,
				})
				.from(bill)
				.where(and(eq(bill.status, "completed"), gte(bill.createdAt, today))),

			ctx.db
				.select({
					bills: sql<number>`count(*)`,
					revenue: sql<number>`coalesce(sum(${bill.totalAmount}), 0)`,
				})
				.from(bill)
				.where(
					and(eq(bill.status, "completed"), gte(bill.createdAt, monthStart)),
				),

			ctx.db
				.select({ count: sql<number>`count(*)` })
				.from(customer)
				.where(sql`${customer.deletedAt} IS NULL`),

			ctx.db
				.select({ count: sql<number>`count(*)` })
				.from(product)
				.where(eq(product.isActive, true)),

			ctx.db
				.select({ count: sql<number>`count(*)` })
				.from(product)
				.where(
					and(
						eq(product.isActive, true),
						sql`${product.stockQty} <= ${product.lowStockThreshold}`,
					),
				),
		]);

		return {
			today: {
				bills: Number(todayStats[0]?.bills ?? 0),
				revenue: Number(todayStats[0]?.revenue ?? 0),
			},
			month: {
				bills: Number(monthStats[0]?.bills ?? 0),
				revenue: Number(monthStats[0]?.revenue ?? 0),
			},
			totalCustomers: Number(totalCustomers[0]?.count ?? 0),
			totalProducts: Number(totalProducts[0]?.count ?? 0),
			lowStockCount: Number(lowStockCount[0]?.count ?? 0),
		};
	}),
});
