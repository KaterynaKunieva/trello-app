type FormElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

type ValidationErrors<T> = Partial<Record<keyof T, string>>;

export type { FormElement, ValidationErrors };
