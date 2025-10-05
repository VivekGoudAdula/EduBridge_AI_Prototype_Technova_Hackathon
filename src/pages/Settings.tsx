import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, Database, Wifi, User, Globe } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useOffline } from '../contexts/OfflineContext';
import { SUPPORTED_LANGUAGES } from '../lib/languages';

export function Settings() {
  const navigate = useNavigate();
  const { profile, updateProfile, signOut } = useAuth();
  const { cacheSize, lowGraphicsMode, setLowGraphicsMode, clearCache, syncOfflineQueue, isOnline, syncInProgress } = useOffline();
  const [fullName, setFullName] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('en');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setPreferredLanguage(profile.preferred_language);
    }
  }, [profile]);

  const handleSaveProfile = async () => {
    setSaving(true);
    setSaveMessage('');

    try {
      const { error } = await updateProfile({
        full_name: fullName,
        preferred_language: preferredLanguage,
      });

      if (error) throw error;
      setSaveMessage('Profile updated successfully');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      console.error('Error updating profile:', error);
      setSaveMessage('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleClearCache = async () => {
    if (confirm('Are you sure you want to clear all offline cache? This will remove all downloaded lectures.')) {
      await clearCache();
      alert('Cache cleared successfully');
    }
  };

  const handleSync = async () => {
    await syncOfflineQueue();
    alert('Sync completed');
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
              <p className="text-sm text-slate-600">Manage your preferences and offline data</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
          <div className="bg-slate-100 px-6 py-4 border-b border-slate-200 flex items-center gap-3">
            <User className="w-5 h-5 text-slate-600" />
            <h2 className="font-semibold text-slate-900">Profile Settings</h2>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={profile?.email || ''}
                disabled
                className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-slate-50 text-slate-500 cursor-not-allowed"
              />
              <p className="mt-1 text-xs text-slate-500">Email cannot be changed</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Role
              </label>
              <input
                type="text"
                value={profile?.role || ''}
                disabled
                className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-slate-50 text-slate-500 cursor-not-allowed capitalize"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <Globe className="w-4 h-4" />
                Preferred Language
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName} ({lang.name})
                  </option>
                ))}
              </select>
            </div>

            {saveMessage && (
              <div className={`px-4 py-3 rounded-lg text-sm ${
                saveMessage.includes('success')
                  ? 'bg-green-50 border border-green-200 text-green-700'
                  : 'bg-red-50 border border-red-200 text-red-700'
              }`}>
                {saveMessage}
              </div>
            )}

            <button
              onClick={handleSaveProfile}
              disabled={saving}
              className="w-full bg-slate-800 text-white py-3 rounded-lg font-medium hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
          <div className="bg-slate-100 px-6 py-4 border-b border-slate-200 flex items-center gap-3">
            <Wifi className="w-5 h-5 text-slate-600" />
            <h2 className="font-semibold text-slate-900">Offline & Network</h2>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">Connection Status</p>
                <p className="text-sm text-slate-600">
                  {isOnline ? 'Connected to internet' : 'Offline mode active'}
                </p>
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                isOnline
                  ? 'bg-green-100 text-green-700'
                  : 'bg-amber-100 text-amber-700'
              }`}>
                {isOnline ? 'Online' : 'Offline'}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <div className="flex items-center justify-between mb-2">
                <label className="font-medium text-slate-900">
                  Low Graphics Mode
                </label>
                <button
                  onClick={() => setLowGraphicsMode(!lowGraphicsMode)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    lowGraphicsMode ? 'bg-slate-800' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      lowGraphicsMode ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              <p className="text-sm text-slate-600">
                Reduce animations and visual effects for better performance on slow connections
              </p>
            </div>

            {isOnline && (
              <button
                onClick={handleSync}
                disabled={syncInProgress}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Wifi className="w-4 h-4" />
                {syncInProgress ? 'Syncing...' : 'Sync Offline Queue'}
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
          <div className="bg-slate-100 px-6 py-4 border-b border-slate-200 flex items-center gap-3">
            <Database className="w-5 h-5 text-slate-600" />
            <h2 className="font-semibold text-slate-900">Storage Management</h2>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-900">Offline Cache Size</p>
                <p className="text-sm text-slate-600">
                  Downloaded lectures and translations
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-900">{formatBytes(cacheSize)}</p>
              </div>
            </div>

            <button
              onClick={handleClearCache}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Clear Offline Cache
            </button>

            <p className="text-xs text-slate-500">
              Clearing cache will remove all downloaded content. You'll need to re-download lectures when needed.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
          <div className="p-6">
            <h3 className="font-semibold text-slate-900 mb-2">About EduBridge AI</h3>
            <p className="text-sm text-slate-600 mb-4">
              Version 1.0.0 - Built for low-bandwidth educational environments
            </p>
            <button
              onClick={async () => {
                if (confirm('Are you sure you want to sign out?')) {
                  await signOut();
                  navigate('/');
                }
              }}
              className="w-full px-4 py-3 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
