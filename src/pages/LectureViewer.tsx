import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Languages, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface Translation {
  [key: string]: string;
}

interface Lecture {
  id: string;
  title: string;
  originalText: string;
  translatedText: Translation;
  simplifiedText: Translation;
  language: string;
  audioBlobUrl?: string;
  status?: string;
  created_at: string;
  updated_at: string;
}

export function LectureViewer({ translateMode = false }: { translateMode?: boolean }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [lecture, setLecture] = useState<Lecture | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [targetLanguage, setTargetLanguage] = useState('es'); // Default to Spanish
  const [isTranslating, setIsTranslating] = useState(false);
  const [translation, setTranslation] = useState<Translation>({});

  useEffect(() => {
    const fetchLecture = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('lectures')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        
        setLecture(data);
        
        // If in translate mode and no translation exists for the target language, fetch it
        if (translateMode && data && !data.translatedText?.[targetLanguage]) {
          await translateText(data.originalText, targetLanguage);
        }
      } catch (err) {
        console.error('Error fetching lecture:', err);
        setError('Failed to load lecture');
      } finally {
        setLoading(false);
      }
    };

    fetchLecture();
  }, [id, targetLanguage, translateMode]);

  const translateText = async (text: string, targetLang: string) => {
    if (!text || !targetLang) return;
    
    setIsTranslating(true);
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await user?.getIdToken()}`
        },
        body: JSON.stringify({
          text,
          targetLanguage: targetLang
        })
      });

      if (!response.ok) {
        throw new Error('Translation failed');
      }

      const { translation } = await response.json();
      
      // Update the lecture with the new translation
      if (lecture) {
        const updatedLecture = {
          ...lecture,
          translatedText: {
            ...lecture.translatedText,
            [targetLang]: translation
          }
        };
        
        // Save the translation to the database
        const { error } = await supabase
          .from('lectures')
          .update({ translatedText: updatedLecture.translatedText })
          .eq('id', lecture.id);
          
        if (error) throw error;
        
        setLecture(updatedLecture);
        setTranslation(prev => ({
          ...prev,
          [targetLang]: translation
        }));
      }
    } catch (err) {
      console.error('Translation error:', err);
      setError('Failed to translate text');
    } finally {
      setIsTranslating(false);
    }
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lang = e.target.value;
    setTargetLanguage(lang);
    
    // If we don't have a translation for this language yet, fetch it
    if (lecture && !lecture.translatedText?.[lang] && translateMode) {
      translateText(lecture.originalText, lang);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          <p className="text-slate-600">Loading lecture...</p>
        </div>
      </div>
    );
  }

  if (error || !lecture) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center p-6 max-w-md">
          <h2 className="text-xl font-semibold text-slate-800 mb-2">Error loading lecture</h2>
          <p className="text-slate-600 mb-4">{error || 'Lecture not found'}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const displayText = translateMode 
    ? (lecture.translatedText?.[targetLanguage] || 'No translation available')
    : lecture.originalText;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-semibold text-slate-900">
              {lecture.title}
            </h1>
            {lecture.status === 'processing' && (
              <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                Processing
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {translateMode && (
          <div className="mb-6">
            <label htmlFor="language" className="block text-sm font-medium text-slate-700 mb-2">
              Translate to:
            </label>
            <div className="flex gap-2">
              <select
                id="language"
                value={targetLanguage}
                onChange={handleLanguageChange}
                className="block w-48 rounded-md border border-slate-300 py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isTranslating}
              >
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="it">Italian</option>
                <option value="pt">Portuguese</option>
                <option value="ru">Russian</option>
                <option value="zh">Chinese</option>
                <option value="ja">Japanese</option>
                <option value="ko">Korean</option>
                <option value="hi">Hindi</option>
              </select>
              {isTranslating && (
                <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
              )}
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6">
            <div className="prose max-w-none">
              {displayText.split('\n').map((paragraph, i) => (
                <p key={i} className="mb-4">
                  {paragraph || <br />}
                </p>
              ))}
            </div>
          </div>
        </div>

        {lecture.audioBlobUrl && (
          <div className="mt-6">
            <audio
              src={lecture.audioBlobUrl}
              controls
              className="w-full"
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default LectureViewer;
