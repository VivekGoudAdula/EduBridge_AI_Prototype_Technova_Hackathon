import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.21.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { lectureId, targetLanguage } = await req.json();
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    // Get the lecture
    const { data: lecture, error: lectureError } = await supabaseClient
      .from('lectures')
      .select('*')
      .eq('id', lectureId)
      .single();

    if (lectureError || !lecture) {
      return new Response(
        JSON.stringify({ error: 'Lecture not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!lecture.original_text) {
      return new Response(
        JSON.stringify({ error: 'Lecture has no transcription yet' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if translation already exists
    const { data: existingTranslation } = await supabaseClient
      .from('lecture_translations')
      .select('*')
      .eq('lecture_id', lectureId)
      .eq('target_language', targetLanguage)
      .maybeSingle();

    if (existingTranslation) {
      return new Response(
        JSON.stringify({ message: 'Translation already exists', translation: existingTranslation }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create translation record
    const { data: translation, error: translationError } = await supabaseClient
      .from('lecture_translations')
      .insert({
        lecture_id: lectureId,
        target_language: targetLanguage,
        status: 'processing',
      })
      .select()
      .single();

    if (translationError) throw translationError;

    // In a real app, you would use a translation API here
    // This is a simplified example
    const translatedText = await translateText(lecture.original_text, targetLanguage);

    // Update translation with result
    const { error: updateError } = await supabaseClient
      .from('lecture_translations')
      .update({
        translated_text: translatedText,
        status: 'completed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', translation.id);

    if (updateError) throw updateError;

    // Update the main lecture's translated_text JSONB
    const { data: updatedLecture } = await supabaseClient
      .from('lectures')
      .select('translated_text')
      .eq('id', lectureId)
      .single();

    const updatedTranslations = {
      ...(updatedLecture?.translated_text || {}),
      [targetLanguage]: translatedText,
    };

    await supabaseClient
      .from('lectures')
      .update({ 
        translated_text: updatedTranslations,
        updated_at: new Date().toISOString(),
      })
      .eq('id', lectureId);

    return new Response(
      JSON.stringify({ message: 'Translation completed', translation: {
        ...translation,
        translated_text: translatedText,
        status: 'completed',
      } }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error translating lecture:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to translate lecture' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// This is a placeholder for actual translation logic
// In a real app, you would use a translation API like Google Translate, DeepL, etc.
async function translateText(text: string, targetLanguage: string): Promise<string> {
  console.log(`Translating to ${targetLanguage}:`, text.substring(0, 50) + '...');
  
  // Simulate translation delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Return mock translation
  return `[${targetLanguage} Translation] ${text}`;
}
