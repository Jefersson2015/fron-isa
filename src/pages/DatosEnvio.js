
import React, { useState } from 'react';
import { useNavigate, Navigate, useLocation } from 'react-router-dom';
import { getCarrito, calcularTotal } from '../services/carritoService';
import '../styles/Checkout.css';

function DatosEnvio() {
  const navigate = useNavigate();
  const location = useLocation();
  const usuario = JSON.parse(localStorage.getItem('usuario'));
  const carrito = getCarrito();

  const [datos, setDatos] = useState(() => ({
    nombreCompleto: '',
    correo: usuario?.userName || usuario?.email || '',
    documento: '',
    telefono: '',
    departamento: '',
    municipio: '',
    direccion: '',
    barrio: '',
    informacionAdicional: '',
    ...location.state?.datos
  }));

  const campos = [
    { nombre: 'nombreCompleto', etiqueta: 'Nombre completo' },
    { nombre: 'correo', etiqueta: 'Correo electrónico', tipo: 'email' },
    { nombre: 'documento', etiqueta: 'Número de documento' },
    { nombre: 'telefono', etiqueta: 'Teléfono celular', tipo: 'tel' },
    { nombre: 'departamento', etiqueta: 'Departamento' },
    { nombre: 'municipio', etiqueta: 'Municipio o ciudad' },
    { nombre: 'direccion', etiqueta: 'Dirección de entrega' },
    { nombre: 'barrio', etiqueta: 'Barrio' }
  ];

  const handleChange = (e) => {
    setDatos(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const continuarPago = (e) => {
    e.preventDefault();

    if (campos.some(campo => !datos[campo.nombre].trim())) {
      alert('Completa todos los campos obligatorios.');
      return;
    }

    navigate('/pago', { state: { datos } });
  };

  if (!usuario) return <Navigate to="/login" replace />;
  if (carrito.length === 0) return <Navigate to="/carrito" replace />;

  return (
    <div className="checkout-page">
      <div className="checkout-pasos">
        <span>1. Carrito</span>
        <span className="checkout-paso-activo">2. Envío</span>
        <span>3. Pago</span>
      </div>

      <div className="checkout-layout">
        <div className="checkout-card">
          <h1>Datos de envío</h1>
          <p className="checkout-descripcion">
            Completa la información para recibir tu pedido.
          </p>

          <form onSubmit={continuarPago}>
            <div className="checkout-form-grid">
              {campos.map(campo => (
                <div className="checkout-campo" key={campo.nombre}>
                  <label htmlFor={campo.nombre}>
                    {campo.etiqueta} *
                  </label>
                  <input
                    id={campo.nombre}
                    name={campo.nombre}
                    type={campo.tipo || 'text'}
                    value={datos[campo.nombre]}
                    onChange={handleChange}
                    maxLength={255}
                    required
                  />
                </div>
              ))}
            </div>

            <div className="checkout-campo">
              <label htmlFor="informacionAdicional">
                Información adicional (opcional)
              </label>
              <textarea
                id="informacionAdicional"
                name="informacionAdicional"
                placeholder="Apartamento, indicaciones de entrega, referencias..."
                value={datos.informacionAdicional}
                onChange={handleChange}
                maxLength={255}
                rows={3}
              />
            </div>

            <button type="submit" className="checkout-btn">
              Continuar al pago →
            </button>

            <button
              type="button"
              className="checkout-btn-secundario"
              onClick={() => navigate('/carrito')}
            >
              ← Volver al carrito
            </button>
          </form>
        </div>

        <div className="checkout-card checkout-resumen">
          <h2>Resumen del pedido</h2>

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

          <div className="checkout-total">
            <span>Total</span>
            <strong>${calcularTotal().toLocaleString('es-CO')} COP</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DatosEnvio;
