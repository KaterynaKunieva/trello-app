interface RedirectLocation {
  pathname?: string;
  search?: string;
  hash?: string;
}

interface GuestLocationState {
  from?: RedirectLocation;
}

const AUTH_PATHS = new Set(['/login', '/register']);

export function getRedirectTarget(state: unknown): string {
  if (!state || typeof state !== 'object' || !('from' in state)) {
    return '/';
  }

  const { from } = state as GuestLocationState;
  const pathname = from?.pathname;

  if (!pathname || AUTH_PATHS.has(pathname)) {
    return '/';
  }

  return `${pathname}${from?.search ?? ''}${from?.hash ?? ''}`;
}
