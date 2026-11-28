
/**
 * Servicio para manejar el carrito de compras.
 * Guarda los productos temporalmente en localStorage.
 */

const CART_KEY = 'elite_carrito';
const EVENTO_CARRITO = 'carritoActualizado';

// Avisar a los componentes que el carrito cambió
const avisarCambio = () => {
  window.dispatchEvent(new Event(EVENTO_CARRITO));
};

// Obtener carrito actual
export const getCarrito = () => {
  const carrito = localStorage.getItem(CART_KEY);
  return carrito ? JSON.parse(carrito) : [];
};

// Agregar producto al carrito
export const agregarAlCarrito = (producto) => {
  const carrito = getCarrito();

  // Identificar por producto Y talla
  const existe = carrito.find(
    item =>
      item.id === producto.id &&
      String(item.talla ?? '') === String(producto.talla ?? '')
  );

  if (existe) {
    existe.cantidad += 1;
  } else {
    carrito.push({
      ...producto,
      cantidad: 1
    });
  }

  localStorage.setItem(CART_KEY, JSON.stringify(carrito));
  avisarCambio();

  return getCarrito();
};

// Eliminar un producto según su ID y talla
export const eliminarDelCarrito = (id, talla) => {
  const carrito = getCarrito();

  const carritoActualizado = carrito.filter(
    item =>
      !(item.id === id &&
        String(item.talla ?? '') === String(talla ?? ''))
  );

  localStorage.setItem(CART_KEY, JSON.stringify(carritoActualizado));
  avisarCambio();

  return carritoActualizado;
};

// Vaciar carrito completo
export const vaciarCarrito = () => {
  localStorage.removeItem(CART_KEY);
  avisarCambio();
  return [];
};

// Calcular total del carrito
export const calcularTotal = () => {
  const carrito = getCarrito();

  return carrito.reduce(
    (total, item) => total + item.precio * item.cantidad,
    0
  );
};

// Obtener cantidad total de artículos
export const getCantidadItems = () => {
  const carrito = getCarrito();

  return carrito.reduce(
    (total, item) => total + item.cantidad,
    0
  );
};
