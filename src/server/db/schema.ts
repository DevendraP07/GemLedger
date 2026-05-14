import { relations } from "drizzle-orm";
import {
	boolean,
	index,
	integer,
	numeric,
	pgEnum,
	pgTable,
	text,
	timestamp,
} from "drizzle-orm/pg-core";

// ─────────────────────────────────────────────
// ENUMS
// ─────────────────────────────────────────────

export const userRoleEnum = pgEnum("user_role", ["admin", "cashier", "staff"]);

export const jewelleryCategoryEnum = pgEnum("jewellery_category", [
	"gold",
	"silver",
	"diamond",
	"platinum",
	"gemstone",
	"other",
]);

export const goldKaratEnum = pgEnum("gold_karat", ["24k", "22k", "18k"]);

export const stockStatusEnum = pgEnum("stock_status", [
	"available",
	"low",
	"out_of_stock",
]);

export const paymentMethodEnum = pgEnum("payment_method", [
	"cash",
	"card",
	"upi",
	"other",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
	"paid",
	"pending",
	"failed",
]);

export const notificationTypeEnum = pgEnum("notification_type", [
	"billing",
	"stock",
	"system",
	"offer",
]);

export const supplierStatusEnum = pgEnum("supplier_status", [
	"active",
	"inactive",
]);

export const billStatusEnum = pgEnum("bill_status", [
	"draft",
	"completed",
	"cancelled",
]);

export const purchaseOrderStatusEnum = pgEnum("purchase_order_status", [
	"pending",
	"received",
	"cancelled",
]);

// ─────────────────────────────────────────────
// BETTER AUTH TABLES (DO NOT RENAME)
// ─────────────────────────────────────────────

export const user = pgTable("user", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	emailVerified: boolean("email_verified")
		.$defaultFn(() => false)
		.notNull(),
	image: text("image"),
	createdAt: timestamp("created_at")
		.$defaultFn(() => new Date())
		.notNull(),
	updatedAt: timestamp("updated_at")
		.$defaultFn(() => new Date())
		.notNull(),
	role: userRoleEnum("role").default("cashier").notNull(),
	phone: text("phone"),
	address: text("address"),
	isActive: boolean("is_active")
		.$defaultFn(() => true)
		.notNull(),
	deletedAt: timestamp("deleted_at"),
});

export const session = pgTable("session", {
	id: text("id").primaryKey(),
	expiresAt: timestamp("expires_at").notNull(),
	token: text("token").notNull().unique(),
	createdAt: timestamp("created_at").notNull(),
	updatedAt: timestamp("updated_at").notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: text("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
	id: text("id").primaryKey(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: timestamp("access_token_expires_at"),
	refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
	scope: text("scope"),
	password: text("password"),
	createdAt: timestamp("created_at").notNull(),
	updatedAt: timestamp("updated_at").notNull(),
});

export const verification = pgTable("verification", {
	id: text("id").primaryKey(),
	identifier: text("identifier").notNull(),
	value: text("value").notNull(),
	expiresAt: timestamp("expires_at").notNull(),
	createdAt: timestamp("created_at").$defaultFn(() => new Date()),
	updatedAt: timestamp("updated_at").$defaultFn(() => new Date()),
});

// ─────────────────────────────────────────────
// JEWELLERY PRODUCTS / INVENTORY
// ─────────────────────────────────────────────

export const product = pgTable(
	"product",
	{
		id: text("id").primaryKey(),
		name: text("name").notNull(),
		description: text("description"),
		category: jewelleryCategoryEnum("category").notNull(),
		karat: goldKaratEnum("karat"),
		weightGrams: numeric("weight_grams", { precision: 10, scale: 3 }).notNull(),
		makingCharges: numeric("making_charges", { precision: 10, scale: 2 })
			.$defaultFn(() => "0")
			.notNull(),
		basePrice: numeric("base_price", { precision: 12, scale: 2 }),
		stockQty: integer("stock_qty").default(0).notNull(),
		lowStockThreshold: integer("low_stock_threshold").default(5).notNull(),
		stockStatus: stockStatusEnum("stock_status").default("available").notNull(),
		hsnCode: text("hsn_code"),
		imageUrl: text("image_url"),
		isActive: boolean("is_active")
			.$defaultFn(() => true)
			.notNull(),
		createdById: text("created_by_id").references(() => user.id, {
			onDelete: "set null",
		}),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
		deletedAt: timestamp("deleted_at"),
	},
	(t) => [
		index("product_category_idx").on(t.category),
		index("product_stock_status_idx").on(t.stockStatus),
		index("product_created_by_idx").on(t.createdById),
	],
);

// ─────────────────────────────────────────────
// GOLD RATE HISTORY
// ─────────────────────────────────────────────

export const goldRate = pgTable(
	"gold_rate",
	{
		id: text("id").primaryKey(),
		karat: goldKaratEnum("karat").notNull(),
		ratePerGram: numeric("rate_per_gram", {
			precision: 12,
			scale: 2,
		}).notNull(),
		effectiveDate: timestamp("effective_date")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedById: text("updated_by_id").references(() => user.id, {
			onDelete: "set null",
		}),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("gold_rate_karat_idx").on(t.karat),
		index("gold_rate_date_idx").on(t.effectiveDate),
	],
);

// ─────────────────────────────────────────────
// CUSTOMERS
// ─────────────────────────────────────────────

export const customer = pgTable(
	"customer",
	{
		id: text("id").primaryKey(),
		name: text("name").notNull(),
		phone: text("phone").notNull(),
		email: text("email"),
		address: text("address"),
		createdById: text("created_by_id").references(() => user.id, {
			onDelete: "set null",
		}),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
		deletedAt: timestamp("deleted_at"),
	},
	(t) => [
		index("customer_phone_idx").on(t.phone),
		index("customer_name_idx").on(t.name),
	],
);

// ─────────────────────────────────────────────
// BILLS / INVOICES
// ─────────────────────────────────────────────

export const bill = pgTable(
	"bill",
	{
		id: text("id").primaryKey(),
		invoiceNumber: text("invoice_number").notNull().unique(),
		customerId: text("customer_id").references(() => customer.id, {
			onDelete: "set null",
		}),
		cashierId: text("cashier_id")
			.notNull()
			.references(() => user.id, { onDelete: "restrict" }),
		goldRateId: text("gold_rate_id").references(() => goldRate.id, {
			onDelete: "set null",
		}),
		subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
		discountAmount: numeric("discount_amount", { precision: 12, scale: 2 })
			.$defaultFn(() => "0")
			.notNull(),
		discountPercent: numeric("discount_percent", { precision: 5, scale: 2 })
			.$defaultFn(() => "0")
			.notNull(),
		gstPercent: numeric("gst_percent", { precision: 5, scale: 2 })
			.$defaultFn(() => "3")
			.notNull(),
		gstAmount: numeric("gst_amount", { precision: 12, scale: 2 })
			.$defaultFn(() => "0")
			.notNull(),
		makingChargesTotal: numeric("making_charges_total", {
			precision: 12,
			scale: 2,
		})
			.$defaultFn(() => "0")
			.notNull(),
		totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull(),
		paymentMethod: paymentMethodEnum("payment_method").notNull(),
		paymentStatus: paymentStatusEnum("payment_status")
			.default("paid")
			.notNull(),
		status: billStatusEnum("status").default("completed").notNull(),
		notes: text("notes"),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("bill_customer_idx").on(t.customerId),
		index("bill_cashier_idx").on(t.cashierId),
		index("bill_status_idx").on(t.status),
		index("bill_created_at_idx").on(t.createdAt),
		index("bill_invoice_idx").on(t.invoiceNumber),
	],
);

// ─────────────────────────────────────────────
// BILL ITEMS
// ─────────────────────────────────────────────

export const billItem = pgTable(
	"bill_item",
	{
		id: text("id").primaryKey(),
		billId: text("bill_id")
			.notNull()
			.references(() => bill.id, { onDelete: "cascade" }),
		productId: text("product_id").references(() => product.id, {
			onDelete: "set null",
		}),
		productName: text("product_name").notNull(),
		category: jewelleryCategoryEnum("category").notNull(),
		karat: goldKaratEnum("karat"),
		weightGrams: numeric("weight_grams", { precision: 10, scale: 3 }).notNull(),
		goldRatePerGram: numeric("gold_rate_per_gram", {
			precision: 12,
			scale: 2,
		}).notNull(),
		makingCharges: numeric("making_charges", {
			precision: 10,
			scale: 2,
		}).notNull(),
		quantity: integer("quantity").default(1).notNull(),
		unitPrice: numeric("unit_price", { precision: 12, scale: 2 }).notNull(),
		totalPrice: numeric("total_price", { precision: 12, scale: 2 }).notNull(),
	},
	(t) => [
		index("bill_item_bill_idx").on(t.billId),
		index("bill_item_product_idx").on(t.productId),
	],
);

// ─────────────────────────────────────────────
// STOCK LOGS
// ─────────────────────────────────────────────

export const stockLog = pgTable(
	"stock_log",
	{
		id: text("id").primaryKey(),
		productId: text("product_id")
			.notNull()
			.references(() => product.id, { onDelete: "cascade" }),
		changedById: text("changed_by_id").references(() => user.id, {
			onDelete: "set null",
		}),
		previousQty: integer("previous_qty").notNull(),
		newQty: integer("new_qty").notNull(),
		changeQty: integer("change_qty").notNull(),
		reason: text("reason"),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("stock_log_product_idx").on(t.productId),
		index("stock_log_date_idx").on(t.createdAt),
	],
);

// ─────────────────────────────────────────────
// SUPPLIERS
// ─────────────────────────────────────────────

export const supplier = pgTable(
	"supplier",
	{
		id: text("id").primaryKey(),
		name: text("name").notNull(),
		contactName: text("contact_name"),
		phone: text("phone"),
		email: text("email"),
		address: text("address"),
		gstNumber: text("gst_number"),
		status: supplierStatusEnum("status").default("active").notNull(),
		createdById: text("created_by_id").references(() => user.id, {
			onDelete: "set null",
		}),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
		deletedAt: timestamp("deleted_at"),
	},
	(t) => [
		index("supplier_name_idx").on(t.name),
		index("supplier_status_idx").on(t.status),
	],
);

// ─────────────────────────────────────────────
// PURCHASE ORDERS (from Suppliers)
// ─────────────────────────────────────────────

export const purchaseOrder = pgTable(
	"purchase_order",
	{
		id: text("id").primaryKey(),
		poNumber: text("po_number").notNull().unique(),
		supplierId: text("supplier_id")
			.notNull()
			.references(() => supplier.id, { onDelete: "restrict" }),
		totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull(),
		status: purchaseOrderStatusEnum("status").default("pending").notNull(),
		expectedDate: timestamp("expected_date"),
		receivedDate: timestamp("received_date"),
		notes: text("notes"),
		createdById: text("created_by_id").references(() => user.id, {
			onDelete: "set null",
		}),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("po_supplier_idx").on(t.supplierId),
		index("po_status_idx").on(t.status),
		index("po_date_idx").on(t.createdAt),
	],
);

// ─────────────────────────────────────────────
// PURCHASE ORDER ITEMS
// ─────────────────────────────────────────────

export const purchaseOrderItem = pgTable(
	"purchase_order_item",
	{
		id: text("id").primaryKey(),
		purchaseOrderId: text("purchase_order_id")
			.notNull()
			.references(() => purchaseOrder.id, { onDelete: "cascade" }),
		productId: text("product_id").references(() => product.id, {
			onDelete: "set null",
		}),
		productName: text("product_name").notNull(),
		quantity: integer("quantity").notNull(),
		unitPrice: numeric("unit_price", { precision: 12, scale: 2 }).notNull(),
		totalPrice: numeric("total_price", { precision: 12, scale: 2 }).notNull(),
	},
	(t) => [index("po_item_po_idx").on(t.purchaseOrderId)],
);

// ─────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────

export const notification = pgTable(
	"notification",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		type: notificationTypeEnum("type").default("system").notNull(),
		title: text("title").notNull(),
		message: text("message").notNull(),
		entityId: text("entity_id"),
		isRead: boolean("is_read")
			.$defaultFn(() => false)
			.notNull(),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		readAt: timestamp("read_at"),
	},
	(t) => [
		index("notification_user_idx").on(t.userId),
		index("notification_read_idx").on(t.userId, t.isRead),
	],
);

// ─────────────────────────────────────────────
// RELATIONS
// ─────────────────────────────────────────────

export const userRelations = relations(user, ({ many }) => ({
	sessions: many(session),
	accounts: many(account),
	billsCreated: many(bill),
	productsCreated: many(product),
	customersCreated: many(customer),
	stockLogs: many(stockLog),
	goldRatesUpdated: many(goldRate),
	suppliersCreated: many(supplier),
	purchaseOrdersCreated: many(purchaseOrder),
	notifications: many(notification),
}));

export const sessionRelations = relations(session, ({ one }) => ({
	user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
	user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const productRelations = relations(product, ({ one, many }) => ({
	createdBy: one(user, {
		fields: [product.createdById],
		references: [user.id],
	}),
	billItems: many(billItem),
	stockLogs: many(stockLog),
	purchaseOrderItems: many(purchaseOrderItem),
}));

export const goldRateRelations = relations(goldRate, ({ one, many }) => ({
	updatedBy: one(user, {
		fields: [goldRate.updatedById],
		references: [user.id],
	}),
	bills: many(bill),
}));

export const customerRelations = relations(customer, ({ one, many }) => ({
	createdBy: one(user, {
		fields: [customer.createdById],
		references: [user.id],
	}),
	bills: many(bill),
}));

export const billRelations = relations(bill, ({ one, many }) => ({
	customer: one(customer, {
		fields: [bill.customerId],
		references: [customer.id],
	}),
	cashier: one(user, { fields: [bill.cashierId], references: [user.id] }),
	goldRate: one(goldRate, {
		fields: [bill.goldRateId],
		references: [goldRate.id],
	}),
	items: many(billItem),
}));

export const billItemRelations = relations(billItem, ({ one }) => ({
	bill: one(bill, { fields: [billItem.billId], references: [bill.id] }),
	product: one(product, {
		fields: [billItem.productId],
		references: [product.id],
	}),
}));

export const stockLogRelations = relations(stockLog, ({ one }) => ({
	product: one(product, {
		fields: [stockLog.productId],
		references: [product.id],
	}),
	changedBy: one(user, {
		fields: [stockLog.changedById],
		references: [user.id],
	}),
}));

export const supplierRelations = relations(supplier, ({ one, many }) => ({
	createdBy: one(user, {
		fields: [supplier.createdById],
		references: [user.id],
	}),
	purchaseOrders: many(purchaseOrder),
}));

export const purchaseOrderRelations = relations(
	purchaseOrder,
	({ one, many }) => ({
		supplier: one(supplier, {
			fields: [purchaseOrder.supplierId],
			references: [supplier.id],
		}),
		createdBy: one(user, {
			fields: [purchaseOrder.createdById],
			references: [user.id],
		}),
		items: many(purchaseOrderItem),
	}),
);

export const purchaseOrderItemRelations = relations(
	purchaseOrderItem,
	({ one }) => ({
		purchaseOrder: one(purchaseOrder, {
			fields: [purchaseOrderItem.purchaseOrderId],
			references: [purchaseOrder.id],
		}),
		product: one(product, {
			fields: [purchaseOrderItem.productId],
			references: [product.id],
		}),
	}),
);

export const notificationRelations = relations(notification, ({ one }) => ({
	user: one(user, { fields: [notification.userId], references: [user.id] }),
}));
