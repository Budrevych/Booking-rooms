import React, { useState } from "react";
import { useAuthStore } from "../../store/authStore";
import { createBooking } from "../../services/bookings";
import { MeetingRoom, Participant } from "../../lib/types";

interface BookingFormProps {
  room: MeetingRoom;
  onBookingSuccess: () => void;
}

const BookingForm: React.FC<BookingFormProps> = ({
  room,
  onBookingSuccess,
}) => {
  const user = useAuthStore((state) => state.user);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [participantEmail, setParticipantEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddParticipant = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      participantEmail &&
      !participants.some((p) => p.email === participantEmail)
    ) {
      setParticipants([
        ...participants,
        { email: participantEmail, role: "User" },
      ]);
      setParticipantEmail("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError("You must be logged in to create a booking.");
      return;
    }
    setIsSubmitting(true);
    setError(null);

    const bookingParticipants: Participant[] = [
      ...participants,
      { email: user.email!, role: "Admin" },
    ];

    try {
      await createBooking(
        room.id,
        room.name,
        startTime,
        endTime,
        title,
        description,
        user.uid,
        user.email!,
        bookingParticipants
      );

      setTitle("");
      setDescription("");
      setStartTime("");
      setEndTime("");
      setParticipants([]);
      alert("Booking created successfully!");
      onBookingSuccess();
    } catch (err: any) {
      setError(err.message || "Failed to create booking.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-gray-700"
        >
          Заголовок зустрічі
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="text-gray-600 mt-1 block w-full p-2 border rounded-md"
        />
      </div>
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700"
        >
          Опис
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="text-gray-600 mt-1 block w-full p-2 border rounded-md"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="startTime"
            className="block text-sm font-medium text-gray-700"
          >
            Час початку
          </label>
          <input
            id="startTime"
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
            className="text-gray-600 mt-1 block w-full p-2 border rounded-md"
          />
        </div>
        <div>
          <label
            htmlFor="endTime"
            className="block text-sm font-medium text-gray-700"
          >
            Час закінчення
          </label>
          <input
            id="endTime"
            type="datetime-local"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            required
            className="text-gray-600 mt-1 block w-full p-2 border rounded-md"
          />
        </div>
      </div>

      <div className="border p-4 rounded-md">
        <h3 className="text-lg text-gray-500 font-semibold mb-2">Учасники</h3>
        <div className="flex space-x-2">
          <input
            type="email"
            placeholder="Email учасника"
            value={participantEmail}
            onChange={(e) => setParticipantEmail(e.target.value)}
            className="flex-grow text-gray-500 p-2 border rounded-md"
          />
          <button
            type="button"
            onClick={handleAddParticipant}
            className="bg-gray-400 text-white px-4 py-2 rounded-md hover:bg-gray-500"
          >
            Додати
          </button>
        </div>
        <ul className="mt-2 space-y-1">
          {participants.map((p, index) => (
            <li key={index} className="text-sm text-gray-600">
              {p.email} ({p.role})
            </li>
          ))}
        </ul>
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}
      <button
        type="submit"
        className="w-full bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-indigo-400"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Бронювання..." : "Забронювати кімнату"}
      </button>
    </form>
  );
};

export default BookingForm;
