import { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import type { Producto } from '../../services/ecommerce/productos.services';
import { productosService } from '../../services/ecommerce/productos.services';

export default function ProductDetail() {
  const params = useParams();
  const idParam = params.id;
  const [producto, setProducto] = useState<Producto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const location = useLocation();

  useEffect(() => {
    const load = async () => {
      if (!idParam) {
        setError('ID de producto no especificado');
        setLoading(false);
        return;
      }

      const id = Number(idParam);
      if (Number.isNaN(id)) {
        setError('ID de producto inválido');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // If product was passed via navigation state (avoid refetch)
        const stateProduct = (location.state as any)?.producto as Producto | undefined;
        if (stateProduct && stateProduct.id === id) {
          setProducto(stateProduct);
        } else {
          const prod = await productosService.obtenerProductoPorId(id);
          setProducto(prod);
        }
      } catch (err) {
        console.error('Error cargando producto:', err);
        setError('No se pudo cargar el producto');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [idParam]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Cargando...</span>
        </div>
        <p className="mt-2">Cargando detalle del producto...</p>
      </div>
    );
  }

  if (error || !producto) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error || 'Producto no encontrado'}</div>
        <Link to="/" className="btn btn-primary">Volver</Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row g-4">
        <div className="col-md-5">
          <div className="border rounded p-3 text-center" style={{minHeight: 320}}>
            {producto.imagen ? (
              <img src={producto.imagen} alt={producto.nombre} className="img-fluid" style={{ maxHeight: 280, objectFit: 'contain' }} />
            ) : (
              <div className="text-muted">Sin imagen</div>
            )}
          </div>
        </div>
        <div className="col-md-7">
          <h2>{producto.nombre}</h2>
          <p className="text-muted">{producto.categoria}</p>
          <p>{producto.descripcion}</p>
          <h3 className="text-primary">${producto.precio.toFixed(2)}</h3>
          <p>
            <span className={`badge ${producto.stock > 0 ? 'bg-success' : 'bg-danger'}`}>
              {producto.stock > 0 ? `${producto.stock} en stock` : 'Agotado'}
            </span>
          </p>
          <div className="mt-4">
            <button className="btn btn-primary me-2" disabled={producto.stock === 0}>Agregar al carrito</button>
            <Link to="/" className="btn btn-outline-secondary">Volver</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
