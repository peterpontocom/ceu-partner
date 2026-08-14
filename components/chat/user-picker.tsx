"use client";

import { useState } from "react";
import useSWR from "swr";
import { CheckIcon } from "@phosphor-icons/react";
import { Input } from "../ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { searchDirectory } from "@/lib/directory-actions";
import type { DirectoryUser } from "@/lib/directory-types";
import type { ParticipantType } from "@/lib/chat-types";

const TYPE_LABELS: Record<ParticipantType, string> = {
  STUDENT: "Estudantes",
  EMPLOYEE: "Funcionários",
  ADMINISTRATOR: "Administradores",
  PARTNER: "Parceiros",
};

interface UserPickerProps {
  allowedTypes: ParticipantType[];
  multiple?: boolean;
  selected: DirectoryUser[];
  onChange: (users: DirectoryUser[]) => void;
}

export function UserPicker({
  allowedTypes,
  multiple,
  selected,
  onChange,
}: UserPickerProps) {
  const [activeType, setActiveType] = useState<ParticipantType>(
    allowedTypes[0],
  );
  const [search, setSearch] = useState("");

  const { data: users, isLoading } = useSWR(["directory", activeType], () =>
    searchDirectory(activeType),
  );

  const filtered = (users ?? []).filter((u) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)
    );
  });

  function isSelected(user: DirectoryUser) {
    return selected.some(
      (s) => s.id === user.id && s.userType === user.userType,
    );
  }

  function toggle(user: DirectoryUser) {
    if (isSelected(user)) {
      onChange(
        selected.filter((s) => !(s.id === user.id && s.userType === user.userType)),
      );
      return;
    }
    onChange(multiple ? [...selected, user] : [user]);
  }

  return (
    <div className="flex flex-col gap-2">
      {allowedTypes.length > 1 && (
        <div className="flex gap-1">
          {allowedTypes.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setActiveType(type)}
              className={`rounded-md px-2 py-1 text-xs ${activeType === type
                ? "bg-muted font-medium"
                : "text-muted-foreground"
                }`}
            >
              {TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      )}

      <Input
        placeholder="Buscar por nome ou email"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="flex max-h-64 flex-col gap-1 overflow-y-auto">
        {isLoading && (
          <p className="px-2 py-4 text-center text-sm text-muted-foreground">
            Carregando...
          </p>
        )}
        {!isLoading && filtered.length === 0 && (
          <p className="px-2 py-4 text-center text-sm text-muted-foreground">
            Nenhum resultado
          </p>
        )}
        {filtered.map((user) => (
          <button
            key={`${user.userType}-${user.id}`}
            type="button"
            onClick={() => toggle(user)}
            className={`flex items-center gap-2 rounded-md p-2 text-left ${isSelected(user) ? "bg-muted" : "hover:bg-muted/50"
              }`}
          >
            <Avatar>
              <AvatarImage src={user.avatarUrl ?? undefined} alt={user.name} />
              <AvatarFallback>{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium">{user.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {user.email}
              </span>
            </div>
            {isSelected(user) && <CheckIcon className="ml-auto" />}
          </button>
        ))}
      </div>
    </div>
  );
}