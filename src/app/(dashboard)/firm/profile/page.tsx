"use client";

import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "@/components/shared/section-header";

import { firmsApi } from "@/lib/api/firms";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { useLocale } from "@/lib/i18n/use-locale";
import { extractErrorMessage } from "@/lib/utils";
import { PRACTICE_AREAS, PRACTICE_AREA_LABELS } from "@/lib/utils/constants";
import type { Firm } from "@/types";

export default function FirmProfilePage() {
  const { t } = useDictionary();
  const { locale } = useLocale();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({ queryKey: ["firm-profile"], queryFn: () => firmsApi.getProfile() });
  const firm = data?.data as Firm | undefined;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [website, setWebsite] = useState("");
  const [practiceAreas, setPracticeAreas] = useState<string[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [saving, setSaving] = useState(false);

  if (firm && !initialized) {
    setName(firm.name); setDescription(firm.description || ""); setAddress(firm.address || "");
    setWebsite(firm.website || ""); setPracticeAreas(firm.practiceAreas as string[]);
    setInitialized(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await firmsApi.updateProfile({ name, description, address, website, practiceAreas } as Partial<Firm>);
      queryClient.invalidateQueries({ queryKey: ["firm-profile"] });
      toast.success(t("common.save"));
    } catch (e) { toast.error(extractErrorMessage(e)); }
    setSaving(false);
  }

  if (isLoading) return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>;

  return (
    <div className="max-w-2xl space-y-6">
      <SectionHeader title={t("firm.profile")} centered={false} />

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-2"><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="space-y-2"><Label>Description</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={5000} /></div>
          <div className="space-y-2"><Label>Address</Label><Input value={address} onChange={(e) => setAddress(e.target.value)} /></div>
          <div className="space-y-2"><Label>Website</Label><Input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Practice Areas</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {PRACTICE_AREAS.map((area) => (
              <label key={area} className="flex items-center gap-2 cursor-pointer">
                <Checkbox checked={practiceAreas.includes(area)} onCheckedChange={(c) => setPracticeAreas(c ? [...practiceAreas, area] : practiceAreas.filter((a) => a !== area))} />
                <span className="text-sm">{PRACTICE_AREA_LABELS[area]?.[locale] || area}</span>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="w-full">
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {t("common.save")}
      </Button>
    </div>
  );
}
