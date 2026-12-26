import { equalsTo, maxLength, minLength, pattern, required } from '../../../common/validation/rules';
import { FieldConfig, FormSchema, ValidationRule } from '../../../common/validation/types';
import { CredentialsDto } from '../types/auth.dto';

export type RegisterForm = CredentialsDto & { repeat_password: string };

const REQUIRED_PASSED_HINTS_AMOUNT = 3;
const MIN_PASSWORD_LENGTH = 8;

type PasswordLevel = {
  id: string;
  label: string;
};

const PASSWORD_HINT_RULES: ValidationRule<string>[] = [
  pattern(/[A-Z]/, { id: 'upper', message: 'A-Z', severity: 'hint' }),
  pattern(/[a-z]/, { id: 'lower', message: 'a-z', severity: 'hint' }),
  pattern(/\d/, { id: 'decimals', message: '0-9', severity: 'hint' }),
  pattern(/[*^&_-]/, { id: 'symbols', message: '*^&_-', severity: 'hint' }),
];

export const PASSWORD_LEVELS: PasswordLevel[] = [
  {
    id: 'weak',
    label: 'Weak',
  },
  {
    id: 'medium',
    label: 'Medium',
  },
  {
    id: 'strong',
    label: 'Strong',
  },
  {
    id: 'very-strong',
    label: 'Very strong',
  },
];

const countPassedHints = (pwd: string): number => {
  const passedCount = PASSWORD_HINT_RULES.reduce((count, hint_rule) => {
    if (hint_rule.validate(pwd, undefined)) {
      return count + 1;
    }
    return count;
  }, 0);
  return passedCount;
};

export const getPasswordLevel = (pwd: string): number => {
  const level = countPassedHints(pwd) - 1;
  if (pwd.length < MIN_PASSWORD_LENGTH) {
    // not show hint if password too small
    return Math.min(level, 0);
  }
  return level;
};

const EMAIL_CONFIG: FieldConfig<string> = {
  transform: (value) => value.trim(),
  rules: [required(), maxLength(254), pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, { message: 'Invalid email' })],
};

const REGISTER_VALIDATION_RULES: FormSchema<RegisterForm> = {
  email: EMAIL_CONFIG,
  password: {
    rules: [
      required(),
      pattern(/^\S+$/, { message: 'Spaces are not allowed in password' }),
      minLength(MIN_PASSWORD_LENGTH, {
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} symbols`,
        severity: 'error',
      }),
      {
        id: 'password_complexity',
        message: `Password must be at least ${PASSWORD_LEVELS[REQUIRED_PASSED_HINTS_AMOUNT - 1].label}`,
        validate: (pwd: string): boolean => countPassedHints(pwd) >= REQUIRED_PASSED_HINTS_AMOUNT,
        severity: 'error',
      },
      ...PASSWORD_HINT_RULES,
    ],
  },
  repeat_password: {
    rules: [required(), equalsTo('password')],
  },
};

const LOGIN_VALIDATION_RULES: FormSchema<CredentialsDto> = {
  email: EMAIL_CONFIG,
  password: {
    rules: [required()],
  },
};

const DEFAULT_LOGIN_VALUES: CredentialsDto = {
  email: '',
  password: '',
};

const DEFAULT_REGISTER_VALUES: RegisterForm = {
  email: '',
  password: '',
  repeat_password: '',
};

export { REGISTER_VALIDATION_RULES, LOGIN_VALIDATION_RULES, DEFAULT_LOGIN_VALUES, DEFAULT_REGISTER_VALUES };
