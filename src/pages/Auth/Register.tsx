import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import classes from './auth.module.scss';
import Input from '../../common/components/UI/Input/Input';
import Button from '../../common/components/UI/Button/Button';
import useCreateForm from '../../common/hooks/useCreateForm/useCreateForm';
import {
  DEFAULT_REGISTER_VALUES,
  RegisterForm,
  REGISTER_VALIDATION_RULES,
  getPasswordLevel,
  PASSWORD_LEVELS,
} from '../../features/auth/data/auth.validation';
import { useAppDispatch } from '../../app/hooks';
import { register } from '../../features/auth/data/auth.slice';
import { extractErrorMessage } from '../../common/utils/errors';

function Register(): React.JSX.Element {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { values, errors, isValidForm, isLoading, onInputChange, onBlur, submit } = useCreateForm(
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
          navigate('/login', { replace: true });
        }
      } catch (err: unknown) {
        toast.error(`Registration failed: ${extractErrorMessage(err)}`);
      }
    }
  );

  const pwdLevel = getPasswordLevel(values.password);

  return (
    <div className={classes.authPage}>
      <div className={classes.container}>
        <h1 className={classes.title}>Register</h1>
        <form className={classes.form} onSubmit={submit}>
          <Input
            value={values.email}
            error={errors.email}
            text="Email"
            type="email"
            name="email"
            className={classes.input}
            autoComplete="email"
            onChange={onInputChange}
            onBlur={onBlur}
            formNoValidate
          />
          <Input
            value={values.password}
            error={errors.password}
            text="Password"
            type="password"
            name="password"
            className={classes.input}
            autoComplete="new-password"
            onChange={onInputChange}
            onBlur={onBlur}
          />
          {/* password complexity level */}
          {values.password.trim() !== '' ? (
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
          <Input
            value={values.repeat_password}
            error={errors.repeat_password}
            text="Repeat password"
            type="password"
            name="repeat_password"
            className={classes.input}
            autoComplete="new-password"
            onChange={onInputChange}
            onBlur={onBlur}
          />
          <Button type="submit" disabled={isLoading || !isValidForm} variant="secondary">
            Register
          </Button>
        </form>
        <p className={classes.formText}>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
