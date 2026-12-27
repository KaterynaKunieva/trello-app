import React, { PropsWithChildren, ButtonHTMLAttributes } from 'react';
import classes from './button.module.scss';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
}

function Button({
  children,
  className = '',
  variant = 'primary',
  type = 'button',
  ...props
}: Readonly<PropsWithChildren<Props>>): React.JSX.Element {
  return (
    <button type={type} className={`${classes.button} ${classes[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export default Button;
