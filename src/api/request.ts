import axios from 'axios';
import { API_CONFIG } from './config';
import { GeneralApiError } from './GeneralApiError';
import { processErrorMessage } from '../common/utils/errors';
import { loader } from '../common/utils/loader';

const instance = axios.create({
  baseURL: API_CONFIG.baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

instance.interceptors.request.use(
  (request) => {
    loader.show();
    return request;
  },
  (error) => {
    loader.hide();
    return Promise.reject(error);
  }
);

instance.interceptors.response.use(
  (res) => {
    loader.hide();
    return res.data;
  },
  (err: unknown): Promise<GeneralApiError> => {
    loader.hide();
    const message = processErrorMessage(err);

    if (axios.isAxiosError(err)) {
      return Promise.reject(
        new GeneralApiError(message, {
          status: err.response?.status,
          config: err.config,
          data: err.response?.data,
          originalError: err,
        })
      );
    }

    return Promise.reject(new GeneralApiError(message, { originalError: err }));
  }
);

export default instance;
