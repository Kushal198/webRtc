import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';
// import {createRouter, createRoute} from '@tanstack/react-router';
import {router} from './router';
import { RouterProvider } from '@tanstack/react-router';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    {/* <App /> */}
    <RouterProvider router={router}/>
  </React.StrictMode>
);
