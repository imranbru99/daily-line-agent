export const WEEK_REPLIES = "WEEK_REPLIES";

export function countsAsReply(body: string) {
  return body.trim().length > 0;
}

export function countLine(days: number) {
  const replies = Math.trunc(days);
  if (replies === 1) return "1 day with a reply";
  return `${replies} days with a reply`;
}
