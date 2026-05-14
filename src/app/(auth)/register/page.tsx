"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { authClient } from "@/server/better-auth/client";

export default function RegisterPage() {
	const router = useRouter();
	const [loading, setLoading] = useState(false);
	const [form, setForm] = useState({
		name: "",
		email: "",
		password: "",
		confirmPassword: "",
		phone: "",
		role: "admin",
	});

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
	};

	const handleRoleChange = (value: string) => {
		setForm((prev) => ({ ...prev, role: value }));
	};

	const handleRegister = async (e: React.FormEvent) => {
		e.preventDefault();
		if (form.password !== form.confirmPassword) {
			toast.error("Passwords do not match");
			return;
		}
		if (form.password.length < 8) {
			toast.error("Password must be at least 8 characters");
			return;
		}
		setLoading(true);
		try {
			const { error } = await authClient.signUp.email({
				name: form.name,
				email: form.email,
				password: form.password,
				// @ts-expect-error additional fields
				phone: form.phone,
				role: form.role,
			});
			if (error) {
				toast.error(error.message ?? "Registration failed");
				return;
			}
			toast.success("Account created! Welcome to GemLedger.");
			router.push("/login");
		} catch {
			toast.error("Something went wrong. Please try again.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="space-y-6">
			{/* Brand */}
			<div className="text-center">
				<div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#5c1f2e] shadow-[#5c1f2e]/20 shadow-lg">
					<span className="font-extrabold text-lg text-white">GL</span>
				</div>
				<h1 className="font-extrabold text-2xl text-[#1a0a0e]">GemLedger</h1>
				<p className="mt-1 text-[#888] text-sm">
					Jewellery Billing & Inventory
				</p>
			</div>

			<Card className="border-black/[0.08] shadow-[#5c1f2e]/[0.06] shadow-xl">
				<CardHeader className="pb-4">
					<CardTitle className="text-[#1a0a0e] text-xl">
						Create account
					</CardTitle>
					<CardDescription>
						Register as shop owner to get started
					</CardDescription>
				</CardHeader>
				<form onSubmit={handleRegister}>
					<CardContent className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="name">Full name</Label>
							<Input
								id="name"
								name="name"
								onChange={handleChange}
								placeholder="Arjun Sharma"
								required
								value={form.name}
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="email">Email address</Label>
							<Input
								id="email"
								name="email"
								onChange={handleChange}
								placeholder="admin@yourshop.com"
								required
								type="email"
								value={form.email}
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="phone">Phone number</Label>
							<Input
								id="phone"
								name="phone"
								onChange={handleChange}
								placeholder="+91 98765 43210"
								type="tel"
								value={form.phone}
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor="role">Role</Label>
							<Select onValueChange={handleRoleChange} value={form.role}>
								<SelectTrigger id="role">
									<SelectValue placeholder="Select role" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="admin">Admin</SelectItem>
									<SelectItem value="cashier">Cashier</SelectItem>
									<SelectItem value="staff">Staff</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div className="grid grid-cols-2 gap-3">
							<div className="space-y-2">
								<Label htmlFor="password">Password</Label>
								<Input
									id="password"
									name="password"
									onChange={handleChange}
									placeholder="••••••••"
									required
									type="password"
									value={form.password}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="confirmPassword">Confirm</Label>
								<Input
									id="confirmPassword"
									name="confirmPassword"
									onChange={handleChange}
									placeholder="••••••••"
									required
									type="password"
									value={form.confirmPassword}
								/>
							</div>
						</div>
					</CardContent>
					<CardFooter className="flex-col gap-4 pt-2">
						<Button
							className="w-full bg-[#5c1f2e] text-white hover:bg-[#7a2940]"
							disabled={loading}
							type="submit"
						>
							{loading ? "Creating account..." : "Create account"}
						</Button>
						<p className="text-center text-[#888] text-sm">
							Already have an account?{" "}
							<Link
								className="font-semibold text-[#5c1f2e] hover:underline"
								href="/login"
							>
								Sign in
							</Link>
						</p>
					</CardFooter>
				</form>
			</Card>
		</div>
	);
}
