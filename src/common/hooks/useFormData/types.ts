type WithCustomMessage<T> =
  | T
  | {
      value: T;
      message: string;
    };

interface InputValidationRules {
  required?: boolean;
  // trim string value before validation and on submit; true by default
  trim?: boolean;
  min?: number;
  max?: number;
  pattern?: WithCustomMessage<RegExp>;
  isEqualTo?: WithCustomMessage<string>;
  validate?: WithCustomMessage<(val: string) => boolean>;
}

type FormElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

type FormConfig<T> = {
  [key in keyof T]?: T[key] extends Record<string, unknown> | undefined
    ? FormConfig<NonNullable<T[key]>>
    : { rules: InputValidationRules };
};

type ValidationErrors<T> = {
  [key in keyof T]?: T[key] extends Record<string, unknown> | undefined
    ? ValidationErrors<NonNullable<T[key]>>
    : string;
};

export type { InputValidationRules, FormElement, FormConfig, ValidationErrors };
