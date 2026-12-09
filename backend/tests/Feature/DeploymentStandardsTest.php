<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Tests\TestCase;

class DeploymentStandardsTest extends TestCase
{
    public function test_entrypoint_does_not_run_database_migrations(): void
    {
        $entrypoint = File::get(base_path('docker-entrypoint.sh'));

        $this->assertStringNotContainsString(
            'artisan migrate',
            $entrypoint,
            'Entrypoint aplikasi tidak boleh menjalankan migrasi; gunakan release job terpisah.'
        );
    }

    public function test_compose_runs_migrations_as_an_isolated_release_job(): void
    {
        $path = base_path('../compose.yaml');

        if (! File::exists($path)) {
            $this->markTestSkipped('compose.yaml tidak dapat dijangkau dari dalam container backend.');
        }

        $compose = File::get($path);

        $this->assertStringContainsString(
            'migrate:',
            $compose,
            'compose.yaml harus mendefinisikan service migrate.'
        );
        $this->assertStringContainsString(
            '--isolated',
            $compose,
            'Service migrate harus memakai --isolated agar aman untuk multi-replika.'
        );
        $this->assertStringContainsString(
            'service_completed_successfully',
            $compose,
            'Aplikasi harus menunggu release job migrasi selesai.'
        );
    }

    public function test_entrypoint_creates_storage_link_and_sets_permissions(): void
    {
        $entrypoint = File::get(base_path('docker-entrypoint.sh'));

        $this->assertStringContainsString('storage:link', $entrypoint);
        $this->assertStringContainsString('chown', $entrypoint);
    }

    public function test_ci_pipeline_includes_queue_restart_and_optimize(): void
    {
        $path = base_path('../.github/workflows/ci.yml');

        if (! File::exists($path)) {
            $this->markTestSkipped('.github/workflows/ci.yml tidak dapat dijangkau dari dalam container backend.');
        }

        $ci = File::get($path);

        $this->assertStringContainsString('queue:restart', $ci);
        $this->assertStringContainsString('optimize', $ci);
    }
}
