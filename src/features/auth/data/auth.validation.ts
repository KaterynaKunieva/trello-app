import { equalsTo, pattern, required } from '../../../common/validation/rules';
import { FieldConfig, FormSchema } from '../../../common/validation/types';
import { CredentialsDto } from '../types/auth.dto';

export type RegisterForm = CredentialsDto & { repeat_password: string };

type PasswordLevel = {
  id: string;
  label: string;
  validate: (pwd: string) => boolean;
};

const AT_LEAST_LVL = 2;

export const PASSWORD_LEVELS: PasswordLevel[] = [
  {
    id: 'weak',
    label: 'Weak',
    validate: (pwd: string): boolean => pwd.length >= 6,
  },
  {
    id: 'medium',
    label: 'Medium',
    validate: (pwd: string): boolean => /[a-z]/.test(pwd) && /[A-Z]/.test(pwd),
  },
  {
    id: 'strong',
    label: 'Strong',
    validate: (pwd: string): boolean => /\d/.test(pwd),
  },
  {
    id: 'very-strong',
    label: 'Very strong',
    validate: (pwd: string): boolean => /[^A-Za-z0-9\s]/.test(pwd),
  },
];

export const getPasswordLevel = (pwd: string): number => {
  for (let i = 0; i < PASSWORD_LEVELS.length; i++) {
    const lvl = PASSWORD_LEVELS[i];
    if (!lvl.validate(pwd)) {
      return i - 1;
    }
  }
  return PASSWORD_LEVELS.length - 1;
};

const EMAIL_CONFIG: FieldConfig<string> = {
  transform: (value) => value.trim(),
  rules: [required(), pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)],
};

const REGISTER_VALIDATION_RULES: FormSchema<RegisterForm> = {
  email: EMAIL_CONFIG,
  password: {
    rules: [
      required(),
      pattern(/^\S+$/),
      {
        id: 'password_complexity',
        message: `Password must be at least ${PASSWORD_LEVELS[AT_LEAST_LVL].label}`,
        validate: (pwd: string): boolean => getPasswordLevel(pwd) >= AT_LEAST_LVL,
        severity: 'hint',
      },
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
