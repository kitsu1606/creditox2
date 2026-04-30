<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\api\AdministracionCreditController;

class DashboardCajaController extends Controller
{
    /**
     * Dashboard básico para cajeros (datos de sesión, resumen, etc.)
     */
    public function index(Request $request)
    {
        $user = $request->user();

        if (!in_array($user->tipo_cuenta, [1, 3])) {
            return response()->json(['error' => 'Acceso no autorizado'], 403);
        }

        return response()->json([
            'usuario' => [
                'id'     => $user->id_usuario,
                'correo' => $user->correo,
                'tipo'   => 'caja',
            ],
            'resumen' => [
                'ordenes_hoy' => 0, // placeholder
            ],
        ]);
    }

    /**
     * Busca un cliente por cédula (CI) e incluye datos crediticios.
     */
    public function buscarCliente(Request $request)
    {
        $ci = $request->query('ci');

        if (!$ci) {
            return response()->json(['error' => 'Se requiere el parámetro ci'], 400);
        }

        $cliente = DB::table('cliente')->where('ci', $ci)->first();

        if (!$cliente) {
            return response()->json(['error' => 'Cliente no encontrado'], 404);
        }

        // Obtener datos crediticios usando el controlador de crédito
        $creditoCtrl = new AdministracionCreditController();
        $creditoMaximo = $creditoCtrl->creditoMaximo($ci);
        $deudaTotal = $creditoCtrl->deudaTotal($ci);
        $creditoDisponible = $creditoCtrl->creditoDisponible($ci);

        return response()->json([
            'cliente' => [
                'ci'               => $cliente->ci,
                'nombre'           => $cliente->nombre,
                'apellido'         => $cliente->apellido,
                'correo'           => $cliente->correo,
                'credito_maximo'   => $creditoMaximo,
                'deuda_total'      => $deudaTotal,
                'credito_disponible' => $creditoDisponible,
            ]
        ]);
    }
}