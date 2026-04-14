import React, { useEffect, useState, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const Forum = () => {
  const { userData } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchRelatedCourses();
  }, [userData]);

  const fetchRelatedCourses = async () => {
    if (!userData) return;
    
    if (userData.role === 'docente') {
      const { data } = await supabase.from('cursos').select('id_curso, nombre').eq('id_docente', userData.id_usuario);
      setCourses(data || []);
      if (data?.length > 0) loadForum(data[0].id_curso);
    } else {
      const { data } = await supabase.from('inscripciones').select('id_curso, cursos(nombre)').eq('id_usuario', userData.id_usuario);
      const formatted = data?.map(d => ({ id_curso: d.id_curso, nombre: d.cursos.nombre })) || [];
      setCourses(formatted);
      if (formatted.length > 0) loadForum(formatted[0].id_curso);
    }
  };

  const checkAndCreateForum = async (courseId) => {
      // First, get the forum related to this course
      const { data } = await supabase.from('foros').select('id_foro').eq('id_curso', courseId).single();
      
      if (data) return data.id_foro;

      // If missing and we are the teacher, create it
      if (userData.role === 'docente') {
          const { data: newForum } = await supabase.from('foros').insert({ id_curso: courseId }).select('id_foro').single();
          return newForum ? newForum.id_foro : null;
      }
      
      return null; // A student shouldn't create the forum if it inexplicably lacks one, but it should be auto-created on Course creation.
  };

  const loadForum = async (courseId) => {
    setSelectedCourse(courseId);
    setMessages([]);

    const foroId = await checkAndCreateForum(courseId);
    
    if (foroId) {
        // Traer mensajes
        const { data: msgs } = await supabase.from('mensajes').select('*, usuarios(nombre, apellido, id_rol, roles(nombre))').eq('id_foro', foroId).order('fecha', { ascending: true });
        setMessages(msgs || []);
        scrollToBottom();
    }
  };

  const scrollToBottom = () => {
      setTimeout(() => {
          chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedCourse) return;

    const foroId = await checkAndCreateForum(selectedCourse);
    if (foroId) {
        await supabase.from('mensajes').insert({
            id_foro: foroId,
            id_usuario: userData.id_usuario,
            contenido: newMessage
        });
        setNewMessage('');
        loadForum(selectedCourse); // Refresh chat completely for now.
    }
  };

  return (
    <div>
      <div className="window mb-8">
        <div className="window-header">FORO_COMUNICACIONES.DAT</div>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
        <div className="window" style={{ width: '250px' }}>
            <div className="window-header">CANALES (CURSOS)</div>
            <div className="window-body" style={{ padding: '0.5rem' }}>
                {courses.length === 0 && <p className="text-sm">Sin canales registrados.</p>}
                {courses.map(c => (
                    <button 
                        key={c.id_curso} 
                        onClick={() => loadForum(c.id_curso)}
                        className="btn" 
                        style={{ width: '100%', marginBottom: '0.5rem', textAlign: 'left', fontWeight: selectedCourse === c.id_curso ? 'bold' : 'normal', background: selectedCourse === c.id_curso ? 'var(--bg-header)' : 'var(--bg-window)', color: selectedCourse === c.id_curso ? '#fff' : '#000' }}
                    >
                        # {c.nombre.substring(0, 15)}...
                    </button>
                ))}
            </div>
        </div>

        <div className="window" style={{ flex: 1 }}>
            <div className="window-header">MENSAJES DEL CANAL</div>
            <div className="window-body flex" style={{ flexDirection: 'column', height: '500px', backgroundColor: '#000', color: '#00aa00' }}>
                <div style={{ flex: 1, overflowY: 'auto', border: '2px solid var(--border-dark)', padding: '1rem', marginBottom: '1rem', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                    {messages.length === 0 ? <p className="text-center mt-8 opacity-50">EL SERVIDOR ACEPTA CONEXIONES - HISTORIAL VACÍO.</p> : (
                        messages.map(m => (
                            <div key={m.id_mensaje} style={{ marginBottom: '1rem' }}>
                                <span style={{ fontWeight: 'bold', color: m.usuarios.roles?.nombre === 'docente' ? '#ffff00' : '#00ff00' }}>
                                    &lt;{m.usuarios.nombre} {m.usuarios.apellido} {m.usuarios.roles?.nombre === 'docente' ? '[OP]' : ''}&gt;
                                </span> {m.contenido}
                                <div style={{ fontSize: '0.65rem', opacity: 0.6 }}>{new Date(m.fecha).toLocaleString()}</div>
                            </div>
                        ))
                    )}
                    <div ref={chatEndRef} />
                </div>
                <form onSubmit={sendMessage} style={{ display: 'flex', gap: '0.5rem' }}>
                    <input 
                        type="text" 
                        className="form-input" 
                        placeholder="Escribir comando o mensaje..." 
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        style={{ flex: 1, background: '#fff', color: '#000' }}
                    />
                    <button type="submit" className="btn btn-primary" style={{ backgroundColor: 'var(--bg-window)', color: '#000' }}>ENVIAR</button>
                </form>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Forum;
