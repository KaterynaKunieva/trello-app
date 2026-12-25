import React from 'react';
import { toast } from 'sonner';
import Input from '../../../../common/components/UI/Input/Input';
import Button from '../../../../common/components/UI/Button/Button';
import useSubmitForm from '../../../../common/hooks/useSubmitForm/useSubmitForm';
import { useAppDispatch } from '../../../../app/hooks';
import { createBoard } from '../../data/boards.slice';
import { DEFAULT_VALUES, FormBoardData, VALIDATION_RULES } from '../../data/board.validation';
import { CreateBoardDto } from '../../types/board.dto';
import { extractErrorMessage } from '../../../../common/utils/errors';
import FileInput from '../../../../common/components/UI/FileInput/FileInput';

type Props = {
  onSuccess?: () => void;
};

function CreateBoard({ onSuccess }: Readonly<Props>): React.JSX.Element {
  const dispatch = useAppDispatch();

  const create = async (formValues: FormBoardData): Promise<void> => {
    try {
      const data: CreateBoardDto = {
        title: formValues.title,
        custom: {
          background: formValues.background,
        },
      };
      await dispatch(createBoard(data)).unwrap();
      toast.success('Board created successfully');
      onSuccess?.();
    } catch (err: unknown) {
      toast.error(`Error creating board: ${extractErrorMessage(err)}`);
      throw err;
    }
  };

  const { values, validation, isLoading, getFieldProps, setFieldValue, submit } = useSubmitForm(
    DEFAULT_VALUES,
    VALIDATION_RULES,
    create
  );

  const rawBg = values.background ?? '';
  const colorValue = /^#[0-9a-fA-F]{6}$/.test(rawBg) ? rawBg : '#ffffff';

  return (
    <form onSubmit={submit}>
      <Input text="Title" type="text" {...getFieldProps('title')} />
      <Input text="Background" type="color" {...getFieldProps('background')} value={colorValue} />
      <FileInput
        setValue={(value): void => setFieldValue('background', value)}
        name={getFieldProps('background').name}
      />
      <Button disabled={isLoading || !validation.isValid} type="submit" variant="secondary">
        Create
      </Button>
    </form>
  );
}

export default CreateBoard;
