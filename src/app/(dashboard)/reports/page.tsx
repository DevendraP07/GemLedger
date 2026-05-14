"use client";

import { BarChart3, Download, Package, TrendingUp } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const categoryColors: Record<string, string> = {
	gold: "bg-amber-500",
	silver: "bg-gray-400",
	diamond: "bg-blue-500",
	platinum: "bg-slate-500",
	gemstone: "bg-purple-500",
	other: "bg-green-500",
};

export default function ReportsPage() {
	const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">(
		"monthly",
	);
	const [dateFrom, setDateFrom] = useState("");
	const [dateTo, setDateTo] = useState("");

	const { data: sales, isLoading: salesLoading } =
		api.reports.salesSummary.useQuery({
			period,
			dateFrom: dateFrom || undefined,
			dateTo: dateTo || undefined,
		});

	const { data: inventory } = api.reports.inventoryReport.useQuery();
	const { data: topProducts } = api.reports.topProducts.useQuery({
		limit: 10,
		dateFrom: dateFrom || undefined,
		dateTo: dateTo || undefined,
	});

	const summaryCards = [
		{
			id: "bills",
			label: "Total Bills",
			value: salesLoading
				? null
				: String(Number(sales?.summary?.totalBills ?? 0)),
			icon: <BarChart3 size={18} />,
			color: "text-[#5c1f2e]",
			iconBg: "bg-[#5c1f2e]",
		},
		{
			id: "revenue",
			label: "Total Revenue",
			value: salesLoading
				? null
				: `₹${Number(sales?.summary?.totalRevenue ?? 0).toLocaleString("en-IN")}`,
			icon: <TrendingUp size={18} />,
			color: "text-amber-700",
			iconBg: "bg-amber-600",
		},
		{
			id: "gst",
			label: "Total GST",
			value: salesLoading
				? null
				: `₹${Number(sales?.summary?.totalGst ?? 0).toLocaleString("en-IN")}`,
			icon: <span className="font-bold text-xs">GST</span>,
			color: "text-blue-700",
			iconBg: "bg-blue-600",
		},
		{
			id: "discount",
			label: "Total Discount",
			value: salesLoading
				? null
				: `₹${Number(sales?.summary?.totalDiscount ?? 0).toLocaleString("en-IN")}`,
			icon: <span className="font-bold text-xs">%</span>,
			color: "text-green-700",
			iconBg: "bg-green-600",
		},
	];

	const inventoryCards = [
		{
			id: "total",
			label: "Total Products",
			value: inventory?.totalProducts ?? 0,
			color: "text-[#1a0a0e]",
		},
		{
			id: "low",
			label: "Low Stock",
			value: inventory?.lowStockCount ?? 0,
			color: "text-amber-600",
		},
		{
			id: "out",
			label: "Out of Stock",
			value: inventory?.outOfStockCount ?? 0,
			color: "text-red-600",
		},
		{
			id: "available",
			label: "In Stock",
			value:
				(inventory?.totalProducts ?? 0) -
				(inventory?.lowStockCount ?? 0) -
				(inventory?.outOfStockCount ?? 0),
			color: "text-green-600",
		},
	];

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-extrabold text-2xl text-[#1a0a0e]">
						Reports & Analytics
					</h1>
					<p className="text-[#888] text-sm">Business performance insights</p>
				</div>
				<Button
					className="border-[#5c1f2e]/20 text-[#5c1f2e]"
					variant="outline"
				>
					<Download className="mr-2" size={16} /> Export Report
				</Button>
			</div>

			{/* Filters */}
			<Card className="border-black/[0.07]">
				<CardContent className="flex flex-wrap items-end gap-4 pt-4">
					<div className="space-y-1.5">
						<Label className="text-xs">Period</Label>
						<Select
							onValueChange={(v) => setPeriod(v as typeof period)}
							value={period}
						>
							<SelectTrigger className="w-36">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="daily">Daily</SelectItem>
								<SelectItem value="weekly">Weekly</SelectItem>
								<SelectItem value="monthly">Monthly</SelectItem>
							</SelectContent>
						</Select>
					</div>
					<div className="space-y-1.5">
						<Label className="text-xs">From Date</Label>
						<Input
							className="w-40"
							onChange={(e) => setDateFrom(e.target.value)}
							type="date"
							value={dateFrom}
						/>
					</div>
					<div className="space-y-1.5">
						<Label className="text-xs">To Date</Label>
						<Input
							className="w-40"
							onChange={(e) => setDateTo(e.target.value)}
							type="date"
							value={dateTo}
						/>
					</div>
					<Button
						onClick={() => {
							setDateFrom("");
							setDateTo("");
						}}
						size="sm"
						variant="outline"
					>
						Clear
					</Button>
				</CardContent>
			</Card>

			{/* Sales Summary Cards */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{summaryCards.map((s) => (
					<Card className="border-black/[0.07]" key={s.id}>
						<CardContent className="flex items-start justify-between pt-5">
							<div>
								<p className="text-[#888] text-xs">{s.label}</p>
								{s.value === null ? (
									<Skeleton className="mt-2 h-8 w-24" />
								) : (
									<p className={`mt-1 font-extrabold text-2xl ${s.color}`}>
										{s.value}
									</p>
								)}
							</div>
							<div
								className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.iconBg} text-white`}
							>
								{s.icon}
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				{/* By Payment Method */}
				<Card className="border-black/[0.07]">
					<CardHeader className="pb-3">
						<CardTitle className="font-bold text-[#1a0a0e] text-base">
							Revenue by Payment Method
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-3">
						{salesLoading &&
							["a", "b", "c", "d"].map((k) => (
								<Skeleton className="h-10 w-full" key={k} />
							))}
						{!salesLoading && sales?.byPaymentMethod.length === 0 && (
							<p className="py-6 text-center text-[#888] text-sm">
								No data for selected period
							</p>
						)}
						{sales?.byPaymentMethod.map((m) => {
							const totalRev = Number(sales.summary?.totalRevenue ?? 0);
							const pct =
								totalRev > 0
									? ((Number(m.total) / totalRev) * 100).toFixed(1)
									: "0";
							return (
								<div className="space-y-1.5" key={m.method}>
									<div className="flex items-center justify-between text-sm">
										<span className="font-medium capitalize">{m.method}</span>
										<span className="font-bold text-[#5c1f2e]">
											₹{Number(m.total).toLocaleString("en-IN")} ({pct}%)
										</span>
									</div>
									<div className="h-2 rounded-full bg-[#f0ede8]">
										<div
											className="h-2 rounded-full bg-[#5c1f2e]"
											style={{ width: `${pct}%` }}
										/>
									</div>
								</div>
							);
						})}
					</CardContent>
				</Card>

				{/* By Category */}
				<Card className="border-black/[0.07]">
					<CardHeader className="pb-3">
						<CardTitle className="font-bold text-[#1a0a0e] text-base">
							Revenue by Jewellery Category
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-3">
						{salesLoading &&
							["a", "b", "c", "d"].map((k) => (
								<Skeleton className="h-10 w-full" key={k} />
							))}
						{!salesLoading && sales?.byCategory.length === 0 && (
							<p className="py-6 text-center text-[#888] text-sm">
								No data for selected period
							</p>
						)}
						{sales?.byCategory.map((c) => {
							const totalCatRev = sales.byCategory.reduce(
								(s, x) => s + Number(x.total),
								0,
							);
							const pct =
								totalCatRev > 0
									? ((Number(c.total) / totalCatRev) * 100).toFixed(1)
									: "0";
							return (
								<div className="space-y-1.5" key={c.category}>
									<div className="flex items-center justify-between text-sm">
										<span className="font-medium capitalize">{c.category}</span>
										<span className="font-bold text-[#5c1f2e]">
											₹{Number(c.total).toLocaleString("en-IN")} ({pct}%)
										</span>
									</div>
									<div className="h-2 rounded-full bg-[#f0ede8]">
										<div
											className={`h-2 rounded-full ${categoryColors[c.category] ?? "bg-gray-400"}`}
											style={{ width: `${pct}%` }}
										/>
									</div>
								</div>
							);
						})}
					</CardContent>
				</Card>
			</div>

			{/* Inventory Summary */}
			<Card className="border-black/[0.07]">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-bold text-[#1a0a0e] text-base">
						<Package size={18} /> Inventory Overview
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
						{inventoryCards.map((s) => (
							<div
								className="rounded-xl bg-[#faf8f5] p-4 text-center"
								key={s.id}
							>
								<p className={`font-extrabold text-3xl ${s.color}`}>
									{s.value}
								</p>
								<p className="mt-1 text-[#888] text-xs">{s.label}</p>
							</div>
						))}
					</div>
					<div className="mt-4 space-y-2">
						{inventory?.byCategory.map((c) => (
							<div
								className="flex items-center justify-between rounded-lg bg-[#faf8f5] px-4 py-2.5 text-sm"
								key={c.category}
							>
								<span className="font-medium capitalize">{c.category}</span>
								<div className="flex items-center gap-4">
									<span className="text-[#888]">
										{Number(c.count)} products
									</span>
									<span className="font-semibold text-[#5c1f2e]">
										{Number(c.totalStock)} units
									</span>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>

			{/* Top Selling Products */}
			<Card className="border-black/[0.07]">
				<CardHeader className="pb-3">
					<CardTitle className="font-bold text-[#1a0a0e] text-base">
						Top Selling Products
					</CardTitle>
				</CardHeader>
				<CardContent>
					{topProducts?.length === 0 && (
						<p className="py-6 text-center text-[#888] text-sm">
							No sales data for selected period
						</p>
					)}
					<div className="space-y-2">
						{topProducts?.map((p, idx) => (
							<div
								className="flex items-center justify-between rounded-lg bg-[#faf8f5] px-4 py-3"
								key={`${p.productName}-${p.category}`}
							>
								<div className="flex items-center gap-3">
									<span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#5c1f2e] font-bold text-white text-xs">
										{idx + 1}
									</span>
									<div>
										<p className="font-semibold text-[#1a0a0e] text-sm">
											{p.productName}
										</p>
										<p className="text-[#888] text-xs capitalize">
											{p.category} · {Number(p.totalQty)} sold
										</p>
									</div>
								</div>
								<p className="font-bold text-[#5c1f2e]">
									₹{Number(p.totalRevenue).toLocaleString("en-IN")}
								</p>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
