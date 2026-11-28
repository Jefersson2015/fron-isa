import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usuarioService } from '../services/api';
import '../styles/Auth.css';

function RecuperarPassword() {
  const [correo, setCorreo] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (procesando) return;

    setProcesando(true);
    setError('');

    try {
      await usuarioService.recuperarPassword(correo.trim());
      setEnviado(true);
    } catch (error) {
      setError(
        'No se pudo procesar la solicitud. Intenta nuevamente.'
      );
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">

        <span className="auth-marca">ELITE SHOES</span>

        <h2>Recuperar contraseña</h2>

        {!enviado ? (
          <>
            <p className="auth-descripcion">
              Ingresa el correo electrónico asociado a tu cuenta
              y te enviaremos un enlace para recuperar tu contraseña.
            </p>

            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label htmlFor="recuperar-correo">
                  Correo electrónico
                </label>

                <input
                  id="recuperar-correo"
                  type="email"
                  placeholder="ejemplo@correo.com"
                  autoComplete="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  maxLength={255}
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
                {procesando ? 'Enviando...' : 'Enviar enlace'}
              </button>

            </form>
          </>
        ) : (
          <div className="auth-confirmacion" role="status">

            <div className="auth-confirmacion-icono">
              ✉
            </div>

            <h3>Solicitud recibida</h3>

            <p>
              Si tu correo está registrado, recibirás un enlace
              para restablecer tu contraseña.
            </p>

            <p>
              Revisa tu bandeja de entrada y la carpeta de
              correo no deseado.
            </p>

            <small>
              El enlace será válido durante 15 minutos.
            </small>

          </div>
        )}

        <Link to="/login" className="auth-volver">
          ← Volver a iniciar sesión
        </Link>

      </div>
    </div>
  );
}

export default RecuperarPassword;