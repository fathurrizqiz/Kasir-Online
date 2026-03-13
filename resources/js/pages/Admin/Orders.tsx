import { useRef } from 'react';
import { Head, Link } from '@inertiajs/react';
import { toPng } from 'html-to-image';

interface Product {
  id: number;
  name: string;
  price: number;
}

interface OrderItem {
  id: number;
  product: Product;
  quantity: number;
  price: number;
}

interface Order {
  id: number;
  total_price: number;
  status: string;
  created_at: string;
  items: OrderItem[];
  user: { name: string };
}

interface Props {
  orders: Order[];
}

export default function Orders({ orders }: Props) {
  const receiptRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  const downloadReceipt = async (orderId: number) => {
    const el = receiptRefs.current[orderId];
    if (el) {
      try {
        const dataUrl = await toPng(el, { backgroundColor: '#fff', quality: 1 });
        const link = document.createElement('a');
        link.download = `Struk-Order-${orderId}.png`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error('Failed to generate receipt:', err);
        alert('Gagal mencetak struk.');
      }
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <Head title="Admin - Riwayat Order" />
      
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Riwayat Order</h1>
          <div className="flex gap-4">
            <Link href="/admin/products" className="text-gray-600 font-semibold hover:underline">Kelola Menu</Link>
            <Link href="/" className="text-orange-600 font-semibold hover:underline">Kasir</Link>
          </div>
        </div>

        <div className="space-y-6">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
                <div>
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Order ID: #{order.id}</p>
                  <p className="text-lg font-bold">Total: {formatPrice(order.total_price)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase">
                    {order.status}
                  </span>
                  <button
                    onClick={() => downloadReceipt(order.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-xl text-sm font-bold hover:bg-gray-800 transition"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    Simpan Struk (PNG)
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="space-y-3">
                  {order.items.map(item => (
                    <div key={item.id} className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-400">{item.quantity}x</span>
                        <span className="font-medium">{item.product.name}</span>
                      </div>
                      <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t text-xs text-gray-400 text-right italic">
                  Dipesan pada: {new Date(order.created_at).toLocaleString('id-ID')} oleh {order.user.name}
                </div>
              </div>

              {/* Hidden Receipt Element for PNG generation */}
              <div className="hidden">
                <div 
                  ref={el => { receiptRefs.current[order.id] = el; }}
                  className="w-[400px] p-10 bg-white font-mono text-gray-900 border"
                >
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold uppercase tracking-widest">KASIR WEB</h2>
                    <p className="text-xs">JL. RAYA UTAMA NO. 123</p>
                    <p className="text-xs">TELP: 0812-3456-7890</p>
                    <div className="my-4 border-b border-dashed"></div>
                    <p className="text-sm font-bold">BUKTI PEMBAYARAN</p>
                  </div>

                  <div className="space-y-2 text-sm mb-8">
                    <div className="flex justify-between">
                      <span>ORDER ID:</span>
                      <span className="font-bold">#{order.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>TANGGAL:</span>
                      <span>{new Date(order.created_at).toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>KASIR:</span>
                      <span>{order.user.name}</span>
                    </div>
                  </div>

                  <div className="space-y-4 text-sm">
                    <div className="border-b border-dashed pb-2">
                      <div className="flex justify-between font-bold">
                        <span>ITEM</span>
                        <span>SUBTOTAL</span>
                      </div>
                    </div>
                    {order.items.map(item => (
                      <div key={item.id} className="flex justify-between items-start">
                        <div className="flex flex-col">
                          <span className="font-bold">{item.product.name}</span>
                          <span className="text-xs text-gray-600">{item.quantity} x {formatPrice(item.price)}</span>
                        </div>
                        <span className="font-bold">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                    <div className="border-t border-dashed pt-4 space-y-2">
                      <div className="flex justify-between font-bold text-lg">
                        <span>TOTAL</span>
                        <span>{formatPrice(order.total_price)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-center mt-12">
                    <p className="text-[10px] text-gray-500 italic">Terima kasih atas kunjungan Anda!</p>
                    <p className="text-[10px] text-gray-400 mt-2">Powered by KasirWeb Premium</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
