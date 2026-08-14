"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useSWRConfig } from "swr";
import { z } from "zod";
import { PencilIcon } from "@phosphor-icons/react";

import { UpdatePartner } from "@/lib/actions";
import { baseUrl } from "@/lib/constants";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Partner } from "@/components/shop/types";

const formSchema = z.object({
  coverImageUrl: z.string().url("Informe uma URL de imagem válida.").optional().or(z.literal("")),
  avatarUrl: z.string().url("Informe uma URL de imagem válida.").optional().or(z.literal("")),
});

type FormInput = z.input<typeof formSchema>;
type FormOutput = z.output<typeof formSchema>;

interface EditCoverAvatarProps {
  partner: Partner;
  className?: string;
}

export function EditCoverAvatar({ partner, className }: EditCoverAvatarProps) {
  const { mutate } = useSWRConfig();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const partnerKey = `${baseUrl}/partners/${partner.id}`;

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      coverImageUrl: partner.coverImageUrl ?? "",
      avatarUrl: partner.avatarUrl ?? "",
    },
  });

  async function onSubmit(data: FormOutput) {
    const payload = {
      coverImageUrl: data.coverImageUrl || null,
      avatarUrl: data.avatarUrl || null,
    };

    setIsLoading(true);
    const promise = UpdatePartner(partner.id, payload).finally(() => setIsLoading(false));

    toast.promise(promise, {
      loading: "Salvando alterações...",
      success: () => {
        setOpen(false);
        mutate(partnerKey);
        return { message: "Capa e avatar atualizados com sucesso:" };
      },
      error: (error) => {
        const message =
          error instanceof Error ? error.message : "Erro desconhecido ao atualizar imagens.";
        return { message };
      },
      richColors: true,
      position: "bottom-right",
      classNames: { content: "flex flex-col gap-2" },
      style: { "--border-radius": "calc(var(--radius) + 4px)" } as React.CSSProperties,
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          form.reset({
            coverImageUrl: partner.coverImageUrl ?? "",
            avatarUrl: partner.avatarUrl ?? "",
          });
        }
      }}
    >
      <DialogTrigger
        render={<Button variant="ghost" size="icon" />}
        className={className}
      >
        <PencilIcon className="size-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar capa e avatar</DialogTitle>
          <DialogDescription>
            Atualize as imagens de capa e avatar do seu perfil.
          </DialogDescription>
        </DialogHeader>

        <form id="form-edit-cover-avatar" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="flex flex-col gap-4">
            <Controller
              name="coverImageUrl"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-edit-cover-image">URL da capa</FieldLabel>
                  <Input
                    {...field}
                    id="form-edit-cover-image"
                    type="url"
                    aria-invalid={fieldState.invalid}
                    placeholder="https://exemplo.com/capa.jpg"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="avatarUrl"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-edit-avatar-image">URL do avatar</FieldLabel>
                  <Input
                    {...field}
                    id="form-edit-avatar-image"
                    type="url"
                    aria-invalid={fieldState.invalid}
                    placeholder="https://exemplo.com/avatar.jpg"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>
        </form>

        <DialogFooter>
          <Field orientation="horizontal">
            <Button
              type="submit"
              form="form-edit-cover-avatar"
              className="flex-1"
              disabled={isLoading}
            >
              {isLoading ? <Spinner /> : "Salvar alterações"}
            </Button>
          </Field>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}