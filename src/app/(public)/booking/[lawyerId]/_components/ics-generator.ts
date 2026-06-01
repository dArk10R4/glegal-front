interface IcsEventParams {
  title: string;
  description: string;
  startDate: string;
  startTime: string;
  endTime: string;
  location?: string;
  meetingLink?: string;
}

function formatIcsDate(date: string, time: string): string {
  const [y, m, d] = date.split("-");
  const [h, min] = time.split(":");
  return `${y}${m}${d}T${h}${min}00`;
}

export function generateIcsFile(params: IcsEventParams): void {
  const dtStart = formatIcsDate(params.startDate, params.startTime);
  const dtEnd = formatIcsDate(params.startDate, params.endTime);
  const now = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GLegal//Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `DTSTART;TZID=Asia/Baku:${dtStart}`,
    `DTEND;TZID=Asia/Baku:${dtEnd}`,
    `DTSTAMP:${now}`,
    `UID:${crypto.randomUUID()}@glegal.az`,
    `SUMMARY:${params.title}`,
    `DESCRIPTION:${params.description.replace(/\n/g, "\\n")}`,
  ];

  if (params.location) {
    lines.push(`LOCATION:${params.location}`);
  }
  if (params.meetingLink) {
    lines.push(`URL:${params.meetingLink}`);
  }

  lines.push("STATUS:CONFIRMED", "END:VEVENT", "END:VCALENDAR");

  const content = lines.join("\r\n");
  const blob = new Blob([content], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "glegal-booking.ics";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
