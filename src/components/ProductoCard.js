import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useFavoritos } from '../context/FavoritosContext';
import { useToast } from '../context/ToastContext';
import '../styles/ProductoCard.css';

const API_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const BACKEND_URL = API_URL.replace(/\/api\/?$/, '');

const IMAGEN_DEFAULT =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">
      <rect width="100%" height="100%" fill="#f1f3f5"/>
      <text x="50%" y="50%" text-anchor="middle"
        dominant-baseline="middle" fill="#777" font-size="20">
        Imagen no disponible
      </text>
    </svg>
  `);

const obtenerUrlImagen = (producto) => {
  if (!producto.imagen) {
    return IMAGEN_DEFAULT;
  }

  if (/^https?:\/\//i.test(producto.imagen)) {
    return producto.imagen;
  }

  const ruta = producto.imagen.startsWith('/')
    ? producto.imagen
    : `/${producto.imagen}`;

  return `${BACKEND_URL}${ruta}`;
};

function ProductoCard({ producto }) {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const {
    usuario,
    esFavorito,
    alternarFavorito,
    procesando,
    cargando,
    error
  } = useFavoritos();

  if (!producto) {
    return null;
  }

  const disponible = Number(producto.stock) > 0;
  const guardado = esFavorito(producto.id);
  const actualizando = procesando.includes(producto.id);

  const handleVerProducto = () => {
    navigate(`/producto/${producto.id}`);
  };

  const handleFavorito = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!usuario?.token) {
      showToast(
        'Inicia sesión para guardar tus favoritos',
        'error'
      );

      navigate('/login');
      return;
    }

    await alternarFavorito(producto);
  };

  return (
    <article className="producto-card">

      <div className="producto-imagen-container">

        <img
          src={obtenerUrlImagen(producto)}
          alt={producto.nombre || 'Producto'}
          className="producto-imagen"
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src !== IMAGEN_DEFAULT) {
              e.currentTarget.src = IMAGEN_DEFAULT;
            }
          }}
        />

        <button
          type="button"
          className={`btn-favorito ${
            guardado ? 'favorito-activo' : ''
          }`}
          onClick={handleFavorito}
          disabled={
            actualizando ||
            Boolean(usuario?.token && (cargando || error))
          }
          aria-label={
            guardado
              ? 'Quitar de favoritos'
              : 'Agregar a favoritos'
          }
          aria-pressed={guardado}
          title={
            guardado
              ? 'Quitar de favoritos'
              : 'Agregar a favoritos'
          }
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill={guardado ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        {!disponible && (
          <span className="producto-agotado">
            Agotado
          </span>
        )}

      </div>

      <div className="producto-info">

        <h3 className="producto-nombre">
          {producto.nombre || 'Sin nombre'}
        </h3>

        <p className="producto-precio">
          ${Number(producto.precio || 0).toLocaleString('es-CO')} COP
        </p>

        <p className="producto-stock">
          {disponible
            ? `Stock: ${producto.stock}`
            : 'No disponible'}
        </p>

        <div className="producto-buttons">

          <button
            type="button"
            className="btn-ver"
            onClick={handleVerProducto}
          >
            Ver producto
          </button>

          <button
            type="button"
            className="btn-carrito"
            onClick={handleVerProducto}
            disabled={!disponible}
          >
            {disponible ? 'Agregar' : 'Agotado'}
          </button>

        </div>

      </div>

    </article>
  );
}

export default ProductoCard;