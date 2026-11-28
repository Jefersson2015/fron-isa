import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { productoService } from '../services/api';
import ProductoCard from '../components/ProductoCard';
import '../styles/Categoria.css';

function Categoria() {

  const { categoria } = useParams();
  const location = useLocation();

  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const categoriaNombre =
    categoria || location.pathname.split('/')[1];

  useEffect(() => {

    let activo = true;

    const cargarProductosPorCategoria = async () => {

      setLoading(true);
      setError(false);
      setProductos([]);

      try {

        const response = await productoService.listarTodos();

        const lista = Array.isArray(response.data)
          ? response.data
          : [];

        const productosFiltrados = lista.filter(
          (producto) =>
            producto.categoria?.trim().toLowerCase() ===
            categoriaNombre.toLowerCase()
        );

        if (activo) {
          setProductos(productosFiltrados);
        }

      } catch (error) {

        console.error('Error al cargar la categoría:', error);

        if (activo) {
          setError(true);
        }

      } finally {

        if (activo) {
          setLoading(false);
        }

      }
    };

    if (categoriaNombre) {
      cargarProductosPorCategoria();
    }

    return () => {
      activo = false;
    };

  }, [categoriaNombre]);

  const categoriaCapitalizada = categoriaNombre
    ? categoriaNombre.charAt(0).toUpperCase() +
      categoriaNombre.slice(1)
    : 'Categoría';

  return (
    <div className="categoria-page">

      <section className="categoria-header">

        <h1>{categoriaCapitalizada}</h1>

        <Link to="/" className="btn-volver">
          ← Volver al inicio
        </Link>

      </section>

      <section className="categoria-productos">

        <div className="container">

          <h2>Productos de {categoriaCapitalizada}</h2>

          {loading ? (

            <p className="categoria-mensaje">
              Cargando productos...
            </p>

          ) : error ? (

            <div className="sin-productos">

              <p>No pudimos cargar los productos.</p>

              <button
                type="button"
                className="btn-ir-tienda"
                onClick={() => window.location.reload()}
              >
                Reintentar
              </button>

            </div>

          ) : productos.length > 0 ? (

            <>

              <p className="categoria-conteo">
                {productos.length}{' '}
                {productos.length === 1
                  ? 'producto'
                  : 'productos'}
              </p>

              <div className="productos-grid">

                {productos.map((producto) => (

                  <ProductoCard
                    key={producto.id}
                    producto={producto}
                  />

                ))}

              </div>

            </>

          ) : (

            <div className="sin-productos">

              <p>
                👟 No hay productos disponibles en esta categoría.
              </p>

              <Link to="/catalogo" className="btn-ir-tienda">
                Ver catálogo
              </Link>

            </div>

          )}

        </div>

      </section>

    </div>
  );
}

export default Categoria;