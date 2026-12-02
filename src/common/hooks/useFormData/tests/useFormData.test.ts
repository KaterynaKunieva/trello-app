import { act, renderHook } from '@testing-library/react';
import { useFormData } from '../useFormData';
import { FormConfig } from '../types';

type Values = { email: string; password: string; repeat: string };

const initialValues: Values = { email: '', password: '', repeat: '' };

const config: FormConfig<Values> = {
  email: {
    rules: {
      required: true,
      pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' },
    },
  },
  password: {
    rules: {
      required: true,
      trim: false,
      pattern: { value: /^\S+$/, message: 'No spaces' },
      validate: { value: (pwd: string): boolean => pwd.length >= 6, message: 'Too short' },
    },
  },
  repeat: {
    rules: {
      trim: false,
      isEqualTo: { value: 'password', message: 'Not equal' },
    },
  },
};

type Hook = ReturnType<typeof useFormData<Values>>;
type HookResult = { current: Hook };

const setup = (): { result: HookResult } => renderHook(() => useFormData<Values>(initialValues, config));

const type = (result: HookResult, name: keyof Values, value: string): Promise<void> =>
  act(async () => {
    await result.current.onInputChange(undefined, { name, type: 'text', value });
  });
describe('useFormData.validateField', () => {
  it('reports required', async () => {
    const { result } = setup();
    act(() => {
      expect(result.current.validateField('email')).toBe(false);
    });
    expect(result.current.errors.email).toBe('email is required');
  });

  it('runs pattern AND validate on the same field (first broken rule wins)', async () => {
    const { result } = setup();

    await type(result, 'password', 'ab cd');
    act(() => {
      result.current.validateField('password');
    });
    expect(result.current.errors.password).toBe('No spaces');

    await type(result, 'password', 'abcde');
    act(() => {
      result.current.validateField('password');
    });
    expect(result.current.errors.password).toBe('Too short');

    await type(result, 'password', 'abcdef');
    act(() => {
      expect(result.current.validateField('password')).toBe(true);
    });
    expect(result.current.errors.password).toBe('');
  });

  it('trims by default', async () => {
    const { result } = setup();
    await type(result, 'email', '  a@b.co  ');
    act(() => {
      expect(result.current.validateField('email')).toBe(true);
    });
  });

  it('does not trim when trim: false', async () => {
    const { result } = setup();
    await type(result, 'password', 'abcdef ');
    act(() => {
      expect(result.current.validateField('password')).toBe(false);
    });
    expect(result.current.errors.password).toBe('No spaces');
  });

  it('isEqualTo compares normalized values', async () => {
    const { result } = setup();
    await type(result, 'password', 'abcdef');
    await type(result, 'repeat', 'abcdef ');
    act(() => {
      expect(result.current.validateField('repeat')).toBe(false);
    });
    expect(result.current.errors.repeat).toBe('Not equal');

    await type(result, 'repeat', 'abcdef');
    act(() => {
      expect(result.current.validateField('repeat')).toBe(true);
    });
  });

  it('returns true for fields without rules', () => {
    const { result } = renderHook(() => useFormData<Values>(initialValues, {}));
    expect(result.current.validateField('email')).toBe(true);
  });
});

describe('useFormData.getSanitizedValues', () => {
  it('trims fields with default trim, keeps trim: false fields untouched', async () => {
    const { result } = setup();
    await type(result, 'email', '  a@b.co ');
    await type(result, 'password', ' abc ');
    expect(result.current.getSanitizedValues()).toEqual({ email: 'a@b.co', password: ' abc ', repeat: '' });
  });

  it('does not touch fields without rules', async () => {
    const { result } = renderHook(() => useFormData<Values>(initialValues, {}));
    await act(async () => {
      await result.current.onInputChange(undefined, { name: 'email', type: 'text', value: ' x ' });
    });
    expect(result.current.getSanitizedValues().email).toBe(' x ');
  });
});
