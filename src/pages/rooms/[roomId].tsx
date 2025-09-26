import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { getRoomById } from "../../services/rooms";
import { getBookingsForRoom } from "../../services/bookings";
import { MeetingRoom, Booking } from "../../lib/types";
import BookingForm from "../../components/forms/BookingForm";

const RoomDetailsPage: React.FC = () => {
  const router = useRouter();
  const { roomId } = router.query;
  const [room, setRoom] = useState<MeetingRoom | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRoomData = async (id: string) => {
    try {
      const fetchedRoom = await getRoomById(id);
      if (fetchedRoom) {
        setRoom(fetchedRoom);
        const fetchedBookings = await getBookingsForRoom(id);
        setBookings(fetchedBookings);
      } else {
        router.push("/rooms");
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (roomId && typeof roomId === "string") {
      fetchRoomData(roomId);
    }
  }, [roomId]);

  if (loading)
    return (
      <div className="text-center py-10">Завантаження деталей кімнати...</div>
    );
  if (!room)
    return (
      <div className="text-center py-10 text-red-500">Кімната не знайдена.</div>
    );

  const handleBookingSuccess = () => {
    if (typeof roomId === "string") {
      fetchRoomData(roomId);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-indigo-800">{room.name}</h1>
      <p className="text-gray-600">{room.description}</p>

      <section className="mt-8 p-6 bg-white rounded-lg shadow-xl">
        <h2 className="text-2xl text-black font-semibold mb-4 border-b pb-2">
          Забронювати
        </h2>
        <BookingForm room={room} onBookingSuccess={handleBookingSuccess} />
      </section>

      <section className="mt-8 p-6 bg-white rounded-lg shadow-xl">
        <h2 className="text-2xl text-gray-500 font-semibold mb-4 border-b pb-2">
          Майбутні бронювання
        </h2>
        {bookings.length === 0 ? (
          <p className="text-gray-500">
            Поки немає бронювань для цієї кімнати.
          </p>
        ) : (
          <ul className="space-y-4">
            {bookings.map((booking) => (
              <li key={booking.id} className="p-4 border rounded-lg shadow-sm">
                <h3 className="text-lg font-bold">{booking.title}</h3>
                <p className="text-sm text-gray-600">{booking.description}</p>
                <p className="text-xs text-gray-500 mt-2">
                  Час: {new Date(booking.startTime).toLocaleString()} -{" "}
                  {new Date(booking.endTime).toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">
                  Організатор: {booking.hostEmail}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default RoomDetailsPage;
