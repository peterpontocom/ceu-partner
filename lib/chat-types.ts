export type ParticipantType = "ADMINISTRATOR" | "STUDENT" | "EMPLOYEE" | "PARTNER";
export type ConversationType = "DIRECT" | "GROUP";
export type ParticipantRole = "MEMBER" | "ADMIN";

export interface CurrentUser {
	userId: string;
	userType: ParticipantType;
}

export interface MessageDTO {
	id: string;
	conversationId: string;
	senderId: string;
	senderType: ParticipantType;
	content: string | null;
	attachmentUrl: string | null;
	createdAt: string;
	editedAt: string | null;
	deletedAt: string | null;
	senderAvatarUrl: string | null;
}

export interface ConversationParticipantSummary {
	id: string;
	name: string;
	avatarUrl: string | null;
	userType: ParticipantType;
}

export interface ConversationListItemDTO {
	id: string;
	type: ConversationType;
	name: string | null;
	avatarUrl: string | null;
	createdBy: string;
	createdByType: ParticipantType;
	createdAt: string;
	myRole: ParticipantRole;
	lastReadAt: string | null;
	lastMessage: Omit<MessageDTO, "conversationId"> | null;
	// Presente apenas em conversas DIRECT: dados da outra pessoa, usados
	// para exibir nome/avatar no header e na lista (estilo WhatsApp/Messenger).
	// O backend precisa incluir isso via join na rota GET /conversations.
	otherParticipant: ConversationParticipantSummary | null;
}

export interface ConversationDTO {
	id: string;
	type: ConversationType;
	name: string | null;
	avatarUrl: string | null;
	createdBy: string;
	createdByType: ParticipantType;
	createdAt: string;
}

export interface CreateConversationInput {
	type: ConversationType;
	name?: string | null;
	avatarUrl?: string | null;
	participants: {
		userId: string;
		userType: ParticipantType;
		role?: ParticipantRole;
	}[];
}