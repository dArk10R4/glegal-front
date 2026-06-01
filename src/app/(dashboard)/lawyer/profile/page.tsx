"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "@/components/shared/section-header";

import { lawyerDashboardApi } from "@/lib/api/lawyer-dashboard";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { extractErrorMessage } from "@/lib/utils";
import { PRACTICE_AREAS, PRACTICE_AREA_LABELS, LANGUAGES_OPTIONS } from "@/lib/utils/constants";
import { useLocale } from "@/lib/i18n/use-locale";
import type { Lawyer, Education } from "@/types";

export default function LawyerProfilePage() {
  const { t } = useDictionary();
  const { locale } = useLocale();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["lawyer-profile"],
    queryFn: () => lawyerDashboardApi.getProfile(),
  });

  const profile = data?.data as Lawyer | undefined;

  const [bio, setBio] = useState("");
  const [practiceAreas, setPracticeAreas] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [barNumber, setBarNumber] = useState("");
  const [experienceYears, setExperienceYears] = useState(0);
  const [officeAddress, setOfficeAddress] = useState("");
  const [videoCallLink, setVideoCallLink] = useState("");
  const [bufferMinutes, setBufferMinutes] = useState(15);
  const [initialized, setInitialized] = useState(false);
  const [saving, setSaving] = useState(false);

  if (profile && !initialized) {
    setBio(profile.bio || "");
    setPracticeAreas(profile.practiceAreas as string[]);
    setLanguages(profile.languages as string[]);
    setEducation(profile.education as Education[]);
    setBarNumber(profile.barNumber || "");
    setExperienceYears(profile.experienceYears);
    setOfficeAddress(profile.officeAddress || "");
    setVideoCallLink(profile.videoCallLink || "");
    setBufferMinutes(profile.bufferMinutes);
    setInitialized(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await lawyerDashboardApi.updateProfile({
        bio, practiceAreas, languages, education,
        barNumber, experienceYears, officeAddress, videoCallLink, bufferMinutes,
      } as Partial<Lawyer>);
      queryClient.invalidateQueries({ queryKey: ["lawyer-profile"] });
      toast.success(t("common.save"));
    } catch (e) { toast.error(extractErrorMessage(e)); }
    setSaving(false);
  }

  if (isLoading) return <div className="space-y-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>;

  return (
    <div className="max-w-2xl space-y-6">
      <SectionHeader title={t("dashboard.profile")} centered={false} />

      <Card>
        <CardHeader><CardTitle className="text-lg">Bio</CardTitle></CardHeader>
        <CardContent>
          <Textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={5} maxLength={5000} placeholder="Tell clients about yourself..." />
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Practice Areas</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {PRACTICE_AREAS.map((area) => (
              <label key={area} className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={practiceAreas.includes(area)}
                  onCheckedChange={(checked) => setPracticeAreas(checked ? [...practiceAreas, area] : practiceAreas.filter((a) => a !== area))}
                />
                <span className="text-sm">{PRACTICE_AREA_LABELS[area]?.[locale] || area}</span>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Languages</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES_OPTIONS.map((l) => (
              <label key={l.value} className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={languages.includes(l.value.toUpperCase())}
                  onCheckedChange={(checked) => setLanguages(checked ? [...languages, l.value.toUpperCase()] : languages.filter((x) => x !== l.value.toUpperCase()))}
                />
                <span className="text-sm">{l.label}</span>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Details</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Bar Number</Label><Input value={barNumber} onChange={(e) => setBarNumber(e.target.value)} /></div>
            <div className="space-y-2"><Label>Experience (years)</Label><Input type="number" value={experienceYears} onChange={(e) => setExperienceYears(Number(e.target.value))} /></div>
          </div>
          <div className="space-y-2"><Label>Office Address</Label><Input value={officeAddress} onChange={(e) => setOfficeAddress(e.target.value)} /></div>
          <div className="space-y-2"><Label>Video Call Link</Label><Input value={videoCallLink} onChange={(e) => setVideoCallLink(e.target.value)} placeholder="https://meet.google.com/..." /></div>
          <div className="space-y-2"><Label>Buffer Minutes (between appointments)</Label><Input type="number" min={0} max={120} value={bufferMinutes} onChange={(e) => setBufferMinutes(Number(e.target.value))} /></div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={saving} className="w-full">
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {t("common.save")}
      </Button>
    </div>
  );
}
