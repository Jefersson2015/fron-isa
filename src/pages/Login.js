import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { usuarioService } from '../services/api';
import { useToast } from '../context/ToastContext';
import { guardarUsuario } from '../utils/auth';
import '../styles/Auth.css';

function Login() {
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });

  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (procesando) return;

    setProcesando(true);

    try {
      const response = await usuarioService.login({
        username: credentials.username.trim(),
        password: credentials.password
      });

      if (response.data?.usuario && response.data?.token) {

        const usuarioConToken = {
          ...response.data.usuario,
          token: response.data.token
        };

        guardarUsuario(usuarioConToken);

        if (response.data.usuario.roll === 'admin') {
          navigate('/admin');
        } else {
          navigate('/');
        }

      } else {
        showToast('Credenciales inválidas', 'error');
      }

    } catch (error) {

      if (error.response?.status === 401) {
        showToast('Correo o contraseña incorrectos', 'error');
      } else {
        showToast(
          'No se pudo iniciar sesión. Intenta nuevamente.',
          'error'
        );
      }

    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">

        <span className="auth-marca">ELITE SHOES</span>

        <h2>Iniciar sesión</h2>

        <p className="auth-descripcion">
          Bienvenido de nuevo a nuestra tienda.
        </p>

        <form onSubmit={handleSubmit}>

          <div className="form-group">

            <label htmlFor="login-correo">
              Correo electrónico
            </label>

            <input
              id="login-correo"
              type="email"
              placeholder="ejemplo@correo.com"
              autoComplete="email"
              value={credentials.username}
              onChange={(e) =>
                setCredentials({
                  ...credentials,
                  username: e.target.value
                })
              }
              disabled={procesando}
              required
            />

          </div>

          <div className="form-group">

            <label htmlFor="login-password">
              Contraseña
            </label>

            <div className="auth-password-wrap">

              <input
                id="login-password"
                type={mostrarPassword ? 'text' : 'password'}
                placeholder="Ingresa tu contraseña"
                autoComplete="current-password"
                value={credentials.password}
                onChange={(e) =>
                  setCredentials({
                    ...credentials,
                    password: e.target.value
                  })
                }
                disabled={procesando}
                required
              />

              <button
                type="button"
                className="auth-ver-password"
                onClick={() =>
                  setMostrarPassword(!mostrarPassword)
                }
                aria-pressed={mostrarPassword}
              >
                {mostrarPassword ? 'Ocultar' : 'Mostrar'}
              </button>

            </div>

          </div>

          <Link
            to="/recuperar-password"
            className="auth-recuperar"
          >
            ¿Olvidaste tu contraseña?
          </Link>

          <button
            type="submit"
            className="btn-submit"
            disabled={procesando}
          >
            {procesando ? 'Ingresando...' : 'Ingresar'}
          </button>

        </form>

        <p className="auth-link">
          ¿No tienes cuenta?{' '}
          <Link to="/register">Regístrate</Link>
        </p>

        <Link to="/" className="auth-volver">
          ← Volver a la tienda
        </Link>

      </div>
    </div>
  );
}

export default Login;