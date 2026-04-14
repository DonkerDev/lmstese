import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const CreateCourse = () => {
  const { userData } = useAuth();
  
  // Lista de cursos creados para administrar
  const [misCursos, setMisCursos] = useState([]);
  const [modulos, setModulos] = useState([]);
  
  // Estado UI
  const [cursoActivo, setCursoActivo] = useState(null); // id_curso seleccionado

  // Formularios
  const [formCurso, setFormCurso] = useState({ nombre: '', descripcion: '', detalle: '' });
  const [formModulo, setFormModulo] = useState({ titulo: '', descripcion: '' });
  const [formMaterial, setFormMaterial] = useState({ id_modulo: '', titulo: '', tipo: 'texto', contenido: '' });

  useEffect(() => {
    fetchCursos();
  }, [userData]);

  useEffect(() => {
    if (cursoActivo) fetchModulos(cursoActivo);
  }, [cursoActivo]);

  const fetchCursos = async () => {
    const { data } = await supabase.from('cursos').select('*').eq('id_docente', userData.id_usuario);
    setMisCursos(data || []);
  };

  const fetchModulos = async (id_curso) => {
    const { data } = await supabase
      .from('modulos')
      .select(`
        *,
        materiales (*),
        tareas (*)
      `)
      .eq('id_curso', id_curso)
      .order('orden');
    setModulos(data || []);
  };

  const handeCrearCurso = async (e) => {
    e.preventDefault();
    try {
        const { data, error } = await supabase.from('cursos').insert({
            nombre: formCurso.nombre,
            descripcion: formCurso.descripcion || formCurso.detalle,
            id_docente: userData.id_usuario
        }).select().single();

        if (error) throw error;
        
        // Crear el FORO correspondiente al curso para evitar bugs (requisitos funcionales del foro)
        await supabase.from('foros').insert({ id_curso: data.id_curso });

        await supabase.from('actividad_reciente').insert({
            id_usuario: userData.id_usuario,
            descripcion: `Creación de curso: ${formCurso.nombre}`
        });

        alert('CURSO REGISTRADO. SELECCIONE EL CURSO PARA AGREGAR MÓDULOS.');
        setFormCurso({ nombre: '', descripcion: '', detalle: '' });
        fetchCursos();
    } catch (err) {
        alert('ERROR DE ESCRITURA EN DB.');
    }
  };

  const handleCrearModulo = async (e) => {
    e.preventDefault();
    try {
        // Obtenemos el último orden
        const orden = modulos.length + 1;
        await supabase.from('modulos').insert({
            id_curso: cursoActivo,
            titulo: formModulo.titulo,
            descripcion: formModulo.descripcion,
            orden
        });
        alert("MODULO_CREADO");
        setFormModulo({ titulo: '', descripcion: '' });
        fetchModulos(cursoActivo);
    } catch(err) {
        alert("ERROR EN DB_MODULO.");
    }
  };

  const handleCrearMaterial = async (e, id_modulo) => {
    e.preventDefault();
    try {
        await supabase.from('materiales').insert({
            id_modulo,
            titulo: formMaterial.titulo,
            tipo: formMaterial.tipo,
            contenido: formMaterial.contenido
        });
        alert("MATERIAL ANEXADO.");
        setFormMaterial({ id_modulo: '', titulo: '', tipo: 'texto', contenido: '' });
        fetchModulos(cursoActivo);
    } catch(err) {
        alert("ERROR EN DB_MATERIALESP.");
    }
  };

  return (
    <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
        {/* PANEL IZQUIERDO: MIS CURSOS Y NUEVO CURSO */}
        <div style={{ flex: '0 0 350px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="window">
                <div className="window-header">CREADOR_DE_CURSOS.EXE</div>
                <div className="window-body">
                    <form onSubmit={handeCrearCurso}>
                        <div className="form-group">
                            <label className="form-label">Nombre del Curso</label>
                            <input className="form-input" required value={formCurso.nombre} onChange={e => setFormCurso({...formCurso, nombre: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Detalle corto</label>
                            <input className="form-input" required value={formCurso.detalle} onChange={e => setFormCurso({...formCurso, detalle: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Descripción Larga</label>
                            <textarea className="form-textarea" rows={3} required value={formCurso.descripcion} onChange={e => setFormCurso({...formCurso, descripcion: e.target.value})}></textarea>
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>NUEVO CURSO</button>
                    </form>
                </div>
            </div>

            <div className="window">
                <div className="window-header">GESTOR_CURSOS.DLL</div>
                <div className="window-body" style={{ padding: '0.5rem' }}>
                    {misCursos.length === 0 ? <p className="text-secondary text-sm">Sin registros.</p> : (
                        misCursos.map(c => (
                            <button 
                                key={c.id_curso} 
                                className="btn" 
                                style={{ width: '100%', textAlign: 'left', marginBottom: '0.5rem', background: cursoActivo === c.id_curso ? 'var(--bg-header)' : '', color: cursoActivo === c.id_curso ? '#fff' : '' }}
                                onClick={() => setCursoActivo(c.id_curso)}
                            >
                                * {c.nombre}
                            </button>
                        ))
                    )}
                </div>
            </div>
        </div>

        {/* PANEL DERECHO: DETALLES DEL CURSO SELECCIONADO (MODULOS Y TAREAS) */}
        <div style={{ flex: 1 }}>
            {!cursoActivo ? (
                <div className="window">
                    <div className="window-body text-center text-secondary py-8">
                        [SELECCIONE O CREA UN CURSO PARA ADMINISTRAR SUS MÓDULOS]
                    </div>
                </div>
            ) : (
                <div className="window">
                    <div className="window-header">ADMINISTRACION_INTERNA</div>
                    <div className="window-body">
                        <h2 className="mb-4">AGREGAR NUEVO MÓDULO AL CURSO</h2>
                        <form onSubmit={handleCrearModulo} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', marginBottom: '2rem' }}>
                            <div className="form-group" style={{ flex: 1, margin: 0 }}>
                                <input className="form-input" placeholder="Título del Módulo" required value={formModulo.titulo} onChange={e => setFormModulo({...formModulo, titulo: e.target.value})} />
                            </div>
                            <div className="form-group" style={{ flex: 2, margin: 0 }}>
                                <input className="form-input" placeholder="Breve objetivo..." required value={formModulo.descripcion} onChange={e => setFormModulo({...formModulo, descripcion: e.target.value})} />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem' }}>+ AÑADIR</button>
                        </form>

                        <div style={{ borderTop: '2px dashed var(--border-dark)', paddingTop: '2rem' }}>
                            <h3 className="mb-4">MÓDULOS DEL CURSO</h3>
                            {modulos.length === 0 ? <p className="text-secondary">ESTRUCTURA VACÍA.</p> : (
                                modulos.map(m => (
                                    <div key={m.id_modulo} className="retro-panel mb-4">
                                        <h4 className="font-bold text-lg">{m.titulo}</h4>
                                        <p className="text-sm mb-4">{m.descripcion}</p>

                                        {/* Materiales del Modulo */}
                                        <div style={{ borderLeft: '3px solid var(--border-dark)', paddingLeft: '1rem', marginBottom: '1rem' }}>
                                            <p className="font-bold text-xs">MATERIALES REGISTRADOS:</p>
                                            <ul style={{ listStyle: 'none', marginBottom: '1rem' }}>
                                                {m.materiales.length === 0 && <li className="text-xs text-secondary">N/A</li>}
                                                {m.materiales.map(mat => (
                                                    <li key={mat.id_material} className="text-sm flex justify-between">
                                                        <span>[{mat.tipo.toUpperCase()}] {mat.titulo}</span>
                                                        <span className="text-xs">{mat.contenido?.substring(0, 30)}...</span>
                                                    </li>
                                                ))}
                                            </ul>
                                            
                                            {/* Form Agregar Material */}
                                            {formMaterial.id_modulo === m.id_modulo ? (
                                                <form onSubmit={(e) => handleCrearMaterial(e, m.id_modulo)} className="flex gap-2 items-center" style={{ background: '#f0f0f0', padding: '0.5rem', color: '#000' }}>
                                                    <input className="form-input" placeholder="Título Recurso" required style={{ width: '150px', padding: '0.2rem' }} value={formMaterial.titulo} onChange={e => setFormMaterial({...formMaterial, titulo: e.target.value})} />
                                                    <select className="form-select" style={{ width: '100px', padding: '0.2rem' }} value={formMaterial.tipo} onChange={e => setFormMaterial({...formMaterial, tipo: e.target.value})}>
                                                        <option value="texto">Texto</option>
                                                        <option value="enlace">Enlace</option>
                                                        <option value="documento">Documento</option>
                                                        <option value="video">Vídeo</option>
                                                    </select>
                                                    <input className="form-input" placeholder="URL o Contenido de Texto..." required style={{ flex: 1, padding: '0.2rem' }} value={formMaterial.contenido} onChange={e => setFormMaterial({...formMaterial, contenido: e.target.value})} />
                                                    <button type="submit" className="btn btn-primary" style={{ padding: '0.2rem 0.5rem' }}>GUARDAR</button>
                                                    <button type="button" className="btn" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setFormMaterial({...formMaterial, id_modulo: ''})}>X</button>
                                                </form>
                                            ) : (
                                                <button className="btn" style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }} onClick={() => setFormMaterial({...formMaterial, id_modulo: m.id_modulo, titulo: '', contenido: ''})}>+ AÑADIR MATERIAL</button>
                                            )}
                                        </div>

                                        {/* Tareas Proyectadas del Módulo */}
                                        <div style={{ borderLeft: '3px solid var(--danger)', paddingLeft: '1rem', marginTop: '1rem' }}>
                                            <p className="font-bold text-xs" style={{ color: 'var(--danger)' }}>ASIGNACIONES / TAREAS:</p>
                                            <ul style={{ listStyle: 'none' }}>
                                                {m.tareas.length === 0 && <li className="text-xs text-secondary">N/A (Utilice la Asignación de Tareas del menú principal)</li>}
                                                {m.tareas.map(t => (
                                                    <li key={t.id_tarea} className="text-sm">
                                                        [T] <strong>{t.titulo}</strong> (Límite: {new Date(t.fecha_limite).toLocaleDateString()})
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

export default CreateCourse;
