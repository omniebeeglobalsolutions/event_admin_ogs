import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Events from './pages/Events';
import Bookings from './pages/Bookings';
import ExploreGatherings from './pages/ExploreGatherings';
import CuratedFormats from './pages/CuratedFormats';
import Gallery from './pages/Gallery';
import Sidebar from './components/Sidebar';
import { useState } from 'react';

const ProtectedRoute = ({ children }) => {
  const adminInfo = localStorage.getItem('adminInfo');
  return adminInfo ? children : <Navigate to="/login" />;
};

const Layout = ({ children }) => {
  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50 p-6">
        {children}
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <ToastContainer position="top-right" />
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
        <Route path="/events" element={<ProtectedRoute><Layout><Events /></Layout></ProtectedRoute>} />
        <Route path="/bookings" element={<ProtectedRoute><Layout><Bookings /></Layout></ProtectedRoute>} />
        <Route path="/explore-gatherings" element={<ProtectedRoute><Layout><ExploreGatherings /></Layout></ProtectedRoute>} />
        <Route path="/curated-formats" element={<ProtectedRoute><Layout><CuratedFormats /></Layout></ProtectedRoute>} />
        <Route path="/gallery" element={<ProtectedRoute><Layout><Gallery /></Layout></ProtectedRoute>} />
      </Routes>
    </Router>
  );
}

export default App;
