import { db } from "../lib/firebase";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  getDoc,
  deleteDoc,
} from "firebase/firestore";
import { MeetingRoom } from "../lib/types";

const roomsCollectionReference = collection(db, "rooms");

export async function createRoom(
  name: string,
  description: string,
  ownerId: string
): Promise<MeetingRoom> {
  const newRoomData = {
    name,
    description,
    ownerId,
    createdAt: new Date().toISOString(),
  };
  const documentReference = await addDoc(roomsCollectionReference, newRoomData);
  return { id: documentReference.id, ...newRoomData } as MeetingRoom;
}

export async function getAllRooms(): Promise<MeetingRoom[]> {
  const snapshot = await getDocs(roomsCollectionReference);
  return snapshot.docs.map((documentSnapshot) => ({
    id: documentSnapshot.id,
    ...documentSnapshot.data(),
  })) as MeetingRoom[];
}

export async function getRoomById(roomId: string): Promise<MeetingRoom | null> {
  const documentReference = doc(db, "rooms", roomId);
  const documentSnapshot = await getDoc(documentReference);

  if (documentSnapshot.exists()) {
    return {
      id: documentSnapshot.id,
      ...documentSnapshot.data(),
    } as MeetingRoom;
  }
  return null;
}

export async function updateRoom(
  roomId: string,
  data: Partial<MeetingRoom>
): Promise<void> {
  const documentReference = doc(db, "rooms", roomId);
  await updateDoc(documentReference, data);
}

export async function deleteRoom(roomId: string): Promise<void> {
  const documentReference = doc(db, "rooms", roomId);
  await deleteDoc(documentReference);
}
