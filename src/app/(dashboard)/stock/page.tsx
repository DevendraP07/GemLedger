"use client";

import {
	AlertTriangle,
	History,
	Package,
	PackagePlus,
	TrendingDown,
	TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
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
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { api } from "@/trpc/react";

type Category =
	| "gold"
	| "silver"
	| "diamond"
	| "platinum"
	| "gemstone"
	| "other";

const stockStatusBadge = (status: string) => {
	if (status === "available") return "bg-green-100 text-green-700";
	if (status === "low") return "bg-amber-100 text-amber-700";
	return "bg-red-100 text-red-700";
};

const summaryCards = [
	{
		id: "total",
		label: "Total Items",
		icon: <Package size={18} />,
		color: "text-[#1a0a0e]",
		iconBg: "bg-[#5c1f2e]",
	},
	{
		id: "available",
		label: "Available",
		icon: <TrendingUp size={18} />,
		color: "text-green-700",
		iconBg: "bg-green-600",
	},
	{
		id: "low",
		label: "Low Stock",
		icon: <AlertTriangle size={18} />,
		color: "text-amber-700",
		iconBg: "bg-amber-500",
	},
	{
		id: "out",
		label: "Out of Stock",
		icon: <TrendingDown size={18} />,
		color: "text-red-700",
		iconBg: "bg-red-500",
	},
];

export default function StockPage() {
	const [selectedProductId, setSelectedProductId] = useState("");
	const [selectedProductName, setSelectedProductName] = useState("");
	const [showUpdate, setShowUpdate] = useState(false);
	const [showLogs, setShowLogs] = useState(false);
	const [newQty, setNewQty] = useState("");
	const [reason, setReason] = useState("");
	const [categoryFilter, setCategoryFilter] = useState("all");

	const utils = api.useUtils();

	const { data: allProducts, isLoading } = api.inventory.list.useQuery({
		category:
			categoryFilter !== "all" ? (categoryFilter as Category) : undefined,
		limit: 100,
		page: 1,
	});

	const { data: lowStockItems } = api.inventory.lowStockItems.useQuery();

	const { data: logs } = api.inventory.stockLogs.useQuery(
		{ productId: selectedProductId || "" },
		{ enabled: !!selectedProductId && showLogs },
	);

	const stockUpdateMutation = api.inventory.updateStock.useMutation({
		onSuccess: () => {
			toast.success("Stock updated successfully");
			setShowUpdate(false);
			setNewQty("");
			setReason("");
			void utils.inventory.list.invalidate();
			void utils.inventory.lowStockItems.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const available =
		allProducts?.items.filter((p) => p.stockStatus === "available").length ?? 0;
	const low =
		allProducts?.items.filter((p) => p.stockStatus === "low").length ?? 0;
	const outOfStock =
		allProducts?.items.filter((p) => p.stockStatus === "out_of_stock").length ??
		0;

	const statValues = [allProducts?.total ?? 0, available, low, outOfStock];

	return (
		<div className="space-y-6">
			<div>
				<h1 className="font-extrabold text-2xl text-[#1a0a0e]">
					Stock Management
				</h1>
				<p className="text-[#888] text-sm">
					Monitor and update jewellery stock levels
				</p>
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
				{summaryCards.map((s, i) => (
					<Card className="border-black/[0.07]" key={s.id}>
						<CardContent className="flex items-center gap-4 pt-5">
							<div
								className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.iconBg} text-white`}
							>
								{s.icon}
							</div>
							<div>
								<p className="text-[#888] text-xs">{s.label}</p>
								<p className={`font-extrabold text-2xl ${s.color}`}>
									{statValues[i]}
								</p>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			{/* Low Stock Alert Panel */}
			{(lowStockItems?.length ?? 0) > 0 && (
				<Card className="border-amber-200 bg-amber-50/50">
					<CardHeader className="pb-3">
						<CardTitle className="flex items-center gap-2 font-bold text-amber-800 text-sm">
							<AlertTriangle size={16} /> Low Stock Alerts (
							{lowStockItems?.length})
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
							{lowStockItems?.map((item) => (
								<div
									className="flex items-center justify-between rounded-lg border border-amber-100 bg-white px-3 py-2.5"
									key={item.id}
								>
									<div>
										<p className="font-semibold text-[#1a0a0e] text-sm">
											{item.name}
										</p>
										<p className="text-[#888] text-xs capitalize">
											{item.category}
										</p>
									</div>
									<div className="flex items-center gap-2">
										<Badge className={stockStatusBadge(item.stockStatus)}>
											{item.stockQty} left
										</Badge>
										<Button
											className="h-7 border-[#5c1f2e]/20 text-[#5c1f2e] text-xs"
											onClick={() => {
												setSelectedProductId(item.id);
												setSelectedProductName(item.name);
												setNewQty(String(item.stockQty));
												setShowUpdate(true);
											}}
											size="sm"
											variant="outline"
										>
											Update
										</Button>
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* All Stock Table */}
			<Card className="border-black/[0.07]">
				<CardHeader className="flex flex-row items-center justify-between pb-3">
					<CardTitle className="font-bold text-[#1a0a0e] text-base">
						All Stock ({allProducts?.total ?? 0})
					</CardTitle>
					<Select onValueChange={setCategoryFilter} value={categoryFilter}>
						<SelectTrigger className="w-40">
							<SelectValue placeholder="Category" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All Categories</SelectItem>
							{(
								[
									"gold",
									"silver",
									"diamond",
									"platinum",
									"gemstone",
									"other",
								] as Category[]
							).map((c) => (
								<SelectItem className="capitalize" key={c} value={c}>
									{c}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Product</TableHead>
								<TableHead>Category</TableHead>
								<TableHead>Karat</TableHead>
								<TableHead>Current Stock</TableHead>
								<TableHead>Threshold</TableHead>
								<TableHead>Status</TableHead>
								<TableHead className="text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoading &&
								["s1", "s2", "s3", "s4", "s5", "s6"].map((k) => (
									<TableRow key={k}>
										{["a", "b", "c", "d", "e", "f", "g"].map((j) => (
											<TableCell key={j}>
												<Skeleton className="h-4 w-full" />
											</TableCell>
										))}
									</TableRow>
								))}
							{!isLoading && allProducts?.items.length === 0 && (
								<TableRow>
									<TableCell
										className="py-12 text-center text-[#888] text-sm"
										colSpan={7}
									>
										No products found.
									</TableCell>
								</TableRow>
							)}
							{allProducts?.items.map((item) => (
								<TableRow key={item.id}>
									<TableCell className="font-semibold text-[#1a0a0e]">
										{item.name}
									</TableCell>
									<TableCell className="text-[#666] capitalize">
										{item.category}
									</TableCell>
									<TableCell className="text-[#666]">
										{item.karat?.toUpperCase() ?? "—"}
									</TableCell>
									<TableCell>
										<span
											className={`font-bold ${item.stockStatus === "out_of_stock" ? "text-red-600" : item.stockStatus === "low" ? "text-amber-600" : "text-green-600"}`}
										>
											{item.stockQty}
										</span>
									</TableCell>
									<TableCell className="text-[#888]">
										{item.lowStockThreshold}
									</TableCell>
									<TableCell>
										<Badge className={stockStatusBadge(item.stockStatus)}>
											{item.stockStatus.replace("_", " ")}
										</Badge>
									</TableCell>
									<TableCell className="text-right">
										<div className="flex items-center justify-end gap-1">
											<Button
												className="h-8 text-[#5c1f2e] text-xs"
												onClick={() => {
													setSelectedProductId(item.id);
													setSelectedProductName(item.name);
													setNewQty(String(item.stockQty));
													setShowUpdate(true);
												}}
												size="sm"
												variant="ghost"
											>
												<PackagePlus className="mr-1" size={14} /> Update
											</Button>
											<Button
												className="h-8 text-[#888] text-xs"
												onClick={() => {
													setSelectedProductId(item.id);
													setSelectedProductName(item.name);
													setShowLogs(true);
												}}
												size="sm"
												variant="ghost"
											>
												<History className="mr-1" size={14} /> Logs
											</Button>
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</CardContent>
			</Card>

			{/* Update Stock Dialog */}
			<Dialog onOpenChange={setShowUpdate} open={showUpdate}>
				<DialogContent className="max-w-sm">
					<DialogHeader>
						<DialogTitle>Update Stock</DialogTitle>
					</DialogHeader>
					<div className="space-y-4">
						<div className="rounded-lg bg-[#faf8f5] px-4 py-3">
							<p className="font-semibold text-[#1a0a0e] text-sm">
								{selectedProductName}
							</p>
						</div>
						<div className="space-y-1.5">
							<Label>New Quantity</Label>
							<Input
								min="0"
								onChange={(e) => setNewQty(e.target.value)}
								placeholder="Enter new stock quantity"
								type="number"
								value={newQty}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Reason for Change</Label>
							<Input
								onChange={(e) => setReason(e.target.value)}
								placeholder="e.g. New stock received, Returned items"
								value={reason}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button
							onClick={() => {
								setShowUpdate(false);
								setNewQty("");
								setReason("");
							}}
							variant="outline"
						>
							Cancel
						</Button>
						<Button
							className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
							disabled={stockUpdateMutation.isPending}
							onClick={() => {
								if (!selectedProductId || newQty === "") return;
								stockUpdateMutation.mutate({
									productId: selectedProductId,
									newQty: Number(newQty),
									reason: reason || undefined,
								});
							}}
						>
							{stockUpdateMutation.isPending ? "Updating..." : "Update Stock"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Stock Logs Dialog */}
			<Dialog onOpenChange={setShowLogs} open={showLogs}>
				<DialogContent className="max-w-2xl">
					<DialogHeader>
						<DialogTitle>Stock History — {selectedProductName}</DialogTitle>
					</DialogHeader>
					<div className="max-h-96 space-y-2 overflow-y-auto">
						{logs?.length === 0 && (
							<p className="py-8 text-center text-[#888] text-sm">
								No stock changes recorded yet.
							</p>
						)}
						{logs?.map((log) => (
							<div
								className="flex items-center justify-between rounded-lg bg-[#faf8f5] px-4 py-3"
								key={log.id}
							>
								<div>
									<div className="flex items-center gap-2">
										{log.changeQty > 0 ? (
											<TrendingUp className="text-green-600" size={14} />
										) : (
											<TrendingDown className="text-red-600" size={14} />
										)}
										<p className="font-semibold text-[#1a0a0e] text-sm">
											{log.previousQty} → {log.newQty}
											<span
												className={`ml-2 text-xs ${log.changeQty > 0 ? "text-green-600" : "text-red-600"}`}
											>
												({log.changeQty > 0 ? "+" : ""}
												{log.changeQty})
											</span>
										</p>
									</div>
									<p className="mt-0.5 text-[#888] text-xs">
										{log.reason ?? "No reason provided"}
									</p>
								</div>
								<p className="text-[#aaa] text-xs">
									{new Date(log.createdAt).toLocaleString("en-IN", {
										day: "numeric",
										month: "short",
										hour: "2-digit",
										minute: "2-digit",
									})}
								</p>
							</div>
						))}
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}
