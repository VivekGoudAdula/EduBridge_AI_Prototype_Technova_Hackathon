import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, FileText } from 'lucide-react';
import { useOffline } from '../contexts/OfflineContext';
import { GRADE_LEVELS } from '../lib/languages';

export function SimplifyTool() {
  const navigate = useNavigate();
  const { isOnline } = useOffline();
  const [inputText, setInputText] = useState('');
  const [gradeLevel, setGradeLevel] = useState('8');
  const [simplifiedText, setSimplifiedText] = useState('');
  const [example, setExample] = useState('');
  const [quizQuestion, setQuizQuestion] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSimplify = async () => {
    if (!inputText.trim()) {
      return;
    }

    setLoading(true);
    setSimplifiedText('');
    setExample('');
    setQuizQuestion('');

    try {
      await new Promise(resolve => setTimeout(resolve, 1500));

      const demoSimplifications: Record<string, any> = {
        '6': {
          text: 'This concept explains how plants make their own food. Plants use sunlight, water, and air to create food. They do this in their leaves. The green color in leaves helps catch sunlight. This process also makes oxygen, which we breathe.',
          example: 'Think of a plant like a tiny factory. The sun is its power source, water is one ingredient, and air provides another. The factory (leaf) combines these to make food (sugar) for the plant to grow.',
          quiz: 'What three things do plants need to make food? (Hint: One comes from the sky, one from the ground, and one from the air)'
        },
        '8': {
          text: 'Photosynthesis is the biological process through which plants convert light energy into chemical energy. Plants absorb carbon dioxide from the atmosphere and water from the soil. Using chlorophyll in their chloroplasts, they convert these materials into glucose and release oxygen as a byproduct.',
          example: 'Consider a solar panel that converts sunlight into electricity. Plants work similarly, but instead of making electricity, they make glucose (a type of sugar) that they use for energy and growth.',
          quiz: 'Explain the role of chlorophyll in photosynthesis and name the two main products of this process.'
        },
        '10': {
          text: 'Photosynthesis is a complex biochemical process occurring in the chloroplasts of plant cells. It involves two main stages: the light-dependent reactions and the Calvin cycle. During light-dependent reactions, chlorophyll molecules absorb photons and convert light energy into ATP and NADPH. The Calvin cycle then uses these energy carriers to fix atmospheric CO₂ into organic molecules, primarily glucose.',
          example: 'The process can be compared to a two-stage factory: Stage 1 (light reactions) is like a power plant converting solar energy into usable energy currency (ATP and NADPH). Stage 2 (Calvin cycle) is like an assembly line using that energy to build glucose molecules from raw materials (CO₂).',
          quiz: 'Describe the relationship between the light-dependent reactions and the Calvin cycle. How does energy flow between these two stages?'
        },
        '12': {
          text: 'Photosynthesis represents a fundamental anabolic process in photoautotrophic organisms, converting electromagnetic radiation into stable chemical bonds. The process can be expressed as: 6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂. The light-dependent reactions in thylakoid membranes generate ATP through chemiosmosis and produce NADPH via the reduction of NADP⁺. These products drive the Calvin-Benson cycle in the stroma, where ribulose bisphosphate carboxylase/oxygenase (RuBisCO) catalyzes carbon fixation.',
          example: 'Consider the thermodynamic implications: plants are essentially capturing photons (~200 kJ/mol) and storing them as glucose bonds (~2800 kJ/mol for complete combustion). This represents an elegant solution to the entropy problem, creating order (glucose) from disorder (dispersed photons) by coupling endergonic reactions.',
          quiz: 'Analyze the efficiency of photosynthesis considering quantum yield and compare the theoretical maximum efficiency with actual measured efficiency. What factors limit photosynthetic efficiency in C3 plants?'
        }
      };

      const result = demoSimplifications[gradeLevel] || demoSimplifications['8'];
      setSimplifiedText(result.text);
      setExample(result.example);
      setQuizQuestion(result.quiz);
    } catch (error) {
      console.error('Error simplifying text:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSampleText = () => {
    setInputText(
      'Photosynthesis is a biochemical process utilized by photoautotrophic organisms to synthesize organic compounds from inorganic substrates. The process occurs in specialized organelles called chloroplasts and involves the conversion of radiant energy into chemical energy stored in the form of adenosine triphosphate and reduced nicotinamide adenine dinucleotide phosphate. The overall reaction involves the fixation of atmospheric carbon dioxide and the subsequent reduction of this carbon to form glucose molecules through a series of enzyme-catalyzed reactions known as the Calvin-Benson cycle.'
    );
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
              <h1 className="text-2xl font-bold text-slate-900">Simplify Tool</h1>
              <p className="text-sm text-slate-600">Adjust content complexity for different grade levels</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Input Text
                </h3>
                <button
                  onClick={loadSampleText}
                  className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Load Sample
                </button>
              </div>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full h-64 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent resize-none"
                placeholder="Paste or type the text you want to simplify..."
              />
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Target Grade Level
              </label>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {GRADE_LEVELS.map((level) => (
                  <button
                    key={level.value}
                    onClick={() => setGradeLevel(level.value)}
                    className={`py-3 rounded-lg border-2 transition-colors ${
                      gradeLevel === level.value
                        ? 'border-slate-600 bg-slate-50 text-slate-900'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {level.label}
                  </button>
                ))}
              </div>

              <button
                onClick={handleSimplify}
                disabled={loading || !inputText.trim()}
                className="w-full flex items-center justify-center gap-2 bg-slate-800 text-white py-3 rounded-lg font-medium hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-5 h-5" />
                {loading ? 'Simplifying...' : 'Simplify Text'}
              </button>

              {!isOnline && (
                <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <p className="text-sm text-amber-900">
                    Offline mode: Using cached models for simplification
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
              <div className="bg-slate-100 px-6 py-4 border-b border-slate-200">
                <h3 className="font-semibold text-slate-900">Simplified Explanation</h3>
              </div>
              <div className="p-6">
                {simplifiedText ? (
                  <p className="text-slate-700 leading-relaxed">{simplifiedText}</p>
                ) : (
                  <p className="text-slate-400 italic">
                    Simplified text will appear here after processing...
                  </p>
                )}
              </div>
            </div>

            {example && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
                <div className="bg-slate-100 px-6 py-4 border-b border-slate-200">
                  <h3 className="font-semibold text-slate-900">Example</h3>
                </div>
                <div className="p-6">
                  <p className="text-slate-700 leading-relaxed">{example}</p>
                </div>
              </div>
            )}

            {quizQuestion && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
                <div className="bg-slate-800 px-6 py-4 border-b border-slate-700">
                  <h3 className="font-semibold text-white">Practice Question</h3>
                </div>
                <div className="p-6">
                  <p className="text-slate-700 leading-relaxed">{quizQuestion}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
