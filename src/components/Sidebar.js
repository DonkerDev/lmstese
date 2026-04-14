import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, LayoutDashboard, CheckSquare, MessageSquare, PlusCircle, LogOut } from 'lucide-react';

const Sidebar = () => {
  const { userData, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getLinks = () => {
    const base = [
      { to: '/dashboard', icon: <LayoutDashboard size={18}/>, label: 'Dashboard' },
      { to: '/cursos', icon: <BookOpen size={18}/>, label: 'Cursos' },
      { to: '/foros', icon: <MessageSquare size={18}/>, label: 'Foros' },
    ];

    if (userData?.role === 'estudiante') {
      base.push({ to: '/calificaciones', icon: <CheckSquare size={18}/>, label: 'Calificaciones' });
    }

    if (userData?.role === 'docente') {
      base.push({ to: '/crear-curso', icon: <PlusCircle size={18}/>, label: 'Crear Curso' });
      base.push({ to: '/crear-tarea', icon: <BookOpen size={18}/>, label: 'Crear Tarea' });
      base.push({ to: '/evaluar-tareas', icon: <CheckSquare size={18}/>, label: 'Evaluar Tareas' });
    }

    return base;
  };

  return (
    <aside className="window" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '260px',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 10,
      margin: 0 // Override the bottom margin from window class
    }}>
      <div className="window-header">
        <span>Sinergia Ed - Menu</span>
        <button style={{width:'16px', height:'16px', display:'flex', alignItems:'center', justifyContent:'center'}}>_</button>
      </div>

      <div className="window-body" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '1rem' }}>
        <h2 style={{ fontSize: '1.5rem', margin: '0 0 1rem 0', textAlign: 'center' }}>Sinergia Ed</h2>
        
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {getLinks().map(link => (
            <NavLink 
              key={link.to} 
              to={link.to}
              style={({isActive}) => ({
                display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem',
                color: 'var(--text-primary)',
                backgroundColor: isActive ? 'var(--primary-light)' : 'transparent',
                boxShadow: isActive ? 'var(--shadow-inset)' : 'none',
                fontWeight: isActive ? 'bold' : 'normal',
                fontFamily: 'var(--font-display)',
                textTransform: 'uppercase',
                textDecoration: 'none'
              })}
            >
              <div style={{color: 'var(--primary)'}}>{link.icon}</div>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', borderTop: '2px solid var(--border-dark)', paddingTop: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div className="retro-panel" style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
              {userData?.nombre?.charAt(0)}{userData?.apellido?.charAt(0)}
            </div>
            <div>
              <p style={{ fontWeight: 'bold', margin: 0 }}>{userData?.nombre}</p>
              <p style={{ fontSize: '0.75rem', margin: 0, textTransform: 'uppercase' }}>[{userData?.role}]</p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn" style={{ width: '100%', color: 'var(--danger)' }}>
            <LogOut size={16} /> Cerrar Sesión
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
