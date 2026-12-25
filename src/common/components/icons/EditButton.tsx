import React, { ButtonHTMLAttributes } from 'react';
import IconButton from './IconButton';
import editIcon from '../../../assets/edit.svg';

function EditButton({ ...props }: Readonly<ButtonHTMLAttributes<HTMLButtonElement>>): React.JSX.Element {
  return (
    <IconButton {...props}>
      <img alt="Edit" src={editIcon} />
    </IconButton>
  );
}

export default EditButton;
