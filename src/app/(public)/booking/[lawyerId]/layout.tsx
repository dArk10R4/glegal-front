"use client";

import { usePathname } from "next/navigation";
import { BookingStepper } from "./_components/booking-stepper";
import { PageTransition } from "@/components/motion/page-transition";

function getStep(pathname: string): number {
  if (pathname.includes("/service")) return 1;
  if (pathname.includes("/schedule")) return 2;
  if (pathname.includes("/summary")) return 3;
  if (pathname.includes("/payment")) return 4;
  if (pathname.includes("/confirmation")) return 5;
  return 1;
}

export default function BookingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const currentStep = getStep(pathname);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <BookingStepper currentStep={currentStep} />
      <PageTransition key={currentStep}>{children}</PageTransition>
    </div>
  );
}
