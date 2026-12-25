import { isEmptyValue } from './rules';
import { FieldValidationResult, FormSchema, FormValidationResult, RuleResult } from './types';

export type Validator<TForm = unknown> = {
  transformField: <Key extends keyof TForm>(key: Key, value: TForm[Key]) => TForm[Key];
  transformForm: (values: TForm) => TForm;
  validateForm: (values: TForm) => FormValidationResult<TForm>;
  getDependents: (key: keyof TForm) => (keyof TForm)[];
};

function createValidator<TForm extends Record<string, unknown>>(schema: FormSchema<TForm>): Validator<TForm> {
  const dependencies: Partial<Record<keyof TForm, Set<keyof TForm>>> = {};

  (Object.keys(schema) as (keyof TForm)[]).forEach((fieldKey) => {
    const rules = schema[fieldKey]?.rules;

    rules?.forEach((rule) => {
      rule?.dependsOn?.forEach((dependsOnKey) => {
        const set = dependencies[dependsOnKey] ?? new Set();
        set.add(fieldKey);
        dependencies[dependsOnKey] = set;
      });
    });
  });

  function getDependents(key: keyof TForm): (keyof TForm)[] {
    return Array.from(dependencies[key] ?? []);
  }

  function transformField<Key extends keyof TForm>(key: Key, value: TForm[Key]): TForm[Key] {
    const fieldSchema = schema[key];
    const transform = fieldSchema?.transform;

    if (!fieldSchema || !transform) return value;

    return transform(value);
  }

  function transformForm(values: TForm): TForm {
    const transformedForm = { ...values };

    (Object.keys(values) as (keyof TForm)[]).forEach((fieldKey) => {
      transformedForm[fieldKey] = transformField(fieldKey, values[fieldKey]);
    });

    return transformedForm;
  }

  function validateFieldWithoutTransform(values: TForm, key: keyof TForm): FieldValidationResult {
    const fieldSchema = schema[key];
    const value = values[key];
    const isRequired = fieldSchema?.rules?.some((rule) => rule.isRequired);

    const errors: string[] = [];
    const hints: RuleResult[] = [];
    const results: RuleResult[] = [];

    // don't validate optional empty fields
    if (isRequired || !isEmptyValue(value)) {
      fieldSchema?.rules?.forEach((rule) => {
        const isRulePassed = rule.validate(value, values);
        const result = {
          id: rule.id,
          message: rule.message,
          severity: rule.severity,
          isPassed: isRulePassed,
        };
        results.push(result);
        if (rule.severity === 'hint') {
          hints.push(result);
        }
        if (!isRulePassed && rule.severity === 'error') {
          errors.push(rule.message);
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
      hints,
      results,
    };
  }

  function validateForm(values: TForm): FormValidationResult<TForm> {
    let isValid = true;
    const transformedForm = transformForm(values);
    const results: Partial<Record<keyof TForm, FieldValidationResult>> = {};
    (Object.keys(transformedForm) as (keyof TForm)[]).forEach((key) => {
      const fieldValidationResult = validateFieldWithoutTransform(transformedForm, key);
      results[key] = fieldValidationResult;
      isValid = isValid && fieldValidationResult.isValid;
    });
    return {
      isValid,
      results,
    };
  }

  return {
    transformField,
    transformForm,
    validateForm,
    getDependents,
  };
}

export default createValidator;
