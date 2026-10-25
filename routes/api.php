<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\api\AuthController;
use App\Http\Controllers\api\ClienteDashboardController;
use App\Http\Controllers\api\DashboardCajaController;
use App\Http\Controllers\api\AdministracionCreditController;

/*
|--------------------------------------------------------------------------
| API Routes – Creditox
|--------------------------------------------------------------------------
|
| Todas las rutas están protegidas por Sanctum excepto el login.
| Se utiliza el guard 'sanctum' para autenticar las peticiones.
|
*/

//  Rutas públicas (no requieren token)
Route::post('/login', [AuthController::class, 'login']);

//  Rutas protegidas (requieren token de Sanctum)
Route::middleware('auth:sanctum')->group(function () {

    // --- Perfil de usuario autenticado ---
    Route::get('/user', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // --- Dashboard del cliente ---
    Route::get('/dashboard', [ClienteDashboardController::class, 'index']);

    // --- Funcionalidades de Caja ---
    Route::prefix('caja')->group(function () {
        // Dashboard básico de caja
        Route::get('/dashboard', [DashboardCajaController::class, 'index']);
        // Buscar cliente por cédula (incluye datos crediticios)
        Route::get('/buscar-cliente', [DashboardCajaController::class, 'buscarCliente']);
        // Calcular plan de financiamiento (sin guardar)
        Route::post('/calcular-plan', [AdministracionCreditController::class, 'calcularPlan']);
        // Crear orden y cuotas (solo cajeros)
        Route::post('/crear-orden', [AdministracionCreditController::class, 'crearOrden']);
        // Confirmar pago inicial (cuota 0) con referencia bancaria mock
        Route::post('/confirmar-pago-inicial', [AdministracionCreditController::class, 'confirmarPagoInicial']);
    });

    // --- Consultas generales de crédito (cualquier rol) ---
    Route::prefix('administracion-credito')->group(function () {
        Route::get('/{ci}/maximo', [AdministracionCreditController::class, 'apiCreditoMaximo']);
        Route::get('/{ci}/deuda', [AdministracionCreditController::class, 'apiDeudaTotal']);
        Route::get('/{ci}/disponible', [AdministracionCreditController::class, 'apiCreditoDisponible']);
    });
});