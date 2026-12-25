import { ChangeEvent, SyntheticEvent } from 'react';
import { act, renderHook } from '@testing-library/react';
import useSubmitForm from '../useSubmitForm';
import { FormElement } from '../../useFormData/types';
import { pattern, required } from '../../../validation/rules';
import { FormSchema } from '../../../validation/types';

type Values = {
  email: string;
  password: string;
};

const initialValues: Values = {
  email: '',
  password: '',
};

const schema: FormSchema<Values> = {
  email: {
    transform: (value: string): string => value.trim(),
    rules: [
      required({ message: 'email is required' }),
      pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { message: 'Invalid email' }),
    ],
  },
  password: {
    rules: [required({ message: 'password is required' })],
  },
};

const type = (
  result: { current: ReturnType<typeof useSubmitForm<Values>> },
  name: keyof Values,
  value: string
): void => {
  act(() => {
    const event = {
      target: { name, type: 'text', value },
    } as unknown as ChangeEvent<FormElement>;
    result.current.getFieldProps(name).onChange(event);
  });
};

describe('useSubmitForm', () => {
  it('exposes getFieldProps with blur validation, change error clearing, and safe missing target handling', () => {
    const request = jest.fn<Promise<void>, [Values]>().mockResolvedValue(undefined);
    const { result } = renderHook(() => useSubmitForm<Values>(initialValues, schema, request));

    const initialProps = result.current.getFieldProps('email');
    expect(initialProps.name).toBe('email');
    expect(initialProps.value).toBe('');
    expect(initialProps.error).toBeUndefined();

    act(() => {
      result.current.getFieldProps('email').onBlur();
    });
    expect(result.current.getFieldProps('email').error).toBe('email is required');

    type(result, 'email', 'invalid');
    expect(result.current.getFieldProps('email').value).toBe('invalid');
    expect(result.current.getFieldProps('email').error).toBeUndefined();

    act(() => {
      result.current.getFieldProps('email').onChange({} as ChangeEvent<FormElement>);
    });
    expect(result.current.getFieldProps('email').value).toBe('invalid');

    act(() => {
      result.current.getFieldProps('email').onBlur();
    });
    expect(result.current.getFieldProps('email').error).toBe('Invalid email');
  });

  it('calls e.preventDefault() when submit is invoked with an event', async () => {
    const request = jest.fn<Promise<void>, [Values]>().mockResolvedValue(undefined);
    const { result } = renderHook(() => useSubmitForm<Values>(initialValues, schema, request));
    const preventDefault = jest.fn();

    await act(async () => {
      await result.current.submit({ preventDefault } as unknown as SyntheticEvent);
    });

    expect(preventDefault).toHaveBeenCalledTimes(1);
  });

  it('blocks submission, marks all fields touched, and exposes errors when validation fails', async () => {
    const request = jest.fn<Promise<void>, [Values]>().mockResolvedValue(undefined);
    const { result } = renderHook(() => useSubmitForm<Values>(initialValues, schema, request));

    await act(async () => {
      await result.current.submit();
    });

    expect(request).not.toHaveBeenCalled();
    expect(result.current.errors).toEqual({
      email: 'email is required',
      password: 'password is required',
    });
    expect(result.current.validation.isValid).toBe(false);
  });

  it('submits transformed values (email trimmed, password untouched)', async () => {
    const request = jest.fn<Promise<void>, [Values]>().mockResolvedValue(undefined);
    const { result } = renderHook(() => useSubmitForm<Values>(initialValues, schema, request));

    type(result, 'email', '  user@example.com  ');
    type(result, 'password', ' secret ');

    await act(async () => {
      await result.current.submit();
    });

    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: ' secret ',
    });
    expect(result.current.validation.isValid).toBe(true);
  });

  it('sets isLoading to true while request is pending and resets to false on resolve', async () => {
    let resolveRequest: () => void = () => {};
    const pendingRequest = new Promise<void>((resolve) => {
      resolveRequest = resolve;
    });
    const request = jest.fn<Promise<void>, [Values]>().mockReturnValue(pendingRequest);
    const { result } = renderHook(() => useSubmitForm<Values>(initialValues, schema, request));

    type(result, 'email', 'user@example.com');
    type(result, 'password', 'secret');

    let submitPromise: Promise<void>;
    act(() => {
      submitPromise = result.current.submit();
    });

    expect(result.current.isLoading).toBe(true);

    await act(async () => {
      resolveRequest();
      await submitPromise;
    });

    expect(result.current.isLoading).toBe(false);
  });

  it('resets isLoading to false in finally when request rejects', async () => {
    const request = jest.fn<Promise<void>, [Values]>().mockRejectedValue(new Error('Submit failed'));
    const { result } = renderHook(() => useSubmitForm<Values>(initialValues, schema, request));

    type(result, 'email', 'user@example.com');
    type(result, 'password', 'secret');

    await act(async () => {
      await expect(result.current.submit()).rejects.toThrow('Submit failed');
    });

    expect(result.current.isLoading).toBe(false);
  });
});
