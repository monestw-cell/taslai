import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getQuestionsByCategories, getAllCategories, getRandomQuestion, CATEGORY_ICONS } from '../lib/questions';
import { getCustomQuestions } from '../lib/storage';
import { ChevronRight, Check, Trophy } from 'lucide-react';
import Avatar from '../components/Avatar';

export default function VotingBox() {
  const navigate = useNavigate();
  const { players = [] } = useLocation().state || {};

  const [phase, setPhase] = useState('setup');
  const [selectedCats, setSelectedCats] = useState(['الحراق', 'مقارنة']);
  const [categories, setCategories] = useState([]);
  const [currentQ, setCurrentQ] = useState(null);
  const [voterIndex, setVoterIndex] = useState(0);
  const [votes, setVotes] = useState({});
  const [currentVote, setCurrentVote] = useState(null);
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    const custom = getCustomQuestions();
    const cats = getAllCategories(custom);
    setCategories(cats);
  }, []);

  const toggleCat = (cat) => {
    setSelectedCats(prev =>
      prev.includes(cat) ? (prev.length > 1 ? prev.filter(c => c !== cat) : prev) : [...prev, cat]
    );
  };

  const startPlay = () => {
    const custom = getCustomQuestions();
    const pool = getQuestionsByCategories(selectedCats, custom);
    const q = getRandomQuestion(pool, []);
    setCurrentQ(q);
    setVoterIndex(0);
    setVotes({});
    setCurrentVote(null);
    setPassed(false);
    setPhase('vote');
  };

  const handleVote = () => {
    if (!currentVote) return;
    setVotes(prev => ({ ...prev, [currentVote]: (prev[currentVote] || 0) + 1 }));
    const nextIndex = voterIndex + 1;
    if (nextIndex >= players.length) {
      setPhase('results');
    } else {
      setVoterIndex(nextIndex);
      setCurrentVote(null);
      setPassed(true);
    }
  };

  // Setup
  if (phase === 'setup') {
    return (
      <div className="min-h-screen bg-background p-4 flex flex-col" dir="rtl">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/')} className="p-2 rounded-xl bg-secondary">
            <ChevronRight className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-black">🗳️ صندوق التصويت</h1>
        </div>
        <h2 className="font-bold mb-3">فئات الأسئلة</h2>
        <div className="grid grid-cols-2 gap-3 flex-1">
          {categories.map(cat => {
            const isSel = selectedCats.includes(cat);
            return (
              <button key={cat} onClick={() => toggleCat(cat)}
                className={`card-base flex items-center gap-2 transition-all ${isSel ? 'border-primary bg-primary/10' : ''}`}>
                <span className="text-2xl">{CATEGORY_ICONS[cat] || '❓'}</span>
                <span className="font-bold">{cat}</span>
                {isSel && <Check className="w-4 h-4 text-primary mr-auto" />}
              </button>
            );
          })}
        </div>
        <button onClick={startPlay} className="btn-primary glow mt-6">ابدأ التصويت →</button>
      </div>
    );
  }

  // Pass screen
  if (passed) {
    const voter = players[voterIndex];
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center" dir="rtl">
        <div className="text-6xl mb-4">📱</div>
        <h2 className="text-2xl font-black mb-4">مرر الجوال إلى</h2>
        <Avatar name={voter?.name} image={voter?.image} size="lg" />
        <p className="text-2xl font-black text-primary mt-3">{voter?.name}</p>
        <p className="text-muted-foreground text-sm mt-2">لا أحد يرى صوتك 🔒</p>
        <button onClick={() => setPassed(false)} className="btn-primary mt-8 px-10">جاهز ✅</button>
      </div>
    );
  }

  // Vote
  if (phase === 'vote') {
    const voter = players[voterIndex];
    const others = players.filter((_, i) => i !== voterIndex);
    return (
      <div className="min-h-screen bg-background flex flex-col p-4" dir="rtl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Avatar name={voter?.name} image={voter?.image} size="sm" />
            <p className="font-black">{voter?.name}</p>
          </div>
          <div className="flex gap-1">
            {players.map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full ${i < voterIndex ? 'bg-primary' : i === voterIndex ? 'bg-accent' : 'bg-secondary'}`} />
            ))}
          </div>
        </div>

        <div className="card-base p-6 text-center mb-6">
          <p className="text-xs text-muted-foreground mb-2">{CATEGORY_ICONS[currentQ?.category]} {currentQ?.category}</p>
          <p className="text-xl font-bold">{currentQ?.text}</p>
        </div>

        <p className="text-muted-foreground text-sm mb-3 text-center">صوّت لشخص واحد 👇</p>

        <div className="space-y-2 flex-1">
          {others.map(p => (
            <button key={p.id} onClick={() => setCurrentVote(p.id)}
              className={`w-full card-base flex items-center gap-3 transition-all ${currentVote === p.id ? 'border-primary bg-primary/10 scale-[1.02]' : ''}`}>
              <Avatar name={p.name} image={p.image} />
              <span className="flex-1 font-bold text-lg text-right">{p.name}</span>
              {currentVote === p.id && <Check className="w-5 h-5 text-primary" />}
            </button>
          ))}
        </div>

        <button onClick={handleVote} disabled={!currentVote}
          className={`btn-primary mt-4 ${!currentVote ? 'opacity-40' : 'glow'}`}>
          تأكيد التصويت 🗳️
        </button>
      </div>
    );
  }

  // Results
  if (phase === 'results') {
    const sorted = [...players].sort((a, b) => (votes[b.id] || 0) - (votes[a.id] || 0));
    const maxVotes = votes[sorted[0]?.id] || 0;
    const winners = sorted.filter(p => (votes[p.id] || 0) === maxVotes);
    const isTie = winners.length > 1 && maxVotes > 0;

    return (
      <div className="min-h-screen bg-background flex flex-col p-4" dir="rtl">
        <h2 className="text-2xl font-black text-center mb-2">🗳️ النتائج</h2>
        <div className="card-base p-4 text-center mb-6">
          <p className="text-muted-foreground text-xs mb-1">{CATEGORY_ICONS[currentQ?.category]} {currentQ?.category}</p>
          <p className="font-bold">{currentQ?.text}</p>
        </div>

        <div className="space-y-3 flex-1">
          {sorted.map((p) => {
            const voteCount = votes[p.id] || 0;
            const isWinner = voteCount === maxVotes && maxVotes > 0;
            const pct = maxVotes > 0 ? (voteCount / players.length) * 100 : 0;
            return (
              <div key={p.id} className={`card-base ${isWinner ? 'border-accent bg-accent/10' : ''}`}>
                <div className="flex items-center gap-3 mb-2">
                  <Avatar name={p.name} image={p.image} size="sm" />
                  <span className="flex-1 font-bold">{p.name}</span>
                  {isWinner && <Trophy className="w-5 h-5 text-accent" />}
                  <span className={`font-black text-xl ${isWinner ? 'text-accent' : 'text-muted-foreground'}`}>
                    {voteCount} 🗳️
                  </span>
                </div>
                <div className="w-full bg-secondary rounded-full h-2">
                  <div className={`h-2 rounded-full transition-all duration-700 ${isWinner ? 'bg-accent' : 'bg-primary/50'}`}
                    style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        {isTie && (
          <div className="card-base mt-4 text-center border-yellow-500/50 bg-yellow-500/10">
            <p className="font-bold text-yellow-400">⚖️ تعادل!</p>
            <p className="text-sm text-muted-foreground mt-1">
              {winners.map(w => w.name).join(' و ')} حصلوا على نفس عدد الأصوات
            </p>
          </div>
        )}

        {!isTie && maxVotes > 0 && (
          <div className="card-base mt-4 text-center border-accent/50 bg-accent/10">
            <Avatar name={winners[0]?.name} image={winners[0]?.image} size="lg" />
            <p className="font-black text-xl text-accent mt-2">{winners[0]?.name} 🏆</p>
            <p className="text-muted-foreground text-sm mt-1">حصل على {maxVotes} صوت</p>
          </div>
        )}

        <div className="flex gap-3 mt-4">
          <button onClick={startPlay} className="flex-1 btn-primary glow">جولة جديدة 🔄</button>
          <button onClick={() => navigate('/')} className="btn-secondary px-6">خروج</button>
        </div>
      </div>
    );
  }

  return null;
}