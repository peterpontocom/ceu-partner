"use server";

import { baseUrl } from "./constants";
import type { ParticipantType } from "./chat-types";
import type { DirectoryUser } from "./directory-types";

const TYPE_TO_PATH: Record<ParticipantType, string> = {
	STUDENT: "/students",
	EMPLOYEE: "/employees",
	ADMINISTRATOR: "/adm",
	PARTNER: "/partners",
};

async function parseError(response: Response, fallback: string) {
	const errorData = await response.json().catch(() => ({ message: fallback }));
	return new Error(errorData.message ?? fallback);
}

/**
 * As rotas /students, /employees e /adm só têm paginação (page, limit),
 * sem parâmetro de busca por nome/email. Por isso a filtragem por texto
 * é feita no client, em cima da página carregada aqui (limit alto).
 * Se a base de usuários crescer muito, vale adicionar um `?search=`
 * nessas rotas no backend em vez de aumentar o limit.
 */
export async function searchDirectory(
	userType: ParticipantType,
	opts?: { page?: number; limit?: number },
): Promise<DirectoryUser[]> {
	const path = TYPE_TO_PATH[userType];
	const params = new URLSearchParams({
		page: String(opts?.page ?? 1),
		limit: String(opts?.limit ?? 100),
	});

	const response = await fetch(`${baseUrl}${path}?${params}`, {
		cache: "no-store",
	});

	if (!response.ok) {
		throw await parseError(response, "Erro ao buscar usuários");
	}

	const data: { id: string; name: string; email: string; avatarUrl: string | null }[] =
		await response.json();

	return data.map((u) => ({
		id: u.id,
		name: u.name,
		email: u.email,
		avatarUrl: u.avatarUrl ?? null,
		userType,
	}));
}