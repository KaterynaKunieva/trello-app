import { useState, ChangeEvent, useEffect, useRef } from 'react';
import { useFormData } from '../useFormData/useFormData';
import { FormElement } from '../useFormData/types';
import { FormSchema } from '../../validation/types';

type FieldProps<TForm extends Record<string, unknown>, Key extends keyof TForm> = {
  name: Key;
  value: TForm[Key];
  error: string | undefined;
  onChange: (e: ChangeEvent<FormElement>) => void;
};

type InlineEditFormReturn<TForm extends Record<string, unknown>> = Pick<
  ReturnType<typeof useFormData<TForm>>,
  'values' | 'setFieldValue'
> & {
  isLoading: boolean;
  submit: <Key extends keyof TForm>(name: Key) => Promise<boolean>;
  discardChanges: () => void;
  getFieldProps: <Key extends keyof TForm = keyof TForm>(name: Key) => FieldProps<TForm, Key>;
};

function useInlineEditForm<TForm extends Record<string, unknown>>(
  initialValues: TForm,
  schema: FormSchema<TForm>,
  updateData: (data: Partial<TForm>) => Promise<void>
): InlineEditFormReturn<TForm> {
  const initialValuesRef = useRef<TForm>({ ...initialValues });

  const {
    values,
    errors,
    validation,
    markTouchedField,
    resetData,
    unmarkTouchedField,
    clearTouched,
    getTransformedValue,
    setFieldValue,
  } = useFormData<TForm>(initialValues, schema);

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const currentJson = JSON.stringify(initialValuesRef.current);
    const newJson = JSON.stringify(initialValues);

    if (currentJson !== newJson) {
      const cloned = { ...initialValues };
      initialValuesRef.current = cloned;
      resetData(cloned);
    }
  }, [initialValues, resetData]);

  const discardChanges = (): void => {
    resetData({ ...initialValuesRef.current });
    clearTouched();
  };

  const submit = async <Key extends keyof TForm>(name: Key): Promise<boolean> => {
    markTouchedField(name);
    if (!validation.results[name]?.isValid) return false;

    const newData = getTransformedValue(name, values[name]);
    const oldData = getTransformedValue(name, initialValuesRef.current[name]);

    if (newData === oldData) {
      discardChanges();
      return true;
    }

    setIsLoading(true);
    try {
      const patch: Partial<TForm> = {};
      patch[name] = newData;
      await updateData(patch);
      return true;
    } catch {
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const getFieldProps = <Key extends keyof TForm>(name: Key): FieldProps<TForm, Key> => {
    const onChange = (e: ChangeEvent<FormElement>): void => {
      const target = e?.target;
      if (!target) {
        return;
      }

      unmarkTouchedField(name);
      setFieldValue(name, target.value as TForm[Key]);
    };

    return {
      name,
      value: values[name],
      error: errors[name],
      onChange,
    };
  };

  return {
    values,
    isLoading,
    submit,
    discardChanges,
    getFieldProps,
    setFieldValue,
  };
}

export default useInlineEditForm;
