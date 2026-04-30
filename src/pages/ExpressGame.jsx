import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronRight, Send, Eye, EyeOff } from 'lucide-react';
import Avatar from '../components/Avatar';

export default function ExpressGame() {
  const navigate = useNavigate();
  const { players = [] } = useLocation().state || {};

  const [mode, setMode] = useState(null);
  const [showKnown, setShowKnown] = useState(false);
  const [phase, setPhase] = useState('setup');
  const [targetIndex, setTargetIndex] = useState(0);
  const [collectorIndex, setCollectorIndex] = useState(0);
  const [comments, setComments] = useState([]);
  const [currentText, setCurrentText] = useState('');
  const [passed, setPassed] = useState(false);
  const [revealIndex, setRevealIndex] = useState(0);
  const [flipped, setFlipped] = useState([]);
  const [guess, setGuess] = useState(null);
  const [guessResult, setGuessResult] = useState(null);
  const [scores, setScores] = useState({});

  const target = players[targetIndex];
  const writers = players.filter((_, i) => i !== targetIndex);

  // ===== SETUP =====
  if (phase === 'setup') {
    return (
      <div className="min-h-screen bg-background p-4 flex flex-col" dir="rtl">
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate('/')} className="p-2 rounded-xl bg-secondary">
            <ChevronRight className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-black">🎭 عبّرلي</h1>
        </div>
        <div className="flex-1 flex flex-col justify-center gap-4">
          <h2 className="text-xl font-bold text-center mb-2">اختر نوع اللعب</h2>
          <button onClick={() => { setMode('honest'); setPhase('collect'); }}
            className="card-base p-6 text-right transition-all hover:border-primary/50 active:scale-98">
            <p className="text-2xl mb-2">😌 صريح</p>
            <p className="font-bold text-lg">بدون تخمين</p>
            <p className="text-muted-foreground text-sm mt-1">الكل يكتب بحرية، الكاتب لا يُكشف أبداً</p>
          </button>
          <button onClick={() => { setMode('detective'); setPhase('collect'); }}
            className="card-base p-6 text-right transition-all hover:border-primary/50 active:scale-98">
            <p className="text-2xl mb-2">🔍 محقق</p>
            <p className="font-bold text-lg">مع التخمين والنقاط</p>
            <p className="text-muted-foreground text-sm mt-1">الهدف يخمن مين كتب كل تعليق ويكسب نقاط</p>
            <div className="mt-3">
              <button
                onClick={e => { e.stopPropagation(); setShowKnown(!showKnown); }}
                className={`flex items-center gap-2 text-sm px-3 py-1 rounded-full border ${showKnown ? 'border-primary text-primary' : 'border-border text-muted-foreground'}`}>
                {showKnown ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                {showKnown ? 'إظهار الكاتب بعد التخمين' : 'إخفاء الكاتب دائماً'}
              </button>
            </div>
          </button>
        </div>
      </div>
    );
  }

  // ===== COLLECT =====
  if (phase === 'collect') {
    const currentWriter = writers[collectorIndex];

    if (passed) {
      return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center" dir="rtl">
          <div className="text-6xl mb-6">📱</div>
          <h2 className="text-2xl font-black mb-2">مرر الجوال</h2>
          <p className="text-muted-foreground text-lg mb-4">إلى</p>
          <div className="flex flex-col items-center gap-3 mb-8">
            <Avatar name={writers[collectorIndex]?.name} image={writers[collectorIndex]?.image} size="lg" />
            <p className="font-black text-2xl">{writers[collectorIndex]?.name}</p>
          </div>
          <button onClick={() => setPassed(false)} className="btn-primary px-10">جاهز →</button>
        </div>
      );
    }

    if (collectorIndex >= writers.length) {
      return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center" dir="rtl">
          <div className="text-6xl mb-6">📱</div>
          <h2 className="text-2xl font-black mb-2">مرر الجوال</h2>
          <p className="text-muted-foreground text-lg mb-4">إلى</p>
          <div className="flex flex-col items-center gap-3 mb-8">
            <Avatar name={target?.name} image={target?.image} size="lg" />
            <p className="font-black text-2xl text-primary">{target?.name}</p>
          </div>
          <p className="text-muted-foreground mb-8">لقراءة ما كتبه الجميع عنه</p>
          <button onClick={() => {
            setComments(prev => [...prev].sort(() => Math.random() - 0.5));
            setRevealIndex(0); setFlipped([]); setPhase('reveal');
          }} className="btn-primary glow px-10">
            الكشف 🎭
          </button>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-background flex flex-col p-4" dir="rtl">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex items-center gap-2 flex-1">
            <Avatar name={target?.name} image={target?.image} size="sm" />
            <div>
              <p className="text-xs text-muted-foreground">الهدف</p>
              <p className="font-black">{target?.name}</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">{collectorIndex + 1}/{writers.length}</p>
        </div>

        <div className="flex-1 flex flex-col justify-center">
          <div className="card-base mb-4 flex items-center gap-3">
            <Avatar name={currentWriter?.name} image={currentWriter?.image} />
            <div>
              <p className="text-muted-foreground text-sm">دورك يا</p>
              <p className="font-black text-xl">{currentWriter?.name}</p>
              <p className="text-muted-foreground text-xs mt-1">اكتب أي شيء عن {target?.name}</p>
            </div>
          </div>
          <textarea
            value={currentText}
            onChange={e => setCurrentText(e.target.value)}
            className="w-full bg-secondary rounded-2xl p-4 text-base outline-none resize-none min-h-[140px] text-right"
            placeholder="اكتب هنا بحرية... لن يراه أحد الآن 🔒"
          />
        </div>

        <button
          onClick={() => {
            if (!currentText.trim()) return;
            setComments(prev => [...prev, { text: currentText.trim(), writerIndex: players.indexOf(writers[collectorIndex]) }]);
            setCurrentText('');
            setCollectorIndex(prev => prev + 1);
            if (collectorIndex + 1 < writers.length) setPassed(true);
          }}
          disabled={!currentText.trim()}
          className="btn-primary mt-4 flex items-center justify-center gap-2">
          <Send className="w-4 h-4" />
          إرسال
        </button>
      </div>
    );
  }

  // ===== REVEAL =====
  if (phase === 'reveal') {
    const currentComment = comments[revealIndex];
    const writer = players[currentComment?.writerIndex];
    const isFlipped = flipped.includes(revealIndex);

    return (
      <div className="min-h-screen bg-background flex flex-col p-4" dir="rtl">
        <div className="flex items-center justify-center gap-3 mb-6">
          <Avatar name={target?.name} image={target?.image} size="sm" />
          <div className="text-center">
            <p className="text-muted-foreground text-sm">مرحلة الكشف</p>
            <p className="font-black text-xl">{target?.name}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{revealIndex + 1} من {comments.length}</p>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center">
          {!isFlipped ? (
            <button
              onClick={() => setFlipped(prev => [...prev, revealIndex])}
              className="w-full max-w-sm aspect-[3/4] rounded-3xl glass border border-white/20 flex flex-col items-center justify-center gap-4 transition-all active:scale-95 glow">
              <div className="text-6xl">🃏</div>
              <p className="text-white/70">اضغط لقراءة التعليق</p>
            </button>
          ) : (
            <div className="w-full max-w-sm animate-in">
              <div className="card-base p-6 mb-4">
                <p className="text-xl font-semibold leading-relaxed text-center">"{currentComment?.text}"</p>
              </div>

              {mode === 'detective' && !guessResult && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground text-center mb-3">من كتب هذا؟</p>
                  {writers.map((w) => (
                    <button key={w.id}
                      onClick={() => setGuess(w.id)}
                      className={`w-full card-base flex items-center gap-3 transition-all ${guess === w.id ? 'border-primary bg-primary/10' : ''}`}>
                      <Avatar name={w.name} image={w.image} size="sm" />
                      <span className="font-bold flex-1 text-right">{w.name}</span>
                      {guess === w.id && <Check className="w-4 h-4 text-primary" />}
                    </button>
                  ))}
                  {guess && (
                    <button onClick={() => {
                      const isCorrect = players[currentComment.writerIndex]?.id === guess;
                      setGuessResult(isCorrect ? 'correct' : 'wrong');
                      if (isCorrect) {
                        setScores(s => ({ ...s, [target.id]: (s[target.id] || 0) + 1 }));
                      } else {
                        const writerPlayer = players[currentComment.writerIndex];
                        if (writerPlayer) setScores(s => ({ ...s, [writerPlayer.id]: (s[writerPlayer.id] || 0) + 1 }));
                      }
                    }} className="w-full btn-primary mt-2">تحقق ✅</button>
                  )}
                </div>
              )}

              {mode === 'detective' && guessResult && (
                <div className={`card-base text-center p-4 mb-4 ${guessResult === 'correct' ? 'border-green-500/50 bg-green-500/10' : 'border-red-500/50 bg-red-500/10'}`}>
                  <p className="text-2xl mb-2">{guessResult === 'correct' ? '🎉 صحيح!' : '❌ خطأ!'}</p>
                  {showKnown && writer && (
                    <div className="flex items-center justify-center gap-2 mt-2">
                      <Avatar name={writer.name} image={writer.image} size="sm" />
                      <p className="font-bold">{writer.name}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-4">
          {isFlipped && (mode === 'honest' || guessResult) && (
            revealIndex + 1 < comments.length ? (
              <button onClick={() => { setRevealIndex(prev => prev + 1); setGuess(null); setGuessResult(null); }}
                className="flex-1 btn-primary">
                التالي →
              </button>
            ) : (
              <button onClick={() => setPhase('summary')} className="flex-1 btn-primary glow">
                النتائج 🏆
              </button>
            )
          )}
        </div>
      </div>
    );
  }

  // ===== SUMMARY =====
  if (phase === 'summary') {
    return (
      <div className="min-h-screen bg-background flex flex-col p-4" dir="rtl">
        <h2 className="text-2xl font-black text-center mb-6">🏆 الملخص</h2>
        {mode === 'detective' && (
          <div className="space-y-3 mb-6">
            {players.map(p => (
              <div key={p.id} className="card-base flex items-center gap-3">
                <Avatar name={p.name} image={p.image} />
                <span className="flex-1 font-bold">{p.name}</span>
                <span className="text-primary font-black text-xl">{scores[p.id] || 0} نقطة</span>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-3 mt-auto">
          <button onClick={() => navigate('/')} className="flex-1 btn-primary">
            لعبة جديدة 🎮
          </button>
          <button onClick={() => navigate('/')} className="btn-secondary px-6">
            خروج
          </button>
        </div>
      </div>
    );
  }

  return null;
}