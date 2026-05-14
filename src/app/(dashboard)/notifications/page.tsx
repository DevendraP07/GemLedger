"use client";

import {
	Bell,
	BellOff,
	CheckCheck,
	Package,
	Receipt,
	Settings,
	Tag,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const typeIcon = (type: string) => {
	if (type === "billing")
		return <Receipt className="text-[#5c1f2e]" size={16} />;
	if (type === "stock") return <Package className="text-amber-600" size={16} />;
	if (type === "offer") return <Tag className="text-purple-600" size={16} />;
	return <Settings className="text-blue-600" size={16} />;
};

const typeBadgeColor = (type: string) => {
	if (type === "billing") return "bg-rose-100 text-rose-700";
	if (type === "stock") return "bg-amber-100 text-amber-700";
	if (type === "offer") return "bg-purple-100 text-purple-700";
	return "bg-blue-100 text-blue-700";
};

export default function NotificationsPage() {
	const [unreadOnly, setUnreadOnly] = useState(false);
	const [typeFilter, setTypeFilter] = useState("all");
	const [page, setPage] = useState(1);

	const utils = api.useUtils();

	const { data, isLoading } = api.notification.list.useQuery({
		unreadOnly,
		type:
			typeFilter !== "all"
				? (typeFilter as "billing" | "stock" | "system" | "offer")
				: undefined,
		page,
		limit: 20,
	});

	const { data: unreadCount } = api.notification.unreadCount.useQuery();

	const markReadMutation = api.notification.markRead.useMutation({
		onSuccess: () => {
			void utils.notification.list.invalidate();
			void utils.notification.unreadCount.invalidate();
		},
	});

	const markAllReadMutation = api.notification.markAllRead.useMutation({
		onSuccess: () => {
			toast.success("All notifications marked as read");
			void utils.notification.list.invalidate();
			void utils.notification.unreadCount.invalidate();
		},
	});

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="font-extrabold text-2xl text-[#1a0a0e]">
						Notifications
					</h1>
					<p className="text-[#888] text-sm">
						{unreadCount
							? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
							: "All caught up!"}
					</p>
				</div>
				{(unreadCount ?? 0) > 0 && (
					<Button
						className="border-[#5c1f2e]/20 text-[#5c1f2e]"
						disabled={markAllReadMutation.isPending}
						onClick={() => markAllReadMutation.mutate()}
						size="sm"
						variant="outline"
					>
						<CheckCheck className="mr-2" size={15} />
						Mark all read
					</Button>
				)}
			</div>

			{/* Filters */}
			<Card className="border-black/[0.07]">
				<CardContent className="flex flex-wrap items-center gap-3 pt-4">
					<Button
						className={unreadOnly ? "bg-[#5c1f2e] text-white" : ""}
						onClick={() => {
							setUnreadOnly(!unreadOnly);
							setPage(1);
						}}
						size="sm"
						variant={unreadOnly ? "default" : "outline"}
					>
						<Bell className="mr-2" size={14} />
						{unreadOnly ? "Unread only" : "All notifications"}
					</Button>
					<Select
						onValueChange={(v) => {
							setTypeFilter(v);
							setPage(1);
						}}
						value={typeFilter}
					>
						<SelectTrigger className="w-40">
							<SelectValue placeholder="Filter type" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All Types</SelectItem>
							<SelectItem value="billing">Billing</SelectItem>
							<SelectItem value="stock">Stock</SelectItem>
							<SelectItem value="system">System</SelectItem>
							<SelectItem value="offer">Offers</SelectItem>
						</SelectContent>
					</Select>
				</CardContent>
			</Card>

			{/* Notifications List */}
			<Card className="border-black/[0.07]">
				<CardHeader className="pb-0">
					<CardTitle className="font-bold text-[#1a0a0e] text-base">
						Notifications ({data?.total ?? 0})
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-2 pt-4">
					{isLoading &&
						["n1", "n2", "n3", "n4", "n5", "n6"].map((k) => (
							<Skeleton className="h-16 w-full" key={k} />
						))}

					{!isLoading && data?.items.length === 0 && (
						<div className="flex flex-col items-center justify-center py-16 text-[#888]">
							<BellOff className="mb-3 opacity-30" size={40} />
							<p className="text-sm">No notifications found</p>
						</div>
					)}

					{data?.items.map((n) => (
						<button
							className={`flex w-full cursor-pointer items-start gap-4 rounded-xl border px-4 py-3.5 text-left transition-all hover:shadow-sm ${
								!n.isRead
									? "border-[#5c1f2e]/15 bg-[#5c1f2e]/[0.03]"
									: "border-black/[0.06] bg-white"
							}`}
							key={n.id}
							onClick={() => {
								if (!n.isRead) markReadMutation.mutate({ id: n.id });
							}}
							onKeyDown={(e) => {
								if (e.key === "Enter" || e.key === " ") {
									if (!n.isRead) markReadMutation.mutate({ id: n.id });
								}
							}}
							type="button"
						>
							<div
								className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
									!n.isRead ? "bg-[#5c1f2e]/10" : "bg-[#faf8f5]"
								}`}
							>
								{typeIcon(n.type)}
							</div>
							<div className="min-w-0 flex-1">
								<div className="flex items-start justify-between gap-2">
									<div>
										<p
											className={`text-sm ${!n.isRead ? "font-semibold text-[#1a0a0e]" : "font-medium text-[#444]"}`}
										>
											{n.title}
										</p>
										<p className="mt-0.5 text-[#666] text-sm">{n.message}</p>
									</div>
									<div className="flex shrink-0 flex-col items-end gap-1.5">
										<Badge className={`text-[10px] ${typeBadgeColor(n.type)}`}>
											{n.type}
										</Badge>
										{!n.isRead && (
											<span className="h-2 w-2 rounded-full bg-[#5c1f2e]" />
										)}
									</div>
								</div>
								<p className="mt-1.5 text-[#aaa] text-xs">
									{new Date(n.createdAt).toLocaleString("en-IN", {
										day: "numeric",
										month: "short",
										hour: "2-digit",
										minute: "2-digit",
									})}
								</p>
							</div>
						</button>
					))}

					{(data?.total ?? 0) > 20 && (
						<div className="mt-4 flex items-center justify-between text-[#888] text-sm">
							<p>
								Page {page} of {Math.ceil((data?.total ?? 0) / 20)}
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
									disabled={page * 20 >= (data?.total ?? 0)}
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
		</div>
	);
}
