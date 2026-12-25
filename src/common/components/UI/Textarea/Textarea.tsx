import React, { TextareaHTMLAttributes, type Ref } from 'react';
import classes from './textarea.module.scss';
import TextError from '../TextError/TextError';

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  text?: string;
  error?: string;
  name: string;
  textareaClassname?: string;
  ref?: Ref<HTMLTextAreaElement>;
}

function Textarea({
  text = '',
  className,
  error,
  textareaClassname,
  id,
  rows = 3,
  ...props
}: Readonly<Props>): React.JSX.Element {
  const fieldId = id ?? props.name;

  return (
    <label htmlFor={fieldId} className={`${classes.label} ${className || ''}`}>
      {text}
      <textarea className={textareaClassname || classes.textarea} id={fieldId} rows={rows} {...props} />
      <TextError>{error}</TextError>
    </label>
  );
}

export default Textarea;
