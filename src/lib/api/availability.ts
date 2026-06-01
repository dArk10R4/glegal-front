import apiClient from "./client";
import type { TimeSlot } from "@/types";

export interface WeeklySchedule {
  slots: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
  }[];
  bufferMinutes: number;
}

export const availabilityApi = {
  getSchedule() {
    return apiClient.get<WeeklySchedule>("/lawyer/availability");
  },

  updateSchedule(data: WeeklySchedule) {
    return apiClient.put<WeeklySchedule>("/lawyer/availability", data);
  },

  blockDate(date: string) {
    return apiClient.post("/lawyer/availability/block", { date });
  },

  unblockDate(date: string) {
    return apiClient.delete("/lawyer/availability/block", {
      data: { date },
    });
  },

  getBlockedDates() {
    return apiClient.get<TimeSlot[]>("/lawyer/availability/blocked");
  },
};
