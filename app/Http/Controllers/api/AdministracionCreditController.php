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

    public function deudaTotal($ciCliente)
    {
        $estadosDeuda = ['pendiente', 'vencida', 'en_revision'];
        return (float) DB::table('cuotas')
            ->join('orden', 'cuotas.id_orden', '=', 'orden.id_orden')
            ->join('estatus_cuota', 'cuotas.id_estatus_actual', '=', 'estatus_cuota.id_estatus')
            ->where('orden.ci_cliente', $ciCliente)
            ->whereIn('estatus_cuota.estatus', $estadosDeuda)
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

        $maxFinanciable = $montoCompra * 0.6;
        $montoFinanciado = min($maxFinanciable, $creditoDisponible);
        $inicial = round($montoCompra - $montoFinanciado, 2);

        $totalCentavos = (int) round($montoFinanciado * 100);
        $cuota1 = floor($totalCentavos / 3) / 100;
        $cuota2 = $cuota1;
        $cuota3 = ($totalCentavos - ($cuota1 * 200)) / 100;

        $hoy = Carbon::now();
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
    'fecha_orden'     => $hoy->toDateString(),
    'caja'            => $caja,
], 'id_orden'); 

            $cuotas = [
                ['id_orden' => $idOrden, 'monto_cuota_usd' => $cuota1, 'fecha_limite' => $fecha1],
                ['id_orden' => $idOrden, 'monto_cuota_usd' => $cuota2, 'fecha_limite' => $fecha2],
                ['id_orden' => $idOrden, 'monto_cuota_usd' => $cuota3, 'fecha_limite' => $fecha3],
            ];

            foreach ($cuotas as $cuota) {
                DB::table('cuotas')->insert([
                    'id_orden'          => $cuota['id_orden'],
                    'monto_cuota_usd'   => $cuota['monto_cuota_usd'],
                    'fecha_limite'      => $cuota['fecha_limite'],
                    'id_estatus_actual' => 1, // pendiente
                    'dias_atraso'       => 0,
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Orden y cuotas creadas correctamente.',
                'orden'   => [
                    'id_orden'         => $idOrden,
                    'monto_financiado' => $montoFinanciado,
                    'inicial'          => $inicial,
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