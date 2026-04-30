import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getQuestionsByCategories, getAllCategories, getRandomQuestion, CATEGORY_ICONS } from '../lib/questions';
import { getCustomQuestions } from '../lib/storage';
import { ChevronRight, Check, RefreshCw, Square } from 'lucide-react';
import Avatar from '../components/Avatar';

const COUNT_OPTIONS = [5, 10, 15, 0];

export default function EveryoneAnswers() {
  const navigate = useNavigate();
  const { players = [] } = useLocation().state || {};

  const [phase, setPhase] = useState('setup');
  const [selectedCats, setSelectedCats] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalCount, setTotalCount] = useState(10);
  const [rotateReader, setRotateReader] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [readerIndex, setReaderIndex] = useState(0);
  const [currentQ, setCurrentQ] = useState(null);
  const [usedIds, setUsedIds] = useState([]);
  const [showPassReader, setShowPassReader] = useState(false);

  useEffect(() => {
    const custom = getCustomQuestions();
    const cats = getAllCategories(custom);
    setCategories(cats);
    setSelectedCats(cats);
  }, []);

  const drawQ = (used) => {
    const custom = getCustomQuestions();
    const pool = getQuestionsByCategories(selectedCats, custom);
    return getRandomQuestion(pool, used);
  };

  const startPlay = () => {
    const q = drawQ([]);
    setCurrentQ(q);
    setUsedIds([q.id]);
    setQuestionIndex(1);
    setReaderIndex(0);
    setPhase('play');
  };

  const handleNext = () => {
    if (totalCount > 0 && questionIndex >= totalCount) { setPhase('done'); return; }
    const q = drawQ(usedIds);
    setCurrentQ(q);
    setUsedIds(prev => [...prev, q.id]);
    setQuestionIndex(prev => prev + 1);
    if (rotateReader) {
      setReaderIndex(prev => (prev + 1) % players.length);
      setShowPassReader(true);
    }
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
          <h1 className="text-2xl font-black">📢 الكل يجاوب</h1>
        </div>

        <div className="space-y-6 flex-1">
          <div>
            <h2 className="font-bold mb-3">عدد الأسئلة</h2>
            <div className="flex gap-2 flex-wrap">
              {COUNT_OPTIONS.map(n => (
                <button key={n} onClick={() => setTotalCount(n)}
                  className={`px-5 py-2 rounded-xl font-bold transition-all ${totalCount === n ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>
                  {n === 0 ? 'مفتوح' : n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-bold mb-3">تغيير القارئ كل سؤال؟</h2>
            <button onClick={() => setRotateReader(!rotateReader)}
              className={`flex items-center gap-3 card-base w-full transition-all ${rotateReader ? 'border-primary bg-primary/10' : ''}`}>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${rotateReader ? 'bg-primary border-primary' : 'border-muted-foreground'}`}>
                {rotateReader && <Check className="w-3 h-3 text-primary-foreground" />}
              </div>
              <span className="font-bold">نعم، يتغير القارئ كل سؤال</span>
            </button>
          </div>

          <div>
            <h2 className="font-bold mb-3">فئات الأسئلة</h2>
            <div className="grid grid-cols-2 gap-2">
              {categories.map(cat => {
                const isSel = selectedCats.includes(cat);
                return (
                  <button key={cat} onClick={() => toggleCat(cat)}
                    className={`card-base flex items-center gap-2 transition-all ${isSel ? 'border-primary bg-primary/10' : ''}`}>
                    <span>{CATEGORY_ICONS[cat] || '❓'}</span>
                    <span className="font-bold text-sm">{cat}</span>
                    {isSel && <Check className="w-3 h-3 text-primary mr-auto" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button onClick={startPlay} className="btn-primary glow mt-6">ابدأ →</button>
      </div>
    );
  }

  if (showPassReader) {
    const reader = players[readerIndex];
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center" dir="rtl">
        <div className="text-6xl mb-4">📱</div>
        <h2 className="text-2xl font-black mb-4">مرر الجوال إلى</h2>
        <Avatar name={reader?.name} image={reader?.image} size="lg" />
        <p className="text-2xl font-black text-primary mt-3">{reader?.name}</p>
        <p className="text-muted-foreground text-sm mt-2">ليقرأ السؤال القادم</p>
        <button onClick={() => setShowPassReader(false)} className="btn-primary mt-8 px-10">جاهز ✅</button>
      </div>
    );
  }

  if (phase === 'play') {
    const isLast = totalCount > 0 && questionIndex >= totalCount;
    return (
      <div className="min-h-screen bg-background flex flex-col p-4" dir="rtl">
        <div className="flex items-center justify-between mb-4">
          <div>
            {rotateReader && (
              <div className="flex items-center gap-2">
                <Avatar name={players[readerIndex]?.name} image={players[readerIndex]?.image} size="sm" />
                <p className="text-sm text-muted-foreground">القارئ: <span className="text-foreground font-bold">{players[readerIndex]?.name}</span></p>
              </div>
            )}
          </div>
          <div className="text-sm text-muted-foreground">
            {totalCount > 0 ? `${questionIndex}/${totalCount}` : `سؤال ${questionIndex}`}
          </div>
        </div>

        {totalCount > 0 && (
          <div className="flex gap-1 mb-6">
            {Array.from({ length: totalCount }).map((_, i) => (
              <div key={i} className={`flex-1 h-1.5 rounded-full ${i < questionIndex ? 'bg-primary' : 'bg-secondary'}`} />
            ))}
          </div>
        )}

        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary">
            <span>{CATEGORY_ICONS[currentQ?.category] || '❓'}</span>
            <span className="text-sm text-muted-foreground">{currentQ?.category}</span>
          </div>

          <div className="card-base w-full p-8 text-center">
            <p className="text-2xl font-bold leading-relaxed">{currentQ?.text}</p>
            {currentQ?.follow_up && (
              <p className="text-muted-foreground text-sm mt-4 border-t border-border pt-4">💭 {currentQ.follow_up}</p>
            )}
          </div>

          <button onClick={() => {
            const q = drawQ(usedIds);
            setCurrentQ(q);
            setUsedIds(prev => [...prev, q.id]);
          }} className="flex items-center gap-2 text-muted-foreground text-sm hover:text-foreground">
            <RefreshCw className="w-4 h-4" />
            تخطي
          </button>
        </div>

        <div className="flex gap-3 mt-4">
          <button onClick={() => setPhase('done')} className="btn-secondary flex items-center gap-2 px-4">
            <Square className="w-4 h-4" />
            إنهاء
          </button>
          <button onClick={handleNext} className="flex-1 btn-primary glow">
            {isLast ? 'انتهى ✅' : 'السؤال التالي →'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center" dir="rtl">
      <div className="text-7xl mb-6">🎉</div>
      <h2 className="text-3xl font-black mb-2">انتهت الجلسة!</h2>
      <p className="text-muted-foreground mb-8">تمت الإجابة على {questionIndex - 1} سؤالاً</p>
      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button onClick={() => { setPhase('setup'); setQuestionIndex(0); setUsedIds([]); }} className="btn-primary glow">
          جلسة جديدة 🔄
        </button>
        <button onClick={() => navigate('/')} className="btn-secondary">خروج</button>
      </div>
    </div>
  );
}