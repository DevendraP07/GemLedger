"use client";

import { Lock, LogOut, Shield, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { authClient } from "@/server/better-auth/client";
import { api } from "@/trpc/react";

export default function SettingsPage() {
	const router = useRouter();
	const utils = api.useUtils();

	const { data: profile, isLoading } = api.users.myProfile.useQuery();

	const [profileForm, setProfileForm] = useState({
		name: "",
		phone: "",
		address: "",
	});
	const [passwordForm, setPasswordForm] = useState({
		current: "",
		newPass: "",
		confirm: "",
	});
	const [profileLoading, setProfileLoading] = useState(false);
	const [passwordLoading, setPasswordLoading] = useState(false);

	useEffect(() => {
		if (profile) {
			setProfileForm({
				name: profile.name,
				phone: profile.phone ?? "",
				address: profile.address ?? "",
			});
		}
	}, [profile]);

	const updateProfileMutation = api.users.updateProfile.useMutation({
		onSuccess: () => {
			toast.success("Profile updated successfully");
			void utils.users.myProfile.invalidate();
			setProfileLoading(false);
		},
		onError: (e) => {
			toast.error(e.message);
			setProfileLoading(false);
		},
	});

	const handleProfileSave = () => {
		if (!profileForm.name.trim()) {
			toast.error("Name is required");
			return;
		}
		setProfileLoading(true);
		updateProfileMutation.mutate({
			name: profileForm.name,
			phone: profileForm.phone || undefined,
			address: profileForm.address || undefined,
		});
	};

	const handlePasswordChange = async () => {
		if (!passwordForm.current || !passwordForm.newPass) {
			toast.error("All password fields are required");
			return;
		}
		if (passwordForm.newPass !== passwordForm.confirm) {
			toast.error("New passwords do not match");
			return;
		}
		if (passwordForm.newPass.length < 8) {
			toast.error("Password must be at least 8 characters");
			return;
		}
		setPasswordLoading(true);
		try {
			await authClient.changePassword({
				currentPassword: passwordForm.current,
				newPassword: passwordForm.newPass,
			});
			toast.success("Password changed successfully");
			setPasswordForm({ current: "", newPass: "", confirm: "" });
		} catch {
			toast.error("Current password is incorrect");
		} finally {
			setPasswordLoading(false);
		}
	};

	const handleLogout = async () => {
		await authClient.signOut();
		toast.success("Signed out");
		router.push("/login");
	};

	const initials = profile?.name
		? profile.name
				.split(" ")
				.map((n) => n[0])
				.join("")
				.toUpperCase()
				.slice(0, 2)
		: "GL";

	const roleBadge = (role: string) => {
		if (role === "admin") return "bg-[#5c1f2e]/10 text-[#5c1f2e]";
		if (role === "cashier") return "bg-amber-100 text-amber-700";
		return "bg-blue-100 text-blue-700";
	};

	return (
		<div className="mx-auto max-w-2xl space-y-6">
			<div>
				<h1 className="font-extrabold text-2xl text-[#1a0a0e]">Settings</h1>
				<p className="text-[#888] text-sm">
					Manage your profile and account preferences
				</p>
			</div>

			{/* Profile Summary */}
			<Card className="border-black/[0.07]">
				<CardContent className="flex items-center gap-5 pt-6">
					<Avatar className="h-16 w-16">
						<AvatarFallback className="bg-[#5c1f2e] font-extrabold text-white text-xl">
							{initials}
						</AvatarFallback>
					</Avatar>
					<div>
						<p className="font-extrabold text-[#1a0a0e] text-lg">
							{profile?.name ?? "—"}
						</p>
						<p className="text-[#888] text-sm">{profile?.email ?? "—"}</p>
						<Badge className={`mt-2 ${roleBadge(profile?.role ?? "staff")}`}>
							{profile?.role ?? "staff"}
						</Badge>
					</div>
				</CardContent>
			</Card>

			{/* Profile Details */}
			<Card className="border-black/[0.07]">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-bold text-[#1a0a0e] text-base">
						<User size={16} /> Profile Details
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="space-y-1.5">
						<Label>Full Name</Label>
						<Input
							disabled={isLoading}
							onChange={(e) =>
								setProfileForm((p) => ({ ...p, name: e.target.value }))
							}
							placeholder="Your full name"
							value={profileForm.name}
						/>
					</div>
					<div className="space-y-1.5">
						<Label>Email Address</Label>
						<Input
							className="bg-[#faf8f5] text-[#888]"
							disabled
							value={profile?.email ?? ""}
						/>
						<p className="text-[#aaa] text-xs">Email cannot be changed</p>
					</div>
					<div className="space-y-1.5">
						<Label>Phone Number</Label>
						<Input
							disabled={isLoading}
							onChange={(e) =>
								setProfileForm((p) => ({ ...p, phone: e.target.value }))
							}
							placeholder="+91 98765 43210"
							value={profileForm.phone}
						/>
					</div>
					<div className="space-y-1.5">
						<Label>Address</Label>
						<Input
							disabled={isLoading}
							onChange={(e) =>
								setProfileForm((p) => ({ ...p, address: e.target.value }))
							}
							placeholder="Your address"
							value={profileForm.address}
						/>
					</div>
					<Button
						className="bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
						disabled={profileLoading || isLoading}
						onClick={handleProfileSave}
					>
						{profileLoading ? "Saving..." : "Save Profile"}
					</Button>
				</CardContent>
			</Card>

			{/* Password */}
			<Card className="border-black/[0.07]">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-bold text-[#1a0a0e] text-base">
						<Lock size={16} /> Change Password
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="space-y-1.5">
						<Label>Current Password</Label>
						<Input
							onChange={(e) =>
								setPasswordForm((p) => ({ ...p, current: e.target.value }))
							}
							placeholder="••••••••"
							type="password"
							value={passwordForm.current}
						/>
					</div>
					<div className="space-y-1.5">
						<Label>New Password</Label>
						<Input
							onChange={(e) =>
								setPasswordForm((p) => ({ ...p, newPass: e.target.value }))
							}
							placeholder="••••••••"
							type="password"
							value={passwordForm.newPass}
						/>
					</div>
					<div className="space-y-1.5">
						<Label>Confirm New Password</Label>
						<Input
							onChange={(e) =>
								setPasswordForm((p) => ({ ...p, confirm: e.target.value }))
							}
							placeholder="••••••••"
							type="password"
							value={passwordForm.confirm}
						/>
					</div>
					<Button
						className="border-[#5c1f2e]/20 text-[#5c1f2e] hover:bg-[#5c1f2e]/5"
						disabled={passwordLoading}
						onClick={handlePasswordChange}
						variant="outline"
					>
						{passwordLoading ? "Changing..." : "Change Password"}
					</Button>
				</CardContent>
			</Card>

			{/* Account Info */}
			<Card className="border-black/[0.07]">
				<CardHeader className="pb-3">
					<CardTitle className="flex items-center gap-2 font-bold text-[#1a0a0e] text-base">
						<Shield size={16} /> Account Info
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-3 text-sm">
					<div className="flex justify-between rounded-lg bg-[#faf8f5] px-4 py-3">
						<span className="text-[#666]">Account Role</span>
						<Badge className={roleBadge(profile?.role ?? "staff")}>
							{profile?.role ?? "—"}
						</Badge>
					</div>
					<div className="flex justify-between rounded-lg bg-[#faf8f5] px-4 py-3">
						<span className="text-[#666]">Account Status</span>
						<Badge
							className={
								profile?.isActive
									? "bg-green-100 text-green-700"
									: "bg-red-100 text-red-700"
							}
						>
							{profile?.isActive ? "Active" : "Inactive"}
						</Badge>
					</div>
					<div className="flex justify-between rounded-lg bg-[#faf8f5] px-4 py-3">
						<span className="text-[#666]">Member Since</span>
						<span className="font-medium text-[#1a0a0e]">
							{profile?.createdAt
								? new Date(profile.createdAt).toLocaleDateString("en-IN", {
										day: "numeric",
										month: "long",
										year: "numeric",
									})
								: "—"}
						</span>
					</div>
				</CardContent>
			</Card>

			<Separator />

			{/* Sign Out */}
			<Button
				className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
				onClick={handleLogout}
				variant="outline"
			>
				<LogOut className="mr-2" size={16} /> Sign Out
			</Button>
		</div>
	);
}
