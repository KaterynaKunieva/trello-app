import { getRedirectTarget } from '../utils/getRedirectTarget';

describe('getRedirectTarget', () => {
  it.each([
    ['null state', null, '/'],
    ['undefined state', undefined, '/'],
    ['empty object', {}, '/'],
    ['missing pathname', { from: {} }, '/'],
    ['pathname only', { from: { pathname: '/board/42', search: '', hash: '' } }, '/board/42'],
    [
      'pathname with search and hash',
      { from: { pathname: '/board/42', search: '?filter=active', hash: '#top' } },
      '/board/42?filter=active#top',
    ],
    ['login path prevents redirect loop', { from: { pathname: '/login' } }, '/'],
    ['register path prevents redirect loop', { from: { pathname: '/register' } }, '/'],
  ])('%s -> %s', (_description, state, expected) => {
    expect(getRedirectTarget(state)).toBe(expected);
  });
});
