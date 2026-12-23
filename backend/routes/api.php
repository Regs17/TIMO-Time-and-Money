<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CourseScheduleController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\CampusAgendaController;
use App\Http\Controllers\Api\ExternalAgendaController;
use App\Http\Controllers\Api\SavingsAccountController;
use App\Http\Controllers\Api\SavingsTransactionController;

// Registrasi dan Login
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Route yang membutuhkan autentikasi
Route::middleware('auth:sanctum')->group(function () {

    // =====================================
    // MANAJEMEN JADWAL
    // =====================================

    // Manajemen Jadwal Kuliah
    Route::apiResource('course-schedules', CourseScheduleController::class);

    // Manajemen Tugas
    Route::apiResource('tasks', TaskController::class);

    // Manajemen Agenda Kampus
    Route::apiResource('campus-agendas', CampusAgendaController::class);

    // Manajemen Agenda External
    Route::apiResource('external-agendas', ExternalAgendaController::class);


    // =====================================
    // MANAJEMEN TABUNGAN
    // =====================================

    // Manajemen Rekening Tabungan
    Route::get('/savings-account', [SavingsAccountController::class, 'index']);
    Route::post('/savings-account', [SavingsAccountController::class, 'store']);
    Route::delete('/savings-account', [SavingsAccountController::class, 'destroy']);

    // Manajemen Gambar QRIS
    Route::post('/savings-account/qris', [SavingsAccountController::class, 'uploadQris']);
    Route::delete('/savings-account/qris', [SavingsAccountController::class, 'deleteQris']);

    // Manajemen Transaksi Tabungan
    Route::apiResource('savings-transactions', SavingsTransactionController::class);


    // =====================================
    // AUTENTIKASI
    // =====================================

    // Logout
    Route::post('/logout', [AuthController::class, 'logout']);

    // Informasi pengguna yang sedang login
    Route::get('/user', function (Request $request) {
        return response()->json($request->user());
    });

});
