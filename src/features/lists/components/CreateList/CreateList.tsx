import React from 'react';
import Input from '../../../../common/components/UI/Input/Input';
import Button from '../../../../common/components/UI/Button/Button';
import useSubmitForm from '../../../../common/hooks/useSubmitForm/useSubmitForm';
import { CreateListDto } from '../../types/list.dto';
import { DEFAULT_VALUES, VALIDATION_RULES } from '../../data/list.validation';

type Props = {
  onSubmit: (data: CreateListDto) => Promise<void>;
  onSuccess?: () => void;
};

function CreateList({ onSubmit, onSuccess }: Readonly<Props>): React.JSX.Element {
  const handleSubmit = async (data: CreateListDto): Promise<void> => {
    await onSubmit(data);
    onSuccess?.();
  };

  const { validation, isLoading, getFieldProps, submit } = useSubmitForm(
    DEFAULT_VALUES,
    VALIDATION_RULES,
    handleSubmit
  );

  return (
    <form onSubmit={submit}>
      <Input text="Title" type="text" {...getFieldProps('title')} />
      <Button disabled={isLoading || !validation.isValid} type="submit" variant="secondary">
        Create
      </Button>
    </form>
  );
}

export default CreateList;
