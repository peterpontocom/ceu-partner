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
  phoneNumber: z.string().optional(),
  address: z.string().optional(),
  website: z.string().url("Informe uma URL válida.").optional().or(z.literal("")),
});

type FormInput = z.input<typeof formSchema>;
type FormOutput = z.output<typeof formSchema>;

interface EditContactProps {
  partner: Partner;
  className?: string;
}

export function EditContact({ partner, className }: EditContactProps) {
  const { mutate } = useSWRConfig();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const partnerKey = `${baseUrl}/partners/${partner.id}`;

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      phoneNumber: partner.phoneNumber ?? "",
      address: partner.address ?? "",
      website: partner.website ?? "",
    },
  });

  async function onSubmit(data: FormOutput) {
    const payload = {
      phoneNumber: data.phoneNumber || null,
      address: data.address || null,
      website: data.website || null,
    };

    setIsLoading(true);
    const promise = UpdatePartner(partner.id, payload).finally(() => setIsLoading(false));

    toast.promise(promise, {
      loading: "Salvando alterações...",
      success: () => {
        setOpen(false);
        mutate(partnerKey);
        return { message: "Contato atualizado com sucesso:" };
      },
      error: (error) => {
        const message =
          error instanceof Error ? error.message : "Erro desconhecido ao atualizar contato.";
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
            phoneNumber: partner.phoneNumber ?? "",
            address: partner.address ?? "",
            website: partner.website ?? "",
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
          <DialogTitle>Editar contato</DialogTitle>
          <DialogDescription>
            Atualize o telefone, endereço e website do seu perfil.
          </DialogDescription>
        </DialogHeader>

        <form id="form-edit-contact" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="flex flex-col gap-4">
            <Controller
              name="phoneNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-edit-contact-phone">Telefone</FieldLabel>
                  <Input
                    {...field}
                    id="form-edit-contact-phone"
                    autoFocus
                    aria-invalid={fieldState.invalid}
                    placeholder="921 312 213"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="address"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-edit-contact-address">Endereço</FieldLabel>
                  <Input
                    {...field}
                    id="form-edit-contact-address"
                    aria-invalid={fieldState.invalid}
                    placeholder="Rua, bairro, cidade"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="website"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-edit-contact-website">Website</FieldLabel>
                  <Input
                    {...field}
                    id="form-edit-contact-website"
                    type="url"
                    aria-invalid={fieldState.invalid}
                    placeholder="https://exemplo.com"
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
              form="form-edit-contact"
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