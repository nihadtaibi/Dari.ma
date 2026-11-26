<?php

namespace Database\Seeders;

use App\Models\Property;
use App\Models\Reservation;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. حساب Admin
        $admin = User::firstOrCreate(
            ['email' => 'admin@dari.ma'],
            [
                'name'     => 'Admin Dari.ma',
                'phone'    => '0600000001',
                'role'     => 'admin',
                'password' => Hash::make('password123'),
            ]
        );

        // 2. حساب Owner (صاحب العقارات)
        $owner = User::firstOrCreate(
            ['email' => 'owner@dari.ma'],
            [
                'name'     => 'Youssef El Mansouri',
                'phone'    => '0661122334',
                'role'     => 'owner',
                'password' => Hash::make('password123'),
            ]
        );

        // 3. حساب Client
        $client = User::firstOrCreate(
            ['email' => 'client@dari.ma'],
            [
                'name'     => 'Salma Benali',
                'phone'    => '0670987654',
                'role'     => 'client',
                'password' => Hash::make('password123'),
            ]
        );

        // 4. عقارات مغربية مقبولة (approved)
        $propertiesData = [
            [
                'owner_id'        => $owner->id,
                'title'           => 'Appartement Moderne au Guéliz',
                'description'     => 'Appartement lumineux et climatisé près de la place du 16 Novembre et des commerces.',
                'city'            => 'Marrakech',
                'address'         => 'Avenue Mohammed V, Guéliz',
                'type'            => 'appartement',
                'price_per_night' => 650.00,
                'bedrooms'        => 2,
                'bathrooms'       => 1,
                'max_guests'      => 4,
                'image'           => null,
                'status'          => 'approved',
            ],
            [
                'owner_id'        => $owner->id,
                'title'           => 'Riad Traditionnel avec Patio',
                'description'     => 'Riad authentique au cœur de la médina avec fontaine, terrasse et petit-déjeuner possible.',
                'city'            => 'Marrakech',
                'address'         => 'Derb Jdid, Médina',
                'type'            => 'riad',
                'price_per_night' => 1100.00,
                'bedrooms'        => 3,
                'bathrooms'       => 2,
                'max_guests'      => 6,
                'image'           => null,
                'status'          => 'approved',
            ],
            [
                'owner_id'        => $owner->id,
                'title'           => 'Studio Calme Quartier Maarif',
                'description'     => 'Studio pratique et bien équipé proche du tramway et des restaurants.',
                'city'            => 'Casablanca',
                'address'         => 'Rue Jean Jaurès, Maarif',
                'type'            => 'studio',
                'price_per_night' => 450.00,
                'bedrooms'        => 1,
                'bathrooms'       => 1,
                'max_guests'      => 2,
                'image'           => null,
                'status'          => 'approved',
            ],
            [
                'owner_id'        => $owner->id,
                'title'           => 'Villa Vue Mer à Malabata',
                'description'     => 'Grande villa familiale avec jardin, piscine privée et vue dégagée sur le détroit.',
                'city'            => 'Tanger',
                'address'         => 'Boulevard de la Corniche, Malabata',
                'type'            => 'villa',
                'price_per_night' => 1850.00,
                'bedrooms'        => 4,
                'bathrooms'       => 3,
                'max_guests'      => 8,
                'image'           => null,
                'status'          => 'approved',
            ],
        ];

        $createdProperties = [];
        foreach ($propertiesData as $data) {
            $createdProperties[] = Property::firstOrCreate(
                ['title' => $data['title']],
                $data
            );
        }

        // 5. حجز تجريبي للكليان على أول عقار
        if (! empty($createdProperties)) {
            Reservation::firstOrCreate(
                [
                    'client_id'   => $client->id,
                    'property_id' => $createdProperties[0]->id,
                    'check_in'    => '2027-01-10',
                    'check_out'   => '2027-01-13',
                ],
                [
                    'total_price' => 3 * $createdProperties[0]->price_per_night,
                    'status'      => 'confirmed',
                ]
            );
        }
    }
}