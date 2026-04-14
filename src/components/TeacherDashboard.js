import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Book, CheckSquare } from 'lucide-react';

const TeacherDashboard = ({ userData }) => {
  const [pendingTasks, setPendingTasks] = useState([]);
  const [courseAverages, setCourseAverages] = useState([]);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    fetchData();
  }, [userData]);

  const fetchData = async () => {
    if (!userData) return;

    // Tareas pendientes (Entregas sin calificar de sus cursos)
    const { data: entregas } = await supabase
      .from('entregas')
      .select(`
        id_entrega, fecha_entrega, contenido,
        usuarios (nombre, apellido),
        tareas (titulo, modulos (cursos (id_curso, nombre, id_docente)))
      `)
      .order('fecha_entrega', { ascending: false });

    // Filtrar entregas que pertenezcan a los cursos de este docente
    const myPendingTasks = entregas?.filter(e => e.tareas.modulos.cursos.id_docente === userData.id_usuario) || [];
    setPendingTasks(myPendingTasks);

    // Promedios por curso de los alumnos
    const { data: courses } = await supabase.from('cursos').select('id_curso, nombre').eq('id_docente', userData.id_usuario);
    if (courses) {
      const averages = await Promise.all(courses.map(async (c) => {
        // Traer calificaciones de este curso
        const { data: califs } = await supabase.from('calificaciones').select('calificacion').eq('id_curso', c.id_curso);
        const sum = califs?.reduce((acc, curr) => acc + Number(curr.calificacion), 0) || 0;
        const avg = califs?.length ? (sum / califs.length).toFixed(2) : 'N/A';
        return { ...c, avg };
      }));
      setCourseAverages(averages);
    }

    // Actividad reciente
    const { data: acts } = await supabase.from('actividad_reciente').select('*').eq('id_usuario', userData.id_usuario).order('fecha', { ascending: false }).limit(5);
    setActivities(acts || []);
  };

  return (
    <div>
      <div className="grid-cols-3">
        <div className="window" style={{ gridColumn: 'span 2' }}>
          <div className="window-header">TAREAS_PENDIENTES.TXT</div>
          <div className="window-body">
            {pendingTasks.length === 0 ? <p>No hay tareas pendientes de revisión.</p> : (
              <ul style={{ listStyle: 'none' }}>
                {pendingTasks.map(t => (
                  <li key={t.id_entrega} className="retro-panel flex justify-between items-center mb-4">
                    <div>
                      <p className="font-bold">{t.tareas.titulo}</p>
                      <p className="text-sm">Alumno: {t.usuarios.nombre} {t.usuarios.apellido}</p>
                      <p className="text-xs">Curso: {t.tareas.modulos.cursos.nombre}</p>
                    </div>
                    <button className="btn">Evaluar</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="window">
          <div className="window-header">PROMEDIOS.EXE</div>
          <div className="window-body">
            {courseAverages.length === 0 ? <p>Sin cursos.</p> : (
              <ul style={{ listStyle: 'none' }}>
                {courseAverages.map(c => (
                  <li key={c.id_curso} className="retro-panel mb-4 flex justify-between">
                    <span>{c.nombre}</span>
                    <span className="font-bold">{c.avg}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="window">
        <div className="window-header">REGISTRO_ACTIVIDAD.LOG</div>
        <div className="window-body">
           {activities.length === 0 ? <p>Log vacío.</p> : (
             <table style={{ width: '100%', borderCollapse: 'collapse' }}>
               <tbody>
                 {activities.map(a => (
                   <tr key={a.id_actividad}>
                     <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--border-dark)' }}><span className="text-xs">[{new Date(a.fecha).toLocaleString()}]</span></td>
                     <td style={{ padding: '0.5rem', borderBottom: '1px solid var(--border-dark)' }}>{a.descripcion}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
           )}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
