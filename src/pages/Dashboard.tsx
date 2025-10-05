import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Languages, FileText, Download, Plus, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Lecture } from '../lib/supabase';
import { dbManager } from '../lib/indexedDB';
import { useOffline } from '../contexts/OfflineContext';

export function Dashboard() {
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuth();
  const { isOnline, refreshCacheSize } = useOffline();
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLectures();
  }, [user, isOnline]);

  const loadLectures = async () => {
    setLoading(true);
    try {
      if (isOnline && user) {
        const { data, error } = await supabase
          .from('lectures')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setLectures(data || []);

        for (const lecture of data || []) {
          await dbManager.saveLecture({
            id: lecture.id,
            title: lecture.title,
            originalText: lecture.original_text,
            translatedText: lecture.translated_text,
            simplifiedText: lecture.simplified_text,
            language: lecture.original_language,
            audioBlobUrl: lecture.audio_url,
            timestamp: new Date(lecture.created_at).getTime(),
          });
        }
        await refreshCacheSize();
      } else {
        const cachedLectures = await dbManager.getAllLectures();
        setLectures(
          cachedLectures.map((cached) => ({
            id: cached.id,
            user_id: user?.id || '',
            title: cached.title,
            original_text: cached.originalText,
            translated_text: cached.translatedText,
            simplified_text: cached.simplifiedText,
            original_language: cached.language,
            audio_url: cached.audioBlobUrl,
            video_url: '',
            duration_seconds: 0,
            file_size_bytes: 0,
            status: 'ready' as const,
            created_at: new Date(cached.timestamp).toISOString(),
            updated_at: new Date(cached.timestamp).toISOString(),
          }))
        );
      }
    } catch (error) {
      console.error('Error loading lectures:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getLanguageCount = (lecture: Lecture) => {
    return Object.keys(lecture.translated_text).length;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-slate-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
              {profile && (
                <p className="text-sm text-slate-600">
                  Welcome back, {profile.full_name || profile.email}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/settings')}
                className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                aria-label="Settings"
              >
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={handleLogout}
                className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                aria-label="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <button
            onClick={() => navigate('/live-translate')}
            className="bg-slate-800 text-white p-6 rounded-xl hover:bg-slate-700 transition-colors text-left group"
          >
            <Languages className="w-8 h-8 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-semibold text-lg mb-1">Live Translate</h3>
            <p className="text-sm text-slate-300">Start real-time translation</p>
          </button>

          <button
            onClick={() => navigate('/record')}
            className="bg-white border-2 border-slate-300 text-slate-800 p-6 rounded-xl hover:border-slate-400 transition-colors text-left group"
          >
            <Play className="w-8 h-8 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-semibold text-lg mb-1">Upload Lecture</h3>
            <p className="text-sm text-slate-600">Record or upload content</p>
          </button>

          <button
            onClick={() => navigate('/simplify')}
            className="bg-white border-2 border-slate-300 text-slate-800 p-6 rounded-xl hover:border-slate-400 transition-colors text-left group"
          >
            <FileText className="w-8 h-8 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-semibold text-lg mb-1">Simplify Tool</h3>
            <p className="text-sm text-slate-600">Adjust content complexity</p>
          </button>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Your Lectures</h2>
          <button
            onClick={() => navigate('/record')}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            New Lecture
          </button>
        </div>

        {lectures.length === 0 ? (
          <div className="bg-white rounded-xl border-2 border-dashed border-slate-300 p-12 text-center">
            <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No lectures yet</h3>
            <p className="text-slate-600 mb-6">
              Start by uploading a lecture or trying the live translation feature
            </p>
            <button
              onClick={() => navigate('/record')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Upload Your First Lecture
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {lectures.map((lecture) => (
              <div
                key={lecture.id}
                className="bg-white rounded-xl border border-slate-200 hover:shadow-lg transition-shadow overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold text-slate-900 line-clamp-2 flex-1">
                      {lecture.title}
                    </h3>
                    {lecture.status === 'processing' && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full ml-2">
                        Processing
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 text-sm text-slate-600 mb-4">
                    <div className="flex items-center gap-2">
                      <Languages className="w-4 h-4" />
                      <span>
                        {getLanguageCount(lecture)} translation
                        {getLanguageCount(lecture) !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatDate(lecture.updated_at)}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => navigate(`/lecture/${lecture.id}`)}
                      className="flex items-center justify-center gap-2 px-3 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors text-sm"
                    >
                      <Play className="w-3 h-3" />
                      View
                    </button>
                    <button
                      onClick={() => navigate(`/lecture/${lecture.id}/translate`)}
                      className="flex items-center justify-center gap-2 px-3 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors text-sm"
                    >
                      <Languages className="w-3 h-3" />
                      Translate
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
