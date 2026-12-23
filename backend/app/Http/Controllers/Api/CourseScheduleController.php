<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CourseSchedule;
use Illuminate\Http\Request;

class CourseScheduleController extends Controller
{
    /**
     * Menampilkan daftar jadwal kuliah milik pengguna.
     */
    public function index(Request $request)
    {
        $query = $request->user()
            ->courseSchedules()
            ->latest();

        // Pencarian berdasarkan nama mata kuliah.
        if ($request->filled('search')) {
            $query->where('course_name', 'like', '%' . $request->search . '%');
        }

        // Filter berdasarkan hari.
        if ($request->filled('day')) {
            $query->where('day', $request->day);
        }

        // Filter berdasarkan jenis jadwal.
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        $schedules = $query->paginate(10);

        return response()->json([
            'message' => 'Daftar jadwal kuliah berhasil ditampilkan.',
            'data' => $schedules
        ], 200);
    }

    /**
     * Menambahkan jadwal kuliah baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'course_name' => 'required|string|max:255',
            'lecturer' => 'required|string|max:255',
            'day' => 'required|string|max:20',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'room' => 'required|string|max:100',
            'type' => 'required|in:kuliah,praktikum',
        ]);

        $schedule = $request->user()
            ->courseSchedules()
            ->create($validated);

        return response()->json([
            'message' => 'Jadwal kuliah berhasil ditambahkan.',
            'data' => $schedule
        ], 201);
    }

    /**
     * Menampilkan detail jadwal kuliah.
     */
    public function show(Request $request, $id)
    {
        $schedule = $request->user()
            ->courseSchedules()
            ->find($id);

        if (!$schedule) {
            return response()->json([
                'message' => 'Jadwal kuliah tidak ditemukan.'
            ], 404);
        }

        return response()->json([
            'message' => 'Detail jadwal kuliah berhasil ditampilkan.',
            'data' => $schedule
        ], 200);
    }

    /**
     * Mengubah jadwal kuliah.
     */
    public function update(Request $request, $id)
    {
        $schedule = $request->user()
            ->courseSchedules()
            ->find($id);

        if (!$schedule) {
            return response()->json([
                'message' => 'Jadwal kuliah tidak ditemukan.'
            ], 404);
        }

        $validated = $request->validate([
            'course_name' => 'sometimes|required|string|max:255',
            'lecturer' => 'sometimes|required|string|max:255',
            'day' => 'sometimes|required|string|max:20',
            'start_time' => 'sometimes|required|date_format:H:i',
            'end_time' => 'sometimes|required|date_format:H:i|after:start_time',
            'room' => 'sometimes|required|string|max:100',
            'type' => 'sometimes|required|in:kuliah,praktikum',
        ]);

        $schedule->update($validated);

        return response()->json([
            'message' => 'Jadwal kuliah berhasil diperbarui.',
            'data' => $schedule
        ], 200);
    }

    /**
     * Menghapus jadwal kuliah.
     */
    public function destroy(Request $request, $id)
    {
        $schedule = $request->user()
            ->courseSchedules()
            ->find($id);

        if (!$schedule) {
            return response()->json([
                'message' => 'Jadwal kuliah tidak ditemukan.'
            ], 404);
        }

        $schedule->delete();

        return response()->json([
            'message' => 'Jadwal kuliah berhasil dihapus.'
        ], 200);
    }
}
