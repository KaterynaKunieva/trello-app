export type Severity = 'hint' | 'error';

export type ValidationRule<TValue, TForm = unknown> = {
  id: string;
  message: string;
  validate: (value: TValue, formValues: TForm) => boolean;
  severity: Severity;
  dependsOn?: (keyof TForm)[];
  isRequired?: boolean; // flag for other rules to not validate input if it's empty and not required
};

export type RuleResult = {
  id: string;
  message: string;
  isPassed: boolean;
  severity: Severity;
};

export type FieldValidationResult = {
  isValid: boolean;
  errors: string[];
  hints: RuleResult[];
  results: RuleResult[];
};

export type FormValidationResult<TForm = unknown> = {
  isValid: boolean;
  results: Partial<Record<keyof TForm, FieldValidationResult>>;
};

export type FieldConfig<TValue, TForm = unknown> = {
  transform?: (value: TValue) => TValue;
  rules?: ValidationRule<TValue, TForm>[];
};

export type FormSchema<TForm = unknown> = {
  [K in keyof TForm]?: FieldConfig<TForm[K], TForm>;
};
