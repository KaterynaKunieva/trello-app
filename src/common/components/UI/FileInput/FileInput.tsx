import React, { ChangeEvent, InputHTMLAttributes } from 'react';
import { toast } from 'sonner';
import { IMAGE_MIME_TYPES } from '../../../constants';
import Input from '../Input/Input';
import { convertToBase64 } from '../../../utils/base64';
import { extractErrorMessage } from '../../../utils/errors';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'value'> {
  name: string;
  setValue: (value: string) => void;
}

function FileInput({ name, setValue, ...props }: Readonly<Props>): React.JSX.Element {
  const onChange = async (e: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const inputEl = e.target;
    if (!inputEl) return;

    const file = inputEl.files?.[0];
    if (!file) return;
    try {
      const base64String = await convertToBase64(file);
      setValue(base64String);
    } catch (err: unknown) {
      toast.error(`Error loading image: ${extractErrorMessage(err)}`);
    }
  };

  return <Input name={name} accept={IMAGE_MIME_TYPES} {...props} onChange={onChange} type="file" />;
}

export default FileInput;
