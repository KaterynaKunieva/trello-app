import React, { useState } from 'react';
import Button from '../Button/Button';
import Avatar from '../Avatar/Avatar';
import { AvatarUser, IUser } from '../../../interfaces/common';
import { hasUser, isValidAvatarUser } from '../../../utils/users';
import classes from './membersList.module.scss';

interface Props {
  users?: readonly Partial<AvatarUser>[];
  currentUser: IUser | null;
  onToggleJoin: (isJoined: boolean) => Promise<void>;
  isDisabled?: boolean;
  className?: string;
}

function MembersList({
  users,
  currentUser,
  onToggleJoin,
  isDisabled = false,
  className,
}: Readonly<Props>): React.JSX.Element {
  const [isUpdating, setIsUpdating] = useState(false);

  const members = (users ?? []).filter(isValidAvatarUser);
  const isJoined = hasUser(
    members.map((user) => user.id),
    currentUser?.id
  );

  const handleToggleJoin = async (): Promise<void> => {
    if (!currentUser || isUpdating || isDisabled) return;

    setIsUpdating(true);
    try {
      await onToggleJoin(isJoined);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className={className ? `${classes.membersRow} ${className}` : classes.membersRow}>
      <Button
        type="button"
        variant="secondary"
        className={classes.joinBtn}
        disabled={isDisabled || !currentUser || isUpdating}
        onClick={handleToggleJoin}
      >
        {isJoined ? 'Leave' : 'Join'}
      </Button>
      {members.length > 0 && (
        <div className={classes.avatars}>
          {members.map((user) => (
            <Avatar key={String(user.id)} user={user} />
          ))}
        </div>
      )}
    </div>
  );
}

export default MembersList;
