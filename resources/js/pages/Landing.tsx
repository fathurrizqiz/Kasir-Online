import { Head } from '@inertiajs/react';
import { useState, useMemo, useEffect } from 'react';

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  image_url: string | null;
  description: string | null;
}

interface CartItem extends Product {
  quantity: number;
}

interface Props {
  products: Product[];
}

export default function Landing({ products }: Props) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoaded, setIsLoaded] = useState(false);
  // Tambahkan ini setelah state cart, search, dll.
const [isModalOpen, setIsModalOpen] = useState(false);
const [customerName, setCustomerName] = useState('');
const [customerAddress, setCustomerAddress] = useState('');
const [notes, setNotes] = useState('');
// location
const [distanceKm, setDistanceKm] = useState<number | ''>('');
const baseOngkir = 5000; // Rp 10.000 untuk 0-3 km
const tarifPerKm = 1000;  // Rp 4.000/km setelah 3 km
const ongkir = distanceKm 
  ? baseOngkir + Math.max(0, (Number(distanceKm) - 3)) * tarifPerKm 
  : 0;

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(products.map((p) => p.category)));
    return ['All', ...cats];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === productId) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  const totalPrice = useMemo(() => {
    return cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  }, [cart]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  // sett whattsapp
  const handleSendToWhatsApp = () => {
  const phoneNumber = "62895384223639"; 

  const now = new Date().toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  let message = `Pesanan Baru - ${now}\n\n`;
  message += `Nama: ${customerName || '(belum diisi)'}\n`;
  message += `Alamat: ${customerAddress || '-'}\n`;
  if (notes.trim()) {
    message += `Catatan: ${notes}\n`;
  }
  message += `\nDaftar Pesanan:\n\n`;

  cart.forEach((item) => {
    const subtotal = Number(item.price) * item.quantity;
    message += `• ${item.name} × ${item.quantity}  =  ${formatPrice(subtotal)}\n`;
  });

  const total = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  message += `\n────────────────────\n`;
  message += `TOTAL: ${formatPrice(total)}\n`;
  message += `────────────────────\n\n`;
  message += `\nOngkir estimasi: ${formatPrice(ongkir)}\n`;
message += `Total bayar (makanan + ongkir): ${formatPrice(totalPrice + ongkir)}\n`;
  message += `Terima kasih! Silakan konfirmasi ya kak`;

  const encoded = encodeURIComponent(message);
  const waUrl = `https://wa.me/${phoneNumber}?text=${encoded}`;

  window.open(waUrl, "_blank");

  // Optional: tutup modal & kosongkan cart setelah kirim
  setIsModalOpen(false);
  // setCart([]);   // Uncomment jika ingin langsung clear cart
  // setCustomerName(''); setCustomerAddress(''); setNotes('');
};

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setIsModalOpen(true);

    // try {
    //   const response = await fetch('/orders', {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json',
    //       'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
    //     },
    //     body: JSON.stringify({
    //       items: cart.map(item => ({
    //         id: item.id,
    //         quantity: item.quantity
    //       }))
    //     })
    //   });

    //   const data = await response.json();
    //   if (data.success) {
    //     alert('Order Berhasil Disimpan!');
    //     setCart([]);
    //   } else {
    //     alert('Gagal menyimpan order.');
    //   }
    // } catch (error) {
    //   console.error('Checkout error:', error);
    //   alert('Terjadi kesalahan saat checkout.');
    // }
  };

  return (
    <>
      <Head title="Kasir - Modern POS" />


      <div className={`min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}>
        {/* Header - Clean & Minimal */}
        <header className="sticky top-0 z-20 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 11-8 0" />
              </svg>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight bg-gradient-to-r from-green-600 to-green-600 bg-clip-text text-transparent">
              Kasir<span className="text-gray-400 dark:text-gray-600">.</span>
            </h1>
          </div>

          <div className="flex-1 max-w-md mx-4 hidden md:block">
            <div className="relative">
              <input
                type="text"
                placeholder="Cari menu..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none transition"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
              </svg>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              {/* <a href="/admin/products" className="text-xs font-bold text-green-600 hover:underline block">Panel Admin</a> */}
              <div className="text-sm font-semibold">Menu Jegger</div>
              {/* <div className="text-xs text-gray-500 dark:text-gray-400">Shift Pagi</div> */}
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center text-white font-bold shadow-md">
              AK
            </div>
          </div>
        </header>

        {/* Categories - Modern Pills */}
        <div className="px-4 sm:px-6 lg:px-8 py-4 flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md'
                  : 'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-green-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row">
          {/* Products Grid - Clean Cards */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="group bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden cursor-pointer hover:border-green-500 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="aspect-[4/3] relative bg-gray-100 dark:bg-gray-900 overflow-hidden">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <div className="absolute bottom-3 left-3 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm px-3 py-1 rounded-lg text-sm font-bold text-green-600 dark:text-green-400">
                      {formatPrice(Number(product.price))}
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">{product.category}</p>
                    <h3 className="font-semibold text-base mt-1 group-hover:text-green-600 transition-colors line-clamp-2">{product.name}</h3>
                  </div>
                </div>
              ))}
            </div>
          </main>

          {/* Cart Sidebar - Slim & Modern */}
          <aside className="lg:w-96 lg:border-l lg:border-gray-200 dark:lg:border-gray-800 bg-white dark:bg-gray-900 flex flex-col h-screen lg:sticky lg:top-0 overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-800">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <circle cx="8" cy="21" r="1" /><circle cx="19" cy="21" r="1" />
                    <path d="M2.05 2.05h2l2.66 12.42a2 2 0 002 1.58h9.78a2 2 0 001.95-1.57l1.65-7.43H5.12" />
                  </svg>
                  Keranjang
                </h2>
                <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                  {cart.length}
                </span>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                  <svg className="w-20 h-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <p className="text-center font-medium">Keranjang kosong.<br />Pilih menu favoritmu!</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex gap-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-xl">
                    <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-500 font-bold">
                          {item.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <h4 className="font-semibold">{item.name}</h4>
                        <button onClick={() => removeFromCart(item.id)} className="text-red-500 hover:text-red-700">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                      <div className="flex justify-between items-center mt-2">
                        <div className="flex items-center gap-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1">
                          <button onClick={() => updateQuantity(item.id, -1)} className="w-6 h-6 flex items-center justify-center text-gray-600 dark:text-gray-300">-</button>
                          <span className="w-6 text-center font-medium">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="w-6 h-6 flex items-center justify-center text-gray-600 dark:text-gray-300">+</button>
                        </div>
                        <span className="font-bold text-green-600">{formatPrice(Number(item.price) * item.quantity)}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Total & Checkout - Fixed bottom on mobile */}
            <div className="p-6 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span className="font-medium">{formatPrice(totalPrice)}</span>
                </div>
                {/* <div className="flex justify-between text-sm text-green-600">
                  <span>Tax & Service (10%)</span>
                  <span>{formatPrice(totalPrice * 0.1)}</span>
                </div> */}
                <div className="flex justify-between text-lg font-bold pt-3 border-t">
                  <span>Total</span>
                  <span className="text-green-600">{formatPrice(totalPrice)}</span>
                </div>
              </div>

              <button
                // disabled={cart.length === 0}
                onClick={handleCheckout}
                className="w-full py-4 bg-gradient-to-r from-green-600 to-green-600 text-white rounded-xl font-bold text-lg shadow-lg hover:from-green-700 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                Proses Order
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </button>
            </div>
          </aside>
        </div>
      </div>
      {isModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
      
      {/* Header modal */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-bold text-green-600">Konfirmasi Pesanan</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Lengkapi data sebelum kirim ke WhatsApp
        </p>
      </div>

      {/* Form */}
      <div className="p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1.5">Nama Pemesan *</label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Nama lengkap / panggilan"
            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Alamat *</label>
          <input
            type="text"
            value={customerAddress}
            onChange={(e) => setCustomerAddress(e.target.value)}
            placeholder="Alamat lengkap atau nomor meja"
            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
            required
          />
        </div>
        <div>
  <label className="block text-sm font-medium mb-1.5">Estimasi Jarak (km) *</label>
  <input
    type="number"
    step="0.1"  // boleh desimal, misal 3.5 km
    min="0"
    value={distanceKm}
    onChange={(e) => setDistanceKm(e.target.value === '' ? '' : Number(e.target.value))}
    placeholder="Contoh: 3.5 (cek di Google Maps dari lokasi kami)"
    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none"
    required
  />
  <p className="text-xs text-gray-500 mt-1">
    Isi estimasi jarak pakai Google Maps. Ongkir akan dihitung otomatis.
  </p>
</div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Catatan Tambahan</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Misal: Pedas level 2, tanpa bawang, dll..."
            rows={3}
            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none resize-none"
          />
        </div>
        <div className="flex justify-between font-bold">
              <span>Ongkir estimasi</span>
              <span>{formatPrice(ongkir)}</span>
            </div>
            <div className="flex justify-between text-xl pt-2">
              <span>Total Bayar</span>
              <span className="text-orange-600">{formatPrice(totalPrice + ongkir)}</span>
            </div>
      </div>

      {/* Footer buttons */}
      <div className="flex gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
        <button
          onClick={() => setIsModalOpen(false)}
          className="flex-1 py-3 px-4 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-xl font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition"
        >
          Batal
        </button>
        <button
          onClick={handleSendToWhatsApp}
          disabled={!customerName.trim() || !customerAddress.trim()}
          className="flex-1 py-3 px-4 bg-gradient-to-r from-green-600 to-green-600 text-white rounded-xl font-bold hover:from-green-700 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
        >
          Kirim ke WhatsApp
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </button>
      </div>
    </div>
  </div>
)}
    </>
    
  );
}