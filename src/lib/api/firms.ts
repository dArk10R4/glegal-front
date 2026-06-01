import apiClient from "./client";
import type { Firm, Lawyer, PaginatedResponse } from "@/types";
import type { FirmMemberRole } from "@/types";

export const firmsApi = {
  getBySlug(slug: string) {
    return apiClient.get<Firm>(`/firms/${slug}`);
  },

  create(data: { name: string; description?: string }) {
    return apiClient.post<Firm>("/firm", data);
  },

  getProfile() {
    return apiClient.get<Firm>("/firm/profile");
  },

  updateProfile(data: Partial<Firm>) {
    return apiClient.put<Firm>("/firm/profile", data);
  },

  getMembers() {
    return apiClient.get<Lawyer[]>("/firm/members");
  },

  inviteMember(email: string, role: FirmMemberRole) {
    return apiClient.post("/firm/members/invite", { email, role });
  },

  updateMemberRole(id: string, role: FirmMemberRole) {
    return apiClient.put(`/firm/members/${id}/role`, { role });
  },

  removeMember(id: string) {
    return apiClient.delete(`/firm/members/${id}`);
  },
};
