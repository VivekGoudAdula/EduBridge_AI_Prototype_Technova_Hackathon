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
    const { lectureId, userId } = await req.json();
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    // Verify user owns the lecture
    const { data: lecture, error: lectureError } = await supabaseClient
      .from('lectures')
      .select('*')
      .eq('id', lectureId)
      .eq('user_id', userId)
      .single();

    if (lectureError || !lecture) {
      return new Response(
        JSON.stringify({ error: 'Lecture not found or access denied' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 1. Transcribe audio/video
    const transcription = await transcribeMedia(lecture);
    
    // 2. Update lecture with transcription
    const { error: updateError } = await supabaseClient
      .from('lectures')
      .update({
        original_text: transcription,
        status: 'ready',
        updated_at: new Date().toISOString(),
      })
      .eq('id', lectureId);

    if (updateError) throw updateError;

    // 3. Trigger translation for user's preferred language if not English
    const { data: user } = await supabaseClient
      .from('profiles')
      .select('preferred_language')
      .eq('id', userId)
      .single();

    if (user?.preferred_language && user.preferred_language !== 'en') {
      await supabaseClient.functions.invoke('translate-lecture', {
        body: { lectureId, targetLanguage: user.preferred_language },
      });
    }

    return new Response(
      JSON.stringify({ message: 'Processing started successfully' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error processing lecture:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process lecture' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function transcribeMedia(lecture: any): Promise<string> {
  // This is a placeholder for actual transcription logic
  // In a real app, you would integrate with a service like AssemblyAI, Deepgram, etc.
  console.log('Transcribing media for lecture:', lecture.id);
  
  // Simulate transcription delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  return "This is a sample transcription of the lecture. In a real implementation, this would be the actual transcribed text from the audio/video content.";
}
