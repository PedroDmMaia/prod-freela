import React from 'react';
import { Shield, ArrowLeft } from 'lucide-react';

interface PrivacyPolicyProps {
  onBack: () => void;
}

export function PrivacyPolicy({ onBack }: PrivacyPolicyProps) {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar</span>
        </button>

        <div className="bg-white rounded-xl shadow-sm p-8">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Shield className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Política de Privacidade</h1>
              <p className="text-gray-600">Última atualização: Janeiro de 2025</p>
            </div>
          </div>

          <div className="prose max-w-none">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">1. Informações que Coletamos</h2>
            <p className="text-gray-700 mb-4">
              Coletamos informações que você nos fornece diretamente, como quando você cria uma conta, 
              agenda uma aula ou entra em contato conosco. Isso inclui:
            </p>
            <ul className="list-disc pl-6 mb-6 text-gray-700">
              <li>Nome, email e informações de contato</li>
              <li>Informações de perfil (foto, biografia, formação)</li>
              <li>Histórico de aulas e comunicações</li>
              <li>Informações de pagamento (processadas por terceiros seguros)</li>
            </ul>

            <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Como Usamos suas Informações</h2>
            <p className="text-gray-700 mb-4">Usamos suas informações para:</p>
            <ul className="list-disc pl-6 mb-6 text-gray-700">
              <li>Fornecer e melhorar nossos serviços</li>
              <li>Facilitar agendamentos e comunicação entre usuários</li>
              <li>Processar pagamentos e transações</li>
              <li>Enviar notificações importantes sobre sua conta</li>
              <li>Garantir a segurança da plataforma</li>
            </ul>

            <h2 className="text-xl font-semibold text-gray-900 mb-4">3. Compartilhamento de Informações</h2>
            <p className="text-gray-700 mb-4">
              Não vendemos suas informações pessoais. Compartilhamos informações apenas quando:
            </p>
            <ul className="list-disc pl-6 mb-6 text-gray-700">
              <li>Necessário para fornecer nossos serviços (ex: conectar alunos e professores)</li>
              <li>Exigido por lei ou processo legal</li>
              <li>Para proteger nossos direitos e segurança</li>
              <li>Com seu consentimento explícito</li>
            </ul>

            <h2 className="text-xl font-semibold text-gray-900 mb-4">4. Segurança dos Dados</h2>
            <p className="text-gray-700 mb-6">
              Implementamos medidas de segurança técnicas e organizacionais para proteger suas 
              informações contra acesso não autorizado, alteração, divulgação ou destruição.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mb-4">5. Seus Direitos</h2>
            <p className="text-gray-700 mb-4">Você tem o direito de:</p>
            <ul className="list-disc pl-6 mb-6 text-gray-700">
              <li>Acessar e atualizar suas informações pessoais</li>
              <li>Solicitar a exclusão de sua conta e dados</li>
              <li>Optar por não receber comunicações de marketing</li>
              <li>Solicitar uma cópia de seus dados</li>
            </ul>

            <h2 className="text-xl font-semibold text-gray-900 mb-4">6. Contato</h2>
            <p className="text-gray-700">
              Para questões sobre esta política de privacidade, entre em contato conosco em: 
              <a href="mailto:privacidade@eduschedule.com" className="text-blue-600 hover:text-blue-800">
                privacidade@eduschedule.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}