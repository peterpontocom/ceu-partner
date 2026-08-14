"use client";

import {
	DropdownMenuPortal,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import { LaptopIcon, SunDimIcon, MoonIcon } from "@phosphor-icons/react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const ThemeSwitcher = () => {
	const [mounted, setMounted] = useState(false);
	const { theme, setTheme } = useTheme();

	useEffect(() => {
		setMounted(true);
	}, []);

	if (!mounted) {
		return null;
	}

	const ICON_SIZE = 16;

	return (
		<DropdownMenuSub>
			<DropdownMenuSubTrigger className="flex items-center gap-2">
				{theme === "light" ? (
					<SunDimIcon
						key="light"
						size={ICON_SIZE}
						className={"text-muted-foreground"}
					/>
				) : theme === "dark" ? (
					<MoonIcon
						key="dark"
						size={ICON_SIZE}
						className={"text-muted-foreground"}
					/>
				) : (
					<LaptopIcon
						key="system"
						size={ICON_SIZE}
						className={"text-muted-foreground"}
					/>
				)}
				<span>Tema</span>
			</DropdownMenuSubTrigger>
			<DropdownMenuPortal>
				<DropdownMenuSubContent>
					<DropdownMenuRadioGroup
						value={theme}
						onValueChange={(e) => setTheme(e)}
					>
						<DropdownMenuRadioItem className="flex gap-2" value="light">
							<SunDimIcon size={ICON_SIZE} className="text-muted-foreground" />{" "}
							<span>Claro</span>
						</DropdownMenuRadioItem>
						<DropdownMenuRadioItem className="flex gap-2" value="dark">
							<MoonIcon size={ICON_SIZE} className="text-muted-foreground" />{" "}
							<span>Escuro</span>
						</DropdownMenuRadioItem>
						<DropdownMenuRadioItem className="flex gap-2" value="system">
							<LaptopIcon size={ICON_SIZE} className="text-muted-foreground" />{" "}
							<span>Sistema</span>
						</DropdownMenuRadioItem>
					</DropdownMenuRadioGroup>
				</DropdownMenuSubContent>
			</DropdownMenuPortal>
		</DropdownMenuSub>
	);
};

export { ThemeSwitcher };
