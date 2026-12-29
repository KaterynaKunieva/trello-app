import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import classes from './auth.module.scss';
import { useAppDispatch } from '../../app/hooks';
import useSubmitForm from '../../common/hooks/useSubmitForm/useSubmitForm';
import { DEFAULT_LOGIN_VALUES, LOGIN_VALIDATION_RULES } from '../../features/auth/data/auth.validation';
import { CredentialsDto } from '../../features/auth/types/auth.dto';
import { login } from '../../features/auth/data/auth.slice';
import Input from '../../common/components/UI/Input/Input';
import Button from '../../common/components/UI/Button/Button';
import { extractErrorMessage } from '../../common/utils/errors';

function Login(): React.JSX.Element {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { validation, isLoading, submit, getFieldProps } = useSubmitForm(
    DEFAULT_LOGIN_VALUES,
    LOGIN_VALIDATION_RULES,
    async (data: CredentialsDto): Promise<void> => {
      try {
        await dispatch(login(data)).unwrap();
      } catch (err: unknown) {
        toast.error(`Login failed: ${extractErrorMessage(err)}`);
      }
    }
  );

  return (
    <div className={classes.authPage}>
      <div className={classes.container}>
        <h1 className={classes.title}>Login</h1>
        <form className={classes.form} onSubmit={submit} noValidate>
          <Input text="Email" type="email" className={classes.input} autoComplete="email" {...getFieldProps('email')} />
          <Input
            text="Password"
            type="password"
            className={classes.input}
            autoComplete="current-password"
            {...getFieldProps('password')}
          />
          <Button type="submit" disabled={isLoading || !validation.isValid} variant="secondary">
            Login
          </Button>
        </form>
        <p className={classes.formText}>
          Do not have an account{' '}
          <Link to="/register" state={location.state}>
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
