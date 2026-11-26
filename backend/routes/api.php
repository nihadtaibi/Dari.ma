<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PropertyController;
use App\Http\Controllers\ReservationController;
use Illuminate\Support\Facades\Route;

// مسارات عامة (بلا تسجيل دخول)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::get('/properties', [PropertyController::class, 'index']);
Route::get('/properties/{id}', [PropertyController::class, 'show']);

// مسارات محمية بـ Sanctum
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Properties (Owner & Admin)
    Route::get('/my-properties', [PropertyController::class, 'myProperties']);
    Route::post('/properties', [PropertyController::class, 'store']);
    Route::put('/properties/{id}', [PropertyController::class, 'update']);
    Route::delete('/properties/{id}', [PropertyController::class, 'destroy']);

    // Admin Properties
    Route::get('/admin/properties', [PropertyController::class, 'adminIndex']);
    Route::patch('/admin/properties/{id}/status', [PropertyController::class, 'updateStatus']);

    // Reservations (Client & Owner)
    Route::post('/reservations', [ReservationController::class, 'store']);
    Route::get('/my-reservations', [ReservationController::class, 'myReservations']);
    Route::get('/owner/reservations', [ReservationController::class, 'ownerReservations']);
    Route::patch('/reservations/{id}/status', [ReservationController::class, 'updateStatus']);
});