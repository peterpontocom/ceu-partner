"use client";

import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";

import Image from "next/image";
import Link from "next/link";
import { baseUrl } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { FooterContent } from "./footer-content";
import {
	BellSimpleIcon,
	ChatCircleDotsIcon,
	SparkleIcon,
	StorefrontIcon,
	UserCircleIcon,
} from "@phosphor-icons/react";

const sidebarItems = [
	{ name: "Loja", url: "/", icon: StorefrontIcon },
	{ name: "Perfil", url: "/profile", icon: UserCircleIcon },
	{ name: "Conversas", url: "/chat", icon: ChatCircleDotsIcon },
	{ name: "Assistente", url: "/assistant", icon: SparkleIcon },
	{ name: "Notificações", url: "/notifications", icon: BellSimpleIcon },
];

interface footerPros {
	name: string;
	email: string;
	avatarUrl: string | null;
}

export function AppSidebar() {
	const fetcher = (url: string) => fetch(url).then((r) => r.json());
	const [userId, setUserId] = useState<string | null>(null);
	const [isUserLoading, setIsUserLoading] = useState(true);

	useEffect(() => {
		const getUser = async () => {
			try {
				const supabase = createClient();
				const {
					data: { user },
					error,
				} = await supabase.auth.getUser();

				if (error) {
					console.error("Erro ao obter usuário:", error);
					setUserId(null);
				} else {
					setUserId(user?.id || null);
				}
			} catch (error) {
				console.error("Erro ao obter usuário:", error);
				setUserId(null);
			} finally {
				setIsUserLoading(false);
			}
		};

		getUser();
	}, []);

	const {
		data: userData,
		isLoading,
		error,
	} = useSWR<footerPros>(
		userId ? `${baseUrl}/partners/${userId}` : null,
		fetcher,
		{
			revalidateOnFocus: false,
			revalidateOnReconnect: false,
		},
	);

	return (
		<Sidebar className="">
			<SidebarHeader className="my-4 mx-3">
				<Link href="/">
					<Image
						className="block dark:hidden"
						src="/ceu-logo-light-mode.svg"
						alt="CEU Logo"
						width={100}
						height={39}
					/>
					<Image
						className="hidden dark:block"
						src="/ceu-logo-dark-mode.svg"
						alt="CEU Logo"
						width={100}
						height={39}
					/>
				</Link>
			</SidebarHeader>
			<SidebarContent>
				<SidebarGroup>
					<SidebarMenu className="gap-3">
						{sidebarItems.map((item) => {
							const Icon = item.icon;
							return (
								<SidebarMenuItem key={item.name}>
									<Link href={item.url}>
										<SidebarMenuButton
											className="flex items-center gap-2.5 rounded-[10px] text-base p-3"
											size={"lg"}
										>
											<Icon />
											<span>{item.name}</span>
										</SidebarMenuButton>
									</Link>
								</SidebarMenuItem>
							);
						})}
					</SidebarMenu>
				</SidebarGroup>
			</SidebarContent>
			{userData && !isUserLoading && (
				<SidebarFooter className="py-5 px-3">
					<FooterContent profile={userData} />
				</SidebarFooter>
			)}
		</Sidebar>
	);
}
