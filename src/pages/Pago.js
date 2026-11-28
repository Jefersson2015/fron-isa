
import React, { useState, useRef } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import {
  getCarrito,
  calcularTotal,
  vaciarCarrito
} from '../services/carritoService';
import { pedidoService } from '../services/api';
import '../styles/Carrito.css';
import '../styles/Checkout.css';

function Pago() {
  const navigate = useNavigate();
  const location = useLocation();

  const usuario = JSON.parse(localStorage.getItem('usuario'));
  const datos = location.state?.datos;
  const carrito = getCarrito();
  const total = calcularTotal();

  const [procesando, setProcesando] = useState(false);
  const [pedidoExitoso, setPedidoExitoso] = useState(null);
  const [error, setError] = useState('');

  const bloqueo = useRef(false);

  // Registrar el pedido pendiente de verificacion
  const confirmarPedido = async () => {
    if (bloqueo.current || !usuario || !datos || !carrito.length) {
      return;
    }

    const productoSinTalla = carrito.find(
      item => item.talla == null || String(item.talla).trim() === ''
    );

    if (productoSinTalla) {
      setError('Todos los productos deben tener una talla seleccionada.');
      return;
    }

    bloqueo.current = true;
    setProcesando(true);
    setError('');

    try {
      const pedidoData = {
        ...datos,
        idUsuario: usuario.id,
        total: total,
        items: carrito.map(item => ({
          idProducto: item.id,
          cantidad: item.cantidad,
          talla: String(item.talla)
        }))
      };

      const response = await pedidoService.crear(pedidoData);

      setPedidoExitoso({
        id: response.data.id,
        total: response.data.total ?? total
      });

      vaciarCarrito();

    } catch (error) {
      console.error('Error al crear pedido:', error);

      setError(
        'No se pudo confirmar el registro del pedido. Verifica su estado antes de intentarlo nuevamente.'
      );

    } finally {
      bloqueo.current = false;
      setProcesando(false);
    }
  };

  // WhatsApp pendiente de configuracion comercial
  const enviarComprobante = () => {
    alert(
      'El número de WhatsApp será configurado próximamente. Esta es una versión de demostración académica.'
    );
  };

  // Validar acceso a la pantalla de pago
  if (!pedidoExitoso) {
    if (!usuario) {
      return <Navigate to="/login" replace />;
    }

    if (!carrito.length) {
      return <Navigate to="/carrito" replace />;
    }

    if (!datos) {
      return <Navigate to="/datos-envio" replace />;
    }
  }

  return (
    <div className="checkout-page">

      {/* Pasos de compra */}
      <div className="checkout-pasos">
        <span>1. Carrito</span>
        <span>2. Envío</span>
        <span className="checkout-paso-activo">3. Pago</span>
      </div>

      {!pedidoExitoso && (
        <div className="checkout-layout">

          {/* Informacion bancaria */}
          <div className="checkout-card">

            <h1>Completa tu pago</h1>

            <p className="checkout-descripcion">
              Realiza una transferencia bancaria por el valor
              total de tu pedido.
            </p>

            <div className="checkout-banco">
              <h2>🏦 Transferencia bancaria</h2>

              <p>Entidad bancaria</p>
              <strong>Por definir</strong>

              <p>Tipo de cuenta</p>
              <strong>Cuenta de ahorros</strong>

              <p>Número de cuenta</p>
              <strong>Pendiente de configuración</strong>

              <p>Titular de la cuenta</p>
              <strong>Por definir</strong>
            </div>

            <div className="checkout-aviso">
              <strong>Modo demostración</strong>
              <p>
                No realices transferencias reales.
                Esta tienda se encuentra en fase de pruebas académicas.
              </p>
            </div>

            <div className="checkout-instrucciones">
              <h3>Instrucciones de pago</h3>

              <ol>
                <li>
                  Realiza la transferencia por el valor total del pedido.
                </li>

                <li>
                  Guarda el comprobante de la transferencia.
                </li>

                <li>
                  Presiona el botón He realizado la transferencia.
                </li>

                <li>
                  Envía el comprobante por WhatsApp.
                </li>

                <li>
                  Espera la verificación del pago por parte de nuestro equipo.
                </li>
              </ol>
            </div>

            {error && (
              <p className="checkout-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="checkout-btn"
              onClick={confirmarPedido}
              disabled={procesando}
            >
              {procesando
                ? 'Registrando pedido...'
                : 'He realizado la transferencia'}
            </button>

            <button
              className="checkout-btn-secundario"
              disabled={procesando}
              onClick={() =>
                navigate('/datos-envio', { state: { datos } })
              }
            >
              ← Volver a datos de envío
            </button>

          </div>

          {/* Resumen de compra */}
          <div className="checkout-card checkout-resumen">

            <h2>Resumen de compra</h2>

            {carrito.map(item => (
              <div
                className="checkout-fila"
                key={`${item.id}-${item.talla}`}
              >
                <span>
                  {item.nombre}

                  <small>
                    Talla: {item.talla} | Cantidad: {item.cantidad}
                  </small>
                </span>

                <strong>
                  ${(item.precio * item.cantidad).toLocaleString('es-CO')}
                </strong>
              </div>
            ))}

            <div className="checkout-fila">
              <span>Envío</span>
              <strong>Gratis</strong>
            </div>

            <div className="checkout-destino">
              <h3>Dirección de entrega</h3>

              <p>{datos.nombreCompleto}</p>
              <p>{datos.direccion}</p>
              <p>{datos.barrio}</p>
              <p>{datos.municipio}, {datos.departamento}</p>
              <p>{datos.telefono}</p>
            </div>

            <div className="checkout-total">
              <span>Total a pagar</span>

              <strong>
                ${total.toLocaleString('es-CO')} COP
              </strong>
            </div>

          </div>

        </div>
      )}

      {/* Ventana de pedido registrado */}
      {pedidoExitoso && (
        <div className="pedido-exitoso-overlay">

          <div
            className="pedido-exitoso-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pedido-exitoso-titulo"
          >

            {/* Icono de confirmacion */}
            <div className="pedido-exitoso-icono">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12l4 4L19 6" />
              </svg>
            </div>

            <h2 id="pedido-exitoso-titulo">
              ¡Pedido registrado con éxito!
            </h2>

            <p className="pedido-exitoso-mensaje">
              Gracias por comprar en Elite Shoes.
              Envía tu comprobante para que podamos verificar
              el pago y preparar tu pedido.
            </p>

            {/* Resumen del pedido */}
            <div className="pedido-exitoso-resumen">

              <div className="pedido-exitoso-fila">
                <span>Número de pedido</span>
                <strong>#{pedidoExitoso.id}</strong>
              </div>

              <div className="pedido-exitoso-total">
                <span>Total del pedido</span>

                <strong>
                  ${Number(pedidoExitoso.total).toLocaleString('es-CO')} COP
                </strong>
              </div>

            </div>

            {/* Estado de verificacion */}
            <div className="pedido-estado-verificacion">
              <span>Estado del pedido</span>
              <strong>Pendiente de verificación</strong>
            </div>

            {/* Boton de WhatsApp */}
            <button
              type="button"
              className="pedido-btn-whatsapp"
              onClick={enviarComprobante}
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                width="22"
                height="22"
                aria-hidden="true"
              >
                <path d="M12 2a10 10 0 0 0-8.7 14.9L2 22l5.2-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.4-.2-2.8.7.8-2.7-.3-.5A8 8 0 1 1 12 20zm4.5-6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.8.9-.1.2-.3.2-.5.1-1.5-.7-2.5-1.3-3.5-3-.3-.5.3-.5.7-1.5.1-.2 0-.4 0-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1-.1-.2-.3-.3-.5-.5z"/>
              </svg>

              <span>Enviar comprobante por WhatsApp</span>
            </button>

            <p className="pedido-aviso-comprobante">
              Recuerda que tu pedido será preparado únicamente
              después de verificar el comprobante de pago.
            </p>

            <span className="pedido-exitoso-marca">
              ELITE SHOES
            </span>

          </div>

        </div>
      )}

    </div>
  );
}

export default Pago;
