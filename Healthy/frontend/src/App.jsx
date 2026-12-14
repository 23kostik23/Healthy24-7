import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MyAppointments from './pages/MyAppointments';
import Layout from './components/Layout';
import AccessibilityControls from './pages/AccessibilityControls';
import GuestLanding from './pages/GuestLanding';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<Layout />}>
          <Route path="/" element={<GuestLanding />} />
          <Route path="/admin-preview" element={<AdminDashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/myAppointments" element={<MyAppointments />} />
        </Route>
      </Routes>
      <AccessibilityControls />
    </Router>
  );
}