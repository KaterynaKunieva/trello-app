import { getPasswordLevel, PASSWORD_LEVELS, REGISTER_VALIDATION_RULES } from '../data/auth.validation';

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

describe('REGISTER_VALIDATION_RULES.password', () => {
  const { pattern, validate } = REGISTER_VALIDATION_RULES.password.rules;

  it.each([
    ['Abcde1', true],
    ['Abcde1!', true],
    ['Abcdef', false],
    ['abcde1', false],
  ])('complexity validator: "%s" -> %s', (password, isValid) => {
    expect(validate.value(password)).toBe(isValid);
  });

  it.each([
    ['Abcde1', true],
    [' Abcde1', false],
    ['Abcde1 ', false],
    ['Abc de1', false],
  ])('no-spaces pattern: "%s" -> %s', (password, isValid) => {
    expect(pattern.value.test(password)).toBe(isValid);
  });

  it('does not trim passwords', () => {
    expect(REGISTER_VALIDATION_RULES.password.rules.trim).toBe(false);
    expect(REGISTER_VALIDATION_RULES.repeat_password.rules.trim).toBe(false);
  });
});
