import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFriends } from '../lib/storage';
import { Users, Settings } from 'lucide-react';

const GAMES = [
  {
    id: 'express',
    title: 'عبّرلي',
    icon: '🎭',
    desc: 'عبّر عن الهدف وهو يخمن مين قال كل شيء',
    color: 'game-card-1',
    minPlayers: 3,
  },
  {
    id: 'question_per_head',
    title: 'سؤال لكل رأس',
    icon: '🃏',
    desc: 'كل لاعب يجيب على سؤاله الخاص بصوته',
    color: 'game-card-2',
    minPlayers: 2,
  },
  {
    id: 'everyone_answers',
    title: 'الكل يجاوب',
    icon: '📢',
    desc: 'سؤال واحد والجميع يتناقشون ويجيبون',
    color: 'game-card-3',
    minPlayers: 2,
  },
  {
    id: 'voting_box',
    title: 'صندوق التصويت',
    icon: '🗳️',
    desc: 'صوّت سرًا على من ينطبق عليه السؤال',
    color: 'game-card-4',
    minPlayers: 3,
  },
];

export default function Home() {
  const navigate = useNavigate();
  const [friendCount, setFriendCount] = useState(0);




  useEffect(() => {
    setFriendCount(getFriends().length);
  }, []);


  const handleGame = (game) => {
    navigate('/setup', {
      state: {
        gameMode: game.id,
        gameTitle: game.title + ' ' + game.icon,
        minPlayers: game.minPlayers,
      }
    });
  };

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <div className="p-4 pt-6 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-foreground">تسالي</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {friendCount > 0 ? `${friendCount} أصدقاء مسجلين` : 'أضف أصدقاءك أولاً'}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => navigate('/friends')}
            className="p-3 rounded-2xl bg-secondary relative">
            <Users className="w-5 h-5" />
            {friendCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {friendCount}
              </span>
            )}
          </button>
          <button onClick={() => navigate('/settings')} className="p-3 rounded-2xl bg-secondary">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>


      {/* Banner if no friends */}
      {friendCount === 0 && (
        <div className="mx-4 mb-4 p-4 rounded-2xl bg-primary/20 border border-primary/30 animate-in">
          <p className="font-bold text-primary">👋 مرحباً بك في تسالي!</p>
          <p className="text-sm text-muted-foreground mt-1">أضف أصدقاءك أولاً لتتمكن من اللعب</p>
          <button onClick={() => navigate('/friends')}
            className="mt-3 btn-primary py-2 px-6 text-sm">
            إضافة أصدقاء →
          </button>
        </div>
      )}

      {/* Games Grid */}
      <div className="p-4 grid grid-cols-2 gap-4 pb-8">
        {GAMES.map((game, i) => (
          <button key={game.id} onClick={() => handleGame(game)}
            className={`${game.color} rounded-3xl p-4 text-white flex flex-col items-start gap-2 min-h-[160px] transition-all duration-200 active:scale-95 shadow-lg`}
            style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="text-5xl">{game.icon}</div>
            <div className="flex-1" />
            <div>
              <p className="font-black text-xl leading-tight">{game.title}</p>
              <p className="text-white/75 text-xs mt-1 leading-snug">{game.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Footer */}
      <div className="text-center pb-8 text-muted-foreground text-xs space-y-1">
        <p>تسالي v1.0 — ألعاب للجلسات 🎮</p>
        <p style={{opacity: 0.6}}>برمجة وتصميم الحنيوك مؤنس وائل الطويل</p>
      </div>
    </div>
  );
}