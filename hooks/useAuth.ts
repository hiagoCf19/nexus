import { useMutation } from '@tanstack/react-query';
import { authService, LoginCredentials } from '../services/authService';

export const useLogin = () => {
  return useMutation({
    mutationFn: (credentials: LoginCredentials) => authService.login(credentials),
  });
};