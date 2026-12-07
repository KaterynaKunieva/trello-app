import React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import MembersList from './MembersList';
import { IUser } from '../../../interfaces/common';

const currentUser: IUser = { id: 7, username: 'Jane Doe' };

describe('MembersList', () => {
  it('renders only Join button and no fallback avatar when users is empty or undefined', () => {
    const onToggleJoin = jest.fn().mockResolvedValue(undefined);
    const { rerender } = render(<MembersList users={[]} currentUser={currentUser} onToggleJoin={onToggleJoin} />);

    expect(screen.getByRole('button', { name: 'Join' })).toBeInTheDocument();
    expect(screen.queryByText('JD')).not.toBeInTheDocument();

    rerender(<MembersList currentUser={currentUser} onToggleJoin={onToggleJoin} />);
    expect(screen.getByRole('button', { name: 'Join' })).toBeInTheDocument();
    expect(screen.queryByText('JD')).not.toBeInTheDocument();
  });

  it('ignores malformed [{}] entries from API and does not render User #undefined', () => {
    const onToggleJoin = jest.fn().mockResolvedValue(undefined);
    render(<MembersList users={[{}]} currentUser={currentUser} onToggleJoin={onToggleJoin} />);

    expect(screen.getByRole('button', { name: 'Join' })).toBeInTheDocument();
    expect(screen.queryByText('ed')).not.toBeInTheDocument();
    expect(screen.queryByTitle('User #undefined')).not.toBeInTheDocument();
  });

  it('calls onToggleJoin with false when currentUser is not a member', async () => {
    const onToggleJoin = jest.fn().mockResolvedValue(undefined);
    render(
      <MembersList
        users={[{ id: 10, username: 'Alice Smith' }]}
        currentUser={currentUser}
        onToggleJoin={onToggleJoin}
      />
    );

    const avatar = screen.getByText('AS');
    expect(avatar).toHaveAttribute('title', 'Alice Smith');

    fireEvent.click(screen.getByRole('button', { name: 'Join' }));
    await waitFor(() => {
      expect(onToggleJoin).toHaveBeenCalledWith(false);
    });
  });

  it('shows Leave and calls onToggleJoin with true when currentUser is already a member', async () => {
    const onToggleJoin = jest.fn().mockResolvedValue(undefined);
    render(
      <MembersList users={[{ id: '7', username: 'Jane Doe' }]} currentUser={currentUser} onToggleJoin={onToggleJoin} />
    );

    expect(screen.getByText('JD')).toHaveAttribute('title', 'Jane Doe');
    fireEvent.click(screen.getByRole('button', { name: 'Leave' }));

    await waitFor(() => {
      expect(onToggleJoin).toHaveBeenCalledWith(true);
    });
  });

  it('prevents duplicate clicks while request is in flight and re-enables afterwards', async () => {
    let resolveRequest!: () => void;
    const onToggleJoin = jest.fn(
      (): Promise<void> =>
        new Promise<void>((resolve) => {
          resolveRequest = resolve;
        })
    );

    render(<MembersList users={[]} currentUser={currentUser} onToggleJoin={onToggleJoin} />);

    const button = screen.getByRole('button', { name: 'Join' });
    fireEvent.click(button);
    expect(button).toBeDisabled();

    fireEvent.click(button);
    expect(onToggleJoin).toHaveBeenCalledTimes(1);

    resolveRequest();
    await waitFor(() => {
      expect(button).not.toBeDisabled();
    });
  });

  it('disables toggle button when currentUser is null or isDisabled is true', () => {
    const onToggleJoin = jest.fn().mockResolvedValue(undefined);
    const { rerender } = render(<MembersList users={[]} currentUser={null} onToggleJoin={onToggleJoin} />);

    expect(screen.getByRole('button', { name: 'Join' })).toBeDisabled();

    rerender(<MembersList users={[]} currentUser={currentUser} onToggleJoin={onToggleJoin} isDisabled />);
    expect(screen.getByRole('button', { name: 'Join' })).toBeDisabled();
  });
});
