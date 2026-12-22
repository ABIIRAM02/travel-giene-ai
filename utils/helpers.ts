// Formats today's date as YYYY-MM-DD in IST (Asia/Kolkata)
export function getTodayIST(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export const formattedDate = (date: Date) => {
  return new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const capitaliseString = (word:string, isWordUppercase:boolean = true) => {
  return isWordUppercase ? word.charAt(0) + word.slice(1).toLocaleLowerCase() : word.charAt(0).toLocaleUpperCase() + word.slice(1)
}