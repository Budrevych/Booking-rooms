import { db } from "../lib/firebase";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { Booking, Participant } from "../lib/types";

const bookingsCollectionReference = collection(db, "bookings");

export async function checkBookingConflict(
  roomId: string,
  startTime: string,
  endTime: string
): Promise<Booking | null> {
  const newStartTimestamp = Timestamp.fromDate(new Date(startTime));
  const newEndTimestamp = Timestamp.fromDate(new Date(endTime));

  const bookingsQuery = query(
    bookingsCollectionReference,
    where("roomId", "==", roomId),
    where("startTime", "<", newEndTimestamp)
  );

  const querySnapshot = await getDocs(bookingsQuery);

  for (const documentSnapshot of querySnapshot.docs) {
    const existingBookingData = documentSnapshot.data();

    const existingBookingStartMs = existingBookingData.startTime
      .toDate()
      .getTime();
    const existingBookingEndMs = existingBookingData.endTime.toDate().getTime();

    const newStartMs = new Date(startTime).getTime();
    const newEndMs = new Date(endTime).getTime();

    if (
      existingBookingStartMs < newEndMs &&
      newStartMs < existingBookingEndMs
    ) {
      return {
        id: documentSnapshot.id,
        ...existingBookingData,
        startTime: existingBookingData.startTime.toDate().toISOString(),
        endTime: existingBookingData.endTime.toDate().toISOString(),
      } as Booking;
    }
  }

  return null;
}

export async function getBookingsForRoom(roomId: string): Promise<Booking[]> {
  const bookingsQuery = query(
    bookingsCollectionReference,
    where("roomId", "==", roomId)
  );

  const querySnapshot = await getDocs(bookingsQuery);

  const bookings = querySnapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      startTime: data.startTime.toDate().toISOString(),
      endTime: data.endTime.toDate().toISOString(),
    } as Booking;
  });

  bookings.sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  return bookings;
}

export async function createBooking(
  roomId: string,
  roomName: string,
  startTime: string,
  endTime: string,
  title: string,
  description: string,
  hostId: string,
  hostEmail: string,
  participants: Participant[]
): Promise<Booking> {
  const conflictBooking = await checkBookingConflict(
    roomId,
    startTime,
    endTime
  );
  if (conflictBooking) {
    throw new Error(
      `Конфлікт із існуючим бронюванням: ${conflictBooking.title} (з ${new Date(
        conflictBooking.startTime
      ).toLocaleTimeString()} до ${new Date(
        conflictBooking.endTime
      ).toLocaleTimeString()})`
    );
  }

  const newBookingData = {
    roomId,
    roomName,
    title,
    description,
    hostId,
    hostEmail,
    participants,
    startTime: Timestamp.fromDate(new Date(startTime)),
    endTime: Timestamp.fromDate(new Date(endTime)),
    createdAt: new Date().toISOString(),
  };

  const documentReference = await addDoc(
    bookingsCollectionReference,
    newBookingData
  );

  return {
    id: documentReference.id,
    ...newBookingData,
    startTime: startTime,
    endTime: endTime,
  } as Booking;
}
