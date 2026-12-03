import { CreateListDto } from '../types/ListDtos';

const DEFAULT_VALUES: CreateListDto = {
  title: '',
  position: 0,
};

const VALIDATION_RULES = {
  title: {
    rules: {
      required: true,
      pattern: {
        value: /^[A-Za-zА-Яа-яІіЇїЄєҐґ\d_.:&"/\s-]+$/,
        message: 'Allowed symbols in title: letters, numbers and -._',
      },
    },
  },
  position: {
    rules: {
      required: true,
      min: 0,
    },
  },
};

export { DEFAULT_VALUES, VALIDATION_RULES };
