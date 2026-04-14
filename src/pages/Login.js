import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen } from 'lucide-react';

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [role, setRole] = useState('estudiante');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await login(email, password);
        if (error) throw error;
        navigate('/dashboard');
      } else {
        const { error } = await register(email, password, nombre, apellido, role);
        if (error) throw error;
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'ERROR_SISTEMA: Violación de acceso.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem',
      backgroundColor: 'var(--bg-color)',
      backgroundImage: 'repeating-linear-gradient(45deg, rgba(0,0,0,0.05) 25%, transparent 25%, transparent 75%, rgba(0,0,0,0.05) 75%, rgba(0,0,0,0.05)), repeating-linear-gradient(45deg, rgba(0,0,0,0.05) 25%, transparent 25%, transparent 75%, rgba(0,0,0,0.05) 75%, rgba(0,0,0,0.05))',
      backgroundSize: '20px 20px',
      backgroundPosition: '0 0, 10px 10px'
    }}>
      <div className="window" style={{ width: '100%', maxWidth: '440px' }}>
        <div className="window-header">AUTENTICACION.EXE</div>
        <div className="window-body" style={{ padding: '2.5rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '56px', height: '56px', background: 'var(--bg-header)', color: '#fff', marginBottom: '1rem', border: '2px outset #fff' }}>
                <BookOpen size={32} />
            </div>
            <h2>SINERGIA ED</h2>
            <p className="mt-4" style={{ fontFamily: 'var(--font-display)', uppercase: 'uppercase' }}>Terminal de Acceso {isLogin ? 'Primario' : 'de Registro'}</p>
            </div>

            {error && (
            <div className="retro-panel" style={{ color: 'var(--danger)', padding: '0.75rem 1rem', marginBottom: '1.5rem', fontWeight: 'bold' }}>
                [ERR] {error}
            </div>
            )}

            <form onSubmit={handleSubmit}>
            {!isLogin && (
                <div className="grid-cols-3" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                    <label className="form-label">Nombre</label>
                    <input type="text" className="form-input" required value={nombre} onChange={e => setNombre(e.target.value)} />
                </div>
                <div className="form-group">
                    <label className="form-label">Apellido</label>
                    <input type="text" className="form-input" required value={apellido} onChange={e => setApellido(e.target.value)} />
                </div>
                </div>
            )}

            <div className="form-group">
                <label className="form-label">Email_Dir</label>
                <input type="email" className="form-input" required value={email} onChange={e => setEmail(e.target.value)} />
            </div>

            <div className="form-group">
                <label className="form-label">Password</label>
                <input type="password" className="form-input" required value={password} onChange={e => setPassword(e.target.value)} />
            </div>

            {!isLogin && (
                <div className="form-group">
                <label className="form-label">Nivel de Acceso</label>
                <select className="form-select" value={role} onChange={e => setRole(e.target.value)}>
                    <option value="estudiante">ESTUDIANTE</option>
                    <option value="docente">DOCENTE</option>
                </select>
                </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.875rem', marginTop: '1rem' }} disabled={loading}>
                {loading ? <div className="spinner"></div> : (isLogin ? 'INICIAR SESION' : 'REGISTRAR')}
            </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '1.5rem', borderTop: '2px solid var(--border-dark)', paddingTop: '1rem' }}>
            <p className="text-secondary" style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem' }}>
                {isLogin ? 'NUEVO USUARIO?' : 'YA REGISTRADO?'}
                <button onClick={() => setIsLogin(!isLogin)} style={{ color: 'var(--primary)', fontWeight: 'bold', marginLeft: '0.5rem', textDecoration: 'underline' }}>
                {isLogin ? 'CREAR CUENTA' : 'INGRESAR'}
                </button>
            </p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
