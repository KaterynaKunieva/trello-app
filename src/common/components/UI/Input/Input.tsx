import React, { InputHTMLAttributes, useMemo, useRef, useState, type Ref } from 'react';
import classes from './input.module.scss';
import TextError from '../TextError/TextError';
import password_hide from '../../../../assets/password_hide.svg';
import password_show from '../../../../assets/password_show.svg';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  text?: string;
  error?: string;
  name: string;
  inputClassname?: string;
  ref?: Ref<HTMLInputElement>;
}

function Input({ text = '', className, error, inputClassname, type, id, onBlur, ...props }: Props): React.JSX.Element {
  const isInputPasswordType = type === 'password';
  const [isPassword, setIsPassword] = useState(isInputPasswordType);
  const resultType = useMemo(() => {
    if (!isInputPasswordType) return type;
    return isPassword ? 'password' : 'text';
  }, [isPassword, isInputPasswordType, type]);
  const togglePasswordBtn = useRef(null);
  const inputId = id ?? props.name;
  const baseInputClass = inputClassname || classes.input;
  const inputClass = isInputPasswordType ? `${baseInputClass} ${classes.inputWithIcon}` : baseInputClass;

  return (
    <label htmlFor={inputId} className={`${classes.label} ${className || ''}`}>
      {text}
      <div className={classes.iconContainer}>
        <input
          className={inputClass}
          id={inputId}
          type={resultType}
          onBlur={(e): void => {
            if (e.target !== togglePasswordBtn.current) {
              onBlur?.(e);
            }
          }}
          {...props}
        />
        {isInputPasswordType && (
          <button type="button" ref={togglePasswordBtn} onClick={(): void => setIsPassword(!isPassword)}>
            <img
              className={classes.iconRight}
              src={isPassword ? password_show : password_hide}
              alt="toggle password"
              width={20}
            />
          </button>
        )}
      </div>

      <TextError>{error}</TextError>
    </label>
  );
}

export default Input;
