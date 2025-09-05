import React from 'react';
import { FileText, ArrowLeft } from 'lucide-react';

interface TermsOfServiceProps {
  onBack: () => void;
}

export function TermsOfService({ onBack }: TermsOfServiceProps) {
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
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Termos de Uso</h1>
              <p className="text-gray-600">Última atualização: Janeiro de 2025</p>
            </div>
          </div>

          <div className="prose max-w-none">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">1. Aceitação dos Termos</h2>
            <p className="text-gray-700 mb-6">
              Ao acessar e usar nossa plataforma, você concorda em cumprir estes termos de uso. 
              Se você não concordar com qualquer parte destes termos, não deve usar nossos serviços.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mb-4">2. Descrição do Serviço</h2>
            <p className="text-gray-700 mb-6">
              Nossa plataforma conecta alunos e professores para aulas particulares online e presenciais. 
              Facilitamos agendamentos, comunicação e pagamentos entre as partes.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mb-4">3. Responsabilidades do Usuário</h2>
            <p className="text-gray-700 mb-4">Ao usar nossa plataforma, você concorda em:</p>
            <ul className="list-disc pl-6 mb-6 text-gray-700">
              <li>Fornecer informações precisas e atualizadas</li>
              <li>Manter a confidencialidade de sua conta</li>
              <li>Usar a plataforma de forma respeitosa e legal</li>
              <li>Não compartilhar conteúdo inadequado ou ofensivo</li>
              <li>Respeitar os direitos de propriedade intelectual</li>
            </ul>

            <h2 className="text-xl font-semibold text-gray-900 mb-4">4. Pagamentos e Cancelamentos</h2>
            <p className="text-gray-700 mb-4">
              Os pagamentos são processados através de provedores terceirizados seguros. 
              Políticas de cancelamento:
            </p>
            <ul className="list-disc pl-6 mb-6 text-gray-700">
              <li>Cancelamentos com mais de 24h de antecedência: reembolso total</li>
              <li>Cancelamentos com menos de 24h: sem reembolso</li>
              <li>Cancelamentos por motivos de força maior serão analisados individualmente</li>
            </ul>

            <h2 className="text-xl font-semibold text-gray-900 mb-4">5. Limitação de Responsabilidade</h2>
            <p className="text-gray-700 mb-6">
              Nossa plataforma atua como intermediária. Não somos responsáveis pela qualidade 
              das aulas ou por disputas entre usuários. Cada usuário é responsável por suas 
              próprias ações e interações.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mb-4">6. Modificações dos Termos</h2>
            <p className="text-gray-700 mb-6">
              Reservamos o direito de modificar estes termos a qualquer momento. 
              Notificaremos os usuários sobre mudanças significativas por email ou 
              através da plataforma.
            </p>

            <h2 className="text-xl font-semibold text-gray-900 mb-4">7. Contato</h2>
            <p className="text-gray-700">
              Para questões sobre estes termos, entre em contato conosco em: 
              <a href="mailto:suporte@eduschedule.com" className="text-blue-600 hover:text-blue-800">
                suporte@eduschedule.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}