import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { AxiosError } from "axios"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function extractErrorMessage(error: unknown): string {
  if (error instanceof AxiosError && error.response?.data) {
    const { message } = error.response.data;
    if (Array.isArray(message)) return message[0];
    if (typeof message === "string") return message;
  }
  return "An unexpected error occurred";
}
