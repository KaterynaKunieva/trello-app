import { act, renderHook } from '@testing-library/react';
import { useFormData } from '../useFormData';
import { equalsTo, maxLength, minLength, pattern, required } from '../../../validation/rules';
import { FormSchema } from '../../../validation/types';

type Values = {
  email: string;
  password: string;
  repeat: string;
  age: string;
  title: string;
};

const initialValues: Values = {
  email: '',
  password: '',
  repeat: '',
  age: '20',
  title: 'Initial',
};

const schema: FormSchema<Values> = {
  email: {
    transform: (value: string): string => value.trim(),
    rules: [
      required({ message: 'Email is required' }),
      pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { message: 'Invalid email' }),
    ],
  },
  password: {
    rules: [
      required({ message: 'Password is required' }),
      pattern(/^\S+$/, { message: 'No spaces' }),
      {
        id: 'min_6',
        message: 'Too short',
        validate: (pwd: string): boolean => pwd.length >= 6,
        severity: 'error',
      },
    ],
  },
  repeat: {
    rules: [equalsTo<Values>('password', { message: 'Not equal' })],
  },
  age: {
    transform: (value: string): string => value.trim(),
    rules: [minLength(2, { message: 'Too short' }), maxLength(3, { message: 'Too long' })],
  },
  title: {
    transform: (value: string): string => value.trim(),
    rules: [required({ message: 'Title is required' }), pattern(/^[A-Za-z\s]+$/, { message: 'Invalid title' })],
  },
};

type Hook = ReturnType<typeof useFormData<Values>>;
type HookResult = { current: Hook };

const setup = (customSchema: FormSchema<Values> = schema): { result: HookResult } =>
  renderHook(() => useFormData<Values>(initialValues, customSchema));

describe('useFormData reactive validation and touched errors', () => {
  it('updates validation immediately on setFieldValue while keeping untouched errors empty', () => {
    const { result } = setup();

    expect(result.current.validation.isValid).toBe(false);
    expect(result.current.errors).toEqual({});

    act(() => {
      result.current.setFieldValue('email', '  a@b.co  ');
      result.current.setFieldValue('password', 'abcdef');
    });

    expect(result.current.validation.isValid).toBe(true);
    expect(result.current.validation.results.email?.isValid).toBe(true);
    expect(result.current.validation.results.password?.isValid).toBe(true);
    expect(result.current.validation.results.repeat?.isValid).toBe(true);
    expect(result.current.errors).toEqual({});

    act(() => {
      result.current.setFieldValue('age', '7');
    });
    expect(result.current.validation.results.age?.errors).toEqual(['Too short']);
    expect(result.current.errors.age).toBeUndefined();
  });

  it('markTouchedField exposes first error message and leaves valid fields undefined', () => {
    const { result } = setup();

    act(() => {
      result.current.setFieldValue('email', '  a@b.co  ');
      result.current.markTouchedField('password');
      result.current.markTouchedField('email');
    });

    expect(result.current.errors.password).toBe('Password is required');
    expect(result.current.errors.email).toBeUndefined();

    act(() => {
      result.current.setFieldValue('password', 'ab cd');
    });
    expect(result.current.errors.password).toBe('No spaces');

    act(() => {
      result.current.setFieldValue('password', 'abcde');
    });
    expect(result.current.errors.password).toBe('Too short');

    act(() => {
      result.current.setFieldValue('password', 'abcdef');
    });
    expect(result.current.errors.password).toBeUndefined();
  });

  it('markTouchedField also touches non-empty dependent fields', () => {
    const { result } = setup();

    act(() => {
      result.current.setFieldValue('password', 'abcdef');
      result.current.setFieldValue('repeat', 'abcdef');
    });

    act(() => {
      result.current.setFieldValue('password', 'uvwxyz');
    });

    act(() => {
      result.current.markTouchedField('password');
    });

    expect(result.current.errors.repeat).toBe('Not equal');

    act(() => {
      result.current.setFieldValue('password', 'abcdef');
      result.current.markTouchedField('password');
    });

    expect(result.current.errors.repeat).toBeUndefined();
  });

  it('markTouchedField does not touch empty dependent fields', () => {
    const { result } = setup();

    act(() => {
      result.current.setFieldValue('password', 'abcdef');
      result.current.markTouchedField('password');
    });

    expect(result.current.errors.repeat).toBeUndefined();
  });

  it('unmarkTouchedField hides only that field error', () => {
    const { result } = setup();

    act(() => {
      result.current.markAllTouched();
    });
    expect(result.current.errors.email).toBe('Email is required');
    expect(result.current.errors.password).toBe('Password is required');

    act(() => {
      result.current.unmarkTouchedField('email');
    });
    expect(result.current.errors.email).toBeUndefined();
    expect(result.current.errors.password).toBe('Password is required');
  });

  it('markAllTouched exposes all current errors and clearTouched hides them all', () => {
    const { result } = setup();

    act(() => {
      result.current.setFieldValue('title', 'Bad123');
      result.current.markAllTouched();
    });

    expect(result.current.errors).toEqual({
      email: 'Email is required',
      password: 'Password is required',
      repeat: undefined,
      age: undefined,
      title: 'Invalid title',
    });

    act(() => {
      result.current.clearTouched();
    });

    expect(result.current.errors).toEqual({});
  });
});

describe('useFormData utilities', () => {
  it('resetData accepts both object and updater function', () => {
    const { result } = setup();

    act(() => {
      result.current.resetData({ ...initialValues, email: 'new@example.com' });
    });
    expect(result.current.values.email).toBe('new@example.com');

    act(() => {
      result.current.resetData((prev) => ({ ...prev, age: '30' }));
    });
    expect(result.current.values.age).toBe('30');
    expect(result.current.values.email).toBe('new@example.com');
  });

  it('getTransformedValue and getTransformedValues apply field transforms and preserve untransformed fields', () => {
    const { result } = setup();

    act(() => {
      result.current.setFieldValue('email', '  a@b.co ');
      result.current.setFieldValue('password', ' abc ');
      result.current.setFieldValue('repeat', ' abc ');
      result.current.setFieldValue('title', '  Clean  ');
    });

    expect(result.current.getTransformedValue('email', '  x@y.z  ')).toBe('x@y.z');
    expect(result.current.getTransformedValue('password', ' raw ')).toBe(' raw ');
    expect(result.current.getTransformedValues()).toEqual({
      email: 'a@b.co',
      password: ' abc ',
      repeat: ' abc ',
      age: '20',
      title: 'Clean',
    });
  });

  it('leaves fields without schema config untransformed and valid', () => {
    const { result } = setup({});

    act(() => {
      result.current.setFieldValue('email', ' x ');
    });
    expect(result.current.getTransformedValues().email).toBe(' x ');
    expect(result.current.validation.isValid).toBe(true);
  });
});
