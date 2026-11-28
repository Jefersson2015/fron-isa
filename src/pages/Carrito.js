
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getCarrito,
  eliminarDelCarrito,
  vaciarCarrito,
  calcularTotal
} from '../services/carritoService';
import ConfirmModal from '../components/ConfirmModal';
import '../styles/Carrito.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';
const BACKEND_URL = API_URL.replace(/\/api\/?$/, '');

const obtenerUrlImagen = (item) => {
  if (item.imagen) {
    return item.imagen.startsWith('http')
      ? item.imagen
      : `${BACKEND_URL}/${item.imagen.replace(/^\/+/, '')}`;
  }

  return 'https://placehold.co/100x100?text=Producto';
};

function Carrito() {
  const [carrito, setCarrito] = useState([]);
  const [total, setTotal] = useState(0);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    cargarCarrito();
  }, []);

  const cargarCarrito = () => {
    setCarrito(getCarrito());
    setTotal(calcularTotal());
  };

  const handleEliminar = (id, talla) => {
    const carritoActualizado = eliminarDelCarrito(id, talla);
    setCarrito(carritoActualizado);
    setTotal(calcularTotal());
  };

  const handleVaciar = () => {
    setMostrarConfirmacion(true);
  };

  const confirmarVaciar = () => {
    vaciarCarrito();
    setCarrito([]);
    setTotal(0);
    setMostrarConfirmacion(false);
  };

  const cancelarVaciar = () => {
    setMostrarConfirmacion(false);
  };

  // Continuar al formulario de envio
  const handleComprar = () => {
    if (carrito.length === 0) {
      alert('El carrito está vacío');
      return;
    }

    const usuario = JSON.parse(localStorage.getItem('usuario'));

    if (!usuario) {
      alert('Debes iniciar sesión para realizar un pedido');
      navigate('/login');
      return;
    }

    const productoSinTalla = carrito.find(
      item => item.talla == null || String(item.talla).trim() === ''
    );

    if (productoSinTalla) {
      alert(
        `El producto "${productoSinTalla.nombre}" no tiene una talla seleccionada. Elimínalo y agrégalo nuevamente seleccionando su talla.`
      );
      return;
    }

    navigate('/datos-envio');
  };

  return (
    <div className="carrito-container">
      <div className="carrito-header">
        <h1>🛒 Carrito de Compras</h1>

        <button
          onClick={() => navigate('/')}
          className="btn-seguir">
          ← Seguir Comprando
        </button>
      </div>

      {carrito.length === 0 ? (
        <div className="carrito-vacio">
          <p>🛍️ Tu carrito está vacío</p>

          <button
            onClick={() => navigate('/')}
            className="btn-comprar">
            Ir a Tienda
          </button>
        </div>
      ) : (
        <div className="carrito-content">
          <div className="carrito-items">
            <h2>Productos ({carrito.length})</h2>

            {carrito.map(item => (
              <div
                key={`${item.id}-${item.talla ?? ''}`}
                className="carrito-item">

                <img
                  src={obtenerUrlImagen(item)}
                  alt={item.nombre}
                  className="item-imagen"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src =
                      'https://placehold.co/100x100?text=Producto';
                  }}
                />

                <div className="item-info">
                  <h3>{item.nombre}</h3>

                  <p className="item-talla">
                    Talla: {item.talla ?? 'No seleccionada'}
                  </p>

                  <p className="item-precio">
                    ${item.precio?.toLocaleString('es-CO')} COP
                  </p>

                  <p className="item-cantidad">
                    Cantidad: {item.cantidad}
                  </p>

                  <p className="item-subtotal">
                    Subtotal: ${(item.precio * item.cantidad).toLocaleString('es-CO')} COP
                  </p>
                </div>

                <button
                  onClick={() => handleEliminar(item.id, item.talla)}
                  className="btn-eliminar-item">
                  Eliminar
                </button>
              </div>
            ))}
          </div>

          <div className="carrito-resumen">
            <h2>Resumen del Pedido</h2>

            <div className="resumen-fila">
              <span>Subtotal:</span>
              <span>${total.toLocaleString('es-CO')} COP</span>
            </div>

            <div className="resumen-fila">
              <span>Envío:</span>
              <span>Gratis</span>
            </div>

            <div className="resumen-total">
              <span>Total:</span>
              <span>${total.toLocaleString('es-CO')} COP</span>
            </div>

            <button
              onClick={handleComprar}
              className="btn-comprar">
              Realizar Pedido
            </button>

            <button
              onClick={handleVaciar}
              className="btn-vaciar">
              Vaciar Carrito
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        visible={mostrarConfirmacion}
        titulo="Vaciar carrito"
        mensaje="¿Seguro que deseas vaciar el carrito? Esta acción no se puede deshacer."
        onConfirm={confirmarVaciar}
        onCancel={cancelarVaciar}
      />
    </div>
  );
}

export default Carrito;
