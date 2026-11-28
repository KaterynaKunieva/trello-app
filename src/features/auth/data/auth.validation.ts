import { CredentialsDto } from '../types/auth.dto';

export type RegisterForm = CredentialsDto & { repeat_password: string };

type PasswordLevel = {
  id: string;
  label: string;
  color: string;
  validate: (pwd: string) => boolean;
};

const AT_LEAST_LVL = 2;

export const PASSWORD_LEVELS: PasswordLevel[] = [
  {
    id: 'weak',
    label: 'Weak',
    color: '#e74c3c',
    validate: (pwd: string): boolean => pwd.length >= 6,
  },
  {
    id: 'medium',
    label: 'Medium',
    color: '#e67e22',
    validate: (pwd: string): boolean => /[a-z]/.test(pwd) && /[A-Z]/.test(pwd),
  },
  {
    id: 'strong',
    label: 'Strong',
    color: '#f1c40f',
    validate: (pwd: string): boolean => /\d/.test(pwd),
  },
  {
    id: 'very-strong',
    label: 'Very strong',
    color: '#2ecc71',
    validate: (pwd: string): boolean => /[^A-Za-z0-9]/.test(pwd),
  },
];

export const getPasswordLevel = (pwd: string): number => {
  for (let i = 0; i < PASSWORD_LEVELS.length; i++) {
    const lvl = PASSWORD_LEVELS[i];
    const isCurValid = lvl.validate(pwd);
    if (!isCurValid) {
      return i;
    }
  }
  return PASSWORD_LEVELS.length - 1;
};

const VALIDATION_RULES = {
  email: {
    rules: {
      required: true,
      pattern: {
        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: 'Invalid email',
      },
    },
  },
  password: {
    rules: {
      required: true,
      validate: {
        value: (pwd: string): boolean => getPasswordLevel(pwd) === AT_LEAST_LVL,
        message: `Password must be at least ${PASSWORD_LEVELS[AT_LEAST_LVL].label}`,
      },
    },
  },
  repeat_password: {
    rules: {
      required: true,
      isEqualTo: {
        value: 'password',
        message: 'Passwords not equal',
      },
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

export { VALIDATION_RULES, DEFAULT_LOGIN_VALUES, DEFAULT_REGISTER_VALUES };
