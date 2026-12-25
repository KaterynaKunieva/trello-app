import React from 'react';
import classes from './cardForm.module.scss';
import Input from '../../../../common/components/UI/Input/Input';
import Textarea from '../../../../common/components/UI/Textarea/Textarea';
import Button from '../../../../common/components/UI/Button/Button';
import useSubmitForm from '../../../../common/hooks/useSubmitForm/useSubmitForm';
import { CardFormValues, DEFAULT_CREATE_VALUES, VALIDATION_RULES } from '../../data/card.validation';

type Props = {
  onSubmit: (data: CardFormValues) => Promise<void>;
  initialValues?: CardFormValues;
  submitButtonText?: string;
  onSuccess?: () => void;
};

function CardForm({
  onSubmit,
  initialValues = DEFAULT_CREATE_VALUES,
  submitButtonText = 'Save',
  onSuccess,
}: Readonly<Props>): React.JSX.Element {
  const handleSubmit = async (data: CardFormValues): Promise<void> => {
    await onSubmit(data);
    onSuccess?.();
  };

  const { values, validation, isLoading, submit, getFieldProps } = useSubmitForm(
    initialValues,
    VALIDATION_RULES,
    handleSubmit
  );

  return (
    <form className={classes.form} onSubmit={submit}>
      <Input text="Title" type="text" {...getFieldProps('title')} />
      <Textarea text="Description" {...getFieldProps('description')} />
      <Input text="Deadline" type="datetime-local" {...getFieldProps('deadline')} value={values.deadline ?? ''} />
      <Button disabled={isLoading || !validation.isValid} type="submit" variant="secondary">
        {submitButtonText}
      </Button>
    </form>
  );
}

export default CardForm;
