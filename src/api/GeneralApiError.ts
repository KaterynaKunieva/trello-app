import { InternalAxiosRequestConfig } from 'axios';

export interface GeneralApiErrorDetails {
  status?: number;
  config?: InternalAxiosRequestConfig;
  data?: unknown;
  originalError?: unknown;
}

export class GeneralApiError extends Error {
  public status?: number;

  public config?: InternalAxiosRequestConfig;

  public data?: unknown;

  public originalError?: unknown;

  constructor(message: string, details: GeneralApiErrorDetails = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = details.status;
    this.config = details.config;
    this.data = details.data;
    this.originalError = details.originalError;
  }
}
