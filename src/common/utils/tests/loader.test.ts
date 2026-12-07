import NProgress from 'nprogress';
import { HIDE_DELAY_MS, loader } from '../loader';

jest.mock('nprogress', () => ({
  configure: jest.fn(),
  start: jest.fn(),
  done: jest.fn(),
}));

describe('loader', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.runAllTimers();
    jest.useRealTimers();
  });

  it('delays NProgress.done by HIDE_DELAY_MS for a single request', () => {
    loader.show();
    expect(NProgress.start).toHaveBeenCalledTimes(1);

    loader.hide();
    expect(NProgress.done).not.toHaveBeenCalled();

    jest.advanceTimersByTime(HIDE_DELAY_MS - 1);
    expect(NProgress.done).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(NProgress.done).toHaveBeenCalledTimes(1);
  });

  it('keeps progress active for overlapping parallel requests until the last finishes', () => {
    loader.show();
    loader.show();
    expect(NProgress.start).toHaveBeenCalledTimes(1);

    loader.hide();
    jest.advanceTimersByTime(HIDE_DELAY_MS);
    expect(NProgress.done).not.toHaveBeenCalled();

    loader.hide();
    expect(NProgress.done).not.toHaveBeenCalled();

    jest.advanceTimersByTime(HIDE_DELAY_MS);
    expect(NProgress.done).toHaveBeenCalledTimes(1);
  });

  it('does not restart NProgress when the next request starts within HIDE_DELAY_MS', () => {
    loader.show();
    loader.hide();
    jest.advanceTimersByTime(HIDE_DELAY_MS / 2);

    loader.show();
    jest.advanceTimersByTime(HIDE_DELAY_MS);
    expect(NProgress.done).not.toHaveBeenCalled();
    expect(NProgress.start).toHaveBeenCalledTimes(1);

    loader.hide();
    jest.advanceTimersByTime(HIDE_DELAY_MS);
    expect(NProgress.done).toHaveBeenCalledTimes(1);
  });

  it('starts NProgress again if a new request arrives after HIDE_DELAY_MS elapsed', () => {
    loader.show();
    loader.hide();
    jest.advanceTimersByTime(HIDE_DELAY_MS);
    expect(NProgress.done).toHaveBeenCalledTimes(1);

    loader.show();
    expect(NProgress.start).toHaveBeenCalledTimes(2);

    loader.hide();
    jest.advanceTimersByTime(HIDE_DELAY_MS);
    expect(NProgress.done).toHaveBeenCalledTimes(2);
  });

  it('does not call NProgress.done on extra hide calls when no request is active', () => {
    loader.hide();
    jest.advanceTimersByTime(HIDE_DELAY_MS);
    expect(NProgress.done).not.toHaveBeenCalled();
  });
});
