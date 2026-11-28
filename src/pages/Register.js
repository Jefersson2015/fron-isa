import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { usuarioService } from '../services/api';
import { useToast } from '../context/ToastContext';
import '../styles/Auth.css';

function Register() {

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmarPassword: ''
  });

  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [procesando, setProcesando] = useState(false);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (procesando) return;

    if (formData.password.length < 8) {
      showToast(
        'La contraseña debe tener mínimo 8 caracteres',
        'error'
      );
      return;
    }

    if (new TextEncoder().encode(formData.password).length > 72) {
      showToast('La contraseña es demasiado larga', 'error');
      return;
    }

    if (formData.password !== formData.confirmarPassword) {
      showToast('Las contraseñas no coinciden', 'error');
      return;
    }

    setProcesando(true);

    try {

      await usuarioService.registrar({
        username: formData.username.trim(),
        password: formData.password,
        roll: 'cliente'
      });

      showToast('¡Registro exitoso!', 'success');
      navigate('/login');

    } catch (error) {

      if (error.response?.status === 409) {
        showToast('Este correo ya está registrado', 'error');
      } else {
        showToast(
          'No se pudo crear la cuenta. Verifica tus datos.',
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

        <h2>Crear cuenta</h2>

        <p className="auth-descripcion">
          Regístrate y empieza a disfrutar de nuestra tienda.
        </p>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label htmlFor="registro-correo">
              Correo electrónico
            </label>

            <input
              id="registro-correo"
              type="email"
              placeholder="ejemplo@correo.com"
              autoComplete="email"
              value={formData.username}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  username: e.target.value
                })
              }
              maxLength={255}
              disabled={procesando}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="registro-password">
              Contraseña
            </label>

            <div className="auth-password-wrap">
              <input
                id="registro-password"
                type={mostrarPassword ? 'text' : 'password'}
                placeholder="Crea una contraseña"
                autoComplete="new-password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    password: e.target.value
                  })
                }
                minLength={8}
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
              Debe contener al menos 8 caracteres.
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
              value={formData.confirmarPassword}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  confirmarPassword: e.target.value
                })
              }
              disabled={procesando}
              required
            />
          </div>

          <button
            type="submit"
            className="btn-submit"
            disabled={procesando}
          >
            {procesando ? 'Creando cuenta...' : 'Registrarse'}
          </button>

        </form>

        <p className="auth-link">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login">Inicia sesión</Link>
        </p>

        <Link to="/" className="auth-volver">
          ← Volver a la tienda
        </Link>

      </div>
    </div>
  );
}

export default Register;