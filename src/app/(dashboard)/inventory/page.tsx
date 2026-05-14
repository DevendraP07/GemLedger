"use client";

import {
	MoreHorizontal,
	PackagePlus,
	Pencil,
	Plus,
	Search,
	Trash2,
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
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

const categories = [
	"gold",
	"silver",
	"diamond",
	"platinum",
	"gemstone",
	"other",
] as const;
const karats = ["24k", "22k", "18k"] as const;
const stockStatuses = ["available", "low", "out_of_stock"] as const;

export default function InventoryPage() {
	const [search, setSearch] = useState("");
	const [category, setCategory] = useState<string>("all");
	const [stockStatus, setStockStatus] = useState<string>("all");
	const [page, setPage] = useState(1);
	const [showAdd, setShowAdd] = useState(false);
	const [showEdit, setShowEdit] = useState(false);
	const [showStockUpdate, setShowStockUpdate] = useState(false);
	const [selected, setSelected] = useState<string | null>(null);
	const [newQty, setNewQty] = useState("");
	const [stockReason, setStockReason] = useState("");

	const [form, setForm] = useState({
		name: "",
		description: "",
		category: "gold" as (typeof categories)[number],
		karat: "" as (typeof karats)[number] | "",
		weightGrams: "",
		makingCharges: "0",
		basePrice: "",
		stockQty: 0,
		lowStockThreshold: 5,
		hsnCode: "",
	});

	const utils = api.useUtils();

	const { data, isLoading } = api.inventory.list.useQuery({
		search: search || undefined,
		category:
			category !== "all"
				? (category as (typeof categories)[number])
				: undefined,
		stockStatus:
			stockStatus !== "all"
				? (stockStatus as (typeof stockStatuses)[number])
				: undefined,
		page,
		limit: 15,
	});

	const createMutation = api.inventory.create.useMutation({
		onSuccess: () => {
			toast.success("Product added successfully");
			setShowAdd(false);
			resetForm();
			void utils.inventory.list.invalidate();
			void utils.inventory.lowStockItems.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const updateMutation = api.inventory.update.useMutation({
		onSuccess: () => {
			toast.success("Product updated");
			setShowEdit(false);
			void utils.inventory.list.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const deleteMutation = api.inventory.delete.useMutation({
		onSuccess: () => {
			toast.success("Product removed");
			void utils.inventory.list.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const stockUpdateMutation = api.inventory.updateStock.useMutation({
		onSuccess: () => {
			toast.success("Stock updated");
			setShowStockUpdate(false);
			setNewQty("");
			setStockReason("");
			void utils.inventory.list.invalidate();
			void utils.inventory.lowStockItems.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const resetForm = () =>
		setForm({
			name: "",
			description: "",
			category: "gold",
			karat: "",
			weightGrams: "",
			makingCharges: "0",
			basePrice: "",
			stockQty: 0,
			lowStockThreshold: 5,
			hsnCode: "",
		});

	const handleCreate = () => {
		if (!form.name || !form.weightGrams) {
			toast.error("Name and weight are required");
			return;
		}
		createMutation.mutate({
			...form,
			karat: form.karat || undefined,
			basePrice: form.basePrice || undefined,
			hsnCode: form.hsnCode || undefined,
			description: form.description || undefined,
		});
	};

	const openEdit = (item: NonNullable<typeof data>["items"][number]) => {
		setSelected(item.id);
		setForm({
			name: item.name,
			description: item.description ?? "",
			category: item.category,
			karat: item.karat ?? "",
			weightGrams: item.weightGrams,
			makingCharges: item.makingCharges,
			basePrice: item.basePrice ?? "",
			stockQty: item.stockQty,
			lowStockThreshold: item.lowStockThreshold,
			hsnCode: item.hsnCode ?? "",
		});
		setShowEdit(true);
	};

	const handleUpdate = () => {
		if (!selected) return;
		updateMutation.mutate({
			id: selected,
			name: form.name,
			description: form.description || undefined,
			category: form.category,
			karat: form.karat || undefined,
			weightGrams: form.weightGrams,
			makingCharges: form.makingCharges,
			basePrice: form.basePrice || undefined,
			lowStockThreshold: form.lowStockThreshold,
			hsnCode: form.hsnCode || undefined,
		});
	};

	const stockStatusBadge = (status: string) => {
		if (status === "available") return "bg-green-100 text-green-700";
		if (status === "low") return "bg-amber-100 text-amber-700";
		return "bg-red-100 text-red-700";
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-extrabold text-2xl text-[#1a0a0e]">Inventory</h1>
					<p className="text-[#888] text-sm">
						Manage all jewellery items and stock
					</p>
				</div>
				<Button
					className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
					onClick={() => setShowAdd(true)}
				>
					<Plus className="mr-2" size={16} /> Add Product
				</Button>
			</div>

			{/* Filters */}
			<Card className="border-black/[0.07]">
				<CardContent className="flex flex-wrap items-center gap-3 pt-4">
					<div className="relative min-w-48 flex-1">
						<Search
							className="absolute top-1/2 left-3 -translate-y-1/2 text-[#aaa]"
							size={15}
						/>
						<Input
							className="pl-9"
							onChange={(e) => {
								setSearch(e.target.value);
								setPage(1);
							}}
							placeholder="Search products..."
							value={search}
						/>
					</div>
					<Select
						onValueChange={(v) => {
							setCategory(v);
							setPage(1);
						}}
						value={category}
					>
						<SelectTrigger className="w-40">
							<SelectValue placeholder="Category" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All Categories</SelectItem>
							{categories.map((c) => (
								<SelectItem className="capitalize" key={c} value={c}>
									{c}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<Select
						onValueChange={(v) => {
							setStockStatus(v);
							setPage(1);
						}}
						value={stockStatus}
					>
						<SelectTrigger className="w-40">
							<SelectValue placeholder="Stock Status" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All Status</SelectItem>
							<SelectItem value="available">Available</SelectItem>
							<SelectItem value="low">Low Stock</SelectItem>
							<SelectItem value="out_of_stock">Out of Stock</SelectItem>
						</SelectContent>
					</Select>
				</CardContent>
			</Card>

			{/* Table */}
			<Card className="border-black/[0.07]">
				<CardHeader className="pb-0">
					<CardTitle className="font-bold text-[#1a0a0e] text-base">
						Products ({data?.total ?? 0})
					</CardTitle>
				</CardHeader>
				<CardContent className="pt-4">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Product</TableHead>
								<TableHead>Category</TableHead>
								<TableHead>Weight</TableHead>
								<TableHead>Making Charges</TableHead>
								<TableHead>Stock</TableHead>
								<TableHead>Status</TableHead>
								<TableHead className="text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoading &&
								["i1", "i2", "i3", "i4", "i5", "i6"].map((k) => (
									<TableRow key={k}>
										{["a", "b", "c", "d", "e", "f", "g"].map((j) => (
											<TableCell key={j}>
												<Skeleton className="h-4 w-full" />
											</TableCell>
										))}
									</TableRow>
								))}
							{!isLoading && data?.items.length === 0 && (
								<TableRow>
									<TableCell
										className="py-12 text-center text-[#888] text-sm"
										colSpan={7}
									>
										No products found. Add your first product.
									</TableCell>
								</TableRow>
							)}
							{data?.items.map((item) => (
								<TableRow key={item.id}>
									<TableCell>
										<p className="font-semibold text-[#1a0a0e]">{item.name}</p>
										{item.karat && (
											<p className="text-[#888] text-xs">
												{item.karat.toUpperCase()}
											</p>
										)}
									</TableCell>
									<TableCell className="capitalize">{item.category}</TableCell>
									<TableCell>{item.weightGrams}g</TableCell>
									<TableCell>
										₹{Number(item.makingCharges).toLocaleString("en-IN")}
									</TableCell>
									<TableCell>{item.stockQty}</TableCell>
									<TableCell>
										<Badge className={stockStatusBadge(item.stockStatus)}>
											{item.stockStatus.replace("_", " ")}
										</Badge>
									</TableCell>
									<TableCell className="text-right">
										<DropdownMenu>
											<DropdownMenuTrigger asChild>
												<Button className="h-8 w-8" size="icon" variant="ghost">
													<MoreHorizontal size={16} />
												</Button>
											</DropdownMenuTrigger>
											<DropdownMenuContent align="end">
												<DropdownMenuItem onClick={() => openEdit(item)}>
													<Pencil className="mr-2" size={14} /> Edit
												</DropdownMenuItem>
												<DropdownMenuItem
													onClick={() => {
														setSelected(item.id);
														setNewQty(String(item.stockQty));
														setShowStockUpdate(true);
													}}
												>
													<PackagePlus className="mr-2" size={14} /> Update
													Stock
												</DropdownMenuItem>
												<DropdownMenuItem
													className="text-red-600"
													onClick={() => {
														if (confirm("Remove this product?"))
															deleteMutation.mutate({ id: item.id });
													}}
												>
													<Trash2 className="mr-2" size={14} /> Delete
												</DropdownMenuItem>
											</DropdownMenuContent>
										</DropdownMenu>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>

					{/* Pagination */}
					{(data?.total ?? 0) > 15 && (
						<div className="mt-4 flex items-center justify-between text-[#888] text-sm">
							<p>
								Showing {(page - 1) * 15 + 1}–
								{Math.min(page * 15, data?.total ?? 0)} of {data?.total}
							</p>
							<div className="flex gap-2">
								<Button
									disabled={page === 1}
									onClick={() => setPage((p) => p - 1)}
									size="sm"
									variant="outline"
								>
									Previous
								</Button>
								<Button
									disabled={page * 15 >= (data?.total ?? 0)}
									onClick={() => setPage((p) => p + 1)}
									size="sm"
									variant="outline"
								>
									Next
								</Button>
							</div>
						</div>
					)}
				</CardContent>
			</Card>

			{/* Add Product Dialog */}
			<Dialog onOpenChange={setShowAdd} open={showAdd}>
				<DialogContent className="max-w-lg">
					<DialogHeader>
						<DialogTitle>Add New Product</DialogTitle>
					</DialogHeader>
					<div className="grid grid-cols-2 gap-4">
						<div className="col-span-2 space-y-1.5">
							<Label>Product Name *</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, name: e.target.value }))
								}
								placeholder="22K Gold Necklace"
								value={form.name}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Category *</Label>
							<Select
								onValueChange={(v) =>
									setForm((p) => ({
										...p,
										category: v as (typeof categories)[number],
									}))
								}
								value={form.category}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{categories.map((c) => (
										<SelectItem className="capitalize" key={c} value={c}>
											{c}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-1.5">
							<Label>Karat</Label>
							<Select
								onValueChange={(v) =>
									setForm((p) => ({
										...p,
										karat: v as (typeof karats)[number],
									}))
								}
								value={form.karat}
							>
								<SelectTrigger>
									<SelectValue placeholder="Select karat" />
								</SelectTrigger>
								<SelectContent>
									{karats.map((k) => (
										<SelectItem key={k} value={k}>
											{k.toUpperCase()}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-1.5">
							<Label>Weight (grams) *</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, weightGrams: e.target.value }))
								}
								placeholder="5.500"
								step="0.001"
								type="number"
								value={form.weightGrams}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Making Charges (₹)</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, makingCharges: e.target.value }))
								}
								placeholder="500"
								type="number"
								value={form.makingCharges}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Stock Quantity</Label>
							<Input
								min="0"
								onChange={(e) =>
									setForm((p) => ({ ...p, stockQty: Number(e.target.value) }))
								}
								type="number"
								value={form.stockQty}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Low Stock Threshold</Label>
							<Input
								min="0"
								onChange={(e) =>
									setForm((p) => ({
										...p,
										lowStockThreshold: Number(e.target.value),
									}))
								}
								type="number"
								value={form.lowStockThreshold}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>HSN Code</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, hsnCode: e.target.value }))
								}
								placeholder="7113"
								value={form.hsnCode}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Base Price (₹)</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, basePrice: e.target.value }))
								}
								placeholder="Auto-calculated"
								type="number"
								value={form.basePrice}
							/>
						</div>
						<div className="col-span-2 space-y-1.5">
							<Label>Description</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, description: e.target.value }))
								}
								placeholder="Optional description"
								value={form.description}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button
							onClick={() => {
								setShowAdd(false);
								resetForm();
							}}
							variant="outline"
						>
							Cancel
						</Button>
						<Button
							className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
							disabled={createMutation.isPending}
							onClick={handleCreate}
						>
							{createMutation.isPending ? "Adding..." : "Add Product"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Edit Product Dialog */}
			<Dialog onOpenChange={setShowEdit} open={showEdit}>
				<DialogContent className="max-w-lg">
					<DialogHeader>
						<DialogTitle>Edit Product</DialogTitle>
					</DialogHeader>
					<div className="grid grid-cols-2 gap-4">
						<div className="col-span-2 space-y-1.5">
							<Label>Product Name</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, name: e.target.value }))
								}
								value={form.name}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Category</Label>
							<Select
								onValueChange={(v) =>
									setForm((p) => ({
										...p,
										category: v as (typeof categories)[number],
									}))
								}
								value={form.category}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{categories.map((c) => (
										<SelectItem className="capitalize" key={c} value={c}>
											{c}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-1.5">
							<Label>Karat</Label>
							<Select
								onValueChange={(v) =>
									setForm((p) => ({
										...p,
										karat: v as (typeof karats)[number],
									}))
								}
								value={form.karat}
							>
								<SelectTrigger>
									<SelectValue placeholder="Select karat" />
								</SelectTrigger>
								<SelectContent>
									{karats.map((k) => (
										<SelectItem key={k} value={k}>
											{k.toUpperCase()}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="space-y-1.5">
							<Label>Weight (grams)</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, weightGrams: e.target.value }))
								}
								step="0.001"
								type="number"
								value={form.weightGrams}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Making Charges (₹)</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, makingCharges: e.target.value }))
								}
								type="number"
								value={form.makingCharges}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Low Stock Threshold</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({
										...p,
										lowStockThreshold: Number(e.target.value),
									}))
								}
								type="number"
								value={form.lowStockThreshold}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>HSN Code</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, hsnCode: e.target.value }))
								}
								value={form.hsnCode}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button onClick={() => setShowEdit(false)} variant="outline">
							Cancel
						</Button>
						<Button
							className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
							disabled={updateMutation.isPending}
							onClick={handleUpdate}
						>
							{updateMutation.isPending ? "Saving..." : "Save Changes"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Stock Update Dialog */}
			<Dialog onOpenChange={setShowStockUpdate} open={showStockUpdate}>
				<DialogContent className="max-w-sm">
					<DialogHeader>
						<DialogTitle>Update Stock Quantity</DialogTitle>
					</DialogHeader>
					<div className="space-y-4">
						<div className="space-y-1.5">
							<Label>New Quantity</Label>
							<Input
								min="0"
								onChange={(e) => setNewQty(e.target.value)}
								type="number"
								value={newQty}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Reason</Label>
							<Input
								onChange={(e) => setStockReason(e.target.value)}
								placeholder="e.g. New stock received"
								value={stockReason}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button onClick={() => setShowStockUpdate(false)} variant="outline">
							Cancel
						</Button>
						<Button
							className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
							disabled={stockUpdateMutation.isPending}
							onClick={() => {
								if (!selected || newQty === "") return;
								stockUpdateMutation.mutate({
									productId: selected,
									newQty: Number(newQty),
									reason: stockReason || undefined,
								});
							}}
						>
							{stockUpdateMutation.isPending ? "Updating..." : "Update Stock"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
