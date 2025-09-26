import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import { useAuthStore } from "../store/authStore";
import { MeetingRoom } from "../lib/types";
import {
  getAllRooms,
  createRoom,
  updateRoom,
  deleteRoom,
} from "../services/rooms";

interface RoomFormInputs {
  name: string;
  description: string;
}

interface RoomManagement {
  rooms: MeetingRoom[];
  loadingRooms: boolean;
  isSubmitting: boolean;
  editingRoom: MeetingRoom | null;
  setEditingRoom: (room: MeetingRoom | null) => void;
  handleCreateOrUpdateRoom: (data: RoomFormInputs) => Promise<void>;
  handleDeleteRoom: (roomId: string) => Promise<void>;
}

export const useRoomManagement = (): RoomManagement => {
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

  const fetchRooms = useCallback(async () => {
    if (!user) {
      setLoadingRooms(false);
      return;
    }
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
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchRooms();
    }
  }, [user, fetchRooms]);

  const handleCreateOrUpdateRoom = async ({
    name,
    description,
  }: RoomFormInputs) => {
    if (!user) return;
    setIsSubmitting(true);

    try {
      if (editingRoom) {
        await updateRoom(editingRoom.id, { name, description });
        setEditingRoom(null);
      } else {
        await createRoom(name, description, user.uid);
      }

      await fetchRooms();
    } catch (error) {
      console.error("Operation failed:", error);
      alert(`Error ${editingRoom ? "updating" : "creating"} room.`);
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

  return {
    rooms,
    loadingRooms,
    isSubmitting,
    editingRoom,
    setEditingRoom,
    handleCreateOrUpdateRoom,
    handleDeleteRoom,
  };
};
