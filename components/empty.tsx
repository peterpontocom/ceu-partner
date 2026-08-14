"use client";

import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@/components/ui/empty";
import { Button } from "./ui/button";
import Link from "next/link";

export function EmptyPage({ Icon }: { Icon: React.FC }) {
	return (
		<Empty>
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<Icon />
				</EmptyMedia>
				<EmptyTitle>Nada para ver aqui ainda</EmptyTitle>
				<EmptyDescription>
					Está página está em desenvolvimento e ainda não possui conteúdo para
					ser exibido. Acesse o painel para ver o que está por vir.
				</EmptyDescription>
			</EmptyHeader>
			<EmptyContent>
				<Link href="/">
					<Button>Voltar para o painel</Button>
				</Link>
			</EmptyContent>
		</Empty>
	);
}
