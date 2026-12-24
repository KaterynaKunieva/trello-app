import {
  equalsTo,
  isEmptyValue,
  maxLength,
  minLength,
  pattern,
  required,
  TITLE_FIELD_CONFIG,
  TITLE_SCHEMA,
} from '../rules';
import createValidator from '../engine';

describe('isEmptyValue', () => {
  it.each<[string, unknown]>([
    ['undefined', undefined],
    ['null', null],
    ['empty string', ''],
    ['whitespace-only string', '   \t\n  '],
    ['empty array', []],
    ['empty object', {}],
  ])('returns true for %s', (_label, value) => {
    expect(isEmptyValue(value)).toBe(true);
  });

  it.each<[string, unknown]>([
    ['non-empty string', 'a'],
    ['padded string', ' a '],
    ['zero', 0],
    ['false', false],
    ['non-empty array', [1]],
    ['non-empty object', { a: 1 }],
  ])('returns false for %s', (_label, value) => {
    expect(isEmptyValue(value)).toBe(false);
  });
});

describe('validation rule builders', () => {
  it('required sets default metadata and isRequired flag', () => {
    const rule = required();
    expect(rule.id).toBe('required');
    expect(rule.message).toBe('This field is required');
    expect(rule.severity).toBe('error');
    expect(rule.isRequired).toBe(true);
    expect(rule.validate('', {})).toBe(false);
    expect(rule.validate('   ', {})).toBe(false);
    expect(rule.validate('ok', {})).toBe(true);
  });

  it('supports custom id, message, and severity overrides', () => {
    const rule = required({ id: 'custom_req', message: 'Fill me', severity: 'hint' });
    expect(rule.id).toBe('custom_req');
    expect(rule.message).toBe('Fill me');
    expect(rule.severity).toBe('hint');
    expect(rule.isRequired).toBe(true);
  });

  it('pattern validates strings against regexp and supports options', () => {
    const regex = /^\d+$/;
    const rule = pattern(regex);
    expect(rule.id).toBe(`pattern_${regex}`);
    expect(rule.message).toBe('Invalid field');
    expect(rule.severity).toBe('error');
    expect(rule.validate('123', {})).toBe(true);
    expect(rule.validate('12a', {})).toBe(false);

    const custom = pattern(regex, { id: 'digits', message: 'Digits only', severity: 'hint' });
    expect(custom.id).toBe('digits');
    expect(custom.message).toBe('Digits only');
    expect(custom.severity).toBe('hint');
  });

  it('minLength and maxLength check boundary lengths', () => {
    const minRule = minLength(3);
    expect(minRule.id).toBe('minLength_3');
    expect(minRule.message).toBe('Must contain at least 3 symbols');
    expect(minRule.validate('ab', {})).toBe(false);
    expect(minRule.validate('abc', {})).toBe(true);

    const maxRule = maxLength(5);
    expect(maxRule.id).toBe('maxLength_5');
    expect(maxRule.message).toBe('Must contain not more than 5 symbols');
    expect(maxRule.validate('abcde', {})).toBe(true);
    expect(maxRule.validate('abcdef', {})).toBe(false);
  });

  it('equalsTo compares against target field and registers dependsOn', () => {
    type Pair = { password: string; confirm: string };
    const rule = equalsTo<Pair>('password', { message: 'Passwords must match' });
    expect(rule.id).toBe('equalsTo_password');
    expect(rule.message).toBe('Passwords must match');
    expect(rule.severity).toBe('error');
    expect(rule.dependsOn).toEqual(['password']);
    expect(rule.validate('secret', { password: 'secret', confirm: 'secret' })).toBe(true);
    expect(rule.validate('secret ', { password: 'secret', confirm: 'secret ' })).toBe(false);

    const defaultRule = equalsTo<Pair>('password');
    expect(defaultRule.message).toBe('Must be equal to password');
  });
});

describe('TITLE_FIELD_CONFIG and TITLE_SCHEMA', () => {
  const validator = createValidator(TITLE_SCHEMA);

  it('trims surrounding whitespace', () => {
    expect(validator.transformField('title', '  My board  ')).toBe('My board');
    expect(TITLE_FIELD_CONFIG.transform?.('  Title  ')).toBe('Title');
  });

  it.each(['Simple Title', 'Українська назва Іі Її Єє Ґґ', 'Task_1: v2.0 & "quotes"/sub-item'])(
    'accepts valid title: %s',
    (title) => {
      const result = validator.validateForm({ title }).results.title;
      expect(result?.isValid).toBe(true);
      expect(result?.errors).toEqual([]);
    }
  );

  it.each(['', '   ', 'Bad@Title', 'Price $10', 'Bang!'])('rejects invalid title: "%s"', (title) => {
    const result = validator.validateForm({ title }).results.title;
    expect(result?.isValid).toBe(false);
    expect(result?.errors.length).toBeGreaterThan(0);
  });
});
