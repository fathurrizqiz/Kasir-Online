<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Admin Kasir',
            'email' => 'admin@kasir.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
        ]);

        \App\Models\Product::create([
            'name' => 'Kopi Susu Gula Aren',
            'price' => 18000,
            'category' => 'Minuman',
            'description' => 'Kopi susu dengan gula aren asli yang segar.',
        ]);

        \App\Models\Product::create([
            'name' => 'Nasi Goreng Spesial',
            'price' => 25000,
            'category' => 'Makanan',
            'description' => 'Nasi goreng dengan telur, sosis, dan ayam.',
        ]);

        \App\Models\Product::create([
            'name' => 'Es Teh Manis',
            'price' => 5000,
            'category' => 'Minuman',
            'description' => 'Teh manis segar dengan es batu.',
        ]);

        \App\Models\Product::create([
            'name' => 'Kentang Goreng',
            'price' => 15000,
            'category' => 'Cemilan',
            'description' => 'Kentang goreng renyah dengan saus sambal.',
        ]);

        \App\Models\Product::create([
            'name' => 'Ayam Geprek',
            'price' => 20000,
            'category' => 'Makanan',
            'description' => 'Ayam goreng tepung dengan sambal bawang pedas.',
        ]);

        \App\Models\Product::create([
            'name' => 'Brownies Cokelat',
            'price' => 12000,
            'category' => 'Cemilan',
            'description' => 'Potongan brownies cokelat yang lembut.',
        ]);
    }
}
