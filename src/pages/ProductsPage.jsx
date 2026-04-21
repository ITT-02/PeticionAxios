import { useEffect, useState } from 'react';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../services/productService';

// Estado inicial del formulario.
// Aquí se define todos los campos que controlará React.
const initialFormData = {
  sku: '',
  nombre: '',
  slug: '',
  descripcion: '',
  precio: '',
  stock_actual: '',
  stock_minimo: '',
  categoria_id: '',
  material: '',
  fotos: '',
  activo: true,
};

export const ProductsPage = () => {
  // Estado para guardar la lista de productos
  const [products, setProducts] = useState([]);

  // Estado único para controlar todos los inputs del formulario
  const [formData, setformData] = useState(initialFormData);

  // Guarda el id del producto en edición.
  // Si es null, estamos creando.
  const [editingId, setEditingId] = useState(null);

  // Estado de carga y error para controlar la petición
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Carga los productos desde la API
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getProducts();

      // Asegura que products siempre sea un arreglo
      // para evitar errores al usar map()
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  // Ejecuta la carga una sola vez al montar el componente
  useEffect(() => {
    loadProducts();
  }, []);

  // Maneja todos los cambios del formulario con un solo evento
  const changeInput = (e) => {
    const { name, value, type, checked } = e.target;

    setformData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // Reinicia el formulario y sale del modo edición
  const resetForm = () => {
    setformData(initialFormData);
    setEditingId(null);
  };

  // Maneja crear o actualizar según exista editingId
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError(null);

      // Aquí adaptas los datos del formulario
      // al formato que espera la base de datos o API
      const productData = {
        sku: formData.sku.trim(),
        nombre: formData.nombre.trim(),
        slug: formData.slug.trim(),
        descripcion: formData.descripcion.trim() || null,
        precio: Number(formData.precio),
        stock_actual: Number(formData.stock_actual),
        stock_minimo: Number(formData.stock_minimo),
        categoria_id: formData.categoria_id.trim(),
        material: formData.material.trim() || null,
        fotos: formData.fotos
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        activo: formData.activo,
      };

      // Si hay id en edición, actualiza.
      // Si no, crea un nuevo producto.
      if (editingId) {
        await updateProduct(editingId, productData);
      } else {
        await createProduct(productData);
      }

      // Limpia formulario y recarga lista
      resetForm();
      await loadProducts();
    } catch (err) {
      setError(err.message || 'Error al guardar producto');
    }
  };

  // Carga los datos del producto seleccionado en el formulario
  // para poder editarlo
  const handleEdit = (product) => {
    setEditingId(product.id);

    setformData({
      sku: product.sku || '',
      nombre: product.nombre || '',
      slug: product.slug || '',
      descripcion: product.descripcion || '',
      precio: product.precio ?? '',
      stock_actual: product.stock_actual ?? '',
      stock_minimo: product.stock_minimo ?? '',
      categoria_id: product.categoria_id || '',
      material: product.material || '',
      fotos: Array.isArray(product.fotos) ? product.fotos.join(', ') : '',
      activo: Boolean(product.activo),
    });
  };

  // Elimina un producto y vuelve a cargar la lista
  const handleDelete = async (id) => {
    try {
      setError(null);
      await deleteProduct(id);
      await loadProducts();

      // Si estabas editando ese mismo producto, limpia el formulario
      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message || 'Error al eliminar producto');
    }
  };

  // Render condicional mientras carga
  if (loading) return <p>Cargando productos...</p>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Productos</h1>

      {/* Muestra error si existe */}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      {/* Formulario controlado */}
      <form onSubmit={handleSubmit}>
        <h3>{editingId ? 'Editar producto' : 'Agregar producto'}</h3>

        {/* Todos los inputs toman su valor de formData
            y actualizan el estado con changeInput */}
        <div>
          <label>
            SKU:
            <input
              id="sku"
              name="sku"
              type="text"
              onChange={changeInput}
              value={formData.sku}
            />
          </label>
        </div>

        <br />

        <div>
          <label>
            Nombre:
            <input
              id="nombre"
              name="nombre"
              type="text"
              onChange={changeInput}
              value={formData.nombre}
            />
          </label>
        </div>

        <br />

        <div>
          <label>
            Slug:
            <input
              id="slug"
              name="slug"
              type="text"
              onChange={changeInput}
              value={formData.slug}
            />
          </label>
        </div>

        <br />

        <div>
          <label>
            Descripción:
            <textarea
              id="descripcion"
              name="descripcion"
              onChange={changeInput}
              value={formData.descripcion}
            />
          </label>
        </div>

        <br />

        <div>
          <label>
            Precio:
            <input
              id="precio"
              name="precio"
              type="number"
              step="0.01"
              onChange={changeInput}
              value={formData.precio}
            />
          </label>
        </div>

        <br />

        <div>
          <label>
            Stock actual:
            <input
              id="stock_actual"
              name="stock_actual"
              type="number"
              onChange={changeInput}
              value={formData.stock_actual}
            />
          </label>
        </div>

        <br />

        <div>
          <label>
            Stock mínimo:
            <input
              id="stock_minimo"
              name="stock_minimo"
              type="number"
              onChange={changeInput}
              value={formData.stock_minimo}
            />
          </label>
        </div>

        <br />

        <div>
          <label>
            Categoría ID:
            <input
              id="categoria_id"
              name="categoria_id"
              type="text"
              onChange={changeInput}
              value={formData.categoria_id}
            />
          </label>
        </div>

        <br />

        <div>
          <label>
            Material:
            <input
              id="material"
              name="material"
              type="text"
              onChange={changeInput}
              value={formData.material}
            />
          </label>
        </div>

        <br />

        <div>
          <label>
            Fotos:
            <textarea
              id="fotos"
              name="fotos"
              placeholder="Separa varias fotos por coma"
              onChange={changeInput}
              value={formData.fotos}
            />
          </label>
        </div>

        <br />

        <div>
          <label>
            Activo:
            <input
              id="activo"
              name="activo"
              type="checkbox"
              onChange={changeInput}
              checked={formData.activo}
            />
          </label>
        </div>

        <br />

        {/* El mismo formulario sirve para crear o actualizar */}
        <button type="submit">
          {editingId ? 'Actualizar producto' : 'Agregar producto'}
        </button>

        {/* Solo aparece si estás editando */}
        {editingId && (
          <button
            type="button"
            onClick={resetForm}
            style={{ marginLeft: '10px' }}
          >
            Cancelar edición
          </button>
        )}
      </form>

      <hr />

      {/* Si no hay productos, muestra mensaje */}
      {products.length === 0 ? (
        <p>No hay productos registrados.</p>
      ) : (
        // Recorre el arreglo y renderiza cada producto
        <ul>
          {products.map((product) => (
            <li key={product.id} style={{ marginBottom: '12px' }}>
              <strong>{product.nombre}</strong> - S/ {product.precio}
              <br />
              SKU: {product.sku}
              <br />
              Slug: {product.slug}
              <br />
              Descripción: {product.descripcion || 'Sin descripción'}
              <br />
              Stock actual: {product.stock_actual}
              <br />
              Stock mínimo: {product.stock_minimo}
              <br />
              Categoría ID: {product.categoria_id}
              <br />
              Material: {product.material || 'Sin material'}
              <br />
              Fotos:{' '}
              {Array.isArray(product.fotos) && product.fotos.length > 0
                ? product.fotos.join(', ')
                : 'Sin fotos'}
              <br />
              Estado: {product.activo ? 'Activo' : 'Inactivo'}
              <br />

              {/* Carga el producto en el formulario */}
              <button
                type="button"
                onClick={() => handleEdit(product)}
                style={{ marginTop: '8px' }}
              >
                Editar
              </button>

              {/* Elimina el producto */}
              <button
                type="button"
                onClick={() => handleDelete(product.id)}
                style={{ marginLeft: '10px' }}
              >
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};