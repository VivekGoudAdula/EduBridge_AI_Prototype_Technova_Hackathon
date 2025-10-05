import { supabase } from './supabase';

export interface Lecture {
  id: string;
  title: string;
  original_text: string;
  translated_text: Record<string, string>;
  simplified_text: Record<string, string>;
  original_language: string;
  audio_url: string;
  video_url: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export const uploadLecture = async (file: File, title: string, userId: string): Promise<Lecture> => {
  // 1. Create lecture record
  const { data: lecture, error: lectureError } = await supabase
    .from('lectures')
    .insert({
      user_id: userId,
      title,
      status: 'processing',
      original_language: 'en', // Default, can be detected later
    })
    .select()
    .single();

  if (lectureError) throw lectureError;

  try {
    // 2. Upload file to storage
    const fileExt = file.name.split('.').pop();
    const filePath = `${userId}/${lecture.id}.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from('lectures')
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (uploadError) throw uploadError;

    // 3. Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('lectures')
      .getPublicUrl(filePath);

    // 4. Update lecture with media URL
    const isVideo = file.type.startsWith('video/');
    const updateData = isVideo 
      ? { video_url: publicUrl }
      : { audio_url: publicUrl };

    const { data: updatedLecture, error: updateError } = await supabase
      .from('lectures')
      .update(updateData)
      .eq('id', lecture.id)
      .select()
      .single();

    if (updateError) throw updateError;

    // 5. Trigger translation processing
    const { error: processError } = await supabase.functions.invoke('process-lecture', {
      body: { lectureId: lecture.id, userId },
    });

    if (processError) throw processError;

    return updatedLecture;
  } catch (error) {
    // Update status to error if anything fails
    await supabase
      .from('lectures')
      .update({ status: 'error' })
      .eq('id', lecture.id);
    throw error;
  }
};

export const getLecture = async (lectureId: string) => {
  const { data, error } = await supabase
    .from('lectures')
    .select('*')
    .eq('id', lectureId)
    .single();
  
  if (error) throw error;
  return data;
};

export const getUserLectures = async (userId: string) => {
  const { data, error } = await supabase
    .from('lectures')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data;
};

export const translateLecture = async (lectureId: string, targetLanguage: string) => {
  const { data, error } = await supabase.functions.invoke('translate-lecture', {
    body: { lectureId, targetLanguage },
  });
  
  if (error) throw error;
  return data;
};
