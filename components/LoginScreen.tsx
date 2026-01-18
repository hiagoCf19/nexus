import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, Layout, Boxes } from 'lucide-react';
import { Button, Input } from './UIComponents';
import { APP_NAME } from '../constants';
import { useLogin } from '../hooks/useAuth';
import { useAuth } from '../context/AuthContext';

export const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  
  const navigate = useNavigate();
  const { login: setAuthUser } = useAuth();
  
  // Hook usage
  const { mutate: login, isPending, error: apiError } = useLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Basic UI Validation
    if (!email || !password) {
      setFormError('Por favor, preencha todos os campos');
      return;
    }
    
    // Call Service through Hook
    login({ email }, {
      onSuccess: (user) => {
        setAuthUser(user);
        navigate('/projects');
      }
    });
  };

  const displayError = formError || (apiError instanceof Error ? apiError.message : apiError ? "Ocorreu um erro inesperado" : "");

  return (
    <div className="min-h-screen w-full flex bg-slate-950 text-slate-200">
      {/* Left Side - Visual & Branding */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden flex-col justify-between p-12 text-white">
        
        {/* Deep Purple Background with gradients */}
        <div className="absolute inset-0 z-0 bg-brand-900">
           <div className="absolute inset-0 bg-gradient-to-b from-brand-900/50 to-slate-950"></div>
           <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-brand-700/40 via-slate-950/80 to-slate-950"></div>
        </div>

        {/* Animated Neon Blobs */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[30rem] h-[30rem] bg-brand-600 rounded-full blur-[100px] opacity-40 animate-pulse-slow"></div>
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[25rem] h-[25rem] bg-purple-600 rounded-full blur-[80px] opacity-30 animate-blob"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-800 rounded-full blur-[120px] opacity-20"></div>
          
          <svg className="absolute inset-0 w-full h-full opacity-[0.05]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M0 40L40 0H20L0 20M40 40V20L20 40" stroke="currentColor" strokeWidth="1" fill="none"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-pattern)" />
          </svg>
        </div>

        {/* Content */}
        <div className="relative z-10">
          <div className="flex items-center space-x-3">
            <div className="bg-white/10 p-2.5 rounded-xl border border-white/10 backdrop-blur-md shadow-lg shadow-brand-500/10">
              <Boxes className="w-8 h-8 text-brand-300" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">{APP_NAME}</span>
          </div>
        </div>

        <div className="relative z-10 max-w-lg mt-12">
          <h1 className="text-5xl font-bold leading-tight mb-6 tracking-tight">
            Gerencie projetos na <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 to-purple-200 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]">velocidade do pensamento</span>.
          </h1>
          <p className="text-slate-400 text-lg mb-8 leading-relaxed font-light">
            Colabore, planeje e execute com insights baseados em IA. 
            Junte-se a milhares de equipes entregando mais rápido com o Nexus.
          </p>
          
          <div className="space-y-5">
            <div className="flex items-center space-x-4 text-slate-300 group">
              <div className="p-1 rounded-full bg-brand-500/20 group-hover:bg-brand-500/30 transition-colors">
                <CheckCircle2 className="w-5 h-5 text-brand-400" />
              </div>
              <span className="group-hover:text-white transition-colors">Priorização de tarefas com IA</span>
            </div>
            <div className="flex items-center space-x-4 text-slate-300 group">
              <div className="p-1 rounded-full bg-brand-500/20 group-hover:bg-brand-500/30 transition-colors">
                <CheckCircle2 className="w-5 h-5 text-brand-400" />
              </div>
              <span className="group-hover:text-white transition-colors">Colaboração em tempo real</span>
            </div>
            <div className="flex items-center space-x-4 text-slate-300 group">
              <div className="p-1 rounded-full bg-brand-500/20 group-hover:bg-brand-500/30 transition-colors">
                <CheckCircle2 className="w-5 h-5 text-brand-400" />
              </div>
              <span className="group-hover:text-white transition-colors">Relatórios de sprint automatizados</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-slate-500 mt-12">
          © 2024 Nexus Inc. Todos os direitos reservados.
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-950 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none lg:hidden">
            <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-brand-600 rounded-full blur-[80px] opacity-20"></div>
        </div>

        <div className="w-full max-w-md space-y-8 bg-slate-900/50 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-slate-800 relative z-10">
          
          {/* Mobile Logo Header */}
          <div className="lg:hidden flex flex-col items-center space-y-2 mb-8">
             <div className="bg-brand-600/20 p-2.5 rounded-xl border border-brand-500/30">
              <Layout className="w-8 h-8 text-brand-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">{APP_NAME}</h2>
          </div>

          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold text-white tracking-tight">Bem-vindo</h2>
            <p className="mt-2 text-slate-400">
              Por favor, insira seus dados para entrar.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="E-mail"
              type="email"
              placeholder="nome@empresa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="w-5 h-5" />}
              autoComplete="email"
              required
            />

            <div>
              <Input
                label="Senha"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<Lock className="w-5 h-5" />}
                required
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-400 hover:text-white focus:outline-none transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                }
              />
              <div className="flex justify-end mt-2">
                <a href="#" className="text-sm font-medium text-brand-400 hover:text-brand-300 hover:underline transition-colors">
                  Esqueceu a senha?
                </a>
              </div>
            </div>

            {displayError && (
              <div className="p-3 bg-red-950/30 border border-red-500/50 rounded-xl flex items-center space-x-2 text-red-400 text-sm animate-pulse">
                 <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <circle cx="12" cy="12" r="10" strokeWidth="2"></circle>
                   <line x1="12" y1="8" x2="12" y2="12" strokeWidth="2"></line>
                   <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2"></line>
                 </svg>
                 <span>{displayError}</span>
              </div>
            )}

            <Button
              type="submit"
              className="w-full text-base"
              isLoading={isPending}
            >
              Entrar <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-slate-900/50 text-slate-500 backdrop-blur-xl">Ou continue com</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline" type="button" className="w-full">
              <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google
            </Button>
             <Button variant="outline" type="button" className="w-full">
              <svg className="h-5 w-5 mr-2 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-1.016-.011-1.845-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.597 1.028 2.688 0 3.848-2.339 4.687-4.566 4.935.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12c0-5.523-4.477-10-10-10z" />
              </svg>
              GitHub
            </Button>
          </div>

          <p className="text-center text-sm text-slate-500">
            Não tem uma conta?{' '}
            <a href="#" className="font-semibold text-brand-400 hover:text-brand-300 hover:underline transition-colors">
              Crie uma conta gratuita
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};