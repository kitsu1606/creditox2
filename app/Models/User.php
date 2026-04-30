<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens; // Si usas Sanctum

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    // Nombre de la tabla en la base de datos
    protected $table = 'usuario_sistema';

    // Clave primaria (si no es 'id')
    protected $primaryKey = 'id_usuario';

    // La clave primaria es autoincremental
    public $incrementing = true;
    protected $keyType = 'int';
    public $timestamps = false;
    // Campos que se pueden asignar masivamente
    protected $fillable = [
        'correo',
        'contrasena',
        'tipo_cuenta',
        'ci_cliente',
    ];

    // Campos ocultos al serializar a JSON
    protected $hidden = [
        'contrasena',
        'remember_token',
    ];

    // Nombre del campo usado para autenticación (email)
    public function getAuthIdentifierName()
    {
        return 'correo';
    }

    // Nombre del campo de la contraseña
    public function getAuthPassword()
    {
        return $this->contrasena;
    }
     public function cliente()
    {
        return $this->belongsTo(Cliente::class, 'ci_cliente', 'ci');
    }
}