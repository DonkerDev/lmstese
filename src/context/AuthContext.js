import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUserData(session.user.id);
      } else {
        setLoading(false);
      }
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUserData(session.user.id);
      } else {
        setUserData(null);
        setLoading(false);
      }
    });
  }, []);

  const fetchUserData = async (id) => {
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .select(`
          *,
          roles (nombre)
        `)
        .eq('id_usuario', id)
        .single();
      
      if (!error && data) {
        setUserData({ ...data, role: data.roles.nombre });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    return await supabase.auth.signInWithPassword({ email, password });
  };

  const register = async (email, password, nombre, apellido, roleName) => {
    // Primero consultar el ID del rol
    const { data: roleData, error: roleError } = await supabase
      .from('roles')
      .select('id_rol')
      .eq('nombre', roleName)
      .single();

    if (roleError) return { error: roleError };

    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: {
          nombre,
          apellido
        }
      }
    });

    if (error) return { error };

    // Insertar en la tabla public.usuarios si el registro fue exitoso
    if (data?.user) {
      const { error: insertError } = await supabase.from('usuarios').insert({
        id_usuario: data.user.id,
        nombre,
        apellido,
        email,
        id_rol: roleData.id_rol
      });

      if (insertError) {
         console.error('Error al insertar perfil de usuario', insertError);
      }
    }

    return { data, error: null };
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ session, user, userData, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
