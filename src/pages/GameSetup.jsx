import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getFriends, addFriend } from '../lib/storage';
import { ChevronRight, UserPlus, Check, Camera } from 'lucide-react';
import Avatar from '../components/Avatar';

function QuickImagePicker({ image, onChange }) {
  const ref = useRef();
  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange(ev.target.result);
    reader.readAsDataURL(file);
  };
  return (
    <>
      <div className="relative cursor-pointer" onClick={() => ref.current.click()}>
        <Avatar name=" " image={image} size="lg" />
        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
          <Camera className="w-3 h-3 text-primary-foreground" />
        </div>
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </>
  );
}

export default function GameSetup() {
  const navigate = useNavigate();
  const location = useLocation();
  const { gameMode, gameTitle, minPlayers = 2 } = location.state || {};

  const [friends, setFriends] = useState([]);
  const [selected, setSelected] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newImage, setNewImage] = useState(null);

  useEffect(() => {
    const f = getFriends();
    setFriends(f);
    if (f.length <= 6) setSelected(f.map(p => p.id));
  }, []);

  const toggle = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleAdd = () => {
    if (!newName.trim()) return;
    const f = addFriend(newName.trim(), '', newImage);
    const updated = getFriends();
    setFriends(updated);
    setSelected(prev => [...prev, f.id]);
    setNewName('');
    setNewImage(null);
    setShowAdd(false);
  };

  const routes = {
    express: '/express-game',
    question_per_head: '/question-per-head',
    everyone_answers: '/everyone-answers',
    voting_box: '/voting-box',
  };

  const handleStartGame = () => {
    const players = friends.filter(f => selected.includes(f.id));
    if (players.length < minPlayers) return;
    navigate(routes[gameMode] || '/', { state: { players } });
  };

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <div className="flex items-center gap-3 p-4 pt-safe">
        <button onClick={() => navigate('/')} className="p-2 rounded-xl bg-secondary">
          <ChevronRight className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-black">اختر المشاركين</h1>
          <p className="text-muted-foreground text-sm">{gameTitle}</p>
        </div>
      </div>

      <div className="p-4 space-y-3 pb-40">
        <p className="text-muted-foreground text-sm mb-2">اختر {minPlayers} أشخاص على الأقل للبدء</p>

        {friends.map(f => {
          const isSelected = selected.includes(f.id);
          return (
            <button key={f.id} onClick={() => toggle(f.id)}
              className={`w-full card-base flex items-center gap-3 transition-all duration-200 ${isSelected ? 'border-primary bg-primary/10' : ''}`}>
              <Avatar name={f.name} image={f.image} />
              <div className="flex-1 text-right">
                <p className="font-bold text-lg">{f.name}</p>
              </div>
              <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'bg-primary border-primary' : 'border-muted-foreground'}`}>
                {isSelected && <Check className="w-4 h-4 text-primary-foreground" />}
              </div>
            </button>
          );
        })}

        {showAdd && (
          <div className="card-base space-y-4 animate-in">
            <div className="flex items-center gap-4">
              <QuickImagePicker image={newImage} onChange={setNewImage} />
              <p className="text-sm text-muted-foreground">
                {newImage ? 'تم اختيار الصورة ✅' : 'اضغط لإضافة صورة (اختياري)'}
              </p>
            </div>
            <input value={newName} onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
              autoFocus
              className="w-full bg-secondary rounded-xl px-4 py-3 text-base outline-none"
              placeholder="اسم الصديق" />
            <div className="flex gap-2">
              <button onClick={handleAdd} className="flex-1 btn-primary py-3 text-base">إضافة</button>
              <button onClick={() => { setShowAdd(false); setNewImage(null); }} className="btn-secondary px-4">إلغاء</button>
            </div>
          </div>
        )}

        {friends.length === 0 && !showAdd && (
          <div className="text-center py-12 text-muted-foreground">
            <div className="text-5xl mb-3">👥</div>
            <p>أضف أصدقاء أولاً</p>
          </div>
        )}
      </div>

      <div className="fixed bottom-6 left-0 right-0 px-4 space-y-3">
        {!showAdd && (
          <button onClick={() => setShowAdd(true)}
            className="w-full btn-secondary flex items-center justify-center gap-2">
            <UserPlus className="w-4 h-4" />
            إضافة صديق جديد
          </button>
        )}
        <button onClick={handleStartGame}
          disabled={selected.length < minPlayers}
          className={`w-full btn-primary transition-all ${selected.length < minPlayers ? 'opacity-40 cursor-not-allowed' : 'glow'}`}>
          {selected.length < minPlayers
            ? `يحتاج ${minPlayers - selected.length} أشخاص إضافيين`
            : `ابدأ اللعب (${selected.length} لاعبين) 🎮`}
        </button>
      </div>
    </div>
  );
}