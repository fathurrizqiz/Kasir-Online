<?php

use App\Models\Product;
use Illuminate\Http\Request;
use App\Http\Controllers\Admin\ProductController;

// Mock request
$request = new Request([
    'name' => 'Test Product',
    'price' => 5000,
    'category' => 'Makanan',
    'description' => 'Test description'
]);

$controller = new ProductController();
try {
    $response = $controller->store($request);
    echo "Product created successfully or redirected. Check count.\n";
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
