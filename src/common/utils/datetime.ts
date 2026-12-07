// Date => "YYYY-MM-DDThh:mm"
export function dateTimeIntoInputValue(date: Date): string {
  const padStart = (n: number): string => n.toString().padStart(2, '0');
  const YY = date.getFullYear();
  const MM = padStart(date.getMonth() + 1);
  const DD = padStart(date.getDate());
  const hh = padStart(date.getHours());
  const mm = padStart(date.getMinutes());
  return `${YY}-${MM}-${DD}T${hh}:${mm}`;
}

// "YYYY-MM-DDThh:mm" => "YYYY-MM-DD hh:mm" (or null if empty)
export function inputValueIntoDateTimeApi(value?: string | null): string | null {
  const trimmed = value?.trim();
  if (!trimmed) {
    return null;
  }
  return trimmed.replace('T', ' ');
}

// "YYYY-MM-DD hh:mm" => "YYYY-MM-DDThh:mm" (or "" if empty/null)
export function dateTimeApiIntoInputValue(value?: string | null): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    return '';
  }
  return trimmed.replace(' ', 'T');
}
