<?php

namespace App\Http\Requests\Pos;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCheckoutRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', 'distinct', Rule::exists('products', 'id')->where('is_active', true)],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:999'],
            'discount_percent' => ['nullable', 'integer', 'min:0', 'max:100'],
            'payment_method' => ['required', 'string', Rule::in(['cash', 'card', 'qr'])],
            'cash_tendered_cents' => ['nullable', 'integer', 'min:0'],
            'terminal_name' => ['nullable', 'string', 'max:100'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'items.required' => 'Cart is empty.',
            'items.min' => 'Cart is empty.',
            'items.*.product_id.distinct' => 'Duplicate products in cart. Please refresh and try again.',
        ];
    }
}
