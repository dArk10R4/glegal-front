"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Briefcase, Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "@/components/shared/section-header";
import { EmptyState } from "@/components/shared/empty-state";

import { lawyerDashboardApi } from "@/lib/api/lawyer-dashboard";
import { createServiceSchema } from "@/lib/validators/service";
import { MeetingType } from "@/types";
import type { z } from "zod";
type ServiceInput = z.input<typeof createServiceSchema>;
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { formatCurrency } from "@/lib/utils/format-currency";
import { MEETING_TYPE_LABELS } from "@/lib/utils/constants";
import { extractErrorMessage } from "@/lib/utils";
import type { Service } from "@/types";

const durationOptions = [15, 30, 45, 60, 90, 120, 180, 240];

export default function ServicesPage() {
  const { t } = useDictionary();
  const { locale } = useLocale();
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["lawyer-services"],
    queryFn: () => lawyerDashboardApi.getServices(),
  });

  const services: Service[] = (data?.data as Service[]) ?? [];

  const toggleMutation = useMutation({
    mutationFn: (id: string) => lawyerDashboardApi.toggleService(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["lawyer-services"] }),
    onError: (error) => toast.error(extractErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => lawyerDashboardApi.deleteService(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lawyer-services"] });
      toast.success(t("common.delete"));
    },
    onError: (error) => toast.error(extractErrorMessage(error)),
  });

  const form = useForm<ServiceInput>({
    resolver: zodResolver(createServiceSchema),
    defaultValues: {
      name: "",
      description: "",
      durationMinutes: 60,
      priceAzn: 0,
      meetingType: "ONLINE",
      isRecurring: false,
    },
  });

  function openCreate() {
    setEditingService(null);
    form.reset({ name: "", description: "", durationMinutes: 60, priceAzn: 0, meetingType: "ONLINE", isRecurring: false });
    setDialogOpen(true);
  }

  function openEdit(service: Service) {
    setEditingService(service);
    form.reset({
      name: service.name,
      description: service.description || "",
      durationMinutes: service.durationMinutes,
      priceAzn: Number(service.priceAzn),
      meetingType: service.meetingType as "ONLINE" | "IN_PERSON" | "BOTH",
      isRecurring: service.isRecurring,
      recurrenceType: service.recurrenceType as "WEEKLY" | "BIWEEKLY" | "MONTHLY" | undefined,
      maxPerDay: service.maxPerDay ?? undefined,
    });
    setDialogOpen(true);
  }

  async function onSubmit(data: ServiceInput) {
    try {
      const payload = { ...data, meetingType: data.meetingType as unknown as MeetingType };
      if (editingService) {
        await lawyerDashboardApi.updateService(editingService.id, payload as unknown as Parameters<typeof lawyerDashboardApi.updateService>[1]);
        toast.success(t("common.save"));
      } else {
        await lawyerDashboardApi.createService(payload as unknown as Parameters<typeof lawyerDashboardApi.createService>[0]);
        toast.success(t("common.save"));
      }
      queryClient.invalidateQueries({ queryKey: ["lawyer-services"] });
      setDialogOpen(false);
    } catch (error) {
      toast.error(extractErrorMessage(error));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <SectionHeader title={t("lawyer.services")} centered={false} className="mb-0" />
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          {t("common.edit")}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={t("common.noResults")}
          action={<Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> Add Service</Button>}
        />
      ) : (
        <div className="space-y-3">
          {services.map((service) => (
            <Card key={service.id} className={!service.isActive ? "opacity-60" : ""}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{service.name}</h3>
                    <Badge variant="secondary">
                      {MEETING_TYPE_LABELS[service.meetingType]?.[locale]}
                    </Badge>
                    {!service.isActive && <Badge variant="outline">Inactive</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {service.durationMinutes} min · {formatCurrency(Number(service.priceAzn))}
                    {service.isRecurring && ` · ${service.recurrenceType}`}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon-sm" onClick={() => toggleMutation.mutate(service.id)}>
                    <Checkbox checked={service.isActive} />
                  </Button>
                  <Button variant="ghost" size="icon-sm" onClick={() => openEdit(service)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-destructive"
                    onClick={() => deleteMutation.mutate(service.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingService ? "Edit Service" : "New Service"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input {...form.register("name")} />
              {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea {...form.register("description")} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Duration</Label>
                <Select
                  value={String(form.watch("durationMinutes"))}
                  onValueChange={(v) => { if (v) form.setValue("durationMinutes", Number(v)); }}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {durationOptions.map((d) => (
                      <SelectItem key={d} value={String(d)}>{d} min</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Price (AZN)</Label>
                <Input type="number" step="0.01" {...form.register("priceAzn", { valueAsNumber: true })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Meeting Type</Label>
              <RadioGroup
                value={form.watch("meetingType")}
                onValueChange={(v) => form.setValue("meetingType", v as "ONLINE" | "IN_PERSON" | "BOTH")}
                className="flex gap-4"
              >
                {(["ONLINE", "IN_PERSON", "BOTH"] as const).map((type) => (
                  <label key={type} className="flex items-center gap-2 cursor-pointer">
                    <RadioGroupItem value={type} />
                    <span className="text-sm">{MEETING_TYPE_LABELS[type]?.[locale]}</span>
                  </label>
                ))}
              </RadioGroup>
            </div>
            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("common.save")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
