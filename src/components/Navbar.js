import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getCantidadItems } from '../services/carritoService';
import { obtenerUsuario, cerrarSesion, EVENTO_SESION } from '../utils/auth';
import { useFavoritos } from '../context/FavoritosContext';
import '../styles/Navbar.css';

function Navbar() {
  const [cantidadCarrito, setCantidadCarrito] = useState(0);
  const [usuario, setUsuario] = useState(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { cantidadFavoritos } = useFavoritos();

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const actualizarContador = () => {
      setCantidadCarrito(getCantidadItems());
    };

    actualizarContador();

    window.addEventListener('storage', actualizarContador);
    window.addEventListener('carritoActualizado', actualizarContador);

    return () => {
      window.removeEventListener('storage', actualizarContador);
      window.removeEventListener('carritoActualizado', actualizarContador);
    };
  }, []);

  useEffect(() => {
    const actualizarUsuario = () => {
      setUsuario(obtenerUsuario());
    };

    actualizarUsuario();

    window.addEventListener('storage', actualizarUsuario);
    window.addEventListener(EVENTO_SESION, actualizarUsuario);

    return () => {
      window.removeEventListener('storage', actualizarUsuario);
      window.removeEventListener(EVENTO_SESION, actualizarUsuario);
    };
  }, []);

  useEffect(() => {
    setMenuAbierto(false);
  }, [location.pathname]);

  useEffect(() => {
    const cerrarConEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuAbierto(false);
      }
    };

    window.addEventListener('keydown', cerrarConEscape);

    return () => {
      window.removeEventListener('keydown', cerrarConEscape);
    };
  }, []);

  const cerrarMenu = () => {
    setMenuAbierto(false);
  };

  const handleCerrarSesion = () => {
    cerrarSesion();
    cerrarMenu();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">

        <Link
          to="/"
          className="navbar-logo"
          onClick={cerrarMenu}
        >
          Elite Shoes
        </Link>

        {/* Controles visibles en celulares */}
        <div className="navbar-mobile-actions">

          <Link
            to="/carrito"
            className="navbar-carrito-mobile"
            aria-label={`Carrito, ${cantidadCarrito} productos`}
            onClick={cerrarMenu}
          >
            🛒
            {cantidadCarrito > 0 && (
              <span className="carrito-badge">
                {cantidadCarrito}
              </span>
            )}
          </Link>

          <button
            type="button"
            className="navbar-toggle"
            onClick={() => setMenuAbierto(!menuAbierto)}
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuAbierto}
            aria-controls="navbar-contenido"
          >
            {menuAbierto ? '✕' : '☰'}
          </button>

        </div>

        <div
          id="navbar-contenido"
          className={`navbar-contenido ${menuAbierto ? 'activo' : ''}`}
        >

          <ul className="navbar-menu">
            <li>
              <Link to="/" className="navbar-link" onClick={cerrarMenu}>
                Inicio
              </Link>
            </li>

            <li>
              <Link to="/catalogo" className="navbar-link" onClick={cerrarMenu}>
                Catálogo
              </Link>
            </li>

            <li>
              <Link to="/ofertas" className="navbar-link" onClick={cerrarMenu}>
                Ofertas
              </Link>
            </li>

            <li>
  <Link
    to="/favoritos"
    className="navbar-link navbar-favoritos-link"
    onClick={cerrarMenu}
  >

    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" />
    </svg>

    Favoritos

    {cantidadFavoritos > 0 && (
      <span className="favoritos-badge">
        {cantidadFavoritos}
      </span>
    )}

  </Link>
</li>
          </ul>

          <div className="navbar-buttons">

            <Link
              to="/carrito"
              className="btn-carrito-nav"
              onClick={cerrarMenu}
            >
              🛒 Carrito

              {cantidadCarrito > 0 && (
                <span className="carrito-badge">
                  {cantidadCarrito}
                </span>
              )}
            </Link>

            {usuario ? (
              <div className="navbar-sesion">

                <span className="navbar-saludo">
                  Hola, {usuario.userName}
                </span>

                {usuario.roll === 'admin' && (
                  <Link
                    to="/admin"
                    className="btn-login"
                    onClick={cerrarMenu}
                  >
                    Panel Admin
                  </Link>
                )}

                <button
                  onClick={handleCerrarSesion}
                  className="btn-login btn-cerrar-sesion"
                >
                  Cerrar sesión
                </button>

              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn-login"
                  onClick={cerrarMenu}
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="btn-register"
                  onClick={cerrarMenu}
                >
                  Registrarse
                </Link>
              </>
            )}

          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;