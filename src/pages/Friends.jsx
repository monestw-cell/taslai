import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFriends, addFriend, deleteFriend, updateFriend } from '../lib/storage';
import { UserPlus, Trash2, Edit3, ChevronRight, Check, X, Camera } from 'lucide-react';
import Avatar from '../components/Avatar';

function ImagePicker({ image, onChange }) {
  const ref = useRef();

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange(ev.target.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        <Avatar name=" " image={image} size="lg" />
        <button
          type="button"
          onClick={() => ref.current.click()}
          className="absolute -bottom-1 -right-1 w-7 h-7 bg-primary rounded-full flex items-center justify-center shadow-lg"
        >
          <Camera className="w-3.5 h-3.5 text-primary-foreground" />
        </button>
      </div>
      <div>
        <p className="font-semibold text-sm">صورة شخصية</p>
        <button
          type="button"
          onClick={() => ref.current.click()}
          className="text-primary text-sm underline mt-0.5"
        >
          {image ? 'تغيير الصورة' : 'رفع صورة'}
        </button>
        {image && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-destructive text-sm underline mt-0.5 mr-3"
          >
            حذف
          </button>
        )}
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
}

export default function Friends() {
  const navigate = useNavigate();
  const [friends, setFriends] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newImage, setNewImage] = useState(null);
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editImage, setEditImage] = useState(null);

  useEffect(() => { setFriends(getFriends()); }, []);

  const handleAdd = () => {
    if (!newName.trim()) return;
    addFriend(newName.trim(), '', newImage);
    setFriends(getFriends());
    setNewName('');
    setNewImage(null);
    setShowAdd(false);
  };

  const handleDelete = (id) => {
    deleteFriend(id);
    setFriends(getFriends());
  };

  const startEdit = (f) => {
    setEditId(f.id);
    setEditName(f.name);
    setEditImage(f.image || null);
  };

  const handleSaveEdit = () => {
    updateFriend(editId, { name: editName, image: editImage });
    setFriends(getFriends());
    setEditId(null);
  };

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <div className="flex items-center gap-3 p-4 pt-safe">
        <button onClick={() => navigate('/')} className="p-2 rounded-xl bg-secondary">
          <ChevronRight className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-black">الأصدقاء 👥</h1>
      </div>

      <div className="p-4 space-y-3 pb-32">
        {friends.length === 0 && !showAdd && (
          <div className="text-center py-16 text-muted-foreground">
            <div className="text-6xl mb-4">👥</div>
            <p className="text-lg font-semibold">لا يوجد أصدقاء بعد</p>
            <p className="text-sm mt-1">أضف أصدقاءك لتبدأ اللعب!</p>
          </div>
        )}

        {friends.map(f => (
          <div key={f.id} className="card-base flex items-center gap-3 animate-in">
            {editId === f.id ? (
              <div className="flex-1 space-y-4">
                <ImagePicker image={editImage} onChange={setEditImage} />
                <input
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  className="w-full bg-secondary rounded-xl px-4 py-3 text-base outline-none"
                  placeholder="اسم الصديق"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button onClick={handleSaveEdit} className="flex-1 flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2 rounded-xl font-bold">
                    <Check className="w-4 h-4" /> حفظ
                  </button>
                  <button onClick={() => setEditId(null)} className="flex-1 flex items-center justify-center gap-2 bg-secondary py-2 rounded-xl">
                    <X className="w-4 h-4" /> إلغاء
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Avatar name={f.name} image={f.image} />
                <div className="flex-1">
                  <p className="font-bold text-lg">{f.name}</p>
                </div>
                <button onClick={() => startEdit(f)} className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary">
                  <Edit3 className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(f.id)} className="p-2 rounded-lg text-destructive hover:bg-destructive/20">
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        ))}

        {showAdd && (
          <div className="card-base space-y-4 animate-in">
            <ImagePicker image={newImage} onChange={setNewImage} />
            <input
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
              autoFocus
              className="w-full bg-secondary rounded-xl px-4 py-3 text-base outline-none"
              placeholder="اسم الصديق"
            />
            <div className="flex gap-2">
              <button onClick={handleAdd} className="flex-1 btn-primary py-3 text-base">إضافة</button>
              <button onClick={() => { setShowAdd(false); setNewImage(null); }} className="btn-secondary px-4">إلغاء</button>
            </div>
          </div>
        )}
      </div>

      {!showAdd && (
        <div className="fixed bottom-6 left-0 right-0 flex justify-center px-4">
          <button onClick={() => setShowAdd(true)}
            className="btn-primary flex items-center gap-3 glow w-full max-w-sm justify-center">
            <UserPlus className="w-5 h-5" />
            إضافة صديق
          </button>
        </div>
      )}
    </div>
  );
}