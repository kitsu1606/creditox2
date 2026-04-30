<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AuthController extends Controller
{
    public function login(Request $request)
{
    try {
        $request->validate([
            'correo' => 'required|email',
            'contrasena' => 'required|string',
        ]);

        $user = User::where('correo', $request->correo)->first();

        // Verificar la contraseña de forma compatible (acepta hashes $2a$)
        if (!$user || !password_verify($request->contrasena, $user->contrasena)) {
            return response()->json([
                'success' => false,
                'message' => 'Credenciales incorrectas'
            ], 401);
        }

        // Si la contraseña necesita ser rehasheada (cost antiguo, $2a$, etc.), la actualizamos
        if (password_needs_rehash($user->contrasena, PASSWORD_BCRYPT)) {
            $user->contrasena = Hash::make($request->contrasena);
            $user->save();
        }

        // Generar token con Sanctum
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Login exitoso',
            'user' => [
                'id' => $user->id_usuario,
                'correo' => $user->correo,
                'tipo_cuenta' => $user->tipo_cuenta,
            ],
            'token' => $token,
            'role_id' => $user->tipo_cuenta,
        ]);

    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'Error interno del servidor',
            'error' => $e->getMessage(),
            'file' => $e->getFile(),
            'line' => $e->getLine(),
            'trace' => $e->getTraceAsString()
        ], 500);
    }
}

    public function logout(Request $request)
    {
        // Revocar el token actual (si usas Sanctum)
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Sesión cerrada'
        ]);
    }

    
public function me(Request $request)
{
    $user = $request->user(); // Usuario autenticado por token

    return response()->json([
        'success' => true,
        'user' => [
            'id_usuario' => $user->id_usuario,
            'correo' => $user->correo,
            'tipo_cuenta' => $user->tipo_cuenta,
            'credito_disponible' => $user->credito_disponible ?? 0.00, // Ajusta según tu columna
            // Agrega más campos si necesitas (nombre, teléfono, etc.)
        ]
    ]);
}
}