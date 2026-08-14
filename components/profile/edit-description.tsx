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
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Partner } from "@/components/shop/types";

const formSchema = z.object({
  description: z.string().optional(),
});

type FormInput = z.input<typeof formSchema>;
type FormOutput = z.output<typeof formSchema>;

interface EditDescriptionProps {
  partner: Partner;
  className?: string;
}

export function EditDescription({ partner, className }: EditDescriptionProps) {
  const { mutate } = useSWRConfig();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const partnerKey = `${baseUrl}/partners/${partner.id}`;

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: partner.description ?? "",
    },
  });

  async function onSubmit(data: FormOutput) {
    const payload = {
      description: data.description || null,
    };

    setIsLoading(true);
    const promise = UpdatePartner(partner.id, payload).finally(() => setIsLoading(false));

    toast.promise(promise, {
      loading: "Salvando alterações...",
      success: () => {
        setOpen(false);
        mutate(partnerKey);
        return { message: "Descrição atualizada com sucesso:" };
      },
      error: (error) => {
        const message =
          error instanceof Error ? error.message : "Erro desconhecido ao atualizar descrição.";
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
          form.reset({ description: partner.description ?? "" });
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
          <DialogTitle>Editar descrição</DialogTitle>
          <DialogDescription>
            Atualize a descrição exibida no seu perfil.
          </DialogDescription>
        </DialogHeader>

        <form id="form-edit-description" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="flex flex-col gap-4">
            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-edit-description-text">Descrição</FieldLabel>
                  <Textarea
                    {...field}
                    id="form-edit-description-text"
                    autoFocus
                    rows={5}
                    aria-invalid={fieldState.invalid}
                    placeholder="Conte sobre a sua empresa..."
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
              form="form-edit-description"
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