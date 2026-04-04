
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface User {
  id: string;
  name: string;
  mobile: string;
  aadhaar: string;
  faceEncoding?: string;
  isVerified: boolean;
  hasVoted: boolean;
}

export interface Vote {
  id: string;
  userId: string;
  party: string;
  timestamp: string;
}

interface VotingStore {
  users: User[];
  votes: Vote[];
  addUser: (user: Omit<User, 'id' | 'isVerified' | 'hasVoted'>) => void;
  updateUserFace: (aadhaar: string, encoding: string) => void;
  markAsVoted: (aadhaar: string) => void;
  castVote: (userId: string, party: string) => void;
  getUserByAadhaar: (aadhaar: string) => User | undefined;
  getUserById: (id: string) => User | undefined;
}

export const useVotingStore = create<VotingStore>()(
  persist(
    (set, get) => ({
      users: [],
      votes: [],
      addUser: (userData) => {
        const newUser: User = {
          ...userData,
          id: Math.random().toString(36).substring(7),
          isVerified: true,
          hasVoted: false,
        };
        set((state) => ({ users: [...state.users, newUser] }));
      },
      updateUserFace: (aadhaar, encoding) => {
        set((state) => ({
          users: state.users.map((u) =>
            u.aadhaar === aadhaar ? { ...u, faceEncoding: encoding } : u
          ),
        }));
      },
      markAsVoted: (aadhaar) => {
        set((state) => ({
          users: state.users.map((u) =>
            u.aadhaar === aadhaar ? { ...u, hasVoted: true } : u
          ),
        }));
      },
      castVote: (userId, party) => {
        const newVote: Vote = {
          id: Math.random().toString(36).substring(7),
          userId,
          party,
          timestamp: new Date().toISOString(),
        };
        set((state) => ({ votes: [...state.votes, newVote] }));
      },
      getUserByAadhaar: (aadhaar) => {
        return get().users.find((u) => u.aadhaar === aadhaar);
      },
      getUserById: (id) => {
        return get().users.find((u) => u.id === id);
      },
    }),
    {
      name: 'secure-vote-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
