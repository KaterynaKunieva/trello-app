import { TITLE_FIELD_CONFIG } from '../../../common/validation/rules';
import { FormSchema } from '../../../common/validation/types';
import { CreateListDto } from '../types/list.dto';

const DEFAULT_VALUES: CreateListDto = {
  title: '',
  position: 0,
};

const VALIDATION_RULES: FormSchema<CreateListDto> = {
  title: TITLE_FIELD_CONFIG,
};

export { DEFAULT_VALUES, VALIDATION_RULES };
