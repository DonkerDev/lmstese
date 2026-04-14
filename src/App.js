import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Grades from './pages/Grades';
import Forum from './pages/Forum';
import CreateCourse from './pages/CreateCourse';
import CreateTask from './pages/CreateTask';
import EvaluateTasks from './pages/EvaluateTasks';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route path="/" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="cursos" element={<Courses />} />
              <Route path="cursos/:id" element={<CourseDetail />} />
              <Route path="calificaciones" element={<Grades />} />
              <Route path="foros" element={<Forum />} />
              <Route path="crear-curso" element={
                <ProtectedRoute allowedRoles={['docente', 'administrador']}>
                  <CreateCourse />
                </ProtectedRoute>
              } />
              <Route path="crear-tarea" element={
                <ProtectedRoute allowedRoles={['docente', 'administrador']}>
                  <CreateTask />
                </ProtectedRoute>
              } />
              <Route path="evaluar-tareas" element={
                <ProtectedRoute allowedRoles={['docente', 'administrador']}>
                  <EvaluateTasks />
                </ProtectedRoute>
              } />
              <Route path="notificaciones" element={<div className="window"><div className="window-header">LOG.TXT</div><div className="window-body">Bandeja de sistema. Revise su actividad agregada.</div></div>} />
            </Route>
            
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
