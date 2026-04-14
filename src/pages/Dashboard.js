import React from 'react';
import { useAuth } from '../context/AuthContext';
import TeacherDashboard from '../components/TeacherDashboard';
import StudentDashboard from '../components/StudentDashboard';

const Dashboard = () => {
  const { userData } = useAuth();

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="text-2xl mb-4">PANEL_PRINCIPAL.EXE</h1>
        <p className="text-secondary">Bienvenido al sistema.</p>
      </div>

      {userData?.role === 'docente' || userData?.role === 'administrador' ? (
        <TeacherDashboard userData={userData} />
      ) : (
        <StudentDashboard userData={userData} />
      )}
    </div>
  );
};

export default Dashboard;
