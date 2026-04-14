import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const EvaluateTasks = () => {
  const { userData } = useAuth();
  const [entregas, setEntregas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gradeInput, setGradeInput] = useState({});

  useEffect(() => {
    fetchEntregas();
  }, [userData]);

  const fetchEntregas = async () => {
    if (!userData) return;
    try {
      setLoading(true);
      // Fetches ALL entregas. We will filter related to teacher's courses
      const { data } = await supabase
        .from('entregas')
        .select(`
          id_entrega, contenido, fecha_entrega, id_usuario,
          usuarios(nombre, apellido),
          tareas(id_tarea, titulo, modulos(cursos(id_curso, nombre, id_docente)))
        `)
        .order('fecha_entrega', { ascending: false });

      const filtered = data?.filter(e => e.tareas.modulos.cursos.id_docente === userData.id_usuario) || [];
      
      // Let's also check which ones are already graded
      const { data: califs } = await supabase.from('calificaciones').select('id_referencia, id_usuario, calificacion').eq('tipo', 'tarea');
      
      const mapped = filtered.map(e => {
        const cal = califs?.find(c => c.id_referencia === e.tareas.id_tarea && c.id_usuario === e.id_usuario);
        return {
           ...e,
           ya_calificada: !!cal,
           calificacion_previa: cal ? cal.calificacion : null
        };
      });

      setEntregas(mapped);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = async (entrega) => {
    const nota = gradeInput[entrega.id_entrega];
    if (nota === undefined || nota === '' || isNaN(nota) || nota < 1 || nota > 10) {
        alert("Inserte calificación válida (1 al 10).");
        return;
    }

    try {
        if (entrega.ya_calificada) {
           // Update
           await supabase.from('calificaciones')
             .update({ calificacion: nota })
             .eq('id_referencia', entrega.tareas.id_tarea)
             .eq('id_usuario', entrega.id_usuario)
             .eq('tipo', 'tarea');
        } else {
           // Insert
           await supabase.from('calificaciones').insert({
               id_usuario: entrega.id_usuario,
               id_curso: entrega.tareas.modulos.cursos.id_curso,
               tipo: 'tarea',
               id_referencia: entrega.tareas.id_tarea,
               calificacion: nota
           });
           
           // Insertar log para el docente
           await supabase.from('actividad_reciente').insert({
               id_usuario: userData.id_usuario,
               descripcion: `Evaluada tarea "${entrega.tareas.titulo}" de ${entrega.usuarios.nombre} con nota: ${nota}.`
           });

           // Mandar notificación al alumno
           await supabase.from('notificaciones').insert({
               id_usuario: entrega.id_usuario,
               mensaje: `Tu tarea "${entrega.tareas.titulo}" ha sido evaluada. Nota: ${nota}.`,
               tipo: 'calificacion',
               leida: false
           });
        }
        
        alert("EVALUACIÓN GUARDADA.");
        fetchEntregas();
        setGradeInput(prev => ({...prev, [entrega.id_entrega]: ''}));

    } catch(err) {
        console.error(err);
        alert("ERROR AL GUARDAR NOTA.");
    }
  };

  if (loading) return <div className="spinner"></div>;

  return (
    <div>
      <div className="window mb-8">
        <div className="window-header">MODULO_EVALUACIONES.EXE</div>
      </div>

      {entregas.length === 0 && <p className="text-secondary text-center mt-8">EL BANDEJA SE ENCUENTRA VACÍA. NO HAY ENTREGAS.</p>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {entregas.map(e => (
          <div key={e.id_entrega} className="window">
             <div className="window-header" style={{ background: e.ya_calificada ? 'var(--success)' : 'var(--bg-header)'}}>
                {e.tareas.modulos.cursos.nombre} - {e.tareas.titulo}
             </div>
             <div className="window-body">
                <div style={{ display: 'flex', gap: '2rem' }}>
                    <div style={{ flex: 2 }}>
                        <p><strong>Alumno:</strong> {e.usuarios.nombre} {e.usuarios.apellido}</p>
                        <p><strong>Fecha Entrega:</strong> {new Date(e.fecha_entrega).toLocaleString()}</p>
                        <div className="retro-panel mt-4">
                            <strong>Respuesta del Alumno:</strong>
                            <p style={{ marginTop: '0.5rem', fontFamily: 'monospace' }}>{e.contenido}</p>
                        </div>
                    </div>
                    <div style={{ flex: 1, borderLeft: '2px dashed var(--border-dark)', paddingLeft: '2rem' }}>
                        <p style={{ marginBottom: '1rem', fontWeight: 'bold' }}>CALIFICACIÓN (1 - 10)</p>
                        {e.ya_calificada && <p style={{ color: 'var(--success)', marginBottom: '1rem' }}>Nota Actual: {e.calificacion_previa}</p>}
                        
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <input 
                                type="number" 
                                min="1" max="10" 
                                className="form-input" 
                                placeholder={e.ya_calificada ? "Actualizar..." : "Nota..."}
                                value={gradeInput[e.id_entrega] || ''}
                                onChange={(ev) => setGradeInput({...gradeInput, [e.id_entrega]: ev.target.value})}
                                style={{ width: '100px' }}
                            />
                            <button className="btn btn-primary" onClick={() => handleEvaluate(e)}>
                                {e.ya_calificada ? 'SOBREESCRIBIR' : 'APROBAR'}
                            </button>
                        </div>
                    </div>
                </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EvaluateTasks;
