<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CourseScheduleController extends Controller
{
    /**
     * Menampilkan daftar jadwal kuliah pengguna.
     */
    public function index(Request $request)
    {
        $request->validate([
            'search' => 'sometimes|nullable|string|max:255',
            'day' => 'sometimes|nullable|string|max:20',
            'type' => 'sometimes|nullable|in:kuliah,praktikum',
        ]);

        $query = $request->user()
            ->courseSchedules()
            ->latest();

        if ($request->filled('search')) {
            $query->where(
                'course_name',
                'like',
                '%' . $request->search . '%'
            );
        }

        if ($request->filled('day')) {
            $query->where('day', $request->day);
        }

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        $schedules = $query->paginate(10);

        return response()->json([
            'message' => 'Daftar jadwal kuliah berhasil ditampilkan.',
            'data' => $schedules,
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
            'data' => $schedule,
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
                'message' => 'Jadwal kuliah tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'message' => 'Detail jadwal kuliah berhasil ditampilkan.',
            'data' => $schedule,
        ], 200);
    }

    /**
     * Memperbarui jadwal kuliah.
     */
    public function update(Request $request, $id)
    {
        $schedule = $request->user()
            ->courseSchedules()
            ->find($id);

        if (!$schedule) {
            return response()->json([
                'message' => 'Jadwal kuliah tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validate([
            'course_name' => 'sometimes|required|string|max:255',
            'lecturer' => 'sometimes|required|string|max:255',
            'day' => 'sometimes|required|string|max:20',
            'start_time' => 'sometimes|required|date_format:H:i',
            'end_time' => 'sometimes|required|date_format:H:i',
            'room' => 'sometimes|required|string|max:100',
            'type' => 'sometimes|required|in:kuliah,praktikum',
        ]);

        // Periksa jam mulai dan jam selesai.
        $startTime = $validated['start_time']
            ?? substr($schedule->start_time, 0, 5);

        $endTime = $validated['end_time']
            ?? substr($schedule->end_time, 0, 5);

        if ($endTime <= $startTime) {
            throw ValidationException::withMessages([
                'end_time' => [
                    'Jam selesai harus lebih besar dari jam mulai.',
                ],
            ]);
        }

        $schedule->update($validated);

        return response()->json([
            'message' => 'Jadwal kuliah berhasil diperbarui.',
            'data' => $schedule->fresh(),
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
                'message' => 'Jadwal kuliah tidak ditemukan.',
            ], 404);
        }

        $schedule->delete();

        return response()->json([
            'message' => 'Jadwal kuliah berhasil dihapus.',
        ], 200);
    }
}
