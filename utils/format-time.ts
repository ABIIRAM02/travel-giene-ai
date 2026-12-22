export type TimeFormat = "12h" | "24h" | "invalid";

export function detectTimeFormat(time: string): TimeFormat {
  const trimmed = time.trim();

  // 12-hour format: 1-12 hours, 00-59 minutes, optional seconds, required AM/PM
  const regex12h = /^(0?[1-9]|1[0-2]):[0-5][0-9](:[0-5][0-9])?\s?(AM|PM)$/i;

  // 24-hour format: 00-23 hours, 00-59 minutes, optional seconds, no AM/PM
  const regex24h = /^([01]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/;

  if (regex12h.test(trimmed)) return "12h";
  if (regex24h.test(trimmed)) return "24h";
  return "invalid";
}

export function formatTime(time: string): string {
  const format = detectTimeFormat(time);

  // If already 12h (e.g., "2:30 pm"), just normalize spacing & uppercase
  if (format === "12h") {
    return time
      .trim()
      .replace(/\s?(am|pm)$/i, (_, meridiem) => ` ${meridiem.toUpperCase()}`);
  }

  // If 24h (e.g., "14:30"), convert to 12h
  if (format === "24h") {
    const [hours, minutes] = time.trim().split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  }

  // Fallback if input is invalid or empty
  return time;
}
