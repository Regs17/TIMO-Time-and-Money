<?php

namespace Tests\Feature;

use App\Models\SavingsTransaction;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SavingsTransactionProofTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');
    }

    public function test_a_transaction_can_be_created_without_a_proof(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson('/api/savings-transactions', [
            'amount' => 150000,
            'transaction_date' => '2027-01-02',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.bukti_transfer', null);
    }

    public function test_a_proof_is_stored_and_only_its_owner_can_view_it(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $response = $this->actingAs($user)->post('/api/savings-transactions', [
            'amount' => 150000,
            'transaction_date' => '2027-01-02',
            'bukti_transfer' => UploadedFile::fake()->image('transfer.jpg'),
        ]);

        $response->assertCreated();
        $transaction = SavingsTransaction::query()->findOrFail($response->json('data.id'));
        $proofPath = $transaction->bukti_transfer;

        $this->assertNotEmpty($proofPath);
        Storage::disk('public')->assertExists($proofPath);

        $this->actingAs($user)
            ->get('/api/savings-transactions/'.$transaction->id.'/bukti-transfer')
            ->assertOk();

        $this->actingAs($otherUser)
            ->getJson('/api/savings-transactions/'.$transaction->id.'/bukti-transfer')
            ->assertNotFound();
    }

    public function test_replacing_or_removing_a_proof_cleans_up_the_old_file(): void
    {
        $user = User::factory()->create();
        $oldPath = 'bukti-transfer/old-proof.jpg';
        Storage::disk('public')->put($oldPath, 'old proof');

        $transaction = $user->savingsTransactions()->create([
            'amount' => 150000,
            'transaction_date' => '2027-01-02',
            'bukti_transfer' => $oldPath,
        ]);

        $replaceResponse = $this->actingAs($user)->post(
            '/api/savings-transactions/'.$transaction->id,
            [
                '_method' => 'PUT',
                'amount' => 175000,
                'transaction_date' => '2027-01-03',
                'bukti_transfer' => UploadedFile::fake()->image('replacement.png'),
            ]
        );

        $replaceResponse->assertOk();
        $transaction->refresh();
        $replacementPath = $transaction->bukti_transfer;

        $this->assertNotSame($oldPath, $replacementPath);
        Storage::disk('public')->assertMissing($oldPath);
        Storage::disk('public')->assertExists($replacementPath);

        $removeResponse = $this->actingAs($user)->post(
            '/api/savings-transactions/'.$transaction->id,
            [
                '_method' => 'PUT',
                'amount' => 175000,
                'transaction_date' => '2027-01-03',
                'hapus_bukti_transfer' => '1',
            ]
        );

        $removeResponse->assertOk();
        $transaction->refresh();

        $this->assertNull($transaction->bukti_transfer);
        Storage::disk('public')->assertMissing($replacementPath);
    }

    public function test_deleting_a_transaction_removes_its_proof(): void
    {
        $user = User::factory()->create();
        $proofPath = 'bukti-transfer/deleted-proof.jpg';
        Storage::disk('public')->put($proofPath, 'proof');

        $transaction = $user->savingsTransactions()->create([
            'amount' => 150000,
            'transaction_date' => '2027-01-02',
            'bukti_transfer' => $proofPath,
        ]);

        $this->actingAs($user)
            ->deleteJson('/api/savings-transactions/'.$transaction->id)
            ->assertOk();

        Storage::disk('public')->assertMissing($proofPath);
    }

    public function test_upload_rejects_unsupported_and_oversized_files(): void
    {
        $user = User::factory()->create();
        $url = '/api/savings-transactions';
        $fields = [
            'amount' => 150000,
            'transaction_date' => '2027-01-02',
        ];

        $this->actingAs($user)->post($url, $fields + [
            'bukti_transfer' => UploadedFile::fake()->create('transfer.txt', 10, 'text/plain'),
        ])->assertUnprocessable();

        $this->actingAs($user)->post($url, $fields + [
            'bukti_transfer' => UploadedFile::fake()->create('large.jpg', 5121, 'image/jpeg'),
        ])->assertUnprocessable();

        $this->assertDatabaseCount('savings_transactions', 0);
    }
}
