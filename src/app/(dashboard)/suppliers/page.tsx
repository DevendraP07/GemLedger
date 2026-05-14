"use client";

import {
	MoreHorizontal,
	Pencil,
	Plus,
	Search,
	ShoppingCart,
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

interface SupplierForm {
	name: string;
	contactName: string;
	phone: string;
	email: string;
	address: string;
	gstNumber: string;
}

interface PoItem {
	id: string;
	productName: string;
	quantity: number;
	unitPrice: string;
	totalPrice: string;
}

const defaultSupplierForm = (): SupplierForm => ({
	name: "",
	contactName: "",
	phone: "",
	email: "",
	address: "",
	gstNumber: "",
});

const newPoItem = (): PoItem => ({
	id: crypto.randomUUID(),
	productName: "",
	quantity: 1,
	unitPrice: "",
	totalPrice: "",
});

export default function SuppliersPage() {
	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] = useState("all");
	const [page, setPage] = useState(1);
	const [showAdd, setShowAdd] = useState(false);
	const [showEdit, setShowEdit] = useState(false);
	const [showPO, setShowPO] = useState(false);
	const [selectedId, setSelectedId] = useState("");
	const [form, setForm] = useState<SupplierForm>(defaultSupplierForm());
	const [poForm, setPoForm] = useState({
		expectedDate: "",
		notes: "",
		items: [newPoItem()],
	});

	const utils = api.useUtils();

	const { data, isLoading } = api.supplier.list.useQuery({
		search: search || undefined,
		status:
			statusFilter !== "all"
				? (statusFilter as "active" | "inactive")
				: undefined,
		page,
		limit: 15,
	});

	const { data: poData } = api.supplier.listPurchaseOrders.useQuery(
		{ supplierId: selectedId, page: 1, limit: 10 },
		{ enabled: !!selectedId && showPO },
	);

	const createMutation = api.supplier.create.useMutation({
		onSuccess: () => {
			toast.success("Supplier added");
			setShowAdd(false);
			setForm(defaultSupplierForm());
			void utils.supplier.list.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const updateMutation = api.supplier.update.useMutation({
		onSuccess: () => {
			toast.success("Supplier updated");
			setShowEdit(false);
			void utils.supplier.list.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const deleteMutation = api.supplier.delete.useMutation({
		onSuccess: () => {
			toast.success("Supplier removed");
			void utils.supplier.list.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const createPOMutation = api.supplier.createPurchaseOrder.useMutation({
		onSuccess: (d) => {
			toast.success(`PO ${d.poNumber} created`);
			setPoForm({ expectedDate: "", notes: "", items: [newPoItem()] });
			void utils.supplier.listPurchaseOrders.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const openEdit = (s: NonNullable<typeof data>["items"][number]) => {
		setSelectedId(s.id);
		setForm({
			name: s.name,
			contactName: s.contactName ?? "",
			phone: s.phone ?? "",
			email: s.email ?? "",
			address: s.address ?? "",
			gstNumber: s.gstNumber ?? "",
		});
		setShowEdit(true);
	};

	const addPoItem = () =>
		setPoForm((p) => ({ ...p, items: [...p.items, newPoItem()] }));

	const updatePoItem = (
		id: string,
		key: keyof PoItem,
		val: string | number,
	) => {
		setPoForm((p) => {
			const items = p.items.map((item) => {
				if (item.id !== id) return item;
				const updated = { ...item, [key]: val };
				if (key === "quantity" || key === "unitPrice") {
					const q = key === "quantity" ? Number(val) : Number(item.quantity);
					const u = key === "unitPrice" ? String(val) : item.unitPrice;
					updated.totalPrice = (q * Number(u)).toFixed(2);
				}
				return updated;
			});
			return { ...p, items };
		});
	};

	const poTotal = poForm.items.reduce(
		(sum, i) => sum + (Number(i.totalPrice) || 0),
		0,
	);

	const handleCreatePO = () => {
		if (!selectedId) return;
		createPOMutation.mutate({
			supplierId: selectedId,
			expectedDate: poForm.expectedDate || undefined,
			notes: poForm.notes || undefined,
			items: poForm.items.map((i) => ({
				productName: i.productName,
				quantity: Number(i.quantity),
				unitPrice: i.unitPrice,
				totalPrice: i.totalPrice,
			})),
			totalAmount: poTotal.toFixed(2),
		});
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-extrabold text-2xl text-[#1a0a0e]">Suppliers</h1>
					<p className="text-[#888] text-sm">
						Manage suppliers and purchase orders
					</p>
				</div>
				<Button
					className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
					onClick={() => setShowAdd(true)}
				>
					<Plus className="mr-2" size={16} /> Add Supplier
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
							placeholder="Search suppliers..."
							value={search}
						/>
					</div>
					<Select
						onValueChange={(v) => {
							setStatusFilter(v);
							setPage(1);
						}}
						value={statusFilter}
					>
						<SelectTrigger className="w-36">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All Status</SelectItem>
							<SelectItem value="active">Active</SelectItem>
							<SelectItem value="inactive">Inactive</SelectItem>
						</SelectContent>
					</Select>
				</CardContent>
			</Card>

			{/* Table */}
			<Card className="border-black/[0.07]">
				<CardHeader className="pb-0">
					<CardTitle className="font-bold text-[#1a0a0e] text-base">
						Suppliers ({data?.total ?? 0})
					</CardTitle>
				</CardHeader>
				<CardContent className="pt-4">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Supplier</TableHead>
								<TableHead>Contact</TableHead>
								<TableHead>Phone</TableHead>
								<TableHead>GST No.</TableHead>
								<TableHead>Status</TableHead>
								<TableHead className="text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoading &&
								["s1", "s2", "s3", "s4", "s5"].map((k) => (
									<TableRow key={k}>
										{["a", "b", "c", "d", "e", "f"].map((j) => (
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
										colSpan={6}
									>
										No suppliers found.
									</TableCell>
								</TableRow>
							)}
							{data?.items.map((s) => (
								<TableRow key={s.id}>
									<TableCell>
										<p className="font-semibold text-[#1a0a0e]">{s.name}</p>
										<p className="text-[#888] text-xs">{s.email ?? ""}</p>
									</TableCell>
									<TableCell className="text-[#666]">
										{s.contactName ?? "—"}
									</TableCell>
									<TableCell className="text-[#666]">
										{s.phone ?? "—"}
									</TableCell>
									<TableCell className="text-[#666]">
										{s.gstNumber ?? "—"}
									</TableCell>
									<TableCell>
										<Badge
											className={
												s.status === "active"
													? "bg-green-100 text-green-700"
													: "bg-gray-100 text-gray-600"
											}
										>
											{s.status}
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
												<DropdownMenuItem
													onClick={() => {
														setSelectedId(s.id);
														setShowPO(true);
													}}
												>
													<ShoppingCart className="mr-2" size={14} /> Purchase
													Orders
												</DropdownMenuItem>
												<DropdownMenuItem onClick={() => openEdit(s)}>
													<Pencil className="mr-2" size={14} /> Edit
												</DropdownMenuItem>
												<DropdownMenuItem
													className="text-red-600"
													onClick={() => {
														if (confirm("Remove supplier?"))
															deleteMutation.mutate({ id: s.id });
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
				</CardContent>
			</Card>

			{/* Add Dialog */}
			<Dialog onOpenChange={setShowAdd} open={showAdd}>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle>Add Supplier</DialogTitle>
					</DialogHeader>
					<div className="grid grid-cols-2 gap-3">
						<div className="col-span-2 space-y-1.5">
							<Label>Supplier Name *</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, name: e.target.value }))
								}
								placeholder="Sunrise Jewels"
								value={form.name}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Contact Person</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, contactName: e.target.value }))
								}
								placeholder="Rajesh Kumar"
								value={form.contactName}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Phone</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, phone: e.target.value }))
								}
								placeholder="98765 43210"
								value={form.phone}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Email</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, email: e.target.value }))
								}
								type="email"
								value={form.email}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>GST Number</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, gstNumber: e.target.value }))
								}
								placeholder="27AAPFU0939F1ZV"
								value={form.gstNumber}
							/>
						</div>
						<div className="col-span-2 space-y-1.5">
							<Label>Address</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, address: e.target.value }))
								}
								value={form.address}
							/>
						</div>
					</div>
					<DialogFooter>
						<Button onClick={() => setShowAdd(false)} variant="outline">
							Cancel
						</Button>
						<Button
							className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
							disabled={createMutation.isPending}
							onClick={() =>
								createMutation.mutate({
									name: form.name,
									contactName: form.contactName || undefined,
									phone: form.phone || undefined,
									email: form.email || undefined,
									address: form.address || undefined,
									gstNumber: form.gstNumber || undefined,
								})
							}
						>
							{createMutation.isPending ? "Adding..." : "Add Supplier"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Edit Dialog */}
			<Dialog onOpenChange={setShowEdit} open={showEdit}>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle>Edit Supplier</DialogTitle>
					</DialogHeader>
					<div className="grid grid-cols-2 gap-3">
						<div className="col-span-2 space-y-1.5">
							<Label>Name</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, name: e.target.value }))
								}
								value={form.name}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Contact</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, contactName: e.target.value }))
								}
								value={form.contactName}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Phone</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, phone: e.target.value }))
								}
								value={form.phone}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Email</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, email: e.target.value }))
								}
								value={form.email}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>GST</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, gstNumber: e.target.value }))
								}
								value={form.gstNumber}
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
							onClick={() => {
								if (!selectedId) return;
								updateMutation.mutate({ id: selectedId, ...form });
							}}
						>
							{updateMutation.isPending ? "Saving..." : "Save Changes"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Purchase Orders Dialog */}
			<Dialog onOpenChange={setShowPO} open={showPO}>
				<DialogContent className="max-w-3xl">
					<DialogHeader>
						<DialogTitle>Purchase Orders</DialogTitle>
					</DialogHeader>

					{/* PO Form */}
					<div className="space-y-3 rounded-lg border bg-[#faf8f5] p-4">
						<p className="font-semibold text-[#1a0a0e] text-sm">
							Create New Purchase Order
						</p>
						<div className="grid grid-cols-2 gap-3">
							<div className="space-y-1.5">
								<Label className="text-xs">Expected Date</Label>
								<Input
									onChange={(e) =>
										setPoForm((p) => ({ ...p, expectedDate: e.target.value }))
									}
									type="date"
									value={poForm.expectedDate}
								/>
							</div>
							<div className="space-y-1.5">
								<Label className="text-xs">Notes</Label>
								<Input
									onChange={(e) =>
										setPoForm((p) => ({ ...p, notes: e.target.value }))
									}
									placeholder="Optional"
									value={poForm.notes}
								/>
							</div>
						</div>

						{poForm.items.map((item) => (
							<div className="grid grid-cols-4 gap-2" key={item.id}>
								<div className="col-span-2">
									<Input
										onChange={(e) =>
											updatePoItem(item.id, "productName", e.target.value)
										}
										placeholder="Product name"
										value={item.productName}
									/>
								</div>
								<Input
									min="1"
									onChange={(e) =>
										updatePoItem(item.id, "quantity", Number(e.target.value))
									}
									placeholder="Qty"
									type="number"
									value={item.quantity}
								/>
								<Input
									onChange={(e) =>
										updatePoItem(item.id, "unitPrice", e.target.value)
									}
									placeholder="Unit price"
									type="number"
									value={item.unitPrice}
								/>
							</div>
						))}

						<div className="flex items-center justify-between">
							<Button onClick={addPoItem} size="sm" variant="outline">
								<Plus className="mr-1" size={13} /> Add Item
							</Button>
							<p className="font-bold text-[#5c1f2e] text-sm">
								Total: ₹
								{poTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
							</p>
						</div>
						<Button
							className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
							disabled={createPOMutation.isPending}
							onClick={handleCreatePO}
							size="sm"
						>
							{createPOMutation.isPending ? "Creating..." : "Create PO"}
						</Button>
					</div>

					{/* PO List */}
					<div className="mt-2 max-h-52 space-y-2 overflow-y-auto">
						{poData?.items.map((po) => (
							<div
								className="flex items-center justify-between rounded-lg bg-[#faf8f5] px-4 py-3"
								key={po.id}
							>
								<div>
									<p className="font-semibold text-[#1a0a0e] text-sm">
										{po.poNumber}
									</p>
									<p className="text-[#888] text-xs">
										{new Date(po.createdAt).toLocaleDateString("en-IN")}
									</p>
								</div>
								<div className="flex items-center gap-3">
									<p className="font-bold text-[#5c1f2e]">
										₹{Number(po.totalAmount).toLocaleString("en-IN")}
									</p>
									<Badge
										className={
											po.status === "received"
												? "bg-green-100 text-green-700"
												: po.status === "cancelled"
													? "bg-red-100 text-red-700"
													: "bg-yellow-100 text-yellow-700"
										}
									>
										{po.status}
									</Badge>
								</div>
							</div>
						))}
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}
