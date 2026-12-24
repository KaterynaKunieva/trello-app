import { useState, SyntheticEvent, ChangeEvent } from 'react';
import { useFormData } from '../useFormData/useFormData';
import { FormElement } from '../useFormData/types';
import { FormSchema } from '../../validation/types';

type FieldProps<TForm extends Record<string, unknown>, Key extends keyof TForm> = {
  name: Key;
  value: TForm[Key];
  error: string | undefined;
  onChange: (e: ChangeEvent<FormElement>) => void;
  onBlur: () => void;
};

type SubmitFormReturn<TForm extends Record<string, unknown>> = Pick<
  ReturnType<typeof useFormData<TForm>>,
  'values' | 'errors' | 'validation' | 'setFieldValue'
> & {
  isLoading: boolean;
  getFieldProps: <Key extends keyof TForm = keyof TForm>(name: Key) => FieldProps<TForm, Key>;
  submit: (e?: SyntheticEvent) => Promise<void>;
};

function useSubmitForm<TForm extends Record<string, unknown>>(
  initialValues: TForm,
  schema: FormSchema<TForm>,
  request: (data: TForm) => Promise<void>
): SubmitFormReturn<TForm> {
  const {
    values,
    errors,
    validation,
    getTransformedValues,
    markTouchedField,
    unmarkTouchedField,
    setFieldValue,
    markAllTouched,
  } = useFormData<TForm>(initialValues, schema);

  const [isLoading, setIsLoading] = useState(false);

  const submit = async (e?: SyntheticEvent): Promise<void> => {
    e?.preventDefault();
    markAllTouched();
    if (!validation.isValid) return;
    setIsLoading(true);
    try {
      await request(getTransformedValues());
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

    const onBlur = (): void => {
      markTouchedField(name);
    };

    return {
      name,
      value: values[name],
      error: errors[name],
      onChange,
      onBlur,
    };
  };

  return {
    values,
    errors,
    validation,
    isLoading,
    getFieldProps,
    setFieldValue,
    submit,
  };
}

export default useSubmitForm;
