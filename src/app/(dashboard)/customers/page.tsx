"use client";

import {
	Eye,
	MoreHorizontal,
	Pencil,
	Plus,
	Search,
	Trash2,
	Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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

export default function CustomersPage() {
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);
	const [showAdd, setShowAdd] = useState(false);
	const [showEdit, setShowEdit] = useState(false);
	const [showHistory, setShowHistory] = useState(false);
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [form, setForm] = useState({
		name: "",
		phone: "",
		email: "",
		address: "",
	});

	const utils = api.useUtils();

	const { data, isLoading } = api.customer.list.useQuery({
		search: search || undefined,
		page,
		limit: 15,
	});

	const { data: history } = api.customer.purchaseHistory.useQuery(
		selectedId
			? { customerId: selectedId, page: 1, limit: 10 }
			: { customerId: "", page: 1, limit: 10 },
		{ enabled: !!selectedId && showHistory },
	);

	const createMutation = api.customer.create.useMutation({
		onSuccess: () => {
			toast.success("Customer added");
			setShowAdd(false);
			setForm({ name: "", phone: "", email: "", address: "" });
			void utils.customer.list.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const updateMutation = api.customer.update.useMutation({
		onSuccess: () => {
			toast.success("Customer updated");
			setShowEdit(false);
			void utils.customer.list.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const deleteMutation = api.customer.delete.useMutation({
		onSuccess: () => {
			toast.success("Customer removed");
			void utils.customer.list.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const openEdit = (c: NonNullable<typeof data>["items"][number]) => {
		setSelectedId(c.id);
		setForm({
			name: c.name,
			phone: c.phone,
			email: c.email ?? "",
			address: c.address ?? "",
		});
		setShowEdit(true);
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-extrabold text-2xl text-[#1a0a0e]">Customers</h1>
					<p className="text-[#888] text-sm">
						Manage customer records and purchase history
					</p>
				</div>
				<Button
					className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
					onClick={() => setShowAdd(true)}
				>
					<Plus className="mr-2" size={16} /> Add Customer
				</Button>
			</div>

			{/* Stats */}
			<Card className="border-black/[0.07]">
				<CardContent className="flex items-center gap-4 pt-4">
					<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5c1f2e] text-white">
						<Users size={18} />
					</div>
					<div>
						<p className="text-[#888] text-xs">Total Customers</p>
						<p className="font-extrabold text-2xl text-[#5c1f2e]">
							{data?.total ?? 0}
						</p>
					</div>
				</CardContent>
			</Card>

			{/* Search */}
			<Card className="border-black/[0.07]">
				<CardContent className="pt-4">
					<div className="relative">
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
							placeholder="Search by name or phone..."
							value={search}
						/>
					</div>
				</CardContent>
			</Card>

			{/* Table */}
			<Card className="border-black/[0.07]">
				<CardHeader className="pb-0">
					<CardTitle className="font-bold text-[#1a0a0e] text-base">
						Customers ({data?.total ?? 0})
					</CardTitle>
				</CardHeader>
				<CardContent className="pt-4">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Name</TableHead>
								<TableHead>Phone</TableHead>
								<TableHead>Email</TableHead>
								<TableHead>Address</TableHead>
								<TableHead>Added</TableHead>
								<TableHead className="text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoading &&
								["c1", "c2", "c3", "c4", "c5"].map((k) => (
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
										No customers found. Add your first customer.
									</TableCell>
								</TableRow>
							)}
							{data?.items.map((c) => (
								<TableRow key={c.id}>
									<TableCell className="font-semibold text-[#1a0a0e]">
										{c.name}
									</TableCell>
									<TableCell>{c.phone}</TableCell>
									<TableCell className="text-[#666]">
										{c.email ?? "—"}
									</TableCell>
									<TableCell className="max-w-32 truncate text-[#666]">
										{c.address ?? "—"}
									</TableCell>
									<TableCell className="text-[#888] text-sm">
										{new Date(c.createdAt).toLocaleDateString("en-IN")}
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
														setSelectedId(c.id);
														setShowHistory(true);
													}}
												>
													<Eye className="mr-2" size={14} /> Purchase History
												</DropdownMenuItem>
												<DropdownMenuItem onClick={() => openEdit(c)}>
													<Pencil className="mr-2" size={14} /> Edit
												</DropdownMenuItem>
												<DropdownMenuItem
													className="text-red-600"
													onClick={() => {
														if (confirm("Remove this customer?"))
															deleteMutation.mutate({ id: c.id });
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

			{/* Add Dialog */}
			<Dialog onOpenChange={setShowAdd} open={showAdd}>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle>Add Customer</DialogTitle>
					</DialogHeader>
					<div className="space-y-3">
						<div className="space-y-1.5">
							<Label>Full Name *</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, name: e.target.value }))
								}
								placeholder="Priya Sharma"
								value={form.name}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Phone *</Label>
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
								placeholder="priya@email.com"
								type="email"
								value={form.email}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Address</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, address: e.target.value }))
								}
								placeholder="123 Main St, City"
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
									phone: form.phone,
									email: form.email || undefined,
									address: form.address || undefined,
								})
							}
						>
							{createMutation.isPending ? "Adding..." : "Add Customer"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Edit Dialog */}
			<Dialog onOpenChange={setShowEdit} open={showEdit}>
				<DialogContent className="max-w-md">
					<DialogHeader>
						<DialogTitle>Edit Customer</DialogTitle>
					</DialogHeader>
					<div className="space-y-3">
						<div className="space-y-1.5">
							<Label>Full Name</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, name: e.target.value }))
								}
								value={form.name}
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
								type="email"
								value={form.email}
							/>
						</div>
						<div className="space-y-1.5">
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
						<Button onClick={() => setShowEdit(false)} variant="outline">
							Cancel
						</Button>
						<Button
							className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
							disabled={updateMutation.isPending}
							onClick={() => {
								if (selectedId)
									updateMutation.mutate({
										id: selectedId,
										name: form.name,
										phone: form.phone,
										email: form.email || undefined,
										address: form.address || undefined,
									});
							}}
						>
							{updateMutation.isPending ? "Saving..." : "Save Changes"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Purchase History Dialog */}
			<Dialog onOpenChange={setShowHistory} open={showHistory}>
				<DialogContent className="max-w-2xl">
					<DialogHeader>
						<DialogTitle>Purchase History</DialogTitle>
					</DialogHeader>
					<div className="max-h-96 space-y-2 overflow-y-auto">
						{history?.items.length === 0 && (
							<p className="py-8 text-center text-[#888] text-sm">
								No purchases yet.
							</p>
						)}
						{history?.items.map((b) => (
							<div
								className="flex items-center justify-between rounded-lg bg-[#faf8f5] px-4 py-3"
								key={b.id}
							>
								<div>
									<p className="font-semibold text-[#1a0a0e] text-sm">
										{b.invoiceNumber}
									</p>
									<p className="text-[#888] text-xs">
										{new Date(b.createdAt).toLocaleDateString("en-IN")}
									</p>
								</div>
								<p className="font-bold text-[#5c1f2e]">
									₹{Number(b.totalAmount).toLocaleString("en-IN")}
								</p>
							</div>
						))}
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}
