export interface AuthUser {
  uid: string;
  email: string;
  name: string;
}

export interface UserData {
  name: string;
  email: string;
  createdAt: string;
}

export interface MeetingRoom {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  createdAt: any;
}

export interface Booking {
  id: string;
  roomId: string;
  roomName: string;
  startTime: string;
  endTime: string;
  title: string;
  description: string;
  hostId: string;
  hostEmail: string;
  participants: Participant[];
  createdAt: any;
}

export type ParticipantRole = "Admin" | "User";

export interface Participant {
  email: string;
  role: ParticipantRole;
}
