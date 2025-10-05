import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Square, Volume2, VolumeX, ArrowLeft, Activity } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useOffline } from '../contexts/OfflineContext';
import { SUPPORTED_LANGUAGES, SIMPLIFY_LEVELS } from '../lib/languages';

export function LiveTranslate() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isOnline } = useOffline();
  const [isRecording, setIsRecording] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState('hi');
  const [simplifyLevel, setSimplifyLevel] = useState('none');
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [latency, setLatency] = useState(0);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [mediaStream]);

  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [transcript, translatedText]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setMediaStream(stream);
      setIsRecording(true);
      setTranscript('');
      setTranslatedText('');

      if (isOnline) {
        simulateLiveTranscription();
      } else {
        setTranscript('Offline mode: Recording locally. Will process when online.');
      }
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please grant permission.');
    }
  };

  const stopRecording = () => {
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop());
      setMediaStream(null);
    }
    setIsRecording(false);
  };

  const simulateLiveTranscription = () => {
    const demoText = [
      'Welcome to today\'s lecture on photosynthesis.',
      'Photosynthesis is the process by which plants convert sunlight into energy.',
      'This process occurs in the chloroplasts of plant cells.',
      'The main components needed are carbon dioxide, water, and sunlight.',
      'The products of photosynthesis are glucose and oxygen.',
    ];

    const demoTranslations: Record<string, string[]> = {
      hi: [
        'प्रकाश संश्लेषण पर आज के व्याख्यान में आपका स्वागत है।',
        'प्रकाश संश्लेषण वह प्रक्रिया है जिसके द्वारा पौधे सूर्य के प्रकाश को ऊर्जा में परिवर्तित करते हैं।',
        'यह प्रक्रिया पादप कोशिकाओं के क्लोरोप्लास्ट में होती है।',
        'आवश्यक मुख्य घटक कार्बन डाइऑक्साइड, पानी और सूर्य का प्रकाश हैं।',
        'प्रकाश संश्लेषण के उत्पाद ग्लूकोज और ऑक्सीजन हैं।',
      ],
      es: [
        'Bienvenidos a la conferencia de hoy sobre fotosíntesis.',
        'La fotosíntesis es el proceso mediante el cual las plantas convierten la luz solar en energía.',
        'Este proceso ocurre en los cloroplastos de las células vegetales.',
        'Los componentes principales necesarios son dióxido de carbono, agua y luz solar.',
        'Los productos de la fotosíntesis son glucosa y oxígeno.',
      ],
    };

    let index = 0;
    const interval = setInterval(() => {
      if (index < demoText.length) {
        const startTime = Date.now();
        setTranscript(prev => prev + (prev ? ' ' : '') + demoText[index]);

        setTimeout(() => {
          const translations = demoTranslations[targetLanguage] || demoText;
          setTranslatedText(prev => prev + (prev ? ' ' : '') + translations[index]);
          setLatency(Date.now() - startTime);
        }, 300 + Math.random() * 200);

        index++;
      } else {
        clearInterval(interval);
      }
    }, 3000);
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
              <h1 className="text-2xl font-bold text-slate-900">Live Translation</h1>
              <p className="text-sm text-slate-600">Real-time speech translation</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-6 mb-6">
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Target Language
              </label>
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                disabled={isRecording}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Simplification Level
              </label>
              <select
                value={simplifyLevel}
                onChange={(e) => setSimplifyLevel(e.target.value)}
                disabled={isRecording}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {SIMPLIFY_LEVELS.map((level) => (
                  <option key={level.value} value={level.value}>
                    {level.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Text-to-Speech
              </label>
              <button
                onClick={() => setTtsEnabled(!ttsEnabled)}
                disabled={isRecording}
                className={`w-full px-3 py-2 rounded-lg border-2 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                  ttsEnabled
                    ? 'border-slate-600 bg-slate-50 text-slate-900'
                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                {ttsEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4">
            {!isRecording ? (
              <button
                onClick={startRecording}
                className="flex items-center gap-3 px-8 py-4 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-colors text-lg font-medium"
              >
                <Mic className="w-6 h-6" />
                Start Recording
              </button>
            ) : (
              <button
                onClick={stopRecording}
                className="flex items-center gap-3 px-8 py-4 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors text-lg font-medium animate-pulse"
              >
                <Square className="w-6 h-6" />
                Stop Recording
              </button>
            )}
          </div>

          {isRecording && (
            <div className="mt-4 flex items-center justify-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-green-600 animate-pulse" />
                <span className="text-slate-600">
                  {isOnline ? 'Connected' : 'Offline'}
                </span>
              </div>
              {latency > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-slate-600">Latency:</span>
                  <span className="font-medium text-slate-900">{latency}ms</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
            <div className="bg-slate-100 px-4 py-3 border-b border-slate-200">
              <h3 className="font-semibold text-slate-900">Original Transcript</h3>
            </div>
            <div
              ref={transcriptRef}
              className="p-4 h-96 overflow-y-auto text-slate-700 leading-relaxed"
            >
              {transcript || (
                <p className="text-slate-400 italic">
                  Start recording to see live transcription...
                </p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
            <div className="bg-slate-800 px-4 py-3 border-b border-slate-700">
              <h3 className="font-semibold text-white">
                Translated Transcript (
                {SUPPORTED_LANGUAGES.find(l => l.code === targetLanguage)?.nativeName})
              </h3>
            </div>
            <div className="p-4 h-96 overflow-y-auto text-slate-700 leading-relaxed">
              {translatedText || (
                <p className="text-slate-400 italic">
                  Translation will appear here...
                </p>
              )}
            </div>
          </div>
        </div>

        {!isOnline && (
          <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-sm text-amber-900">
              You are in offline mode. Audio is being recorded locally and will be processed when you reconnect.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
