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
