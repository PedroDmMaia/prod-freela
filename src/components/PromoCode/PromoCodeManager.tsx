import React, { useState } from 'react';
import { Gift, Copy, Users, DollarSign, Share2, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function PromoCodeManager() {
  const { user } = useAuth();
  const [copiedCode, setCopiedCode] = useState(false);
  const [newUserCode, setNewUserCode] = useState('');
  const [showRedeemForm, setShowRedeemForm] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleRedeemCode = () => {
    if (!newUserCode.trim()) return;
    
    // Simulate code redemption
    alert(`Código ${newUserCode} resgatado! R$ 50 de crédito adicionado.`);
    setNewUserCode('');
    setShowRedeemForm(false);
  };

  // Mock data for referrals
  const referrals = [
    { id: '1', name: 'Ana Silva', date: '2025-01-15', credits: 50, status: 'confirmed' },
    { id: '2', name: 'Pedro Costa', date: '2025-01-10', credits: 50, status: 'confirmed' },
    { id: '3', name: 'Maria Santos', date: '2025-01-05', credits: 50, status: 'pending' },
  ];

  const totalEarned = referrals
    .filter(ref => ref.status === 'confirmed')
    .reduce((sum, ref) => sum + ref.credits, 0);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Programa de Indicação</h1>
        <p className="text-gray-600 mt-1">
          Indique amigos e ganhe R$ 50 de crédito para cada novo usuário
        </p>
      </div>

      {/* Current Credits and Promo Code */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6" />
            </div>
            <div>
              <p className="text-blue-100">Seus Créditos</p>
              <p className="text-2xl font-bold">R$ {user?.credits || 0}</p>
            </div>
          </div>
          <p className="text-blue-100 text-sm">
            Use seus créditos para pagar aulas ou transfira para sua conta
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Gift className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Seu Código de Indicação</p>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-xl font-bold text-gray-900 font-mono">
                  {user?.promoCode}
                </span>
                <button
                  onClick={() => copyToClipboard(user?.promoCode || '')}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                  title="Copiar código"
                >
                  {copiedCode ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4 text-gray-400" />
                  )}
                </button>
              </div>
            </div>
          </div>
          <button
            onClick={() => copyToClipboard(`Venha estudar comigo na EduSchedule! Use meu código ${user?.promoCode} e ganhe R$ 50 de desconto na primeira aula. Link: https://eduschedule.com/ref/${user?.promoCode}`)}
            className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
          >
            <Share2 className="h-4 w-4" />
            <span>Compartilhar Convite</span>
          </button>
        </div>
      </div>

      {/* Referrals History */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Suas Indicações</h3>
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1">
                <Users className="h-4 w-4 text-gray-400" />
                <span className="text-gray-600">{referrals.length} indicações</span>
              </div>
              <div className="flex items-center space-x-1">
                <DollarSign className="h-4 w-4 text-green-600" />
                <span className="text-green-600 font-medium">R$ {totalEarned} ganhos</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6">
          {referrals.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhuma indicação ainda</h3>
              <p className="text-gray-600">
                Compartilhe seu código e comece a ganhar créditos!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {referrals.map(referral => (
                <div key={referral.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                      <Users className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{referral.name}</h4>
                      <p className="text-sm text-gray-600">
                        Indicado em {new Date(referral.date).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        referral.status === 'confirmed' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {referral.status === 'confirmed' ? 'Confirmado' : 'Pendente'}
                      </span>
                      <span className="text-lg font-bold text-green-600">
                        +R$ {referral.credits}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* How it Works */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-6 border border-purple-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Como Funciona</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Share2 className="h-6 w-6 text-purple-600" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2">1. Compartilhe</h4>
            <p className="text-sm text-gray-600">
              Envie seu código de indicação para amigos e familiares
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2">2. Eles se cadastram</h4>
            <p className="text-sm text-gray-600">
              Quando usam seu código, ganham R$ 50 de desconto
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
              <Gift className="h-6 w-6 text-green-600" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2">3. Você ganha</h4>
            <p className="text-sm text-gray-600">
              Recebe R$ 50 de crédito para usar em suas aulas
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}