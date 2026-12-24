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
    ['too short', 'ab', -1],
    ['5 chars', 'abcde', -1],
    ['6 chars, lowercase only', 'abcdef', 0],
    ['6 chars, no digit', 'Abcdef', 1],
    ['mixed case + digit, no special char', 'Abcde1', 2],
    ['mixed case + digit + special char', 'Abcde1!', 3],
    ['space is not a special char', 'Abcde1 ', 2],
    ['digits only (long)', '1234567', 0],
    ['lowercase + digit, no uppercase', 'abcde1', 0],
  ])('%s: "%s" -> level %i', (_description, password, level) => {
    expect(getPasswordLevel(password)).toBe(level);
  });

  it('never exceeds the last level', () => {
    expect(getPasswordLevel('Abcde1!@#$%^&*()')).toBe(PASSWORD_LEVELS.length - 1);
  });
});

describe('REGISTER_VALIDATION_RULES', () => {
  const validator = createValidator(REGISTER_VALIDATION_RULES);

  const makeForm = (overrides: Partial<RegisterForm> = {}): RegisterForm => ({
    email: 'user@example.com',
    password: 'Abcde1',
    repeat_password: 'Abcde1',
    ...overrides,
  });

  it.each([
    ['Abcde1', true],
    ['Abcde1!', true],
    ['Abcdef', false],
    ['abcde1', false],
  ])('password_complexity rule: "%s" -> isPassed %s (hint severity)', (password, isPassed) => {
    const result = validator.validateForm(makeForm({ password, repeat_password: password })).results.password;
    const complexity = result?.results.find((r) => r.id === 'password_complexity');
    expect(complexity).toBeDefined();
    expect(complexity?.severity).toBe('hint');
    expect(complexity?.isPassed).toBe(isPassed);
  });

  it.each([
    ['Abcde1', true],
    [' Abcde1', false],
    ['Abcde1 ', false],
    ['Abc de1', false],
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
    expect(validator.validateForm(makeForm({ repeat_password: 'Abcde1' })).results.repeat_password?.isValid).toBe(true);
    expect(validator.validateForm(makeForm({ repeat_password: 'Abcde1 ' })).results.repeat_password?.isValid).toBe(
      false
    );
    expect(validator.validateForm(makeForm({ repeat_password: 'Other1' })).results.repeat_password?.isValid).toBe(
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
