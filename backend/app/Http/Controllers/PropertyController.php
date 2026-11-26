<?php

namespace App\Http\Controllers;

use App\Models\Property;
use Illuminate\Http\Request;

class PropertyController extends Controller
{
    // عرض العقارات المقبولة للعموم (مع فلترة اختيارية بالمدينة أو النوع)
    public function index(Request $request)
    {
        $query = Property::with('owner:id,name,phone')
            ->where('status', 'approved');

        if ($request->filled('city')) {
            $query->where('city', 'like', '%' . $request->city . '%');
        }

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        return response()->json($query->latest()->get());
    }

    // عرض تفاصيل عقار واحد
    public function show($id)
    {
        $property = Property::with('owner:id,name,phone')->findOrFail($id);

        return response()->json($property);
    }

    // إضافة عقار جديد (خاص بـ owner أو admin)
    public function store(Request $request)
    {
        $user = $request->user();

        if (! in_array($user->role, ['owner', 'admin'])) {
            return response()->json([
                'message' => 'Seuls les propriétaires peuvent ajouter un bien.',
            ], 403);
        }

        $validated = $request->validate([
            'title'           => 'required|string|max:255',
            'description'     => 'required|string',
            'city'            => 'required|string|max:100',
            'address'         => 'required|string|max:255',
            'type'            => 'required|in:appartement,villa,riad,studio,maison',
            'price_per_night' => 'required|numeric|min:1',
            'bedrooms'        => 'required|integer|min:1',
            'bathrooms'       => 'required|integer|min:1',
            'max_guests'      => 'required|integer|min:1',
            'image'           => 'nullable|string',
        ]);

        $property = Property::create([
            ...$validated,
            'owner_id' => $user->id,
            'status'   => $user->role === 'admin' ? 'approved' : 'pending',
        ]);

        return response()->json([
            'message'  => 'Bien ajouté avec succès',
            'property' => $property,
        ], 201);
    }

    // عقارات المالك الحالي (Owner)
    public function myProperties(Request $request)
    {
        $properties = Property::where('owner_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($properties);
    }

    // تعديل عقار (صاحب العقار أو admin فقط)
    public function update(Request $request, $id)
    {
        $property = Property::findOrFail($id);
        $user = $request->user();

        if ($user->role !== 'admin' && $property->owner_id !== $user->id) {
            return response()->json([
                'message' => 'Action non autorisée.',
            ], 403);
        }

        $validated = $request->validate([
            'title'           => 'sometimes|string|max:255',
            'description'     => 'sometimes|string',
            'city'            => 'sometimes|string|max:100',
            'address'         => 'sometimes|string|max:255',
            'type'            => 'sometimes|in:appartement,villa,riad,studio,maison',
            'price_per_night' => 'sometimes|numeric|min:1',
            'bedrooms'        => 'sometimes|integer|min:1',
            'bathrooms'       => 'sometimes|integer|min:1',
            'max_guests'      => 'sometimes|integer|min:1',
            'image'           => 'nullable|string',
        ]);

        $property->update($validated);

        return response()->json([
            'message'  => 'Bien mis à jour',
            'property' => $property,
        ]);
    }

    // حذف عقار (صاحب العقار أو admin فقط)
    public function destroy(Request $request, $id)
    {
        $property = Property::findOrFail($id);
        $user = $request->user();

        if ($user->role !== 'admin' && $property->owner_id !== $user->id) {
            return response()->json([
                'message' => 'Action non autorisée.',
            ], 403);
        }

        $property->delete();

        return response()->json([
            'message' => 'Bien supprimé avec succès',
        ]);
    }

    // خاص بـ Admin: عرض كل العقارات وتغيير حالتها (approved / rejected)
    public function adminIndex(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Accès réservé à l’admin.'], 403);
        }

        return response()->json(
            Property::with('owner:id,name,email')->latest()->get()
        );
    }

    public function updateStatus(Request $request, $id)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Accès réservé à l’admin.'], 403);
        }

        $request->validate([
            'status' => 'required|in:pending,approved,rejected',
        ]);

        $property = Property::findOrFail($id);
        $property->update(['status' => $request->status]);

        return response()->json([
            'message'  => 'Statut mis à jour',
            'property' => $property,
        ]);
    }
}