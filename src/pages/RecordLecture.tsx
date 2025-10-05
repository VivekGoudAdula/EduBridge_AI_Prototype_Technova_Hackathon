import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, FileAudio, FileVideo } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { dbManager } from '../lib/indexedDB';
import { useOffline } from '../contexts/OfflineContext';

interface TranscriptionResponse {
  transcription: string;
}

interface TranslationResponse {
  translation: string;
}

export function RecordLecture(): JSX.Element {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { isOnline } = useOffline();
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [lectureId] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const isAudio = selectedFile.type.startsWith('audio/');
      const isVideo = selectedFile.type.startsWith('video/');

      if (!isAudio && !isVideo) {
        setError('Please select an audio or video file');
        return;
      }

      // Increased file size limit to 500MB
      if (selectedFile.size > 500 * 1024 * 1024) {
        setError('File size must be less than 500MB');
        return;
      }

      setFile(selectedFile);
      setError('');

      if (!title) {
        setTitle(selectedFile.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };


  const processFile = async (file: File): Promise<void> => {
    if (!user) throw new Error('User not authenticated');
    
    try {
      // 1. Create a new lecture record
      const { data: lecture, error: lectureError } = await supabase
        .from('lectures')
        .insert({
          user_id: user.id,
          title: title.trim(),
          status: 'processing',
          original_language: 'en', // Default, can be detected later
        })
        .select()
        .single();
      
      if (lectureError) throw lectureError;
      
      // 2. Upload the file to storage
      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/${lecture.id}.${fileExt}`;
      
      const isVideo = file.type.startsWith('video/');
      const { error: uploadError } = await supabase.storage
        .from('lectures')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });
      
      if (uploadError) throw uploadError;
      
      // 3. Get the public URL
      const { data: { publicUrl } } = supabase.storage
        .from('lectures')
        .getPublicUrl(filePath);
      
      // 4. Update lecture with media URL
      const updateData = isVideo 
        ? { video_url: publicUrl }
        : { audio_url: publicUrl };
      
      const { error: updateError } = await supabase
        .from('lectures')
        .update(updateData)
        .eq('id', lecture.id);
      
      if (updateError) throw updateError;
      
      // 5. Trigger transcription
      const { data: transcriptionData, error: transcribeError } = await supabase.functions.invoke<TranscriptionResponse>('transcribe-lecture', {
        body: { 
          lectureId: lecture.id,
          fileUrl: publicUrl,
          language: profile?.preferred_language || 'en'
        },
      });
      
      if (transcribeError) throw transcribeError;
      
      // 6. If the user's preferred language is not English, translate
      if (profile?.preferred_language && profile.preferred_language !== 'en' && transcriptionData?.transcription) {
        const { error: translateError } = await supabase.functions.invoke<TranslationResponse>('translate-lecture', {
          body: { 
            lectureId: lecture.id,
            text: transcriptionData.transcription,
            targetLanguage: profile.preferred_language
          },
        });
        
        if (translateError) throw translateError;
      }
      
    } catch (error) {
      console.error('Error processing file:', error);
      setError(error instanceof Error ? error.message : 'Failed to process file');
      
      // Update lecture status to error
      if (lectureId) {
        await supabase
          .from('lectures')
          .update({ status: 'error' })
          .eq('id', lectureId);
      }
      throw error; // Re-throw to be handled by the caller
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file || !title.trim()) {
      setError('Please provide both title and file');
      return;
    }
    
    setUploading(true);
    setError('');
    
    try {
      if (isOnline) {
        // Use the processFile function for online uploads
        await processFile(file);
        // Navigate to dashboard after successful upload
        navigate('/dashboard');
      } else {
        // Handle offline mode
        const lectureId = `offline-${Date.now()}`;
        const blobUrl = URL.createObjectURL(file);
        
        // Save file to IndexedDB
        await dbManager.saveAudioBlob(lectureId, file);

        // Save lecture metadata
        await dbManager.saveLecture({
          id: lectureId,
          title: title.trim(),
          originalText: 'Queued for processing when online',
          translatedText: {},
          simplifiedText: {},
          language: 'en',
          audioBlobUrl: blobUrl,
          timestamp: Date.now(),
        });

        // Queue the upload for when online
        await dbManager.queueAction({
          type: 'upload',
          data: {
            lectureId,
            title: title.trim(),
            fileSize: file.size,
          },
        });

        // No need to refresh cache size as it's not part of the IndexedDBManager interface
        navigate('/dashboard');
      }
    } catch (err: unknown) {
      console.error('Upload error:', err);
      setError(err instanceof Error ? err.message : 'Failed to upload lecture');
    } finally {
      setUploading(false);
    }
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
              <h1 className="text-2xl font-bold text-slate-900">Upload Lecture</h1>
              <p className="text-sm text-slate-600">Record or upload audio/video content</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 shadow-lg p-8">
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Lecture Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              placeholder="Enter lecture title"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Upload File
            </label>
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-slate-400 transition-colors">
              <input
                type="file"
                accept="audio/*,video/*"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                {file ? (
                  <div className="space-y-2">
                    {file.type.startsWith('audio/') ? (
                      <FileAudio className="w-12 h-12 text-slate-400 mx-auto" />
                    ) : (
                      <FileVideo className="w-12 h-12 text-slate-400 mx-auto" />
                    )}
                    <p className="font-medium text-slate-900">{file.name}</p>
                    <p className="text-sm text-slate-500">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                    <p className="text-sm text-slate-600">Click to change file</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="w-12 h-12 text-slate-400 mx-auto" />
                    <p className="font-medium text-slate-900">Click to upload</p>
                    <p className="text-sm text-slate-500">
                      Audio or video files up to 100MB
                    </p>
                  </div>
                )}
              </label>
            </div>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {!isOnline && (
            <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-900">
                You are offline. The file will be queued and uploaded when you reconnect.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={uploading || !file || !title.trim()}
            className="w-full bg-slate-800 text-white py-3 rounded-lg font-medium hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? 'Uploading...' : isOnline ? 'Upload Lecture' : 'Queue for Upload'}
          </button>

          <p className="mt-4 text-sm text-slate-500 text-center">
            Supported formats: MP3, WAV, M4A, MP4, WEBM
          </p>
        </form>
      </main>
    </div>
  );
}
