import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AdminDashboard from './pages/AdminDashboard';
import PublicShopView from './pages/PublicShopView';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicShopView />} />
        <Route path="/edit" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}


