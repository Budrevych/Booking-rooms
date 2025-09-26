import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useAuthStore } from "../store/authStore";
import { MeetingRoom } from "../lib/types";
import {
  getAllRooms,
  createRoom,
  updateRoom,
  deleteRoom,
} from "../services/rooms";
import RoomForm from "../components/forms/RoomForm";
import Link from "next/link";

const RoomsPage: React.FC = () => {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const loadingAuth = useAuthStore((state) => state.loading);

  const [rooms, setRooms] = useState<MeetingRoom[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingRoom, setEditingRoom] = useState<MeetingRoom | null>(null);

  useEffect(() => {
    if (!loadingAuth && !user) {
      router.push("/login");
    }
  }, [loadingAuth, user, router]);

  const fetchRooms = async () => {
    try {
      setLoadingRooms(true);
      const data = await getAllRooms();
      setRooms(data);
    } catch (error) {
      console.error("Failed to fetch rooms:", error);
      alert("Error loading rooms.");
    } finally {
      setLoadingRooms(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchRooms();
    }
  }, [user]);

  const handleCreateRoom = async (name: string, description: string) => {
    if (!user) return;
    setIsSubmitting(true);
    try {
      await createRoom(name, description, user.uid);
      await fetchRooms();
    } catch (error) {
      console.error("Failed to create room:", error);
      alert("Error creating room.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateRoom = async (name: string, description: string) => {
    if (!editingRoom) return;
    setIsSubmitting(true);
    try {
      await updateRoom(editingRoom.id, { name, description });
      setEditingRoom(null);
      await fetchRooms();
    } catch (error) {
      console.error("Failed to update room:", error);
      alert("Error updating room.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (!window.confirm("Are you sure you want to delete this room?")) return;
    try {
      await deleteRoom(roomId);
      await fetchRooms();
    } catch (error) {
      console.error("Failed to delete room:", error);
      alert("Error deleting room.");
    }
  };

  if (loadingAuth || !user) {
    return null;
  }

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-extrabold text-indigo-800">Meeting Rooms</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <RoomForm
            initialData={editingRoom || undefined}
            onSubmit={editingRoom ? handleUpdateRoom : handleCreateRoom}
            isSubmitting={isSubmitting}
            onCancel={() => setEditingRoom(null)}
          />
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-2xl font-semibold mb-4 text-indigo-700">
            Available Rooms ({rooms.length})
          </h2>
          {loadingRooms ? (
            <p>Loading rooms...</p>
          ) : (
            <div className="space-y-4">
              {rooms.map((room) => (
                <div
                  key={room.id}
                  className="bg-white p-4 rounded-lg shadow flex justify-between items-center transition duration-150 hover:shadow-lg"
                >
                  <div className="flex-1">
                    <Link
                      href={`/rooms/${room.id}`}
                      className="text-xl font-bold text-gray-800 hover:text-indigo-600 transition"
                    >
                      {room.name}
                    </Link>
                    <p className="text-gray-500 text-sm">{room.description}</p>
                  </div>
                  <div className="space-x-2">
                    <button
                      onClick={() => setEditingRoom(room)}
                      className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteRoom(room.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoomsPage;
