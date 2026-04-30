import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getQuestionsByCategories, getAllCategories, getRandomQuestion, CATEGORY_ICONS } from '../lib/questions';
import { getCustomQuestions } from '../lib/storage';
import { ChevronRight, Check, RefreshCw } from 'lucide-react';
import Avatar from '../components/Avatar';

export default function QuestionPerHead() {
  const navigate = useNavigate();
  const { players = [] } = useLocation().state || {};

  const [phase, setPhase] = useState('setup');
  const [selectedCats, setSelectedCats] = useState([]);
  const [categories, setCategories] = useState([]);
  const [playerIndex, setPlayerIndex] = useState(0);
  const [currentQ, setCurrentQ] = useState(null);
  const [usedIds, setUsedIds] = useState([]);
  const [showPass, setShowPass] = useState(false);
  const [round, setRound] = useState(1);

  useEffect(() => {
    const custom = getCustomQuestions();
    const cats = getAllCategories(custom);
    setCategories(cats);
    setSelectedCats(cats);
  }, []);

  const drawQuestion = (cats, used) => {
    const custom = getCustomQuestions();
    const pool = getQuestionsByCategories(cats, custom);
    return getRandomQuestion(pool, used);
  };

  const startPlay = () => {
    const q = drawQuestion(selectedCats, []);
    setCurrentQ(q);
    setUsedIds([q.id]);
    setPlayerIndex(0);
    setPhase('play');
  };

  const handleNext = () => {
    const nextIndex = playerIndex + 1;
    if (nextIndex >= players.length) { setPhase('done'); return; }
    setShowPass(true);
    const q = drawQuestion(selectedCats, usedIds);
    setCurrentQ(q);
    setUsedIds(prev => [...prev, q.id]);
    setPlayerIndex(nextIndex);
  };

  const handleNewRound = () => {
    setUsedIds([]);
    setPlayerIndex(0);
    setRound(r => r + 1);
    const q = drawQuestion(selectedCats, []);
    setCurrentQ(q);
    setUsedIds([q.id]);
    setShowPass(false);
    setPhase('play');
  };

  const toggleCat = (cat) => {
    setSelectedCats(prev =>
      prev.includes(cat) ? (prev.length > 1 ? prev.filter(c => c !== cat) : prev) : [...prev, cat]
    );
  };

  if (phase === 'setup') {
    return (
      <div className="min-h-screen bg-background p-4 flex flex-col" dir="rtl">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/')} className="p-2 rounded-xl bg-secondary">
            <ChevronRight className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-black">🃏 سؤال لكل رأس</h1>
        </div>
        <h2 className="text-lg font-bold mb-3">اختر فئات الأسئلة</h2>
        <div className="grid grid-cols-2 gap-3 mb-8">
          {categories.map(cat => {
            const isSelected = selectedCats.includes(cat);
            return (
              <button key={cat} onClick={() => toggleCat(cat)}
                className={`card-base flex items-center gap-3 transition-all ${isSelected ? 'border-primary bg-primary/10' : ''}`}>
                <span className="text-2xl">{CATEGORY_ICONS[cat] || '❓'}</span>
                <span className="font-bold">{cat}</span>
                {isSelected && <Check className="w-4 h-4 text-primary mr-auto" />}
              </button>
            );
          })}
        </div>
        <button onClick={startPlay} className="btn-primary glow mt-auto">ابدأ اللعب →</button>
      </div>
    );
  }

  if (showPass) {
    const player = players[playerIndex];
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center" dir="rtl">
        <div className="text-6xl mb-6">📱</div>
        <h2 className="text-2xl font-black mb-4">مرر الجوال إلى</h2>
        <Avatar name={player?.name} image={player?.image} size="lg" />
        <p className="text-2xl font-black text-primary mt-3">{player?.name}</p>
        <button onClick={() => setShowPass(false)} className="btn-primary mt-8 px-10">جاهز ✅</button>
      </div>
    );
  }

  if (phase === 'play') {
    const player = players[playerIndex];
    return (
      <div className="min-h-screen bg-background flex flex-col p-4" dir="rtl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Avatar name={player?.name} image={player?.image} size="sm" />
            <div>
              <p className="text-muted-foreground text-xs">الجولة {round}</p>
              <p className="font-black">{player?.name}</p>
            </div>
          </div>
          <p className="text-muted-foreground text-sm">{playerIndex + 1}/{players.length}</p>
        </div>

        <div className="flex gap-1 mb-6">
          {players.map((_, i) => (
            <div key={i} className={`flex-1 h-1.5 rounded-full ${i <= playerIndex ? 'bg-primary' : 'bg-secondary'}`} />
          ))}
        </div>

        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="flex items-center gap-2 mb-4 px-4 py-2 rounded-full bg-secondary">
            <span>{CATEGORY_ICONS[currentQ?.category] || '❓'}</span>
            <span className="text-sm text-muted-foreground">{currentQ?.category}</span>
          </div>

          <div className="card-base w-full p-8 text-center">
            <p className="text-2xl font-bold leading-relaxed">{currentQ?.text}</p>
            {currentQ?.follow_up && (
              <p className="text-muted-foreground text-sm mt-4 border-t border-border pt-4">
                💭 {currentQ.follow_up}
              </p>
            )}
          </div>

          <button onClick={() => {
            const q = drawQuestion(selectedCats, usedIds);
            setCurrentQ(q);
            setUsedIds(prev => [...prev, q.id]);
          }} className="mt-4 flex items-center gap-2 text-muted-foreground text-sm hover:text-foreground">
            <RefreshCw className="w-4 h-4" />
            تخطي السؤال
          </button>
        </div>

        <button onClick={handleNext} className="btn-primary mt-4 glow">
          {playerIndex + 1 < players.length ? 'تمت الإجابة — التالي →' : 'إنهاء الجولة ✅'}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center" dir="rtl">
      <div className="text-7xl mb-6">🎉</div>
      <h2 className="text-3xl font-black mb-2">انتهت الجولة!</h2>
      <p className="text-muted-foreground mb-8">أجاب الجميع على أسئلتهم</p>
      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button onClick={handleNewRound} className="btn-primary glow">جولة جديدة 🔄</button>
        <button onClick={() => navigate('/')} className="btn-secondary">خروج</button>
      </div>
    </div>
  );
}