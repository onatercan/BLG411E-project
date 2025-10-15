import { User } from './entities/user.entity';

// Extend express request type to include user
// So that request.user is typed as User | null
declare module 'express' {
  interface Request {
    user: User | null;
  }
}

export {};
