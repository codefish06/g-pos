<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class PosAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_page_renders_successfully(): void
    {
        $response = $this->get('/login');

        $response->assertStatus(200);
        $response->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Auth/Login')
            ->has('cashiers')
        );
    }

    public function test_admin_can_login_with_credentials_and_redirects_to_admin_dashboard(): void
    {
        $admin = User::factory()->admin()->create([
            'email' => 'admin@example.com',
            'password' => Hash::make('secret123'),
        ]);

        $response = $this->post('/login/credentials', [
            'email' => 'admin@example.com',
            'password' => 'secret123',
        ]);

        $response->assertRedirect(route('admin.dashboard'));
        $this->assertAuthenticatedAs($admin);
    }

    public function test_cashier_can_login_with_pin_and_redirects_to_pos_terminal(): void
    {
        $cashier = User::factory()->cashier('1234')->create([
            'name' => 'Sarah Cashier',
        ]);

        $response = $this->post('/login/pin', [
            'pin' => '1234',
            'user_id' => $cashier->id,
        ]);

        $response->assertRedirect(route('pos.terminal'));
        $this->assertAuthenticatedAs($cashier);
    }

    public function test_cashier_can_login_with_only_pin_code(): void
    {
        $cashier = User::factory()->cashier('4321')->create();

        $response = $this->post('/login/pin', [
            'pin' => '4321',
        ]);

        $response->assertRedirect(route('pos.terminal'));
        $this->assertAuthenticatedAs($cashier);
    }

    public function test_invalid_pin_returns_error(): void
    {
        User::factory()->cashier('1234')->create();

        $response = $this->from('/login')->post('/login/pin', [
            'pin' => '9999',
        ]);

        $response->assertRedirect('/login');
        $response->assertSessionHasErrors('pin');
        $this->assertGuest();
    }

    public function test_cashier_cannot_access_admin_dashboard_and_is_redirected_to_pos(): void
    {
        $cashier = User::factory()->cashier()->create();

        $response = $this->actingAs($cashier)->get('/admin/dashboard');

        $response->assertRedirect(route('pos.terminal'));
        $response->assertSessionHas('warning');
    }

    public function test_admin_can_access_both_admin_dashboard_and_pos_terminal(): void
    {
        $admin = User::factory()->admin()->create();

        $dashboardResponse = $this->actingAs($admin)->get('/admin/dashboard');
        $dashboardResponse->assertStatus(200);
        $dashboardResponse->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Admin/Dashboard')
        );

        $posResponse = $this->actingAs($admin)->get('/pos');
        $posResponse->assertStatus(200);
        $posResponse->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Pos/Terminal')
        );
    }

    public function test_user_can_logout_and_is_redirected_to_login(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post('/logout');

        $response->assertRedirect(route('login'));
        $this->assertGuest();
    }
}
