<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class OrderController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'items' => 'required|array',
            'items.*.id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        return DB::transaction(function () use ($request) {
            $totalPrice = 0;
            $items = $request->input('items');

            // Calculate total and prepare items
            foreach ($items as $item) {
                $product = Product::find($item['id']);
                $totalPrice += $product->price * $item['quantity'];
            }

            // Create Order
            $order = Order::create([
                'user_id' => Auth::id() ?? 1, // Fallback to user 1 for now
                'total_price' => $totalPrice,
                'status' => 'completed',
            ]);

            // Create Order Items
            foreach ($items as $item) {
                $product = Product::find($item['id']);
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'price' => $product->price,
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Order saved successfully',
                'order_id' => $order->id,
            ]);
        });
    }
}
