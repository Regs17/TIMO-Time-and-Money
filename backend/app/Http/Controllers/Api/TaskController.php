<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    /**
     * Menampilkan seluruh tugas milik pengguna.
     */
    public function index(Request $request)
    {
        $tasks = $request->user()
            ->tasks()
            ->latest()
            ->paginate(10);

        return response()->json([
            'message' => 'Daftar tugas berhasil ditampilkan.',
            'data' => $tasks
        ], 200);
    }

    /**
     * Menambahkan tugas baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'task_name' => 'required|string|max:255',
            'course_name' => 'nullable|string|max:255',
            'deadline' => 'required|date',
            'description' => 'nullable|string',
            'status' => 'required|in:belum_dikerjakan,sedang_dikerjakan,selesai',
        ]);

        $task = $request->user()
            ->tasks()
            ->create($validated);

        return response()->json([
            'message' => 'Tugas berhasil ditambahkan.',
            'data' => $task
        ], 201);
    }

    /**
     * Menampilkan detail tugas milik pengguna.
     */
    public function show(Request $request, Task $task)
    {
        if ((int) $task->user_id !== (int) $request->user()->id) {
            return response()->json([
                'message' => 'Data tugas tidak ditemukan.'
            ], 404);
        }

        return response()->json([
            'message' => 'Detail tugas berhasil ditampilkan.',
            'data' => $task
        ], 200);
    }

    /**
     * Memperbarui tugas milik pengguna.
     */
    public function update(Request $request, Task $task)
    {
        if ((int) $task->user_id !== (int) $request->user()->id) {
            return response()->json([
                'message' => 'Data tugas tidak ditemukan.'
            ], 404);
        }

        $validated = $request->validate([
            'task_name' => 'sometimes|required|string|max:255',
            'course_name' => 'sometimes|nullable|string|max:255',
            'deadline' => 'sometimes|required|date',
            'description' => 'sometimes|nullable|string',
            'status' => 'sometimes|required|in:belum_dikerjakan,sedang_dikerjakan,selesai',
        ]);

        $task->update($validated);

        return response()->json([
            'message' => 'Tugas berhasil diperbarui.',
            'data' => $task->fresh()
        ], 200);
    }

    /**
     * Menghapus tugas milik pengguna.
     */
    public function destroy(Request $request, Task $task)
    {
        if ((int) $task->user_id !== (int) $request->user()->id) {
            return response()->json([
                'message' => 'Data tugas tidak ditemukan.'
            ], 404);
        }

        $task->delete();

        return response()->json([
            'message' => 'Tugas berhasil dihapus.'
        ], 200);
    }
}
