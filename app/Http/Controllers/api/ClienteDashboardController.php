<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ClienteDashboardController extends Controller
{
    public function index(Request $request)
    {
        try {
            $user = $request->user();

            if (!$user->ci_cliente) {
                return response()->json(['error' => 'Usuario no asociado a un cliente'], 400);
            }

            $ciCliente = $user->ci_cliente;

            // Crédito máximo desde la tabla cliente
            $creditoMaximo = DB::table('cliente')
                ->where('ci', $ciCliente)
                ->value('credito_maximo') ?? 0;

            // Estados que representan deuda (no pagada)
            $estadosDeuda = ['pendiente', 'vencida', 'en_revision'];

            // Deuda total (suma de cuotas en estado de deuda)
            $deudaTotal = DB::table('cuotas')
                ->join('orden', 'cuotas.id_orden', '=', 'orden.id_orden')
                ->join('estatus_cuota', 'cuotas.id_estatus_actual', '=', 'estatus_cuota.id_estatus')
                ->where('orden.ci_cliente', $ciCliente)
                ->whereIn('estatus_cuota.estatus', $estadosDeuda)
                ->sum(DB::raw('COALESCE(cuotas.monto_cuota_usd, 0)'));

            // Crédito disponible = máximo - deuda
            $creditoDisponible = $creditoMaximo - (float) $deudaTotal;

            // Próximos pagos (deuda con fecha >= hoy)
            $proximosPagos = DB::table('cuotas')
                ->join('orden', 'cuotas.id_orden', '=', 'orden.id_orden')
                ->join('estatus_cuota', 'cuotas.id_estatus_actual', '=', 'estatus_cuota.id_estatus')
                ->where('orden.ci_cliente', $ciCliente)
                ->whereIn('estatus_cuota.estatus', $estadosDeuda)
                ->whereDate('cuotas.fecha_limite', '>=', now()->toDateString())
                ->orderBy('cuotas.fecha_limite')
                ->select('cuotas.id_cuota', 'cuotas.monto_cuota_usd', 'cuotas.fecha_limite')
                ->get()
                ->map(function ($cuota) {
                    return [
                        'id'          => $cuota->id_cuota,
                        'monto'       => $cuota->monto_cuota_usd,
                        'fecha_limite'=> $cuota->fecha_limite,
                    ];
                });

            // Todos los pagos pendientes (deuda sin límite de fecha)
            $pagosPendientes = DB::table('cuotas')
                ->join('orden', 'cuotas.id_orden', '=', 'orden.id_orden')
                ->join('estatus_cuota', 'cuotas.id_estatus_actual', '=', 'estatus_cuota.id_estatus')
                ->where('orden.ci_cliente', $ciCliente)
                ->whereIn('estatus_cuota.estatus', $estadosDeuda)
                ->orderBy('cuotas.fecha_limite')
                ->select('cuotas.id_cuota', 'cuotas.monto_cuota_usd', 'cuotas.fecha_limite')
                ->get()
                ->map(function ($cuota) {
                    return [
                        'id'          => $cuota->id_cuota,
                        'monto'       => $cuota->monto_cuota_usd,
                        'fecha_limite'=> $cuota->fecha_limite,
                    ];
                });

            return response()->json([
                'credito_maximo'     => (float) $creditoMaximo,
                'credito_disponible' => (float) $creditoDisponible,
                'deuda_total'        => (float) $deudaTotal,
                'proximos_pagos'     => $proximosPagos,
                'pagos_pendientes'   => $pagosPendientes,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error'   => 'Error al cargar el dashboard',
                'message' => $e->getMessage(),
                'file'    => $e->getFile(),
                'line'    => $e->getLine(),
            ], 500);
        }
    }
}