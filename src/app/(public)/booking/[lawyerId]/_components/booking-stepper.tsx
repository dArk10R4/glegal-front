"use client";

import { Check } from "lucide-react";
import { motion } from "framer-motion";
import { useDictionary } from "@/lib/i18n/use-dictionary";
import { cn } from "@/lib/utils";

const stepKeys = [
  "booking.selectService",
  "booking.selectDateTime",
  "booking.summary",
  "booking.payment",
  "booking.confirmation",
];

interface BookingStepperProps {
  currentStep: number;
}

export function BookingStepper({ currentStep }: BookingStepperProps) {
  const { t } = useDictionary();

  return (
    <div className="mb-8">
      <div className="hidden sm:flex items-center justify-between">
        {stepKeys.map((key, i) => {
          const step = i + 1;
          const isCompleted = step < currentStep;
          const isActive = step === currentStep;

          return (
            <div key={key} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-all",
                    isCompleted && "bg-gold text-gold-foreground",
                    isActive && "bg-primary text-primary-foreground ring-4 ring-primary/20",
                    !isCompleted && !isActive && "bg-muted text-muted-foreground",
                  )}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : step}
                </div>
                <span
                  className={cn(
                    "mt-2 text-xs whitespace-nowrap",
                    isActive ? "text-foreground font-medium" : "text-muted-foreground",
                  )}
                >
                  {t(key)}
                </span>
              </div>
              {step < 5 && (
                <div className="flex-1 mx-3 mt-[-1.25rem]">
                  <div className="relative h-0.5 bg-border rounded-full overflow-hidden">
                    {isCompleted && (
                      <motion.div
                        className="absolute inset-y-0 left-0 bg-gold"
                        initial={{ width: 0 }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="sm:hidden text-center">
        <p className="text-xs text-muted-foreground">
          {t("booking.step")} {currentStep} {t("booking.of")} 5
        </p>
        <p className="mt-1 font-medium">{t(stepKeys[currentStep - 1])}</p>
      </div>
    </div>
  );
}
