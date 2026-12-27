<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ExternalAgenda;
use Illuminate\Http\Request;

class ExternalAgendaController extends Controller
{
    /**
     * Menampilkan seluruh agenda luar milik pengguna.
     */
    public function index(Request $request)
    {
        $agendas = $request->user()
            ->externalAgendas()
            ->orderBy('date', 'asc')
            ->orderBy('start_time', 'asc')
            ->paginate(10);

        return response()->json([
            'message' => 'Daftar agenda luar berhasil ditampilkan.',
            'data' => $agendas
        ], 200);
    }

    /**
     * Menambahkan agenda luar baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'agenda_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'date' => 'required|date',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'location' => 'required|string|max:255',
        ]);

        $agenda = $request->user()
            ->externalAgendas()
            ->create($validated);

        return response()->json([
            'message' => 'Agenda luar berhasil ditambahkan.',
            'data' => $agenda
        ], 201);
    }

    /**
     * Menampilkan detail agenda luar milik pengguna.
     */
    public function show(Request $request, ExternalAgenda $externalAgenda)
    {
        if ((int) $externalAgenda->user_id !== (int) $request->user()->id) {
            return response()->json([
                'message' => 'Data agenda luar tidak ditemukan.'
            ], 404);
        }

        return response()->json([
            'message' => 'Detail agenda luar berhasil ditampilkan.',
            'data' => $externalAgenda
        ], 200);
    }

    /**
     * Memperbarui agenda luar milik pengguna.
     */
    public function update(Request $request, ExternalAgenda $externalAgenda)
    {
        if ((int) $externalAgenda->user_id !== (int) $request->user()->id) {
            return response()->json([
                'message' => 'Data agenda luar tidak ditemukan.'
            ], 404);
        }

        $validated = $request->validate([
            'agenda_name' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|nullable|string',
            'date' => 'sometimes|required|date',
            'start_time' => 'sometimes|required|date_format:H:i',
            'end_time' => 'sometimes|required|date_format:H:i',
            'location' => 'sometimes|required|string|max:255',
        ]);

        // Menggunakan waktu baru jika dikirim,
        // atau waktu lama jika tidak diubah.
        $newStartTime = $validated['start_time']
            ?? $externalAgenda->start_time;

        $newEndTime = $validated['end_time']
            ?? $externalAgenda->end_time;

        if ($newEndTime <= $newStartTime) {
            return response()->json([
                'message' => 'Waktu selesai harus setelah waktu mulai.'
            ], 422);
        }

        $externalAgenda->update($validated);

        return response()->json([
            'message' => 'Agenda luar berhasil diperbarui.',
            'data' => $externalAgenda->fresh()
        ], 200);
    }

    /**
     * Menghapus agenda luar milik pengguna.
     */
    public function destroy(Request $request, ExternalAgenda $externalAgenda)
    {
        if ((int) $externalAgenda->user_id !== (int) $request->user()->id) {
            return response()->json([
                'message' => 'Data agenda luar tidak ditemukan.'
            ], 404);
        }

        $externalAgenda->delete();

        return response()->json([
            'message' => 'Agenda luar berhasil dihapus.'
        ], 200);
    }
}
