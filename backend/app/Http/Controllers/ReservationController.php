<?php

namespace App\Http\Controllers;

use App\Models\Property;
use App\Models\Reservation;
use Carbon\Carbon;
use Illuminate\Http\Request;

class ReservationController extends Controller
{
    // إنشاء حجز جديد من طرف الكليان وحساب الثمن الإجمالي
    public function store(Request $request)
    {
        $validated = $request->validate([
            'property_id' => 'required|exists:properties,id',
            'check_in'    => 'required|date|after_or_equal:today',
            'check_out'   => 'required|date|after:check_in',
        ]);

        $property = Property::findOrFail($validated['property_id']);

        if ($property->status !== 'approved') {
            return response()->json([
                'message' => 'Ce bien n’est pas disponible à la réservation.',
            ], 422);
        }

        if ($property->owner_id === $request->user()->id) {
            return response()->json([
                'message' => 'Vous ne pouvez pas réserver votre propre bien.',
            ], 422);
        }

        // التحقق واش السكن ديجا محجوز في نفس التواريخ
        $alreadyBooked = Reservation::where('property_id', $property->id)
            ->whereIn('status', ['pending', 'confirmed'])
            ->where(function ($query) use ($validated) {
                $query->where('check_in', '<', $validated['check_out'])
                      ->where('check_out', '>', $validated['check_in']);
            })
            ->exists();

        if ($alreadyBooked) {
            return response()->json([
                'message' => 'Ce bien est déjà réservé pour ces dates.',
            ], 409);
        }

        // حساب عدد الليالي والثمن الإجمالي
        $checkIn  = Carbon::parse($validated['check_in']);
        $checkOut = Carbon::parse($validated['check_out']);
        $nights   = $checkIn->diffInDays($checkOut);
        $totalPrice = $nights * $property->price_per_night;

        $reservation = Reservation::create([
            'client_id'   => $request->user()->id,
            'property_id' => $property->id,
            'check_in'    => $validated['check_in'],
            'check_out'   => $validated['check_out'],
            'total_price' => $totalPrice,
            'status'      => 'pending',
        ]);

        return response()->json([
            'message'     => 'Réservation créée avec succès',
            'nights'      => $nights,
            'reservation' => $reservation->load('property'),
        ], 201);
    }

    // حجوزات الكليان الحالي (Client)
    public function myReservations(Request $request)
    {
        $reservations = Reservation::with('property.owner:id,name,phone')
            ->where('client_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($reservations);
    }

    // الحجوزات الواردة على عقارات المالك (Owner)
    public function ownerReservations(Request $request)
    {
        $reservations = Reservation::with(['property', 'client:id,name,email,phone'])
            ->whereHas('property', function ($query) use ($request) {
                $query->where('owner_id', $request->user()->id);
            })
            ->latest()
            ->get();

        return response()->json($reservations);
    }

    // تغيير حالة الحجز (confirmed أو cancelled)
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:confirmed,cancelled',
        ]);

        $reservation = Reservation::with('property')->findOrFail($id);
        $user = $request->user();

        $isOwner = $reservation->property->owner_id === $user->id;
        $isClient = $reservation->client_id === $user->id;
        $isAdmin = $user->role === 'admin';

        // الكليان يقدر غير يلغي الحجز ديالو، أما المالك أو الأدمن يقدرو يأكدو أو يلغيو
        if ($isClient && ! $isOwner && ! $isAdmin) {
            if ($request->status !== 'cancelled') {
                return response()->json(['message' => 'Action non autorisée.'], 403);
            }
        } elseif (! $isOwner && ! $isAdmin) {
            return response()->json(['message' => 'Action non autorisée.'], 403);
        }

        $reservation->update(['status' => $request->status]);

        return response()->json([
            'message'     => 'Statut de réservation mis à jour',
            'reservation' => $reservation,
        ]);
    }
}