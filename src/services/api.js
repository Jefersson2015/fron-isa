import axios from 'axios';

const API_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// INTERCEPTOR: Adjunta el token JWT a cada petición
api.interceptors.request.use(
  (config) => {
    const usuario = localStorage.getItem('usuario');

    if (usuario) {
      const userParsed = JSON.parse(usuario);

      if (userParsed.token) {
        config.headers.Authorization = `Bearer ${userParsed.token}`;
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// SERVICIO DE PRODUCTOS
export const productoService = {
  listarTodos: () => api.get('/productos'),

  obtenerPorId: (id) =>
    api.get(`/productos/${id}`),

  crear: (producto) =>
    api.post('/productos', producto),

  actualizar: (id, producto) =>
    api.put(`/productos/${id}`, producto),

  eliminar: (id) =>
    api.delete(`/productos/${id}`),
};

// SERVICIO DE USUARIOS
export const usuarioService = {
  registrar: (usuario) =>
    api.post('/usuarios', usuario),

  login: (credentials) =>
    api.post('/usuarios/login', credentials),

  recuperarPassword: (correo) =>
    api.post('/usuarios/recuperar-password', {
      correo
    }),

  restablecerPassword: (token, password) =>
    api.post('/usuarios/restablecer-password', {
      token,
      password
    }),
};

// SERVICIO DE PEDIDOS
export const pedidoService = {
  crear: (pedido) =>
    api.post('/pedidos', pedido),

  listarTodos: () =>
    api.get('/pedidos'),

  buscarPorId: (id) =>
    api.get(`/pedidos/${id}`),

  cambiarEstado: (id, estado) =>
    api.put(`/pedidos/${id}/estado`, { estado }),
};

// SERVICIO DE FAVORITOS
export const favoritoService = {
  listar: () =>
    api.get('/favoritos'),

  agregar: (idProducto) =>
    api.post(`/favoritos/${idProducto}`),

  eliminar: (idProducto) =>
    api.delete(`/favoritos/${idProducto}`),
};

export default api;