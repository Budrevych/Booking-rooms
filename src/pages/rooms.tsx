import React from "react";
import { useAuthStore } from "../store/authStore";
import { useRoomManagement } from "../hooks/useRoomManagement";
import RoomForm from "../components/forms/RoomForm";
import Link from "next/link";

const RoomsPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const loadingAuth = useAuthStore((state) => state.loading);

  const {
    rooms,
    loadingRooms,
    isSubmitting,
    editingRoom,
    setEditingRoom,
    handleCreateOrUpdateRoom,
    handleDeleteRoom,
  } = useRoomManagement();

  if (loadingAuth || !user) {
    return null;
  }

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-extrabold text-indigo-800">Meeting Rooms</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 h-fit sticky top-4">
          <RoomForm
            initialData={editingRoom || undefined}
            onSubmit={handleCreateOrUpdateRoom}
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
