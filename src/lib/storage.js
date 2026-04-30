// Local storage helpers for offline persistence

const KEYS = {
  FRIENDS: 'tasali_friends',
  CUSTOM_QUESTIONS: 'tasali_custom_questions',
  SETTINGS: 'tasali_settings',
};

// Friends
export function getFriends() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.FRIENDS) || '[]');
  } catch { return []; }
}

export function saveFriends(friends) {
  localStorage.setItem(KEYS.FRIENDS, JSON.stringify(friends));
}

export function addFriend(name, emoji = '', image = null) {
  const friends = getFriends();
  const friend = { id: Date.now().toString(), name, emoji, image, createdAt: Date.now() };
  friends.push(friend);
  saveFriends(friends);
  return friend;
}

export function deleteFriend(id) {
  const friends = getFriends().filter(f => f.id !== id);
  saveFriends(friends);
}

export function updateFriend(id, updates) {
  const friends = getFriends().map(f => f.id === id ? { ...f, ...updates } : f);
  saveFriends(friends);
}

// Custom Questions
export function getCustomQuestions() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.CUSTOM_QUESTIONS) || '[]');
  } catch { return []; }
}

export function addCustomQuestion(question) {
  const questions = getCustomQuestions();
  const q = { id: 'custom_' + Date.now(), ...question, isCustom: true };
  questions.push(q);
  localStorage.setItem(KEYS.CUSTOM_QUESTIONS, JSON.stringify(questions));
  return q;
}

export function deleteCustomQuestion(id) {
  const questions = getCustomQuestions().filter(q => q.id !== id);
  localStorage.setItem(KEYS.CUSTOM_QUESTIONS, JSON.stringify(questions));
}

// Settings
export function getSettings() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.SETTINGS) || '{}');
  } catch { return {}; }
}

export function saveSetting(key, value) {
  const settings = getSettings();
  settings[key] = value;
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}