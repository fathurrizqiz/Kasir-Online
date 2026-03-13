import { useState } from 'react';
import { Head, router, useForm, Link } from '@inertiajs/react';

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  image_url: string | null;
  description: string | null;
}

interface Props {
  products: Product[];
}

export default function Products({ products }: Props) {
  const { data, setData, post, put, delete: destroy, processing, reset, errors } = useForm({
    name: '',
    price: '',
    category: '',
    description: '',
    image: null as File | null,
  });

  const [editingId, setEditingId] = useState<number | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      // Create a temporary data object for method spoofing
      // Note: useForm internal data needs _method for Laravel to recognize it as PUT
      // through a POST request (required for file uploads)
      const formData = new FormData();
      formData.append('name', data.name);
      formData.append('price', data.price);
      formData.append('category', data.category);
      formData.append('description', data.description);
      if (data.image) formData.append('image', data.image);
      formData.append('_method', 'PUT');

      router.post(`/admin/products/${editingId}`, formData, {
        forceFormData: true,
        onSuccess: () => {
          setEditingId(null);
          reset();
        },
      });
    } else {
      post('/admin/products', {
        onSuccess: () => reset(),
      });
    }
  };

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setData({
      name: product.name,
      price: product.price.toString(),
      category: product.category,
      description: product.description || '',
      image: null,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <Head title="Admin - Kelola Menu" />
      
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Kelola Menu</h1>
          <div className="flex gap-4">
            <Link href="/admin/orders" className="text-gray-600 font-semibold hover:underline">Riwayat Order</Link>
            <Link href="/" className="text-orange-600 font-semibold hover:underline">Kembali ke Kasir</Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-gray-200 h-fit sticky top-8">
            <h2 className="text-xl font-bold mb-6">{editingId ? 'Edit Menu' : 'Tambah Menu Baru'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nama Menu</label>
                <input
                  type="text"
                  value={data.name}
                  onChange={e => setData('name', e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-orange-500/20 outline-none"
                  required
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Harga (IDR)</label>
                <input
                  type="number"
                  value={data.price}
                  onChange={e => setData('price', e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-orange-500/20 outline-none"
                  required
                />
                {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Kategori</label>
                <select
                  value={data.category}
                  onChange={e => setData('category', e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-orange-500/20 outline-none"
                  required
                >
                  <option value="">Pilih Kategori</option>
                  <option value="Makanan">Makanan</option>
                  <option value="Minuman">Minuman</option>
                  <option value="Cemilan">Cemilan</option>
                </select>
                {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Gambar (Opsional)</label>
                <input
                  type="file"
                  onChange={e => setData('image', e.target.files ? e.target.files[0] : null)}
                  className="w-full text-sm"
                  accept="image/*"
                />
                {errors.image && <p className="text-red-500 text-xs mt-1">{errors.image}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Deskripsi</label>
                <textarea
                  value={data.description}
                  onChange={e => setData('description', e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border focus:ring-2 focus:ring-orange-500/20 outline-none"
                  rows={3}
                />
                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={processing}
                  className="flex-1 py-2 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 transition disabled:opacity-50"
                >
                  {editingId ? 'Simpan Perubahan' : 'Tambah Menu'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => { setEditingId(null); reset(); }}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Table Section */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-4 font-bold text-gray-600">Menu</th>
                  <th className="px-6 py-4 font-bold text-gray-600">Kategori</th>
                  <th className="px-6 py-4 font-bold text-gray-600">Harga</th>
                  <th className="px-6 py-4 font-bold text-gray-600">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {products.map(product => (
                  <tr key={product.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                          {product.image_url ? (
                            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 font-bold">
                              {product.name[0]}
                            </div>
                          )}
                        </div>
                        <span className="font-semibold">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-gray-100 rounded text-xs font-medium uppercase tracking-wider text-gray-600">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-orange-600">
                      Rp {Number(product.price).toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleEdit(product)}
                          className="text-blue-600 hover:text-blue-800 transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Yakin ingin menghapus menu ini?')) {
                              router.delete(`/admin/products/${product.id}`);
                            }
                          }}
                          className="text-red-600 hover:text-red-800 transition"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
