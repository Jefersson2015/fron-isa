import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { usuarioService } from '../services/api';
import { cerrarSesion } from '../utils/auth';
import '../styles/Auth.css';

function RestablecerPassword() {
  const [searchParams] = useSearchParams();

  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [exitoso, setExitoso] = useState(false);
  const [error, setError] = useState('');

  const tokenValido = /^[A-Za-z0-9_-]{43}$/.test(token);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (procesando || !tokenValido) return;

    setError('');

    if (password.length < 8 || !password.trim()) {
      setError('La contraseña debe tener mínimo 8 caracteres.');
      return;
    }

    if (new TextEncoder().encode(password).length > 72) {
      setError('La contraseña es demasiado larga.');
      return;
    }

    if (password !== confirmarPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setProcesando(true);

    try {
      await usuarioService.restablecerPassword(token, password);

      cerrarSesion();

      setPassword('');
      setConfirmarPassword('');
      setExitoso(true);

    } catch (error) {
      if (error.response?.status === 400) {
        setError(
          'El enlace no es válido, ha expirado o ya fue utilizado. Solicita uno nuevo.'
        );
      } else {
        setError(
          'No se pudo actualizar la contraseña. Intenta nuevamente.'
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

        <h2>Restablecer contraseña</h2>

        {exitoso ? (

          <div className="auth-confirmacion" role="status">

            <div className="auth-confirmacion-icono">
              ✓
            </div>

            <h3>¡Contraseña actualizada!</h3>

            <p>
              Tu contraseña se ha cambiado correctamente.
              Ya puedes iniciar sesión con tu nueva contraseña.
            </p>

            <Link to="/login" className="auth-boton-enlace">
              Iniciar sesión
            </Link>

          </div>

        ) : !tokenValido ? (

          <div className="auth-enlace-invalido">

            <h3>Enlace no válido</h3>

            <p>
              Solicita un nuevo enlace para recuperar
              tu contraseña.
            </p>

            <Link
              to="/recuperar-password"
              className="auth-boton-enlace"
            >
              Solicitar nuevo enlace
            </Link>

          </div>

        ) : (

          <>
            <p className="auth-descripcion">
              Crea una nueva contraseña segura para tu cuenta.
            </p>

            <form onSubmit={handleSubmit}>

              <div className="form-group">

                <label htmlFor="nueva-password">
                  Nueva contraseña
                </label>

                <div className="auth-password-wrap">

                  <input
                    id="nueva-password"
                    type={mostrarPassword ? 'text' : 'password'}
                    placeholder="Mínimo 8 caracteres"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    maxLength={72}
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

                <small className="auth-ayuda">
                  Utiliza al menos 8 caracteres.
                </small>

              </div>

              <div className="form-group">

                <label htmlFor="confirmar-password">
                  Confirmar contraseña
                </label>

                <input
                  id="confirmar-password"
                  type={mostrarPassword ? 'text' : 'password'}
                  placeholder="Repite tu contraseña"
                  autoComplete="new-password"
                  value={confirmarPassword}
                  onChange={(e) =>
                    setConfirmarPassword(e.target.value)
                  }
                  minLength={8}
                  maxLength={72}
                  disabled={procesando}
                  required
                />

              </div>

              {error && (
                <p className="auth-mensaje-error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="btn-submit"
                disabled={procesando}
              >
                {procesando
                  ? 'Actualizando...'
                  : 'Cambiar contraseña'}
              </button>

            </form>

            <p className="auth-link">
              ¿Tu enlace expiró?{' '}
              <Link to="/recuperar-password">
                Solicitar otro
              </Link>
            </p>

            <Link to="/login" className="auth-volver">
              ← Volver a iniciar sesión
            </Link>

          </>
        )}

      </div>
    </div>
  );
}

export default RestablecerPassword;