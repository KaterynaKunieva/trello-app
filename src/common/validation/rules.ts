import { FieldConfig, FormSchema, ValidationRule } from './types';

type RuleOptions = Partial<Pick<ValidationRule<unknown>, 'id' | 'message' | 'severity'>>;

export function isEmptyValue(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    (typeof value === 'object' && Object.keys(value).length === 0) ||
    (typeof value === 'string' && value.trim() === '') ||
    (Array.isArray(value) && value.length === 0)
  );
}

export function required(options?: RuleOptions): ValidationRule<unknown> {
  return {
    id: options?.id ?? 'required',
    message: options?.message ?? `This field is required`,
    validate: (value) => !isEmptyValue(value),
    severity: options?.severity ?? 'error',
    isRequired: true,
  };
}

export function pattern(regexp: RegExp, options?: RuleOptions): ValidationRule<string> {
  return {
    id: options?.id ?? `pattern_${regexp}`,
    message: options?.message ?? 'Invalid field',
    validate: (value) => regexp.test(value),
    severity: options?.severity ?? 'error',
  };
}

export function minLength(length: number, options?: RuleOptions): ValidationRule<string> {
  return {
    id: options?.id ?? `minLength_${length}`,
    message: options?.message ?? `Must contain at least ${length} symbols`,
    validate: (value) => value.length >= length,
    severity: options?.severity ?? 'error',
  };
}

export function maxLength(length: number, options?: RuleOptions): ValidationRule<string> {
  return {
    id: options?.id ?? `maxLength_${length}`,
    message: options?.message ?? `Must contain not more than ${length} symbols`,
    validate: (value) => value.length <= length,
    severity: options?.severity ?? 'error',
  };
}

export function equalsTo<TForm>(key: keyof TForm & string, options?: RuleOptions): ValidationRule<unknown, TForm> {
  return {
    id: options?.id ?? `equalsTo_${key}`,
    message: options?.message ?? `Must be equal to ${key}`,
    validate: (value, form) => value === form[key],
    severity: options?.severity ?? 'error',
    dependsOn: [key],
  };
}

export const TITLE_FIELD_CONFIG: FieldConfig<string> = {
  transform: (value) => value.trim(),
  rules: [required(), pattern(/^[A-Za-zА-Яа-яІіЇїЄєҐґ\d_.:&"/\s-]+$/), maxLength(100)],
};

export const TITLE_SCHEMA: FormSchema<{ title: string }> = {
  title: TITLE_FIELD_CONFIG,
};
