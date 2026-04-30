<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class TestDbController extends Controller
{
    public function check()
    {
        try {
            $users = DB::select('SELECT * FROM usuario_sistema LIMIT 1');
            return response()->json([
                'success' => true,
                'message' => 'Conexión exitosa a la base de datos',
                'data' => $users
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine()
            ], 500);
        }
    }
}