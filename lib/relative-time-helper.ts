
import { formatDistanceToNowStrict } from "date-fns";

export function getRelativeTime(date: Date | string) {
  return formatDistanceToNowStrict(new Date(date), {
    addSuffix: true,
  });
}