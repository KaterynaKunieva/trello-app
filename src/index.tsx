import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/globals.scss';
import { Provider } from 'react-redux';
import App from './App';
import { store } from './app/store';
import { setupAuthInterceptors } from './features/auth/data/auth.interceptors';

setupAuthInterceptors(store.dispatch);

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);
