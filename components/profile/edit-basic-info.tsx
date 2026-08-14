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
  name: z.string().min(1, "O nome da empresa é obrigatório."),
  businessType: z.string().optional(),
  discountPercentage: z.coerce
    .number()
    .min(0, "O desconto não pode ser negativo.")
    .max(100, "O desconto não pode ser maior que 100%.")
    .optional(),
});

type FormInput = z.input<typeof formSchema>;
type FormOutput = z.output<typeof formSchema>;

interface EditBasicInfoProps {
  partner: Partner;
  className?: string;
}

export function EditBasicInfo({ partner, className }: EditBasicInfoProps) {
  const { mutate } = useSWRConfig();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const partnerKey = `${baseUrl}/partners/${partner.id}`;

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: partner.name,
      businessType: partner.businessType ?? "",
      discountPercentage: partner.discountPercentage,
    },
  });

  async function onSubmit(data: FormOutput) {
    const payload = {
      name: data.name,
      businessType: data.businessType || null,
      discountPercentage: data.discountPercentage ?? null,
    };

    setIsLoading(true);
    const promise = UpdatePartner(partner.id, payload).finally(() => setIsLoading(false));

    toast.promise(promise, {
      loading: "Salvando alterações...",
      success: () => {
        setOpen(false);
        mutate(partnerKey);
        return { message: "Dados básicos atualizados com sucesso:" };
      },
      error: (error) => {
        const message =
          error instanceof Error ? error.message : "Erro desconhecido ao atualizar dados.";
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
            name: partner.name,
            businessType: partner.businessType ?? "",
            discountPercentage: partner.discountPercentage,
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
          <DialogTitle>Editar dados básicos</DialogTitle>
          <DialogDescription>
            Atualize o nome, tipo de serviço e desconto do seu perfil.
          </DialogDescription>
        </DialogHeader>

        <form id="form-edit-basic-info" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="flex flex-col gap-4">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-edit-basic-name">Nome da empresa</FieldLabel>
                  <Input
                    {...field}
                    id="form-edit-basic-name"
                    autoFocus
                    aria-invalid={fieldState.invalid}
                    placeholder="Nome da empresa"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="businessType"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-edit-basic-business-type">Tipo de serviço</FieldLabel>
                  <Input
                    {...field}
                    id="form-edit-basic-business-type"
                    aria-invalid={fieldState.invalid}
                    placeholder="Ex: Restaurante, Loja de roupas..."
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="discountPercentage"
              control={form.control}
              render={({ field: { value, ...fieldProps }, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-edit-basic-discount">Desconto (%)</FieldLabel>
                  <Input
                    {...fieldProps}
                    value={(value as string | number | undefined) ?? ""}
                    id="form-edit-basic-discount"
                    type="number"
                    min="0"
                    max="100"
                    aria-invalid={fieldState.invalid}
                    placeholder="10"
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
              form="form-edit-basic-info"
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