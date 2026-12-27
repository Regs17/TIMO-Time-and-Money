<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CampusAgenda;
use Illuminate\Http\Request;

class CampusAgendaController extends Controller
{
    /**
     * Menampilkan seluruh agenda kampus milik pengguna.
     */
    public function index(Request $request)
    {
        $agendas = $request->user()
            ->campusAgendas()
            ->orderBy('date', 'asc')
            ->orderBy('start_time', 'asc')
            ->paginate(10);

        return response()->json([
            'message' => 'Daftar agenda kampus berhasil ditampilkan.',
            'data' => $agendas
        ], 200);
    }

    /**
     * Menambahkan agenda kampus baru.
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
            'organizer' => 'nullable|string|max:255',
        ]);

        $agenda = $request->user()
            ->campusAgendas()
            ->create($validated);

        return response()->json([
            'message' => 'Agenda kampus berhasil ditambahkan.',
            'data' => $agenda
        ], 201);
    }

    /**
     * Menampilkan detail agenda kampus milik pengguna.
     */
    public function show(Request $request, CampusAgenda $campusAgenda)
    {
        if ((int) $campusAgenda->user_id !== (int) $request->user()->id) {
            return response()->json([
                'message' => 'Data agenda kampus tidak ditemukan.'
            ], 404);
        }

        return response()->json([
            'message' => 'Detail agenda kampus berhasil ditampilkan.',
            'data' => $campusAgenda
        ], 200);
    }

    /**
     * Memperbarui agenda kampus milik pengguna.
     */
    public function update(Request $request, CampusAgenda $campusAgenda)
    {
        if ((int) $campusAgenda->user_id !== (int) $request->user()->id) {
            return response()->json([
                'message' => 'Data agenda kampus tidak ditemukan.'
            ], 404);
        }

        $validated = $request->validate([
            'agenda_name' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|nullable|string',
            'date' => 'sometimes|required|date',
            'start_time' => 'sometimes|required|date_format:H:i',
            'end_time' => 'sometimes|required|date_format:H:i|after:start_time',
            'location' => 'sometimes|required|string|max:255',
            'organizer' => 'sometimes|nullable|string|max:255',
        ]);

        $campusAgenda->update($validated);

        return response()->json([
            'message' => 'Agenda kampus berhasil diperbarui.',
            'data' => $campusAgenda->fresh()
        ], 200);
    }

    /**
     * Menghapus agenda kampus milik pengguna.
     */
    public function destroy(Request $request, CampusAgenda $campusAgenda)
    {
        if ((int) $campusAgenda->user_id !== (int) $request->user()->id) {
            return response()->json([
                'message' => 'Data agenda kampus tidak ditemukan.'
            ], 404);
        }

        $campusAgenda->delete();

        return response()->json([
            'message' => 'Agenda kampus berhasil dihapus.'
        ], 200);
    }
}
