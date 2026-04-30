import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Plus, Trash2, Users } from 'lucide-react';
import { getCustomQuestions, addCustomQuestion, deleteCustomQuestion } from '../lib/storage';
import { getAllCategories, CATEGORY_ICONS } from '../lib/questions';

export default function Settings() {
  const navigate = useNavigate();
  const [customQuestions, setCustomQuestions] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newText, setNewText] = useState('');
  const [newCat, setNewCat] = useState('عامة');

  useEffect(() => {
    setCustomQuestions(getCustomQuestions());
  }, []);

  const handleAdd = () => {
    if (!newText.trim()) return;
    addCustomQuestion({ text: newText.trim(), category: newCat, icon: CATEGORY_ICONS[newCat] || '❓', intensity: 'medium', follow_up: '' });
    setCustomQuestions(getCustomQuestions());
    setNewText('');
    setShowAdd(false);
  };

  const handleDelete = (id) => {
    deleteCustomQuestion(id);
    setCustomQuestions(getCustomQuestions());
  };

  const categories = getAllCategories();

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <div className="flex items-center gap-3 p-4 pt-safe">
        <button onClick={() => navigate('/')} className="p-2 rounded-xl bg-secondary">
          <ChevronRight className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-black">الإعدادات ⚙️</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* Friends */}
        <div className="card-base">
          <h2 className="font-bold text-lg mb-3">👥 إدارة الأصدقاء</h2>
          <button onClick={() => navigate('/friends')}
            className="w-full btn-secondary flex items-center gap-3 justify-center">
            <Users className="w-4 h-4" />
            إدارة قائمة الأصدقاء
          </button>
        </div>

        {/* Custom Questions */}
        <div className="card-base">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-lg">❓ أسئلة مخصصة</h2>
            <button onClick={() => setShowAdd(true)}
              className="p-2 rounded-xl bg-primary text-primary-foreground">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {showAdd && (
            <div className="space-y-3 mb-4 p-3 bg-secondary rounded-2xl animate-in">
              <textarea value={newText} onChange={e => setNewText(e.target.value)}
                className="w-full bg-background rounded-xl px-3 py-2 text-sm outline-none resize-none min-h-[80px]"
                placeholder="اكتب سؤالك هنا..." />
              <select value={newCat} onChange={e => setNewCat(e.target.value)}
                className="w-full bg-background rounded-xl px-3 py-2 text-sm outline-none">
                {categories.map(c => <option key={c} value={c}>{CATEGORY_ICONS[c]} {c}</option>)}
              </select>
              <div className="flex gap-2">
                <button onClick={handleAdd} className="flex-1 btn-primary py-2 text-sm">إضافة</button>
                <button onClick={() => setShowAdd(false)} className="btn-secondary px-4 text-sm">إلغاء</button>
              </div>
            </div>
          )}

          {customQuestions.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-4">لا توجد أسئلة مخصصة</p>
          ) : (
            <div className="space-y-2">
              {customQuestions.map(q => (
                <div key={q.id} className="flex items-start gap-2 p-3 bg-secondary rounded-xl">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{q.text}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{CATEGORY_ICONS[q.category]} {q.category}</p>
                  </div>
                  <button onClick={() => handleDelete(q.id)} className="p-1.5 text-destructive hover:bg-destructive/20 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* About */}
        <div className="card-base text-center">
          <div className="text-5xl mb-3">🎭</div>
          <h2 className="font-black text-xl">تسالي</h2>
          <p className="text-muted-foreground text-sm mt-1">الإصدار 1.0</p>
          <p className="text-muted-foreground text-xs mt-3 leading-relaxed">
            ألعاب جماعية للجلسات — تعمل بدون إنترنت
          </p>
        </div>
      </div>
    </div>
  );
}