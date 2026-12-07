import NProgress from 'nprogress';
import 'nprogress/nprogress.css';

NProgress.configure({ speed: 400, showSpinner: false });

export const HIDE_DELAY_MS = 60;

let activeRequests = 0;
let hideTimer: ReturnType<typeof setTimeout> | null = null;
let isStarted = false;

export const loader = {
  show(): void {
    if (hideTimer !== null) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    if (!isStarted) {
      NProgress.start();
      isStarted = true;
    }
    activeRequests++;
  },
  hide(): void {
    activeRequests--;
    if (activeRequests <= 0) {
      activeRequests = 0;
      if (isStarted && hideTimer === null) {
        hideTimer = setTimeout(() => {
          hideTimer = null;
          if (activeRequests === 0 && isStarted) {
            isStarted = false;
            NProgress.done();
          }
        }, HIDE_DELAY_MS);
      }
    }
  },
};
