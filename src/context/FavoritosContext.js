import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef
} from 'react';

import { favoritoService } from '../services/api';
import {
  obtenerUsuario,
  EVENTO_SESION
} from '../utils/auth';
import { useToast } from './ToastContext';

const FavoritosContext = createContext(null);

export function FavoritosProvider({ children }) {
  const [favoritos, setFavoritos] = useState([]);
  const [usuario, setUsuario] = useState(obtenerUsuario);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [procesando, setProcesando] = useState([]);

  const operaciones = useRef(new Set());
  const { showToast } = useToast();

  const token = usuario?.token;

  // Detectar inicio y cierre de sesión
  useEffect(() => {
    const actualizarUsuario = () => {
      setUsuario(obtenerUsuario());
    };

    window.addEventListener(
      EVENTO_SESION,
      actualizarUsuario
    );

    window.addEventListener(
      'storage',
      actualizarUsuario
    );

    return () => {
      window.removeEventListener(
        EVENTO_SESION,
        actualizarUsuario
      );

      window.removeEventListener(
        'storage',
        actualizarUsuario
      );
    };
  }, []);

  // Cargar favoritos de la cuenta autenticada
  useEffect(() => {
    let activo = true;

    setFavoritos([]);
    setProcesando([]);
    setError('');

    if (!token) {
      setCargando(false);
      return;
    }

    setCargando(true);

    favoritoService.listar()
      .then((response) => {
        if (activo) {
          setFavoritos(
            Array.isArray(response.data)
              ? response.data
              : []
          );
        }
      })
      .catch(() => {
        if (activo) {
          setError('No se pudieron cargar los favoritos.');
        }
      })
      .finally(() => {
        if (activo) {
          setCargando(false);
        }
      });

    return () => {
      activo = false;
    };
  }, [token]);

  const esFavorito = (idProducto) => {
    return favoritos.some(
      (producto) => producto.id === idProducto
    );
  };

  const alternarFavorito = async (producto) => {
    const sesionActual = obtenerUsuario();

    if (!sesionActual?.token) {
      return;
    }

    if (sesionActual.token !== token || cargando || error) {
      return;
    }

    const id = producto.id;
    const clave = `${token}:${id}`;

    if (operaciones.current.has(clave)) {
      return;
    }

    operaciones.current.add(clave);
    setProcesando((prev) => [...prev, id]);

    const guardado = esFavorito(id);

    try {
      if (guardado) {
        await favoritoService.eliminar(id);
      } else {
        await favoritoService.agregar(id);
      }

      // Evitar mezclar favoritos si cambia la sesión
      if (obtenerUsuario()?.token !== token) {
        return;
      }

      if (guardado) {
        setFavoritos((prev) =>
          prev.filter((p) => p.id !== id)
        );

        showToast(
          'Producto eliminado de favoritos',
          'success'
        );
      } else {
        setFavoritos((prev) =>
          prev.some((p) => p.id === id)
            ? prev
            : [producto, ...prev]
        );

        showToast(
          'Producto agregado a favoritos',
          'success'
        );
      }

    } catch (err) {
      if (obtenerUsuario()?.token === token) {
        showToast(
          'No se pudieron actualizar los favoritos',
          'error'
        );
      }
    } finally {
      operaciones.current.delete(clave);

      if (obtenerUsuario()?.token === token) {
        setProcesando((prev) =>
          prev.filter((item) => item !== id)
        );
      }
    }
  };

  return (
    <FavoritosContext.Provider
      value={{
        favoritos,
        cantidadFavoritos: favoritos.length,
        esFavorito,
        alternarFavorito,
        procesando,
        cargando,
        error,
        usuario
      }}
    >
      {children}
    </FavoritosContext.Provider>
  );
}

export function useFavoritos() {
  return useContext(FavoritosContext);
}