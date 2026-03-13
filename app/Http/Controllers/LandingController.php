<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Product;
use App\Models\Order;

class LandingController extends Controller
{
    public function index()
    {
        return Inertia::render('Landing', [
            'products' => Product::latest()->get()
        ]);
    }

    public function adminOrders()
    {
        return Inertia::render('Admin/Orders', [
            'orders' => Order::with('items.product', 'user')->latest()->get()
        ]);
    }
}
