import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Moon, Sun, Bell } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { userData } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (userData) {
      fetchNotificationsCount();
    }
  }, [userData]);

  const fetchNotificationsCount = async () => {
    const { count } = await supabase.from('notificaciones')
      .select('*', { count: 'exact', head: true })
      .eq('id_usuario', userData.id_usuario)
      .eq('leida', false);
    
    setUnreadCount(count || 0);
  };

  return (
    <header className="window" style={{
      position: 'sticky',
      top: 0,
      zIndex: 5,
      margin: '0 0 1rem 0'
    }}>
      <div className="window-header">
        <span>Sistema Central</span>
        <span>{new Date().toLocaleTimeString()}</span>
      </div>
      <div className="window-body" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ margin: 0, display: 'inline' }}>
            Usuario activo: <span style={{fontWeight: 'bold'}}>{userData?.nombre}</span>
          </h3>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button className="btn" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />} DOS Mode
          </button>
          <Link to="/notificaciones" className="btn" style={{ position: 'relative' }}>
            <Bell size={16} /> INFO
            {unreadCount > 0 && (
              <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'var(--danger)', color: 'white', padding: '0px 4px', fontSize: '10px', fontFamily: 'var(--font-display)' }}>
                {unreadCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
