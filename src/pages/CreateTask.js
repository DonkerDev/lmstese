import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const CreateTask = () => {
    const { userData } = useAuth();
    const [cursos, setCursos] = useState([]);
    const [modulos, setModulos] = useState([]);
    const [formData, setFormData] = useState({ id_curso: '', id_modulo: '', titulo: '', descripcion: '', fecha_limite: '' });

    useEffect(() => {
        if (userData) fetchCursos();
    }, [userData]);

    const fetchCursos = async () => {
        const { data } = await supabase.from('cursos').select('id_curso, nombre').eq('id_docente', userData.id_usuario);
        setCursos(data || []);
    };

    const fetchModulos = async (cursoId) => {
        const { data } = await supabase.from('modulos').select('id_modulo, titulo').eq('id_curso', cursoId);
        setModulos(data || []);
    };

    const handleCursoChange = (e) => {
        const cursoId = e.target.value;
        setFormData(prev => ({...prev, id_curso: cursoId, id_modulo: ''}));
        if(cursoId) fetchModulos(cursoId);
        else setModulos([]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if(!formData.id_modulo) {
                alert("Seleccione un módulo primero. Si no hay módulos, créelos antes.");
                return;
            }

            const { data, error } = await supabase.from('tareas').insert({
                id_modulo: formData.id_modulo,
                titulo: formData.titulo,
                descripcion: formData.descripcion,
                fecha_limite: formData.fecha_limite
            }).select('id_tarea, titulo, modulos(cursos(nombre))').single();

            if (error) throw error;
            
            alert('TAREA PROGRAMADA CON ÉXITO.');

            // Log de actividad para el profesor
            await supabase.from('actividad_reciente').insert({
                id_usuario: userData.id_usuario,
                descripcion: `Tarea asignada: "${formData.titulo}" en módulo.`
            });

            // Requisito: Enviar notificación a los alumnos inscritos en este curso
            const { data: inscritos } = await supabase.from('inscripciones').select('id_usuario').eq('id_curso', formData.id_curso);
            if (inscritos && inscritos.length > 0) {
                const notificaciones = inscritos.map(ins => ({
                    id_usuario: ins.id_usuario,
                    mensaje: `Nueva Tarea Asignada en ${data.modulos.cursos.nombre}: ${formData.titulo}`,
                    tipo: 'nueva_tarea'
                }));
                await supabase.from('notificaciones').insert(notificaciones);
            }

            setFormData({ ...formData, titulo: '', descripcion: '', fecha_limite: '' });
        } catch(err) {
            console.error(err);
            alert("SISTEMA_LOCAL: Falla de base de datos.");
        }
    };

    return (
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div className="window">
              <div className="window-header">ASIGNACION_DE_TAREAS.EXE</div>
              <div className="window-body">
                  <form onSubmit={handleSubmit}>
                      <div className="form-group">
                          <label className="form-label">Curso Destino</label>
                          <select className="form-select" required value={formData.id_curso} onChange={handleCursoChange}>
                              <option value="">-- Seleccione Canal --</option>
                              {cursos.map(c => <option key={c.id_curso} value={c.id_curso}>{c.nombre}</option>)}
                          </select>
                      </div>

                      <div className="form-group">
                          <label className="form-label">Unidad / Módulo</label>
                          <select className="form-select" required value={formData.id_modulo} onChange={e => setFormData({...formData, id_modulo: e.target.value})} disabled={modulos.length === 0}>
                              <option value="">-- Seleccione Directorio --</option>
                              {modulos.map(m => <option key={m.id_modulo} value={m.id_modulo}>{m.titulo}</option>)}
                          </select>
                      </div>

                      <div className="form-group">
                          <label className="form-label">Nombre del Objetivo</label>
                          <input type="text" className="form-input" required value={formData.titulo} onChange={e => setFormData({...formData, titulo: e.target.value})} />
                      </div>

                      <div className="form-group">
                          <label className="form-label">Instrucciones</label>
                          <textarea className="form-textarea" rows="4" required value={formData.descripcion} onChange={e => setFormData({...formData, descripcion: e.target.value})}></textarea>
                      </div>

                      <div className="form-group">
                          <label className="form-label">Caducidad de Envío</label>
                          <input type="datetime-local" className="form-input" required value={formData.fecha_limite} onChange={e => setFormData({...formData, fecha_limite: e.target.value})} />
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
                          <button type="submit" className="btn btn-primary">EJECUTAR_ORDEN</button>
                      </div>
                  </form>
              </div>
          </div>
      </div>
    );
};

export default CreateTask;
