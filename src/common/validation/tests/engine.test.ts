import createValidator from '../engine';
import { equalsTo, minLength, pattern, required } from '../rules';
import { FormSchema } from '../types';

type SampleForm = {
  email: string;
  password: string;
  confirm: string;
  nickname: string;
};

const schema: FormSchema<SampleForm> = {
  email: {
    transform: (value: string): string => value.trim(),
    rules: [required({ message: 'Email required' }), pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { message: 'Bad email' })],
  },
  password: {
    rules: [
      required({ message: 'Password required' }),
      minLength(6, { message: 'Too short' }),
      {
        id: 'has_digit',
        message: 'Add a digit for stronger password',
        validate: (value: string): boolean => /\d/.test(value),
        severity: 'hint',
      },
    ],
  },
  confirm: {
    rules: [equalsTo<SampleForm>('password', { message: 'Must match password' })],
  },
  nickname: {
    rules: [minLength(3, { message: 'Nickname too short' })],
  },
};

describe('createValidator', () => {
  const validator = createValidator(schema);

  describe('transformField and transformForm', () => {
    it('transforms fields that define a transform and leaves others untouched', () => {
      expect(validator.transformField('email', '  a@b.co  ')).toBe('a@b.co');
      expect(validator.transformField('password', '  secret  ')).toBe('  secret  ');
    });

    it('transformForm returns a new object without mutating the input', () => {
      const input: SampleForm = {
        email: '  user@example.com  ',
        password: ' abcdef ',
        confirm: ' abcdef ',
        nickname: '  ',
      };
      const transformed = validator.transformForm(input);

      expect(transformed).not.toBe(input);
      expect(transformed).toEqual({
        email: 'user@example.com',
        password: ' abcdef ',
        confirm: ' abcdef ',
        nickname: '  ',
      });
      expect(input.email).toBe('  user@example.com  ');
    });

    it('returns field value unchanged when field is absent from schema', () => {
      const emptyValidator = createValidator<SampleForm>({});
      expect(emptyValidator.transformField('email', '  keep  ')).toBe('  keep  ');
    });
  });

  describe('validateForm', () => {
    it('transforms values before validating', () => {
      const result = validator.validateForm({ email: '  user@example.com  ', password: '', confirm: '', nickname: '' })
        .results.email;
      expect(result?.isValid).toBe(true);
      expect(result?.errors).toEqual([]);
    });

    it('skips optional empty fields', () => {
      const result = validator.validateForm({ email: '', password: '', confirm: '', nickname: '   ' }).results.nickname;
      expect(result).toEqual({ isValid: true, errors: [], hints: [], results: [] });
    });

    it('validates optional non-empty fields', () => {
      const result = validator.validateForm({ email: '', password: '', confirm: '', nickname: 'ab' }).results.nickname;
      expect(result?.isValid).toBe(false);
      expect(result?.errors).toEqual(['Nickname too short']);
    });

    it('validates required empty fields', () => {
      const result = validator.validateForm({ email: '   ', password: '', confirm: '', nickname: '' }).results.email;
      expect(result?.isValid).toBe(false);
      expect(result?.errors).toEqual(['Email required', 'Bad email']);
      expect(result?.results).toHaveLength(2);
      expect(result?.results.every((ruleResult) => !ruleResult.isPassed)).toBe(true);
    });

    it('records failed hint rules in results without failing isValid or adding to errors', () => {
      const result = validator.validateForm({ email: '', password: 'abcdef', confirm: '', nickname: '' }).results
        .password;
      expect(result?.isValid).toBe(true);
      expect(result?.errors).toEqual([]);
      expect(result?.hints).toEqual([
        {
          id: 'has_digit',
          message: 'Add a digit for stronger password',
          severity: 'hint',
          isPassed: false,
        },
      ]);
      expect(result?.results).toEqual([
        { id: 'required', message: 'Password required', severity: 'error', isPassed: true },
        { id: 'minLength_6', message: 'Too short', severity: 'error', isPassed: true },
        {
          id: 'has_digit',
          message: 'Add a digit for stronger password',
          severity: 'hint',
          isPassed: false,
        },
      ]);
    });

    it('keeps passed hint rules in hints with isPassed true', () => {
      const result = validator.validateForm({ email: '', password: 'abcdef1', confirm: '', nickname: '' }).results
        .password;
      expect(result?.isValid).toBe(true);
      expect(result?.errors).toEqual([]);
      expect(result?.hints).toEqual([
        {
          id: 'has_digit',
          message: 'Add a digit for stronger password',
          severity: 'hint',
          isPassed: true,
        },
      ]);
    });

    it('returns isValid true when all error-severity rules pass', () => {
      const result = validator.validateForm({
        email: '  user@example.com  ',
        password: 'abcdef',
        confirm: 'abcdef',
        nickname: '',
      });
      expect(result.isValid).toBe(true);
      expect(result.results.email?.isValid).toBe(true);
      expect(result.results.password?.isValid).toBe(true);
      expect(result.results.confirm?.isValid).toBe(true);
      expect(result.results.nickname?.isValid).toBe(true);
    });

    it('returns isValid false when any field fails an error-severity rule', () => {
      const result = validator.validateForm({
        email: 'user@example.com',
        password: 'abcdef',
        confirm: 'different',
        nickname: '',
      });
      expect(result.isValid).toBe(false);
      expect(result.results.confirm?.isValid).toBe(false);
      expect(result.results.confirm?.errors).toEqual(['Must match password']);
    });
  });

  describe('getDependents', () => {
    it('returns dependent field keys declared via dependsOn', () => {
      expect(validator.getDependents('password')).toEqual(['confirm']);
    });

    it('returns empty array when no fields depend on the key', () => {
      expect(validator.getDependents('email')).toEqual([]);
      expect(validator.getDependents('nickname')).toEqual([]);
    });
  });
});
