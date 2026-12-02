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

const EMAIL_RULES = {
  rules: {
    required: true,
    pattern: {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'Invalid email',
    },
  },
};

const REGISTER_VALIDATION_RULES = {
  email: EMAIL_RULES,
  password: {
    rules: {
      required: true,
      trim: false,
      pattern: {
        value: /^\S+$/,
        message: 'Password must not contain spaces',
      },
      validate: {
        value: (pwd: string): boolean => getPasswordLevel(pwd) >= AT_LEAST_LVL,
        message: `Password must be at least ${PASSWORD_LEVELS[AT_LEAST_LVL].label}`,
      },
    },
  },
  repeat_password: {
    rules: {
      required: true,
      trim: false,
      isEqualTo: {
        value: 'password',
        message: 'Passwords not equal',
      },
    },
  },
};

const LOGIN_VALIDATION_RULES = {
  email: EMAIL_RULES,
  password: {
    rules: {
      required: true,
      trim: false,
    },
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
