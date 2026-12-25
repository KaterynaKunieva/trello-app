import React, { useState } from 'react';
import classes from './inputBackground.module.scss';
import Input from '../Input/Input';
import Modal from '../Modal/Modal';
import { EditButton, ArrowButton } from '../../icons';
import Button from '../Button/Button';
import TextError from '../TextError/TextError';
import FileInput from '../FileInput/FileInput';

interface Props {
  name: string;
  error?: string;
  onSave: () => Promise<boolean>;
  discardChanges: () => void;
  setValue: (value: string) => void;
  value: string;
}

function InputBackground({ name, error, onSave, value, setValue, discardChanges }: Readonly<Props>): React.JSX.Element {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputType, setInputType] = useState<'color' | 'file' | null>(null);

  const handleSave = async (): Promise<void> => {
    const res = await onSave();
    if (res) {
      setInputType(null);
      setIsModalOpen(false);
    }
  };

  const close = (): void => {
    discardChanges();
    setInputType(null);
    setIsModalOpen(false);
  };

  const returnBack = (): void => {
    discardChanges();
    setInputType(null);
  };

  return (
    <div>
      <div className={classes.showTextOnHover}>
        <p>Background</p>
        <EditButton onClick={(): void => setIsModalOpen(true)} />
      </div>
      <Modal isOpen={isModalOpen} close={close} shadow={false} position="right">
        {inputType ? (
          <>
            <ArrowButton className={classes.backButton} onClick={returnBack} />
            {inputType === 'color' ? (
              <Input type={inputType} name={name} value={value} onChange={(e): void => setValue(e.target.value)} />
            ) : (
              <FileInput setValue={setValue} name={name} />
            )}
            {error && <TextError>{error}</TextError>}
            <Button onClick={handleSave}>Update</Button>
          </>
        ) : (
          <div className={classes.backgroundOptions}>
            <Button onClick={(): void => setInputType('color')}>Colors</Button>
            <Button onClick={(): void => setInputType('file')}>Photos</Button>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default InputBackground;
