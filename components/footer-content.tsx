"use client";

import { GearIcon, SignOutIcon } from "@phosphor-icons/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { baseUrl } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { ThemeSwitcher } from "./theme-switcher";

export type FooterProfile = {
	name: string;
	email: string;
	avatarUrl: string | null;
};

export function FooterContent({ profile }: { profile: FooterProfile }) {
	const router = useRouter();

	async function handleSignOut() {
		const supabase = createClient();
		const { data } = await supabase.auth.getSession();
		const accessToken = data.session?.access_token;

		if (!accessToken) {
			router.push("/auth/login");
			return;
		}

		await fetch(`${baseUrl}/sign-out`, {
			method: "POST",
			headers: { authorization: `Bearer ${accessToken}` },
		});

		router.push("/auth/login");
		router.refresh();
	}
	return (
		<div className="border border-zinc-300 dark:border-zinc-700 p-3 rounded-md flex items-center gap-2 justify-between bg-accent">
			<div className="flex items-start gap-2">
				<Image
					src={profile.avatarUrl ?? "https://github.com/ghost.png"}
					alt={`Foto de ${profile.name}`}
					width={40}
					height={40}
					className="rounded-full"
				/>
				<div className="flex flex-col gap-0 min-w-0">
					<span className="text-xs truncate font-medium" title={profile.name}>
						{profile.name}
					</span>
					<span
						className="text-xs text-muted-foreground truncate"
						title={profile.email}
					>
						{profile.email}
					</span>
				</div>
			</div>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={<Button variant="outline" size={"icon-sm"} />}
				>
					<GearIcon />
				</DropdownMenuTrigger>
				<DropdownMenuContent>
					<DropdownMenuGroup>
						<ThemeSwitcher />
						<DropdownMenuItem
							onClick={handleSignOut}
							className="text-rose-600 dark:text-rose-400 cursor-pointer flex items-center justify-between"
						>
							<span>Sair</span>
							<SignOutIcon />
						</DropdownMenuItem>
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	);
}
