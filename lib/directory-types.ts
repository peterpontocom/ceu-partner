import type { ParticipantType } from "./chat-types";

export interface DirectoryUser {
	id: string;
	name: string;
	email: string;
	avatarUrl: string | null;
	userType: ParticipantType;
}