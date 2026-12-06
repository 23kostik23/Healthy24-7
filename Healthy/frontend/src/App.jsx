import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard'; 
import MyAppointments from './pages/MyAppointments';
import Layout from './components/Layout';
import AccessibilityControls from './pages/AccessibilityControls';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/myAppointments" element={<MyAppointments />} />
        </Route>
      </Routes>
      <AccessibilityControls />
    </Router>
  );
}

export default App;