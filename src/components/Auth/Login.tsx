import React, { useState } from 'react';
import { GraduationCap, Eye, EyeOff, UserPlus, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function Login() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [subjects, setSubjects] = useState<string[]>([]);
  const [hourlyRate, setHourlyRate] = useState(0);
  const [education, setEducation] = useState('');
  const [bio, setBio] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showEmailConfirmation, setShowEmailConfirmation] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [pixKey, setPixKey] = useState('');
  const { login, register, getAppSettings } = useAuth();
  
  const appSettings = getAppSettings();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      if (isRegistering) {
        const userData = {
          name,
          email,
          role,
          subjects: role === 'teacher' ? subjects : undefined,
          hourlyRate: role === 'teacher' ? hourlyRate : undefined,
          education: role === 'teacher' ? education : undefined,
          bio: role === 'teacher' ? bio : undefined,
          videoUrl: role === 'teacher' ? videoUrl : undefined,
          pixKey: role === 'teacher' ? pixKey : undefined
        };
        
        const registerSuccess = await register(userData);
        if (registerSuccess) {
          if (role === 'teacher') {
            setSuccess('Cadastro realizado! Aguarde a aprovação do administrador para acessar o sistema.');
            setIsRegistering(false);
          } else {
            setShowEmailConfirmation(true);
            setSuccess('Cadastro realizado! Verifique seu email para confirmar a conta.');
          }
        } else {
          setError('Erro ao realizar cadastro');
        }
      } else {
        const loginSuccess = await login(email, password);
        if (!loginSuccess) {
          setError('Email ou senha incorretos ou conta não aprovada');
        }
      }
    } catch (err) {
      setError(isRegistering ? 'Erro ao realizar cadastro' : 'Erro ao fazer login');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = () => {
    // Simulate Google OAuth
    setSuccess('Redirecionando para autenticação com Google...');
    setTimeout(() => {
      setSuccess('Cadastro realizado com Google! Bem-vindo!');
    }, 2000);
  };

  const demoAccounts = [
    { role: 'Administrador', email: 'admin@escola.com', password: '123456' },
    { role: 'Professor', email: 'maria@escola.com', password: '123456' },
    { role: 'Aluno', email: 'joao@email.com', password: '123456' },
  ];

  const availableSubjects = ['Matemática', 'Física', 'Química', 'Biologia', 'Português', 'Literatura', 'História', 'Geografia', 'Inglês'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{appSettings.appName}</h1>
          <p className="text-gray-600 mt-2">{appSettings.appDescription}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {isRegistering && (
            <>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Nome completo
                </label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Seu nome completo"
                  required
                />
              </div>

              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de conta
                </label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'student' | 'teacher')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="student">Aluno</option>
                  <option value="teacher">Professor</option>
                </select>
              </div>

              {role === 'teacher' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Disciplinas que ensina
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {availableSubjects.map(subject => (
                        <label key={subject} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={subjects.includes(subject)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSubjects([...subjects, subject]);
                              } else {
                                setSubjects(subjects.filter(s => s !== subject));
                              }
                            }}
                          />
                          <span className="text-sm">{subject}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="hourlyRate" className="block text-sm font-medium text-gray-700 mb-2">
                      Valor por hora (R$)
                    </label>
                    <input
                      type="number"
                      id="hourlyRate"
                      value={70}
                      readOnly
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                      title="Valor fixo definido pela administração"
                    />
                    <p className="text-xs text-gray-500 mt-1">Valor padrão: R$ 70/hora</p>
                  </div>

                  <div>
                    <label htmlFor="pixKey" className="block text-sm font-medium text-gray-700 mb-2">
                      Chave PIX
                    </label>
                    <input
                      type="text"
                      id="pixKey"
                      value={pixKey}
                      onChange={(e) => setPixKey(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: seu@email.com ou CPF ou telefone"
                    />
                  </div>

                  <div>
                    <label htmlFor="education" className="block text-sm font-medium text-gray-700 mb-2">
                      Formação
                    </label>
                    <input
                      type="text"
                      id="education"
                      value={education}
                      onChange={(e) => setEducation(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Ex: Mestrado em Matemática - USP"
                    />
                  </div>

                  <div>
                    <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
                      Biografia
                    </label>
                    <textarea
                      id="bio"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Conte um pouco sobre sua experiência..."
                      rows={3}
                    />
                  </div>

                  <div>
                    <label htmlFor="videoUrl" className="block text-sm font-medium text-gray-700 mb-2">
                      Vídeo de Apresentação (opcional)
                    </label>
                    <input
                      type="url"
                      id="videoUrl"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="https://youtube.com/watch?v=..."
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Adicione um vídeo curto mostrando sua didática (YouTube, Vimeo, etc.)
                    </p>
                  </div>
                </>
              )}
            </>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="seu@email.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Senha
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {success && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-600">{success}</p>
            </div>
          )}

          {isRegistering && !showEmailConfirmation && (
            <div className="space-y-3">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">ou</span>
                </div>
              </div>
              
              <button
                type="button"
                onClick={handleGoogleSignUp}
                className="w-full flex items-center justify-center space-x-2 bg-white border border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span>Cadastrar com Google</span>
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (isRegistering ? 'Cadastrando...' : 'Entrando...') : (isRegistering ? 'Cadastrar' : 'Entrar')}
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError('');
                setSuccess('');
                setShowEmailConfirmation(false);
                setVideoUrl('');
                setPixKey('');
              }}
              className="flex items-center justify-center space-x-2 w-full text-blue-600 hover:text-blue-800 font-medium transition-colors"
            >
              <UserPlus className="h-4 w-4" />
              <span>{isRegistering ? 'Já tem conta? Fazer login' : 'Não tem conta? Cadastre-se'}</span>
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <div className="flex space-x-4 text-xs text-gray-500">
            <button className="hover:text-gray-700">Política de Privacidade</button>
            <span>•</span>
            <button className="hover:text-gray-700">Termos de Uso</button>
            <span>•</span>
            <button className="hover:text-gray-700">Suporte</button>
          </div>
        </div>

        {showEmailConfirmation && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <Mail className="h-5 w-5 text-blue-600" />
              <h3 className="font-medium text-blue-900">Confirme seu email</h3>
            </div>
            <p className="text-sm text-blue-700 mt-2">
              Enviamos um link de confirmação para <strong>{email}</strong>. 
              Clique no link para ativar sua conta.
            </p>
            <button
              onClick={() => {
                setShowEmailConfirmation(false);
                setIsRegistering(false);
              }}
              className="mt-3 text-sm text-blue-600 hover:text-blue-800 underline"
            >
              Voltar ao login
            </button>
          </div>
        )}

        {!isRegistering && (
          <div className="mt-8">
            <h3 className="text-sm font-medium text-gray-700 mb-3">Contas de demonstração:</h3>
            <div className="space-y-2">
              {demoAccounts.map((account, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setEmail(account.email);
                    setPassword(account.password);
                  }}
                  className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-900">{account.role}</span>
                    <span className="text-xs text-gray-600">{account.email}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}