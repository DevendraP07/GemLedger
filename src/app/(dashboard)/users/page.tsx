"use client";

import {
	MoreHorizontal,
	Search,
	ShieldCheck,
	Trash2,
	UserCheck,
	Users,
	UserX,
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

type Role = "admin" | "cashier" | "staff";
const roles: Role[] = ["admin", "cashier", "staff"];

const roleBadge = (role: string) => {
	if (role === "admin") return "bg-[#5c1f2e]/10 text-[#5c1f2e]";
	if (role === "cashier") return "bg-amber-100 text-amber-700";
	return "bg-blue-100 text-blue-700";
};

const statCards = [
	{
		id: "total",
		label: "Total Users",
		iconBg: "bg-[#5c1f2e]",
		color: "text-[#5c1f2e]",
	},
	{
		id: "admins",
		label: "Admins",
		iconBg: "bg-amber-600",
		color: "text-amber-700",
	},
	{
		id: "staff",
		label: "Cashiers & Staff",
		iconBg: "bg-blue-600",
		color: "text-blue-700",
	},
];

export default function UsersPage() {
	const [search, setSearch] = useState("");
	const [roleFilter, setRoleFilter] = useState("all");
	const [page, setPage] = useState(1);
	const [showRoleDialog, setShowRoleDialog] = useState(false);
	const [selectedUser, setSelectedUser] = useState<{
		id: string;
		name: string;
		role: string;
	} | null>(null);
	const [newRole, setNewRole] = useState<Role>("cashier");

	const utils = api.useUtils();

	const { data, isLoading } = api.users.list.useQuery({
		search: search || undefined,
		role: roleFilter !== "all" ? (roleFilter as Role) : undefined,
		page,
		limit: 15,
	});

	const updateRoleMutation = api.users.updateRole.useMutation({
		onSuccess: () => {
			toast.success("Role updated successfully");
			setShowRoleDialog(false);
			void utils.users.list.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const toggleActiveMutation = api.users.toggleActive.useMutation({
		onSuccess: (_, vars) => {
			toast.success(vars.isActive ? "User activated" : "User deactivated");
			void utils.users.list.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const deleteMutation = api.users.delete.useMutation({
		onSuccess: () => {
			toast.success("User removed");
			void utils.users.list.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const statValues = [
		data?.total ?? 0,
		data?.items.filter((u) => u.role === "admin").length ?? 0,
		data?.items.filter((u) => u.role !== "admin").length ?? 0,
	];

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-extrabold text-2xl text-[#1a0a0e]">
						User Management
					</h1>
					<p className="text-[#888] text-sm">
						Manage staff accounts and access levels
					</p>
				</div>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				{statCards.map((s, i) => (
					<Card className="border-black/[0.07]" key={s.id}>
						<CardContent className="flex items-center gap-4 pt-5">
							<div
								className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.iconBg} text-white`}
							>
								<Users size={18} />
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
							placeholder="Search by name or email..."
							value={search}
						/>
					</div>
					<Select
						onValueChange={(v) => {
							setRoleFilter(v);
							setPage(1);
						}}
						value={roleFilter}
					>
						<SelectTrigger className="w-36">
							<SelectValue placeholder="Role" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All Roles</SelectItem>
							{roles.map((r) => (
								<SelectItem className="capitalize" key={r} value={r}>
									{r}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</CardContent>
			</Card>

			{/* Table */}
			<Card className="border-black/[0.07]">
				<CardHeader className="pb-0">
					<CardTitle className="font-bold text-[#1a0a0e] text-base">
						Users ({data?.total ?? 0})
					</CardTitle>
				</CardHeader>
				<CardContent className="pt-4">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Name</TableHead>
								<TableHead>Email</TableHead>
								<TableHead>Phone</TableHead>
								<TableHead>Role</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Joined</TableHead>
								<TableHead className="text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoading &&
								["u1", "u2", "u3", "u4", "u5"].map((k) => (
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
										No users found.
									</TableCell>
								</TableRow>
							)}
							{data?.items.map((u) => (
								<TableRow key={u.id}>
									<TableCell className="font-semibold text-[#1a0a0e]">
										{u.name}
									</TableCell>
									<TableCell className="text-[#666]">{u.email}</TableCell>
									<TableCell className="text-[#666]">
										{u.phone ?? "—"}
									</TableCell>
									<TableCell>
										<Badge className={roleBadge(u.role)}>{u.role}</Badge>
									</TableCell>
									<TableCell>
										<Badge
											className={
												u.isActive
													? "bg-green-100 text-green-700"
													: "bg-gray-100 text-gray-500"
											}
										>
											{u.isActive ? "Active" : "Inactive"}
										</Badge>
									</TableCell>
									<TableCell className="text-[#888] text-sm">
										{new Date(u.createdAt).toLocaleDateString("en-IN")}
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
														setSelectedUser({
															id: u.id,
															name: u.name,
															role: u.role,
														});
														setNewRole(u.role as Role);
														setShowRoleDialog(true);
													}}
												>
													<ShieldCheck className="mr-2" size={14} /> Change Role
												</DropdownMenuItem>
												<DropdownMenuItem
													onClick={() =>
														toggleActiveMutation.mutate({
															id: u.id,
															isActive: !u.isActive,
														})
													}
												>
													{u.isActive ? (
														<>
															<UserX className="mr-2" size={14} /> Deactivate
														</>
													) : (
														<>
															<UserCheck className="mr-2" size={14} /> Activate
														</>
													)}
												</DropdownMenuItem>
												<DropdownMenuItem
													className="text-red-600"
													onClick={() => {
														if (
															confirm(
																`Remove ${u.name}? This cannot be undone.`,
															)
														) {
															deleteMutation.mutate({ id: u.id });
														}
													}}
												>
													<Trash2 className="mr-2" size={14} /> Delete User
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

			{/* Change Role Dialog */}
			<Dialog onOpenChange={setShowRoleDialog} open={showRoleDialog}>
				<DialogContent className="max-w-sm">
					<DialogHeader>
						<DialogTitle>Change Role</DialogTitle>
					</DialogHeader>
					<div className="space-y-4">
						<p className="text-[#666] text-sm">
							Changing role for{" "}
							<span className="font-semibold text-[#1a0a0e]">
								{selectedUser?.name}
							</span>
						</p>
						<div className="space-y-1.5">
							<Label>New Role</Label>
							<Select
								onValueChange={(v) => setNewRole(v as Role)}
								value={newRole}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{roles.map((r) => (
										<SelectItem className="capitalize" key={r} value={r}>
											{r}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="rounded-lg bg-amber-50 p-3 text-amber-700 text-xs">
							<strong>Note:</strong> Admin has full access. Cashier can bill and
							manage customers. Staff has view-only access.
						</div>
					</div>
					<DialogFooter>
						<Button onClick={() => setShowRoleDialog(false)} variant="outline">
							Cancel
						</Button>
						<Button
							className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
							disabled={updateRoleMutation.isPending}
							onClick={() => {
								if (selectedUser)
									updateRoleMutation.mutate({
										id: selectedUser.id,
										role: newRole,
									});
							}}
						>
							{updateRoleMutation.isPending ? "Updating..." : "Update Role"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
