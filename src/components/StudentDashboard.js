import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { BookOpen } from 'lucide-react';

const StudentDashboard = ({ userData }) => {
  const [courses, setCourses] = useState([]);
  const [generalAvg, setGeneralAvg] = useState(0);
  const [pendingTasks, setPendingTasks] = useState([]);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    fetchData();
  }, [userData]);

  const fetchData = async () => {
    if (!userData) return;

    // Cursos inscritos
    const { data: inscripciones } = await supabase.from('inscripciones').select('id_curso, cursos(id_curso, nombre)').eq('id_usuario', userData.id_usuario);
    
    if (inscripciones) {
      let sumAllAvgs = 0;
      let validCourses = 0;

      const coursesWithAvg = await Promise.all(inscripciones.map(async (ins) => {
        const { data: califs } = await supabase.from('calificaciones').select('calificacion').eq('id_curso', ins.id_curso).eq('id_usuario', userData.id_usuario);
        const sum = califs?.reduce((acc, curr) => acc + Number(curr.calificacion), 0) || 0;
        const avg = califs?.length ? (sum / califs.length) : null;
        
        if (avg !== null) {
          sumAllAvgs += avg;
          validCourses++;
        }

        // Tareas del curso
        const { data: tareas } = await supabase.from('tareas').select('id_tarea, titulo, fecha_limite, modulos!inner(id_curso)').eq('modulos.id_curso', ins.id_curso);
        // Filtrar no entregadas
        const { data: misEntregas } = await supabase.from('entregas').select('id_tarea').eq('id_usuario', userData.id_usuario);
        const entregadasIds = misEntregas?.map(e => e.id_tarea) || [];
        const pendientes = tareas?.filter(t => !entregadasIds.includes(t.id_tarea)).map(t => ({...t, cursoNombre: ins.cursos.nombre})) || [];

        return { ...ins.cursos, avg: avg !== null ? avg.toFixed(2) : 'N/A', pendientes };
      }));

      setCourses(coursesWithAvg);
      
      const allPendings = coursesWithAvg.flatMap(c => c.pendientes);
      setPendingTasks(allPendings);

      setGeneralAvg(validCourses > 0 ? (sumAllAvgs / validCourses).toFixed(2) : 'N/A');
    }

    // Actividad / notificaciones
    const { data: acts } = await supabase.from('notificaciones').select('*').eq('id_usuario', userData.id_usuario).order('fecha', { ascending: false }).limit(5);
    setActivities(acts || []);
  };

  return (
    <div>
      <div className="window mb-8">
        <div className="window-header">ESTADO_ACADEMICO.SYS</div>
        <div className="window-body flex justify-between items-center" style={{ backgroundColor: '#000', color: '#0f0', padding: '2rem' }}>
          <div>
            <h2 className="text-xl">PROMEDIO GENERAL</h2>
            <p className="text-xs mt-2">CALCULADO EN BASE A LA SUMA DE PROMEDIOS INDIVIDUALES</p>
          </div>
          <div style={{ fontSize: '4rem', fontWeight: 'bold' }}>{generalAvg}</div>
        </div>
      </div>

      <div className="grid-cols-3 mb-8">
        {courses.map(course => (
          <div key={course.id_curso} className="window">
            <div className="window-header">{course.nombre.substring(0,15)}...</div>
            <div className="window-body text-center">
              <BookOpen size={32} style={{ margin: '0 auto 1rem auto' }} />
              <p>Promedio: <strong className="text-xl">{course.avg}</strong></p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-cols-3">
        <div className="window" style={{ gridColumn: 'span 2' }}>
          <div className="window-header">TAREAS_PENDIENTES.TXT</div>
          <div className="window-body">
            {pendingTasks.length === 0 ? <p>Todo al día. No hay tareas pendientes.</p> : (
              <ul style={{ listStyle: 'none' }}>
                {pendingTasks.map((t, idx) => (
                  <li key={idx} className="retro-panel flex justify-between items-center mb-4">
                    <div>
                      <p className="font-bold">{t.titulo}</p>
                      <p className="text-sm">Curso: {t.cursoNombre}</p>
                    </div>
                    <div style={{ display:'flex', gap:'0.5rem' }}>
                      <span className="badge">VENCE: {new Date(t.fecha_limite).toLocaleDateString()}</span>
                      <a href={`/cursos/${t.modulos.id_curso}`} className="btn">IR CURSO</a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="window">
          <div className="window-header">NOTIFICACIONES.LOG</div>
          <div className="window-body">
             {activities.length === 0 ? <p>Log vacío.</p> : (
               <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                 {activities.map(a => (
                   <div key={a.id_notificacion} className="retro-panel" style={{ fontSize: '0.875rem' }}>
                     <div><strong>{a.tipo?.toUpperCase()}</strong></div>
                     {a.mensaje}
                   </div>
                 ))}
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
