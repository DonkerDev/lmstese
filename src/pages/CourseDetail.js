import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const CourseDetail = () => {
  const { id } = useParams();
  const { userData } = useAuth();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [selectedTask, setSelectedTask] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [entregasDelUsuario, setEntregasDelUsuario] = useState([]);

  // Form de entrega
  const [envioTexto, setEnvioTexto] = useState('');

  useEffect(() => {
    fetchCourseDetails();
  }, [id, userData]);

  const fetchCourseDetails = async () => {
    if (!userData) return;
    try {
      const { data: courseData, error: courseError } = await supabase
        .from('cursos')
        .select('*')
        .eq('id_curso', id)
        .single();
      
      if (courseError) throw courseError;
      setCourse(courseData);

      const { data: moduleData, error: moduleError } = await supabase
        .from('modulos')
        .select(`
          *,
          materiales (*),
          tareas (*)
        `)
        .eq('id_curso', id)
        .order('orden');
      
      if (moduleError) throw moduleError;
      setModules(moduleData);

      // Traer entregas de ESTE usuario si es alumno
      if (userData.role === 'estudiante') {
          const { data: entregas } = await supabase.from('entregas').select('id_tarea').eq('id_usuario', userData.id_usuario);
          setEntregasDelUsuario(entregas?.map(e => e.id_tarea) || []);
      }

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getMaterialIcon = (type) => {
    switch(type) {
      case 'video': return '[MP4]';
      case 'documento': return '[DOC]';
      case 'enlace': return '[WEB]';
      default: return '[TXT]';
    }
  };

  const openTaskModal = (tarea) => {
    setSelectedTask(tarea);
    setEnvioTexto('');
    setModalOpen(true);
  };

  const handleSubmitTarea = async () => {
      if (!envioTexto) {
          alert('No hay archivo o texto ingresado.');
          return;
      }
      try {
          await supabase.from('entregas').insert({
              id_tarea: selectedTask.id_tarea,
              id_usuario: userData.id_usuario,
              contenido: envioTexto
          });

          // Notificar docente vinculado a este curso
          await supabase.from('notificaciones').insert({
              id_usuario: course.id_docente,
              mensaje: `El alumno ${userData.nombre} ha entregado la tarea: ${selectedTask.titulo}`,
              tipo: 'nueva_entrega',
              leida: false
          });

          alert("ARCHIVO ENVIADO CON ÉXITO.");
          setModalOpen(false);
          fetchCourseDetails(); // Reload to update status
      } catch (err) {
          console.error(err);
          alert("ERROR EN LA TRANSFERENCIA.");
      }
  };

  if (loading) return <div className="spinner"></div>;
  if (!course) return <div>ERROR 404: ARCHIVO NO ENCONTRADO</div>;

  return (
    <div>
      <div className="window mb-8">
        <div className="window-header">DETALLE_CURSO.EXE</div>
        <div className="window-body" style={{ background: 'var(--primary)', color: 'var(--text-header)' }}>
          <h1 className="text-2xl mb-2">{course.nombre}</h1>
          <p style={{ fontFamily: 'var(--font-sans)' }}>{course.descripcion}</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {modules.map((mod) => (
          <div key={mod.id_modulo} className="window">
            <div className="window-header">{mod.titulo}</div>
            <div className="window-body">
              <p className="text-secondary mb-4 pb-4" style={{ borderBottom: '2px solid var(--border-dark)' }}>{mod.descripcion}</p>
              
              <div style={{ marginBottom: '1rem' }}>
                <h4 className="text-sm font-bold mb-3 mt-4 uppercase">Directorios / Materiales</h4>
                {mod.materiales.length === 0 && <p className="text-sm text-secondary">Carpeta vacía.</p>}
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {mod.materiales.map(mat => (
                    <li key={mat.id_material} className="retro-panel" style={{ display: 'flex', gap: '0.75rem' }}>
                      <div className="font-bold">{getMaterialIcon(mat.tipo)}</div>
                      <div style={{ flex: 1 }}>
                        <p className="font-semibold text-sm">{mat.titulo}</p>
                        {mat.tipo === 'enlace' ? (
                          <a href={mat.contenido} target="_blank" rel="noreferrer" className="text-xs">ABRIR ENLACE</a>
                        ) : (
                          <span className="text-xs">{mat.contenido?.substring(0,50)}...</span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-bold mb-3 mt-4 uppercase">Evaluaciones</h4>
                {mod.tareas.length === 0 && <p className="text-sm text-secondary">No hay tareas programadas.</p>}
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {mod.tareas.map(tarea => {
                    const yaEntregada = entregasDelUsuario.includes(tarea.id_tarea);
                    return (
                      <li key={tarea.id_tarea} className="retro-panel" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className={`font-bold ${yaEntregada ? 'text-primary' : 'text-danger'}`}>
                            {yaEntregada ? '[OK]' : '[!]'}
                        </div>
                        <div style={{ flex: 1 }}>
                          <p className="font-semibold text-sm">{tarea.titulo}</p>
                          <p className="text-xs">Vence: {new Date(tarea.fecha_limite).toLocaleDateString()}</p>
                        </div>
                        <button className="btn" onClick={() => openTaskModal(tarea)}>
                             {yaEntregada ? 'REVISAR' : 'VER TAREA'}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        ))}
        {modules.length === 0 && <p className="text-secondary text-center py-8">SIN REGISTROS EXISTENTES.</p>}
      </div>

      {modalOpen && selectedTask && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
        }}>
          <div className="window" style={{ width: '500px', maxWidth: '90%' }}>
            <div className="window-header">
              <span>VISOR_TAREA.EXE</span>
              <button onClick={() => setModalOpen(false)}>X</button>
            </div>
            <div className="window-body">
              <h3 className="mb-2 uppercase">{selectedTask.titulo}</h3>
              <p className="mb-4 text-sm" style={{ padding: '1rem', background: '#fff', border: '1px solid #000', color: '#000' }}>
                {selectedTask.descripcion}
              </p>
              <div className="flex justify-between items-center text-xs mb-4">
                <span className="badge">Fecha Límite: {new Date(selectedTask.fecha_limite).toLocaleDateString()}</span>
              </div>
              
              {userData?.role === 'estudiante' && !entregasDelUsuario.includes(selectedTask.id_tarea) && (
                <div style={{ marginTop: '1rem', borderTop: '2px dashed var(--border-dark)', paddingTop: '1rem' }}>
                    <p className="font-bold mb-2">EJECUTAR ENVÍO:</p>
                    <textarea 
                        className="form-textarea" 
                        rows="3" 
                        placeholder="Ingrese texto de la tarea o un enlace del archivo..."
                        value={envioTexto}
                        onChange={(e) => setEnvioTexto(e.target.value)}
                    ></textarea>
                    <div className="flex mt-2" style={{ gap: '0.5rem' }}>
                        <button className="btn btn-primary" onClick={handleSubmitTarea}>ENVIAR</button>
                    </div>
                </div>
              )}

              {userData?.role === 'estudiante' && entregasDelUsuario.includes(selectedTask.id_tarea) && (
                  <div className="retro-panel" style={{ color: 'var(--success)' }}>
                      <p><strong>ESTADO:</strong> Archivo procesado correctamente.</p>
                  </div>
              )}

              <div className="flex" style={{ gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button className="btn" onClick={() => setModalOpen(false)}>CERRAR</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseDetail;
