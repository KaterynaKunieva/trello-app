import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import classes from './auth.module.scss';
import Input from '../../common/components/UI/Input/Input';
import Button from '../../common/components/UI/Button/Button';
import useSubmitForm from '../../common/hooks/useSubmitForm/useSubmitForm';
import {
  DEFAULT_REGISTER_VALUES,
  RegisterForm,
  REGISTER_VALIDATION_RULES,
  PASSWORD_LEVELS,
  getPasswordLevel,
} from '../../features/auth/data/auth.validation';
import { useAppDispatch } from '../../app/hooks';
import { register } from '../../features/auth/data/auth.slice';
import { extractErrorMessage } from '../../common/utils/errors';
import TextError from '../../common/components/UI/TextError/TextError';

function Register(): React.JSX.Element {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { values, validation, isLoading, submit, getFieldProps } = useSubmitForm(
    DEFAULT_REGISTER_VALUES,
    REGISTER_VALIDATION_RULES,
    async (data: RegisterForm): Promise<void> => {
      try {
        const result = await dispatch(
          register({
            email: data.email,
            password: data.password,
          })
        ).unwrap();
        if (result.autoLoginFailed) {
          toast.error(result.message);
          navigate('/login', { replace: true, state: location.state });
        }
      } catch (err: unknown) {
        toast.error(`Registration failed: ${extractErrorMessage(err)}`);
      }
    }
  );
  const { error: pwdError, ...pwdProps } = getFieldProps('password');
  const pwdLevel = getPasswordLevel(values.password);
  const pwdHints = validation.results.password?.hints ?? [];

  return (
    <div className={classes.authPage}>
      <div className={classes.container}>
        <h1 className={classes.title}>Register</h1>
        <form className={classes.form} onSubmit={submit} noValidate>
          <Input text="Email" type="email" className={classes.input} autoComplete="email" {...getFieldProps('email')} />
          <div className={classes.passwordField}>
            <Input
              text="Password"
              type="password"
              className={classes.input}
              autoComplete="new-password"
              {...pwdProps}
            />
            {/* password complexity bar */}
            {values.password !== '' ? (
              <div className={classes.complexityBar}>
                {PASSWORD_LEVELS.map((lvl, i) => (
                  <div
                    key={lvl.id}
                    data-level={lvl.id}
                    className={`${classes.complexityPart} ${i <= pwdLevel ? classes.isFilled : ''}`}
                  >
                    <div className={classes.complexityColor} />
                    <p className={classes.complexityLabel}>{lvl.label}</p>
                  </div>
                ))}
              </div>
            ) : null}
            {/* hints */}
            <div className={classes.hints}>
              {pwdHints.map((ruleResult) => (
                <div key={ruleResult.id} className={`${classes.hint} ${ruleResult.isPassed ? classes.isPassed : ''}`}>
                  {ruleResult.message}
                </div>
              ))}
            </div>
            <TextError>{pwdError}</TextError>
          </div>
          <Input
            text="Repeat password"
            type="password"
            className={classes.input}
            autoComplete="new-password"
            {...getFieldProps('repeat_password')}
          />
          <Button type="submit" disabled={isLoading || !validation.isValid} variant="secondary">
            Register
          </Button>
        </form>
        <p className={classes.formText}>
          Already have an account?{' '}
          <Link to="/login" state={location.state}>
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
