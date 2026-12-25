import React from 'react';
import { AvatarUser } from '../../../interfaces/common';
import { getAvatarLabel } from '../../../utils/users';
import classes from './avatar.module.scss';

interface Props {
  user: AvatarUser;
  className?: string;
}

function Avatar({ user, className }: Readonly<Props>): React.JSX.Element {
  const { label, title } = getAvatarLabel(user);

  return (
    <div className={className ? `${classes.avatar} ${className}` : classes.avatar} title={title}>
      {label}
    </div>
  );
}

export default Avatar;
