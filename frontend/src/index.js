import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { ThemeProvider } from '@mui/material/styles';
import theme from './theme/theme';

//This is meant to prevent the "ResizeObserver loop completed with undelivered notifications" error from appearing in the console during development.
//BUT NOT QUITE WORKING YET!
if (process.env.NODE_ENV === 'development') {
  window.addEventListener(
    'error',
    (event) => {
      const errorMessage = event.message || event.error?.message;
      if (
        errorMessage?.startsWith(
          'ResizeObserver loop completed with undelivered notifications'
        )
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },
    true
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <App />
    </ThemeProvider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
