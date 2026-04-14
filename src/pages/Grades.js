import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { BookOpen } from 'lucide-react';

const Grades = () => {
  const { userData } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGrades();
  }, []);

  const fetchGrades = async () => {
    try {
      setLoading(true);
      // Traer cursos inscritos
      const { data: inscripciones } = await supabase.from('inscripciones').select('id_curso, cursos(id_curso, nombre, id_docente)').eq('id_usuario', userData.id_usuario);
      
      if (!inscripciones) {
          setLoading(false);
          return;
      }

      const gradesData = await Promise.all(inscripciones.map(async (ins) => {
        const { data: califs } = await supabase.from('calificaciones').select('*').eq('id_curso', ins.id_curso).eq('id_usuario', userData.id_usuario);
        // También necesitamos los nombres de las tareas para la boleta
        const { data: tareas } = await supabase.from('tareas').select('id_tarea, titulo, modulos!inner(id_curso)').eq('modulos.id_curso', ins.id_curso);
        
        const boletaItems = tareas?.map(t => {
            const califObj = califs?.find(c => c.id_referencia === t.id_tarea);
            return {
                id_tarea: t.id_tarea,
                titulo: t.titulo,
                calificacion: califObj ? califObj.calificacion : 'No Evaluado'
            };
        }) || [];

        const validCalifs = califs?.filter(c => c.calificacion !== null);
        const avg = validCalifs?.length ? (validCalifs.reduce((acc, curr) => acc + Number(curr.calificacion), 0) / validCalifs.length).toFixed(2) : 'N/A';

        return {
            ...ins.cursos,
            boleta: boletaItems,
            avg
        };
      }));

      setCourses(gradesData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="spinner"></div>;

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="text-2xl mb-4">BOLETAS_ESCOLARES.EXE</h1>
        <p className="text-secondary">Visualizador oficial de calificaciones departamentales.</p>
      </div>

      <div className="grid-cols-3">
        {courses.map(course => (
          <div key={course.id_curso} className="window">
            <div className="window-header">BOLETA - {course.nombre.substring(0, 15)}...</div>
            <div className="window-body" style={{ backgroundColor: '#fff', color: '#000', fontFamily: 'Courier New, monospace' }}>
                <div style={{ textAlign: 'center', borderBottom: '2px dashed #000', paddingBottom: '1rem', marginBottom: '1rem' }}>
                    <h3 style={{ textTransform: 'uppercase', marginBottom: '0.5rem' }}>Sistema Sinergia Ed</h3>
                    <p style={{ fontSize: '0.875rem' }}>Reporte de Notas del Alumno</p>
                    <p style={{ fontSize: '0.875rem', fontWeight: 'bold' }}>{userData?.nombre} {userData?.apellido}</p>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #000', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                        <span>ACTIVIDAD</span>
                        <span>NOTA</span>
                    </div>
                    {course.boleta.length === 0 ? <p>Sin actividades registradas.</p> : (
                        <ul style={{ listStyle: 'none' }}>
                            {course.boleta.map((t, idx) => (
                                <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                                    <span>{t.titulo.substring(0, 20)}...</span>
                                    <span>{t.calificacion}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div style={{ textAlign: 'right', borderTop: '2px solid #000', paddingTop: '0.5rem', fontWeight: 'bold' }}>
                    PROMEDIO FINAL: {course.avg}
                </div>
            </div>
          </div>
        ))}
        {courses.length === 0 && <p>No existen boletas disponibles.</p>}
      </div>
    </div>
  );
};

export default Grades;
