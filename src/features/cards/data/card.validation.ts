import { TITLE_FIELD_CONFIG } from '../../../common/validation/rules';
import { FormSchema } from '../../../common/validation/types';
import ICard from '../types/card.types';

type CardFormValues = Pick<ICard, 'title' | 'description'> & {
  deadline: NonNullable<ICard['custom']>['deadline'];
};

type CardTitleForm = Pick<CardFormValues, 'title'>;

const VALIDATION_RULES: FormSchema<CardFormValues> = {
  title: TITLE_FIELD_CONFIG,
};

const DEFAULT_CREATE_VALUES: CardFormValues = {
  title: '',
  description: '',
  deadline: '',
};

export { VALIDATION_RULES, DEFAULT_CREATE_VALUES, type CardFormValues, type CardTitleForm };
