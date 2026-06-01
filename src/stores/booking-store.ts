import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Service, Lawyer, MeetingType } from "@/types";

interface BookingState {
  lawyerId: string | null;
  lawyer: Lawyer | null;
  service: Service | null;
  date: string | null;
  startTime: string | null;
  endTime: string | null;
  meetingType: MeetingType | null;
  clientNotes: string;
  bookingId: string | null;
  bookingCreatedAt: string | null;
  setLawyer: (lawyer: Lawyer) => void;
  setService: (service: Service) => void;
  setSchedule: (date: string, startTime: string, endTime: string) => void;
  setMeetingType: (type: MeetingType) => void;
  setClientNotes: (notes: string) => void;
  setBookingId: (id: string, createdAt: string) => void;
  reset: () => void;
}

const initialState = {
  lawyerId: null,
  lawyer: null,
  service: null,
  date: null,
  startTime: null,
  endTime: null,
  meetingType: null,
  clientNotes: "",
  bookingId: null,
  bookingCreatedAt: null,
};

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      ...initialState,

      setLawyer: (lawyer) =>
        set({ lawyer, lawyerId: lawyer.id }),

      setService: (service) =>
        set({ service }),

      setSchedule: (date, startTime, endTime) =>
        set({ date, startTime, endTime }),

      setMeetingType: (meetingType) =>
        set({ meetingType }),

      setClientNotes: (clientNotes) =>
        set({ clientNotes }),

      setBookingId: (bookingId, bookingCreatedAt) =>
        set({ bookingId, bookingCreatedAt }),

      reset: () => set(initialState),
    }),
    { name: "glegal-booking" },
  ),
);
