<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class AdministracionCreditController extends Controller
{
    public function creditoMaximo($ciCliente)
    {
        return (float) DB::table('cliente')
            ->where('ci', $ciCliente)
            ->value('credito_maximo') ?? 0;
    }

    // ✅ FIX 1: Solo cuenta deuda de órdenes con cuota inicial pagada
    public function deudaTotal($ciCliente)
    {
        $estadosDeuda = ['pendiente', 'vencida', 'en_revision'];
        return (float) DB::table('cuotas')
            ->join('orden', 'cuotas.id_orden', '=', 'orden.id_orden')
            ->join('estatus_cuota', 'cuotas.id_estatus_actual', '=', 'estatus_cuota.id_estatus')
            ->where('orden.ci_cliente', $ciCliente)
            ->whereIn('estatus_cuota.estatus', $estadosDeuda)
            ->whereExists(function ($query) {
                $query->select(DB::raw(1))
                    ->from('cuotas as ci')
                    ->whereColumn('ci.id_orden', 'orden.id_orden')
                    ->where('ci.es_inicial', true)
                    ->where('ci.id_estatus_actual', 2); // pagada
            })
            ->sum(DB::raw('COALESCE(cuotas.monto_cuota_usd, 0)'));
    }

    public function creditoDisponible($ciCliente)
    {
        return $this->creditoMaximo($ciCliente) - $this->deudaTotal($ciCliente);
    }

    // -------------------------------------------------------
    //  Calcular plan de financiamiento (sin guardar)
    // -------------------------------------------------------

    public function calcularPlan(Request $request)
    {
        $request->validate([
            'monto_compra' => 'required|numeric|gt:0',
            'ci_cliente'   => 'required|string|exists:cliente,ci',
        ]);

        $montoCompra = $request->input('monto_compra');
        $ciCliente   = $request->input('ci_cliente');

        $creditoDisponible = $this->creditoDisponible($ciCliente);

        if ($creditoDisponible < 0) {
            return response()->json(['error' => 'Crédito disponible negativo.'], 422);
        }

        $maxFinanciable = $montoCompra * 0.6;
        $montoFinanciado = min($maxFinanciable, $creditoDisponible);
        $inicial = round($montoCompra - $montoFinanciado, 2);
        $porcentajeInicial = round(($inicial / $montoCompra) * 100, 2);

        $totalCentavos = (int) round($montoFinanciado * 100);
        $cuota1 = floor($totalCentavos / 3) / 100;
        $cuota2 = $cuota1;
        $cuota3 = ($totalCentavos - ($cuota1 * 200)) / 100;

        $hoy = Carbon::now();
        $fechas = [
            $hoy->copy()->addDays(15)->toDateString(),
            $hoy->copy()->addDays(30)->toDateString(),
            $hoy->copy()->addDays(45)->toDateString(),
        ];

        return response()->json([
            'monto_compra'       => round($montoCompra, 2),
            'credito_disponible' => round($creditoDisponible, 2),
            'monto_financiado'   => round($montoFinanciado, 2),
            'inicial'            => $inicial,
            'porcentaje_inicial' => $porcentajeInicial,
            'cuotas' => [
                ['numero' => 1, 'monto' => $cuota1, 'fecha_vencimiento' => $fechas[0]],
                ['numero' => 2, 'monto' => $cuota2, 'fecha_vencimiento' => $fechas[1]],
                ['numero' => 3, 'monto' => $cuota3, 'fecha_vencimiento' => $fechas[2]],
            ],
        ]);
    }

    // -------------------------------------------------------
    //  Crear orden (solo cajeros)
    // -------------------------------------------------------

    public function crearOrden(Request $request)
    {
        $user = $request->user();

        if ($user->tipo_cuenta != 3) {
            return response()->json(['error' => 'Acción exclusiva de caja'], 403);
        }

        $request->validate([
            'monto_compra' => 'required|numeric|gt:0',
            'ci_cliente'   => 'required|string|exists:cliente,ci',
            'caja'         => 'nullable|string|max:20',
        ]);

        $montoCompra = $request->input('monto_compra');
        $ciCliente   = $request->input('ci_cliente');
        $caja        = $request->input('caja');

        $creditoDisponible = $this->creditoDisponible($ciCliente);
        if ($creditoDisponible < 0) {
            return response()->json(['error' => 'Crédito disponible negativo'], 422);
        }

        $maxFinanciable  = $montoCompra * 0.6;
        $montoFinanciado = min($maxFinanciable, $creditoDisponible);
        $inicial         = round($montoCompra - $montoFinanciado, 2);

        $totalCentavos = (int) round($montoFinanciado * 100);
        $cuota1 = floor($totalCentavos / 3) / 100;
        $cuota2 = $cuota1;
        $cuota3 = ($totalCentavos - ($cuota1 * 200)) / 100;

        $hoy = Carbon::now();
        $fechaHoy = $hoy->toDateString();
        $fecha1 = $hoy->copy()->addDays(15)->toDateString();
        $fecha2 = $hoy->copy()->addDays(30)->toDateString();
        $fecha3 = $hoy->copy()->addDays(45)->toDateString();

        DB::beginTransaction();
        try {
            $idOrden = DB::table('orden')->insertGetId([
                'ci_cliente'      => $ciCliente,
                'id_usuario_caja' => $user->id_usuario,
                'monto_total'     => $montoFinanciado,
                'monto_inicial'   => $inicial,
                'fecha_orden'     => $fechaHoy,
                'caja'            => $caja,
            ], 'id_orden');

            // Cuota 0: inicial
            $idCuotaInicial = DB::table('cuotas')->insertGetId([
                'id_orden'          => $idOrden,
                'monto_cuota_usd'   => $inicial,
                'fecha_limite'      => $fechaHoy,
                'id_estatus_actual' => 1,
                'dias_atraso'       => 0,
                'es_inicial'        => true,
            ], 'id_cuota');

            $cuotas = [
                ['monto_cuota_usd' => $cuota1, 'fecha_limite' => $fecha1],
                ['monto_cuota_usd' => $cuota2, 'fecha_limite' => $fecha2],
                ['monto_cuota_usd' => $cuota3, 'fecha_limite' => $fecha3],
            ];
            foreach ($cuotas as $c) {
                DB::table('cuotas')->insert([
                    'id_orden'          => $idOrden,
                    'monto_cuota_usd'   => $c['monto_cuota_usd'],
                    'fecha_limite'      => $c['fecha_limite'],
                    'id_estatus_actual' => 1,
                    'dias_atraso'       => 0,
                    'es_inicial'        => false,
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Orden creada. Pendiente de pago inicial.',
                'orden'   => [
                    'id_orden'          => $idOrden,
                    'id_cuota_inicial'  => $idCuotaInicial,
                    'monto_inicial'     => $inicial,
                    'monto_financiado'  => $montoFinanciado,
                    'estado'            => 'pendiente_pago_inicial',
                    'cuotas' => [
                        ['numero' => 1, 'monto' => $cuota1, 'fecha' => $fecha1],
                        ['numero' => 2, 'monto' => $cuota2, 'fecha' => $fecha2],
                        ['numero' => 3, 'monto' => $cuota3, 'fecha' => $fecha3],
                    ],
                ],
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'error'   => 'Error al crear la orden',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    // -------------------------------------------------------
    //  Confirmar pago inicial (cuota 0) con referencia bancaria mock
    // -------------------------------------------------------

    public function confirmarPagoInicial(Request $request)
    {
        $user = $request->user();
        if ($user->tipo_cuenta != 3) {
            return response()->json(['error' => 'Acción exclusiva de caja'], 403);
        }

        $request->validate([
            'id_orden'     => 'required|integer|exists:orden,id_orden',
            'referencia'   => 'required|string|max:50',
            'monto'        => 'required|numeric|gt:0',
            'banco'        => 'nullable|string|max:50',
            'telefono'     => 'nullable|string|max:20',
        ]);

        $idOrden    = (int) $request->input('id_orden');
        $referencia = trim($request->input('referencia'));
        $monto      = round((float) $request->input('monto'), 2);
        $banco      = $request->input('banco');
        $telefono   = $request->input('telefono');

        DB::beginTransaction();
        try {
            $cuotaInicial = DB::table('cuotas')
                ->where('id_orden', $idOrden)
                ->where('es_inicial', true)
                ->lockForUpdate()
                ->first();

            if (!$cuotaInicial) {
                DB::rollBack();
                return response()->json(['error' => 'La orden no tiene cuota inicial'], 404);
            }
            if ($cuotaInicial->id_estatus_actual == 2) {
                DB::rollBack();
                return response()->json(['error' => 'La cuota inicial ya fue pagada'], 409);
            }
            if ($cuotaInicial->id_estatus_actual != 1) {
                DB::rollBack();
                return response()->json(['error' => 'La cuota inicial no está en estado pendiente'], 409);
            }

            $mock = DB::table('mock_pagos_banco')
                ->where('referencia', $referencia)
                ->lockForUpdate()
                ->first();

            if (!$mock) {
                DB::rollBack();
                return response()->json(['error' => 'Referencia bancaria no encontrada'], 404);
            }
            if ($mock->estatus !== 'pendiente') {
                DB::rollBack();
                return response()->json(['error' => "La referencia ya fue {$mock->estatus}"], 409);
            }

            if ($mock->banco !== null && $banco !== null && strcasecmp($mock->banco, $banco) !== 0) {
                DB::rollBack();
                return response()->json(['error' => 'El banco no coincide con la referencia'], 422);
            }
            if ($mock->telefono_origen !== null && $telefono !== null && $mock->telefono_origen !== $telefono) {
                DB::rollBack();
                return response()->json(['error' => 'El teléfono no coincide con la referencia'], 422);
            }

            // ✅ FIX 2: Validación de monto EXACTA (sin tolerancia)
            $inicialRequerida = round((float) $cuotaInicial->monto_cuota_usd, 2);
            $montoMock        = round((float) $mock->monto, 2);
            $montoIngresado   = round($monto, 2);

            if (abs($montoIngresado - $montoMock) > 0.001) {
                DB::rollBack();
                return response()->json([
                    'error' => 'El monto no coincide con la referencia bancaria',
                    'referencia_monto' => $montoMock,
                    'ingresado'        => $montoIngresado,
                ], 422);
            }

            if (abs($montoMock - $inicialRequerida) > 0.001) {
                DB::rollBack();
                return response()->json([
                    'error' => 'El monto de la referencia no coincide con la cuota inicial',
                    'cuota_inicial'    => $inicialRequerida,
                    'referencia_monto' => $montoMock,
                ], 422);
            }

            DB::table('pagos')->insert([
                'id_cuota'        => $cuotaInicial->id_cuota,
                'monto_pagado_bs' => round($monto, 2),
                'monto_pagado_usd'=> round($monto, 2),
                'fecha_pago'      => Carbon::now()->toDateString(),
                'id_ref_mock'     => $mock->id_ref,
            ]);

            DB::table('cuotas')
                ->where('id_cuota', $cuotaInicial->id_cuota)
                ->update(['id_estatus_actual' => 2]);

            DB::table('mock_pagos_banco')
                ->where('id_ref', $mock->id_ref)
                ->update([
                    'estatus'       => 'consumido',
                    'consumido_en'  => Carbon::now(),
                    'consumido_por' => $user->id_usuario,
                ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Pago inicial confirmado. Orden activada.',
                'orden'   => [
                    'id_orden'        => $idOrden,
                    'estado'          => 'activa',
                    'monto_pagado'    => round($monto, 2),
                    'referencia'      => $referencia,
                    'banco'           => $mock->banco,
                    'id_pago'         => DB::getPdo()->lastInsertId(),
                ],
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'error'   => 'Error al confirmar el pago inicial',
                'message' => $e->getMessage(),
            ], 500);
        }
    }

    // -------------------------------------------------------
    //  Endpoints de consulta crediticia
    // -------------------------------------------------------

    public function apiCreditoMaximo($ci)
    {
        return response()->json(['ci' => $ci, 'credito_maximo' => $this->creditoMaximo($ci)]);
    }

    public function apiDeudaTotal($ci)
    {
        return response()->json(['ci' => $ci, 'deuda_total' => $this->deudaTotal($ci)]);
    }

    public function apiCreditoDisponible($ci)
    {
        return response()->json([
            'ci'                 => $ci,
            'credito_disponible' => $this->creditoDisponible($ci),
            'credito_maximo'     => $this->creditoMaximo($ci),
            'deuda_total'        => $this->deudaTotal($ci),
        ]);
    }
}