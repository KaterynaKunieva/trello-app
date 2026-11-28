import { useState, useMemo, useCallback, ChangeEvent, FocusEvent } from 'react';
import { InputValidationRules, FormElement, FormConfig, ValidationErrors } from './types';
import { getByPath, getPartialObjByPath, setByPath, applyToAllValues } from '../../utils/objects';
import { convertToBase64 } from '../../utils/base64';

function isEmptyValue(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    (typeof value === 'object' && Object.keys(value).length === 0) ||
    (typeof value === 'string' && value.trim() === '') ||
    (Array.isArray(value) && value.length === 0)
  );
}

export function useFormData<T extends Record<string, unknown>>(
  initialValues: T,
  config: FormConfig<T>
): {
  values: T;
  errors: ValidationErrors<T>;
  isValidForm: boolean;
  validateField: (name: string) => boolean;
  validateForm: () => boolean;
  onInputChange: (e?: ChangeEvent<FormElement>, el?: { name: string; type: string; value: string }) => Promise<void>;
  onBlur: (e: FocusEvent<FormElement>) => void;
  getPartialValue: (name: string) => T;
  resetData: (newValues: T | ((prev: T) => T)) => void;
  setFieldError: (name: string, err: string) => void;
  cleanErrors: () => void;
} {
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<ValidationErrors<T>>({});

  const resetData = useCallback((newValues: T | ((prev: T) => T)) => {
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

  const cleanErrors = (): void => {
    setErrors({});
  };

  const setFieldError = (name: string, err: string): void => {
    setErrors((prev) => setByPath(prev, name, err));
  };

  const getPartialValue = (name: string): T => getPartialObjByPath(values, name);

  const isValidForm = useMemo((): boolean => {
    let isValid = true;
    applyToAllValues(errors, (path) => {
      const error = getByPath(errors, path);
      if (isValid && typeof error === 'string' && getByPath(errors, path).trim() !== '') {
        isValid = false;
      }
    });
    return isValid;
  }, [errors]);

  const validateField = (name: string): boolean => {
    const { rules } = getByPath<{ rules: InputValidationRules }>(config, name);
    const rawValue = getByPath(values, name);
    const value = typeof rawValue === 'string' ? rawValue.trim() : rawValue;

    if (!rules) {
      return true;
    }

    let isValid = true;

    if (rules.required && isEmptyValue(value)) {
      setErrors((prev) => setByPath(prev, name, `${name} is required`));
      isValid = false;
    } else if (rules.pattern) {
      let pattern: RegExp;
      let message: string;
      if (rules.pattern instanceof RegExp) {
        pattern = rules.pattern;
        message = `Invalid ${name}`;
      } else {
        pattern = rules.pattern.value;
        message = rules.pattern.message;
      }
      if (!pattern.test(value)) {
        setErrors((prev) => setByPath(prev, name, message));
        isValid = false;
      }
    } else if (
      rules.isEqualTo &&
      values[typeof rules.isEqualTo === 'object' ? rules.isEqualTo.value : rules.isEqualTo] !== value
    ) {
      isValid = false;
      setErrors((prev) =>
        setByPath(
          prev,
          name,
          typeof rules.isEqualTo === 'object' ? rules.isEqualTo.message : `${name} must be equal to ${rules.isEqualTo}`
        )
      );
    } else if (rules.validate) {
      if (!(typeof rules.validate === 'object' ? rules.validate.value(value) : rules.validate(value))) {
        isValid = false;
      }
      setErrors((prev) =>
        setByPath(prev, name, typeof rules.validate === 'object' ? rules.validate.message : `Invalid value`)
      );
    }

    if (typeof rules?.min === 'number' && Number(value) < rules.min) {
      isValid = false;
      setErrors((prev) => setByPath(prev, name, `${name} must be at least ${rules.min}`));
    }

    if (typeof rules?.max === 'number' && Number(value) > rules.max) {
      isValid = false;
      setErrors((prev) => setByPath(prev, name, `${name} must be at most ${rules.max}`));
    }

    if (isValid) {
      setFieldError(name, '');
    }

    return isValid;
  };

  const validateForm = (): boolean => {
    let isValid = true;
    applyToAllValues(values, (path) => {
      if (!validateField(path)) {
        isValid = false;
      }
    });
    return isValid;
  };

  const onInputChange = async (
    e?: ChangeEvent<FormElement>,
    el?: { name: string; type: string; value: string }
  ): Promise<void> => {
    const target = e?.target ?? el;
    if (!target) {
      return;
    }

    const { name, type } = target;

    setFieldError(name, '');

    if (type === 'file') {
      const inputEl = e?.target as HTMLInputElement;
      const file = inputEl.files?.[0] || '';
      if (!file) return;
      try {
        const base64String = await convertToBase64(file);
        setValues((prev) => setByPath(prev, name, base64String));
      } catch (err: unknown) {
        setErrors((prev) => setByPath(prev, name, `Error loading image: ${err}`));
      }
    } else {
      setValues((prev) => setByPath(prev, name, target.value));
    }
  };

  const onBlur = (e: FocusEvent<FormElement>): void => {
    const fieldName = e.target.name;
    validateField(fieldName);
    applyToAllValues(values, (path) => {
      const { rules } = getByPath<{ rules: InputValidationRules }>(config, path);
      const isConnectedValidation =
        (typeof rules.isEqualTo === 'object' ? rules.isEqualTo.value : rules.isEqualTo) === fieldName;
      if (isConnectedValidation && !isEmptyValue(getByPath(values, path))) {
        validateField(path);
      }
    });
  };

  return {
    values,
    errors,
    isValidForm,
    validateField,
    validateForm,
    onInputChange,
    onBlur,
    getPartialValue,
    resetData,
    setFieldError,
    cleanErrors,
  };
}
