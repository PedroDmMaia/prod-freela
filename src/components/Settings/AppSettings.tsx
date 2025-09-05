import React, { useState } from 'react';
import { Settings, Save, Edit3, Globe, Zap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function AppSettings() {
  const { getAppSettings, updateAppSettings } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [settings, setSettings] = useState(getAppSettings());

  const handleSave = () => {
    updateAppSettings(settings);
    setIsEditing(false);
  };

  const handleChange = (field: string, value: string) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Configurações do Sistema</h1>
          <p className="text-gray-600 mt-1">Gerencie as configurações gerais da plataforma</p>
        </div>
        
        <button
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          {isEditing ? <Save className="h-4 w-4" /> : <Edit3 className="h-4 w-4" />}
          <span>{isEditing ? 'Salvar' : 'Editar'}</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <Settings className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Informações da Plataforma</h3>
            <p className="text-sm text-gray-600">Configure o nome e descrição da plataforma</p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome da Plataforma
            </label>
            {isEditing ? (
              <input
                type="text"
                value={settings.appName}
                onChange={(e) => handleChange('appName', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Nome da sua plataforma"
              />
            ) : (
              <p className="text-lg font-medium text-gray-900">{settings.appName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descrição
            </label>
            {isEditing ? (
              <input
                type="text"
                value={settings.appDescription}
                onChange={(e) => handleChange('appDescription', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Descrição da plataforma"
              />
            ) : (
              <p className="text-gray-700">{settings.appDescription}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email do Administrador
            </label>
            {isEditing ? (
              <input
                type="email"
                value={settings.adminEmail}
                onChange={(e) => handleChange('adminEmail', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="admin@exemplo.com"
              />
            ) : (
              <p className="text-gray-700">{settings.adminEmail}</p>
            )}
          </div>
        </div>

        {isEditing && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Nota:</strong> As alterações no nome da plataforma serão refletidas na tela de login e em toda a interface.
            </p>
          </div>
        )}
      </div>

      {/* Google Integration */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
            <Globe className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Integração Google</h3>
            <p className="text-sm text-gray-600">Configure a integração com serviços Google</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Status da Integração</h4>
              <p className="text-sm text-gray-600">Google Calendar, Gmail, Drive</p>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                settings.googleIntegration?.enabled 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {settings.googleIntegration?.enabled ? 'Ativo' : 'Inativo'}
              </span>
              <button
                onClick={() => setSettings({
                  ...settings,
                  googleIntegration: {
                    ...settings.googleIntegration,
                    enabled: !settings.googleIntegration?.enabled
                  }
                })}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  settings.googleIntegration?.enabled
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-green-600 text-white hover:bg-green-700'
                }`}
              >
                {settings.googleIntegration?.enabled ? 'Desativar' : 'Ativar'}
              </button>
            </div>
          </div>

          {isEditing && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Client ID do Google
                </label>
                <input
                  type="text"
                  value={settings.googleIntegration?.clientId || ''}
                  onChange={(e) => setSettings({
                    ...settings,
                    googleIntegration: {
                      ...settings.googleIntegration,
                      clientId: e.target.value
                    }
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Seu Google Client ID"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key do Google
                </label>
                <input
                  type="password"
                  value={settings.googleIntegration?.apiKey || ''}
                  onChange={(e) => setSettings({
                    ...settings,
                    googleIntegration: {
                      ...settings.googleIntegration,
                      apiKey: e.target.value
                    }
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Sua Google API Key"
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* N8N Integration */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
            <Zap className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Integração N8N</h3>
            <p className="text-sm text-gray-600">Configure automações com N8N</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900">Status da Integração</h4>
              <p className="text-sm text-gray-600">Automações e webhooks</p>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                settings.n8nIntegration?.enabled 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {settings.n8nIntegration?.enabled ? 'Ativo' : 'Inativo'}
              </span>
              <button
                onClick={() => setSettings({
                  ...settings,
                  n8nIntegration: {
                    ...settings.n8nIntegration,
                    enabled: !settings.n8nIntegration?.enabled
                  }
                })}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  settings.n8nIntegration?.enabled
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-green-600 text-white hover:bg-green-700'
                }`}
              >
                {settings.n8nIntegration?.enabled ? 'Desativar' : 'Ativar'}
              </button>
            </div>
          </div>

          {isEditing && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL do Webhook N8N
                </label>
                <input
                  type="url"
                  value={settings.n8nIntegration?.webhookUrl || ''}
                  onChange={(e) => setSettings({
                    ...settings,
                    n8nIntegration: {
                      ...settings.n8nIntegration,
                      webhookUrl: e.target.value
                    }
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://seu-n8n.com/webhook/..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key do N8N
                </label>
                <input
                  type="password"
                  value={settings.n8nIntegration?.apiKey || ''}
                  onChange={(e) => setSettings({
                    ...settings,
                    n8nIntegration: {
                      ...settings.n8nIntegration,
                      apiKey: e.target.value
                    }
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Sua N8N API Key"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}