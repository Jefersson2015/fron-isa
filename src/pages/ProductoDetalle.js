import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productoService } from '../services/api';
import { agregarAlCarrito } from '../services/carritoService';
import { useToast } from '../context/ToastContext';
import '../styles/ProductoDetalle.css';

const API_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const BACKEND_URL = API_URL.replace(/\/api\/?$/, '');

const IMAGEN_DEFAULT =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="500" height="500">
      <rect width="100%" height="100%" fill="#f1f3f5"/>
      <text x="50%" y="50%" text-anchor="middle"
        dominant-baseline="middle" fill="#777" font-size="22">
        Imagen no disponible
      </text>
    </svg>
  `);

const obtenerUrlImagen = (producto) => {
  if (!producto?.imagen) {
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

function ProductoDetalle() {

  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [tallaSeleccionada, setTallaSeleccionada] = useState(null);

  useEffect(() => {

    let activo = true;

    const cargarProducto = async () => {
      setCargando(true);
      setTallaSeleccionada(null);
      setProducto(null);

      try {
        const response = await productoService.obtenerPorId(id);

        if (activo) {
          setProducto(response.data);
        }

      } catch (error) {
        console.error('Error al cargar el producto:', error);

        if (activo) {
          setProducto(null);
        }

      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };

    cargarProducto();

    return () => {
      activo = false;
    };

  }, [id]);

  const tallasDisponibles = [
    ...new Set(
      (producto?.tallas || '')
        .split(',')
        .map((talla) => talla.trim())
        .filter(Boolean)
    )
  ];

  const disponible = Number(producto?.stock) > 0;

  const handleAgregarCarrito = () => {

    if (!disponible) {
      showToast('Este producto está agotado', 'error');
      return;
    }

    if (tallasDisponibles.length === 0) {
      showToast('Este producto no tiene tallas disponibles', 'error');
      return;
    }

    if (!tallaSeleccionada) {
      showToast('Selecciona una talla antes de agregar', 'error');
      return;
    }

    agregarAlCarrito({
      ...producto,
      talla: tallaSeleccionada
    });

    showToast(
      `${producto.nombre} agregado al carrito`,
      'success'
    );
  };

  if (cargando) {
    return (
      <div className="detalle-container detalle-cargando">
        <p>Cargando producto...</p>
      </div>
    );
  }

  if (!producto) {
    return (
      <div className="detalle-container detalle-vacio">

        <h2>No encontramos este producto</h2>

        <p>Puede que ya no esté disponible.</p>

        <Link to="/catalogo" className="btn-volver">
          Volver al catálogo
        </Link>

      </div>
    );
  }

  return (
    <div className="detalle-container">

      <button
        type="button"
        className="btn-volver-link"
        onClick={() => navigate(-1)}
      >
        ← Volver
      </button>

      <div className="detalle-card">

        {/* Imagen del producto */}

        <div className="detalle-imagen-wrap">

          <img
            src={obtenerUrlImagen(producto)}
            alt={producto.nombre}
            className="detalle-imagen"
            onError={(e) => {
              if (e.currentTarget.src !== IMAGEN_DEFAULT) {
                e.currentTarget.src = IMAGEN_DEFAULT;
              }
            }}
          />

        </div>

        {/* Información del producto */}

        <div className="detalle-info">

          <h1 className="detalle-nombre">
            {producto.nombre}
          </h1>

          <p className="detalle-precio">
            ${Number(producto.precio || 0).toLocaleString('es-CO')} COP
          </p>

          <p className="detalle-descripcion">
            {producto.descripcion || 'Sin descripción disponible.'}
          </p>

          {/* Selector de tallas */}

          <div className="detalle-tallas">

            <span className="detalle-tallas-label">
              Talla:
            </span>

            {tallasDisponibles.length > 0 ? (

              <div className="detalle-tallas-lista">

                {tallasDisponibles.map((talla) => (

                  <button
                    key={talla}
                    type="button"
                    className={`talla-pill ${
                      tallaSeleccionada === talla
                        ? 'talla-pill-activa'
                        : ''
                    }`}
                    aria-pressed={tallaSeleccionada === talla}
                    onClick={() => setTallaSeleccionada(talla)}
                  >
                    {talla}
                  </button>

                ))}

              </div>

            ) : (

              <p>No hay tallas disponibles.</p>

            )}

          </div>

          <p className="detalle-stock">

            {disponible
              ? `${producto.stock} disponibles`
              : 'Sin stock disponible'}

          </p>

          <button
            type="button"
            className="btn-agregar-detalle"
            onClick={handleAgregarCarrito}
            disabled={
              !disponible || tallasDisponibles.length === 0
            }
          >

            {!disponible
              ? 'Producto agotado'
              : tallasDisponibles.length === 0
                ? 'Tallas no disponibles'
                : 'Agregar al carrito'}

          </button>

        </div>

      </div>

    </div>
  );
}

export default ProductoDetalle;