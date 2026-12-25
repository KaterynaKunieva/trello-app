import { TITLE_FIELD_CONFIG } from '../../../common/validation/rules';
import { FormSchema } from '../../../common/validation/types';

type FormBoardData = {
  title: string;
  background: string;
};

const VALIDATION_RULES: FormSchema<FormBoardData> = {
  title: TITLE_FIELD_CONFIG,
};

const DEFAULT_VALUES: FormBoardData = {
  title: '',
  background: '#ffffff',
};

export { VALIDATION_RULES, DEFAULT_VALUES, type FormBoardData };
