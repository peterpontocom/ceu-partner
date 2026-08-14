"use server";

import { baseUrl } from "./constants";
import { getCurrentUser } from "./auth";
import type {
	ConversationDTO,
	ConversationListItemDTO,
	CreateConversationInput,
	CurrentUser,
	MessageDTO,
} from "./chat-types";

async function parseError(response: Response, fallback: string) {
	const errorData = await response.json().catch(() => ({ message: fallback }));
	return new Error(errorData.message ?? fallback);
}

export async function getCurrentUserAction(): Promise<CurrentUser | null> {
	return getCurrentUser();
}

export async function getConversations(): Promise<ConversationListItemDTO[]> {
	const user = await getCurrentUser();
	if (!user) throw new Error("Usuário não autenticado.");

	const params = new URLSearchParams({
		userId: user.userId,
		userType: user.userType,
	});

	const response = await fetch(`${baseUrl}/conversations?${params}`, {
		cache: "no-store",
	});

	if (!response.ok) {
		throw await parseError(response, "Erro ao buscar conversas");
	}

	return response.json();
}

export async function getMessages(
	conversationId: string,
	opts?: { limit?: number; before?: string },
): Promise<MessageDTO[]> {
	const params = new URLSearchParams();
	if (opts?.limit) params.set("limit", String(opts.limit));
	if (opts?.before) params.set("before", opts.before);

	const response = await fetch(
		`${baseUrl}/conversations/${conversationId}/messages?${params}`,
		{ cache: "no-store" },
	);

	if (!response.ok) {
		throw await parseError(response, "Erro ao buscar mensagens");
	}

	return response.json();
}

export async function sendChatMessage(
	conversationId: string,
	content: string,
): Promise<MessageDTO> {
	const user = await getCurrentUser();
	if (!user) throw new Error("Usuário não autenticado.");

	const response = await fetch(
		`${baseUrl}/conversations/${conversationId}/messages`,
		{
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				senderId: user.userId,
				senderType: user.userType,
				content,
			}),
		},
	);

	if (!response.ok) {
		throw await parseError(response, "Erro ao enviar mensagem");
	}

	return response.json();
}

export async function createConversation(
	data: CreateConversationInput,
): Promise<ConversationDTO> {
	const user = await getCurrentUser();
	if (!user) throw new Error("Usuário não autenticado.");

	const response = await fetch(`${baseUrl}/conversations`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			...data,
			createdBy: user.userId,
			createdByType: user.userType,
		}),
	});

	if (!response.ok) {
		throw await parseError(response, "Erro ao criar conversa");
	}

	return response.json();
}

export async function addParticipant(
	conversationId: string,
	participant: { userId: string; userType: string; role?: string },
): Promise<void> {
	const response = await fetch(
		`${baseUrl}/conversations/${conversationId}/participants`,
		{
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(participant),
		},
	);

	if (!response.ok) {
		throw await parseError(response, "Erro ao adicionar participante");
	}
}

export async function removeParticipant(
	conversationId: string,
	participantId: string,
): Promise<void> {
	const response = await fetch(
		`${baseUrl}/conversations/${conversationId}/participants/${participantId}`,
		{ method: "DELETE" },
	);

	if (!response.ok) {
		throw await parseError(response, "Erro ao remover participante");
	}
}

export async function updateConversation(
	conversationId: string,
	data: { name?: string | null; avatarUrl?: string | null },
): Promise<ConversationDTO> {
	const response = await fetch(`${baseUrl}/conversations/${conversationId}`, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(data),
	});

	if (!response.ok) {
		throw await parseError(response, "Erro ao atualizar conversa");
	}

	return response.json();
}