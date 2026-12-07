<?php

namespace Database\Seeders;

use App\Models\ContractType;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class InitialDataSeeder extends Seeder
{
    public function run(): void
    {
        // Akun demo hanya dibuat pada lingkungan lokal dan testing.
        if (app()->environment(['local', 'testing'])) {
            // 1. Akun Admin Awal
            $this->upsertDemoUser(
                'admin@example.com',
                'Administrator',
                'admin'
            );

            // 1.b Akun Viewer Awal
            $this->upsertDemoUser(
                'viewer@example.com',
                'Yanto',
                'viewer'
            );

            // Tambahkan user Asep sebagai Viewer
            $this->upsertDemoUser(
                'asep@example.com',
                'Asep',
                'viewer'
            );
        }

        // 2. Proyek Awal
        Project::updateOrCreate(
            ['project_code' => 'PRJ-MOU-001'],
            [
                'project_name' => 'Kerja Sama Digital Transformation',
                'client' => 'PT Mitra Usaha Mandiri',
                'description' => 'Proyek kerja sama strategis modernisasi sistem arsip digital.',
                'start_date' => now()->toDateString(),
                'end_date' => now()->addYear()->toDateString(),
                'status' => 'active',
            ]
        );

        // 3. Master Jenis Kontrak Kerja & MoU
        $contractTypes = [
            [
                'code' => 'PKWT',
                'name' => 'PKWT (Perjanjian Kerja Waktu Tertentu)',
                'description' => 'Kontrak kerja untuk pegawai kontrak dalam jangka waktu tertentu.',
            ],
            [
                'code' => 'PKWTT',
                'name' => 'PKWTT (Perjanjian Kerja Waktu Tidak Tertentu)',
                'description' => 'Kontrak kerja untuk pegawai tetap.',
            ],
            [
                'code' => 'MOU',
                'name' => 'MoU (Memorandum of Understanding)',
                'description' => 'Nota kesepahaman kerja sama awal antar instansi atau perusahaan.',
            ],
            [
                'code' => 'VENDOR',
                'name' => 'Kontrak Kerja Sama Vendor / Mitra',
                'description' => 'Perjanjian pengadaan barang atau jasa dengan pihak ketiga.',
            ],
        ];

        foreach ($contractTypes as $type) {
            $contractType = ContractType::withTrashed()->firstOrCreate(
                ['code' => $type['code']],
                [
                    'name' => $type['name'],
                    'description' => $type['description'],
                ]
            );

            if ($contractType->trashed()) {
                $contractType->restore();
            }

            $contractType->update([
                'name' => $type['name'],
                'description' => $type['description'],
            ]);
        }
    }

    private function upsertDemoUser(string $email, string $name, string $role): void
    {
        // Role tidak fillable; tetapkan eksplisit untuk data demo.
        $user = User::firstOrNew(['email' => $email]);
        $user->fill([
            'name' => $name,
            'password' => Hash::make('password123'),
        ]);
        $user->role = $role;
        $user->save();
    }
}
