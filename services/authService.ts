import { User } from '../types';

// Mock API delay helper
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export interface LoginCredentials {
  email: string;
}

export const authService = {
  login: async (credentials: LoginCredentials): Promise<User> => {
    // Simulate network latency
    await delay(1500);

    // Simulate basic validation server-side
    if (!credentials.email.includes('@')) {
      throw new Error("Formato de e-mail inválido");
    }

    if (credentials.email === 'error@nexus.pm') {
        throw new Error("Erro simulado do servidor para teste");
    }

    // Return mock user
    return {
      id: '1',
      email: credentials.email,
      name: 'Alex Builder',
    };
  }
};