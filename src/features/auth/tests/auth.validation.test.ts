import createValidator from '../../../common/validation/engine';
import {
  getPasswordLevel,
  LOGIN_VALIDATION_RULES,
  PASSWORD_LEVELS,
  REGISTER_VALIDATION_RULES,
  RegisterForm,
} from '../data/auth.validation';

describe('getPasswordLevel', () => {
  it.each([
    ['empty', '', -1],
    ['no matching hint chars', '!!!!!!!!', -1],
    ['short with 1 hint (< 8 chars)', 'abcde', 0],
    ['short with all 4 hints (< 8 chars, capped at 0)', 'Ab1_', 0],
    ['8 chars, lowercase only (1 hint)', 'abcdefgh', 0],
    ['8 chars, digits only (1 hint)', '12345678', 0],
    ['8 chars, mixed case (2 hints)', 'Abcdefgh', 1],
    ['8 chars, lowercase + digit (2 hints)', 'abcdefg1', 1],
    ['8 chars, mixed case + digit (3 hints)', 'Abcdefg1', 2],
    ['8 chars, lowercase + digit + symbol (3 hints)', 'abcdef1_', 2],
    ['8 chars, all 4 hints', 'Abcdef1_', 3],
    ['space is not a special char', 'Abcdef1 ', 2],
  ])('%s: "%s" -> level %i', (_description, password, level) => {
    expect(getPasswordLevel(password)).toBe(level);
  });

  it('never exceeds the last level', () => {
    expect(getPasswordLevel('Abcdef1_*^&-')).toBe(PASSWORD_LEVELS.length - 1);
  });
});

describe('REGISTER_VALIDATION_RULES', () => {
  const validator = createValidator(REGISTER_VALIDATION_RULES);

  const makeForm = (overrides: Partial<RegisterForm> = {}): RegisterForm => ({
    email: 'user@example.com',
    password: 'Abcdefg1',
    repeat_password: 'Abcdefg1',
    ...overrides,
  });

  it.each([
    ['Abcdefg1', true],
    ['abcdef1_', true],
    ['Abcdef1_', true],
    ['Abcdefgh', false],
    ['abcdefg1', false],
  ])('password_complexity rule: "%s" -> isPassed %s (error severity)', (password, isPassed) => {
    const result = validator.validateForm(makeForm({ password, repeat_password: password })).results.password;
    const complexity = result?.results.find((r) => r.id === 'password_complexity');
    expect(complexity).toBeDefined();
    expect(complexity?.severity).toBe('error');
    expect(complexity?.isPassed).toBe(isPassed);
  });

  it('requires min length 8 even when all hints pass and reports each hint status', () => {
    const shortResult = validator.validateForm(makeForm({ password: 'Ab1_', repeat_password: 'Ab1_' })).results
      .password;
    expect(shortResult?.isValid).toBe(false);
    expect(shortResult?.errors).toContain('at least 8 symbols');
    expect(shortResult?.hints).toHaveLength(4);
    expect(shortResult?.hints.every((h) => h.isPassed)).toBe(true);

    const lowerOnlyResult = validator.validateForm(makeForm({ password: 'abcdefgh', repeat_password: 'abcdefgh' }))
      .results.password;
    expect(lowerOnlyResult?.hints).toHaveLength(4);
    expect(lowerOnlyResult?.hints.filter((h) => h.isPassed).map((h) => h.id)).toEqual(['lower']);
  });

  it.each([
    ['Abcdefg1', true],
    [' Abcdefg1', false],
    ['Abcdefg1 ', false],
    ['Abcd efg1', false],
  ])('no-spaces pattern on password: "%s" -> isValid %s', (password, isValid) => {
    const result = validator.validateForm(makeForm({ password, repeat_password: password })).results.password;
    expect(result?.isValid).toBe(isValid);
  });

  it('trims email but does not trim password or repeat_password', () => {
    const transformed = validator.transformForm({
      email: '  user@example.com  ',
      password: ' Abcde1 ',
      repeat_password: ' Abcde1 ',
    });
    expect(transformed).toEqual({
      email: 'user@example.com',
      password: ' Abcde1 ',
      repeat_password: ' Abcde1 ',
    });
  });

  it('validates repeat_password equality against password and tracks dependency', () => {
    expect(validator.getDependents('password')).toContain('repeat_password');
    expect(validator.validateForm(makeForm({ repeat_password: 'Abcdefg1' })).results.repeat_password?.isValid).toBe(
      true
    );
    expect(validator.validateForm(makeForm({ repeat_password: 'Abcdefg1 ' })).results.repeat_password?.isValid).toBe(
      false
    );
    expect(validator.validateForm(makeForm({ repeat_password: 'Other123' })).results.repeat_password?.isValid).toBe(
      false
    );
  });
});

describe('LOGIN_VALIDATION_RULES', () => {
  const validator = createValidator(LOGIN_VALIDATION_RULES);

  it('trims email and validates email pattern', () => {
    expect(validator.transformField('email', '  a@b.co  ')).toBe('a@b.co');
    expect(validator.validateForm({ email: '  a@b.co  ', password: 'x' }).results.email?.isValid).toBe(true);
    expect(validator.validateForm({ email: 'bad-email', password: 'x' }).results.email?.isValid).toBe(false);
  });

  it('requires password without trimming it', () => {
    expect(validator.transformField('password', ' secret ')).toBe(' secret ');
    expect(validator.validateForm({ email: 'a@b.co', password: '' }).results.password?.isValid).toBe(false);
    expect(validator.validateForm({ email: 'a@b.co', password: ' secret ' }).results.password?.isValid).toBe(true);
  });
});
