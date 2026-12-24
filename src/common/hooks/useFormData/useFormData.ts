import { useState, useMemo, useCallback } from 'react';
import { ValidationErrors } from './types';
import { isEmptyValue } from '../../validation/rules';
import { FormSchema, FormValidationResult } from '../../validation/types';
import createValidator from '../../validation/engine';

export function useFormData<TForm extends Record<string, unknown>>(
  initialValues: TForm,
  schema: FormSchema<TForm>
): {
  values: TForm;
  errors: ValidationErrors<TForm>;
  validation: FormValidationResult<TForm>;
  getTransformedValue: <Key extends keyof TForm>(name: Key, value: TForm[Key]) => TForm[Key];
  getTransformedValues: () => TForm;
  setFieldValue: <Key extends keyof TForm>(name: Key, value: TForm[Key]) => void;
  resetData: (newValues: TForm | ((prev: TForm) => TForm)) => void;
  markTouchedField: (name: keyof TForm) => void;
  unmarkTouchedField: (name: keyof TForm) => void;
  markAllTouched: () => void;
  clearTouched: () => void;
} {
  const [values, setValues] = useState<TForm>(initialValues);
  const [touched, setTouched] = useState<Set<keyof TForm>>(new Set());

  const validator = useMemo(() => createValidator(schema), [schema]);
  const validation = useMemo(() => validator.validateForm(values), [validator, values]);
  const errors = useMemo(
    () =>
      (Object.keys(validation.results) as (keyof TForm)[]).reduce<Partial<Record<keyof TForm, string>>>((acc, key) => {
        if (touched.has(key)) {
          return {
            ...acc,
            [key]: validation.results[key]?.errors[0], // display first validation error
          };
        }
        return acc;
      }, {}),
    [validation, touched]
  );

  const resetData = useCallback((newValues: TForm | ((prev: TForm) => TForm)) => {
    setValues((prev) => {
      if (typeof newValues === 'function') {
        return newValues(prev);
      }
      if (typeof newValues === 'object') {
        return newValues;
      }
      return prev;
    });
  }, []);

  const getTransformedValues = (): TForm => validator.transformForm(values);

  const getTransformedValue = <Key extends keyof TForm>(name: Key, value: TForm[Key]): TForm[Key] =>
    validator.transformField(name, value);

  const setFieldValue = <Key extends keyof TForm>(name: Key, value: TForm[Key]): void => {
    setValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const markTouchedField = (name: keyof TForm): void => {
    const notEmptyDependents = validator.getDependents(name).filter((depName) => !isEmptyValue(values[depName]));
    setTouched((prev) => new Set([...Array.from(prev), name, ...notEmptyDependents]));
  };

  const unmarkTouchedField = (name: keyof TForm): void => {
    setTouched((prev) => {
      if (!prev.has(name)) return prev;
      const next = new Set(prev);
      next.delete(name);
      return next;
    });
  };

  const markAllTouched = (): void => {
    setTouched(new Set(Object.keys(values)));
  };

  const clearTouched = (): void => {
    setTouched(new Set());
  };

  return {
    values,
    errors,
    validation,
    getTransformedValue,
    getTransformedValues,
    setFieldValue,
    resetData,
    markTouchedField,
    unmarkTouchedField,
    markAllTouched,
    clearTouched,
  };
}
