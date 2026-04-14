import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Courses = () => {
  const { userData } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('cursos')
        .select(`
          *,
          usuarios (nombre, apellido)
        `)
        .eq('estado', 'activo');

      if (error) throw error;
      setCourses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (courseId) => {
    try {
      const { error } = await supabase.from('inscripciones').insert({
        id_usuario: userData.id_usuario,
        id_curso: courseId
      });
      if (error) {
        if (error.code === '23505') alert('ERROR: Operación duplicada. Ya cuentas con acceso.');
        else throw error;
      } else {
        alert('EJECUCION DE ACCESO: SATISFACTORIO.');
      }
    } catch (err) {
      console.error(err);
      alert('ERROR DESCONOCIDO.');
    }
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="text-2xl mb-2">MODULO_CURSOS.EXE</h1>
        <p className="text-secondary">Directorio público de conocimientos disponibles.</p>
      </div>

      <div className="grid-cols-3">
        {courses.map(course => (
          <div key={course.id_curso} className="window">
             <div className="window-header">CURSO: {course.nombre.substring(0, 10)}...</div>
            <div className="window-body" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '1rem' }}>
              <div style={{ height: '120px', backgroundColor: '#000', border: '2px solid var(--border-dark)', marginBottom: '1rem', backgroundImage: `url(${course.imagen})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'grayscale(0.5) contrast(1.2)' }}></div>
              <h3 className="text-lg font-bold mb-2 uppercase">{course.nombre}</h3>
              <p className="text-sm mb-4 flex-1">{course.descripcion}</p>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '2px solid var(--border-dark)', paddingTop: '1rem', marginTop: 'auto' }}>
                <span className="text-xs font-bold font-display">DOC: {course.usuarios.nombre} {course.usuarios.apellido}</span>
                <div style={{display:'flex', gap:'0.5rem'}}>
                   <Link to={`/cursos/${course.id_curso}`} className="btn">ABRIR</Link>
                   {userData?.role === 'estudiante' && (
                     <button className="btn btn-primary" onClick={() => handleEnroll(course.id_curso)}>INGRESAR</button>
                   )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Courses;
