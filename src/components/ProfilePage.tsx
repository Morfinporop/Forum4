import { useState, useRef } from 'react';
import { useForumStore } from '../store';

export default function ProfilePage() {
  const { currentUser, logout, updateProfile, roles, posts } = useForumStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const handleStartEdit = () => {
    if (currentUser) {
      setEditName(currentUser.name);
      setEditBio(currentUser.bio || '');
      setIsEditing(true);
    }
  };

  const handleSave = async () => {
    await updateProfile({ name: editName, bio: editBio });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateProfile({ avatar: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateProfile({ banner: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const loginViaSteam = () => {
    const returnUrl = window.location.origin + window.location.pathname;
    const steamLoginUrl = `https://steamcommunity.com/openid/login?openid.ns=http://specs.openid.net/auth/2.0&openid.mode=checkid_setup&openid.return_to=${encodeURIComponent(returnUrl)}&openid.realm=${encodeURIComponent(window.location.origin)}&openid.identity=http://specs.openid.net/auth/2.0/identifier_select&openid.claimed_id=http://specs.openid.net/auth/2.0/identifier_select`;
    window.location.href = steamLoginUrl;
  };

  if (!currentUser) {
    return (
      <div className="glass rounded-2xl p-8 text-center animate-fade-in">
        <img
          src="https://api.iconify.design/ph:user-circle-fill.svg?color=white"
          alt=""
          className="w-24 h-24 mx-auto mb-6 opacity-20"
        />
        <h1 className="text-2xl font-bold mb-2">Профиль</h1>
        <p className="text-white/60 mb-8">Войдите через Steam для доступа к форуму</p>
        
        <button
          onClick={loginViaSteam}
          className="inline-flex items-center gap-3 px-6 py-3 bg-[#1b2838] hover:bg-[#2a475e] rounded-xl font-medium transition-all duration-200 hover:scale-105"
        >
          <img
            src="https://api.iconify.design/mdi:steam.svg?color=white"
            alt=""
            className="w-6 h-6"
          />
          Войти через Steam
        </button>
      </div>
    );
  }

  const role = roles.find(r => r.id === currentUser.role);
  const userPosts = posts.filter(p => p.authorId === currentUser.steamId64);
  const userReplies = posts.reduce((acc, p) => 
    acc + (p.replies?.filter(r => r.authorId === currentUser.steamId64).length || 0), 0
  );
  const receivedLikes = posts.reduce((acc, p) => {
    let likes = p.authorId === currentUser.steamId64 ? (p.likes || 0) : 0;
    likes += (p.replies || [])
      .filter(r => r.authorId === currentUser.steamId64)
      .reduce((a, r) => a + (r.likes || 0), 0);
    return acc + likes;
  }, 0);

  return (
    <div className="animate-fade-in">
      {/* Banner */}
      <div 
        className="relative h-48 rounded-t-2xl bg-gradient-to-br from-white/10 to-white/5 overflow-hidden"
        style={currentUser.banner ? {
          backgroundImage: `url(${currentUser.banner})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        } : undefined}
      >
        <input
          ref={bannerInputRef}
          type="file"
          accept="image/*,image/gif,video/*"
          onChange={handleBannerChange}
          className="hidden"
        />
        <button
          onClick={() => bannerInputRef.current?.click()}
          className="absolute bottom-4 right-4 p-2 glass rounded-lg hover:bg-white/20 transition-colors"
        >
          <img src="https://api.iconify.design/ph:camera-fill.svg?color=white" alt="" className="w-5 h-5" />
        </button>
      </div>

      {/* Profile card */}
      <div className="glass rounded-b-2xl p-6 -mt-16 relative">
        {/* Avatar */}
        <div className="relative inline-block mb-4">
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*,image/gif,video/*"
            onChange={handleAvatarChange}
            className="hidden"
          />
          {currentUser.avatar?.startsWith('data:video') ? (
            <video 
              src={currentUser.avatar} 
              className="w-24 h-24 rounded-xl object-cover border-4 border-[#0a0a0a]"
              autoPlay
              loop
              muted
            />
          ) : (
            <img
              src={currentUser.avatar || 'https://api.iconify.design/ph:user-fill.svg?color=white'}
              alt=""
              className="w-24 h-24 rounded-xl object-cover border-4 border-[#0a0a0a]"
            />
          )}
          <button
            onClick={() => avatarInputRef.current?.click()}
            className="absolute -bottom-2 -right-2 p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
          >
            <img src="https://api.iconify.design/ph:camera-fill.svg?color=white" alt="" className="w-4 h-4" />
          </button>
        </div>

        {/* Info */}
        {isEditing ? (
          <div className="space-y-4 mb-6">
            <div>
              <label className="text-sm text-white/50 block mb-1">Имя</label>
              <input
                type="text"
                value={editName}
                onChange={e => setEditName(e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:border-white/30 transition-colors"
              />
            </div>
            <div>
              <label className="text-sm text-white/50 block mb-1">Описание</label>
              <textarea
                value={editBio}
                onChange={e => setEditBio(e.target.value)}
                className="w-full h-24 px-4 py-2 bg-white/5 border border-white/10 rounded-lg resize-none focus:outline-none focus:border-white/30 transition-colors"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 bg-white text-black rounded-lg font-medium hover:bg-white/90 transition-colors"
              >
                Сохранить
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
              >
                Отмена
              </button>
            </div>
          </div>
        ) : (
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold">{currentUser.name}</h1>
              {role && (
                <span 
                  className="px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1"
                  style={{ backgroundColor: `${role.color}20`, color: role.color }}
                >
                  <img src={`https://api.iconify.design/${role.icon}.svg?color=${encodeURIComponent(role.color)}`} alt="" className="w-3 h-3" />
                  {role.name}
                </span>
              )}
            </div>
            <p className="text-white/60">{currentUser.bio || 'Нет описания'}</p>
          </div>
        )}

        {/* SteamIDs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <div className="bg-white/5 rounded-lg p-3">
            <p className="text-xs text-white/40 mb-1">SteamID64</p>
            <p className="font-mono text-sm">{currentUser.steamId64}</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3">
            <p className="text-xs text-white/40 mb-1">SteamID32</p>
            <p className="font-mono text-sm">{currentUser.steamId32}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-white/5 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold">{userPosts.length}</p>
            <p className="text-xs text-white/50">Тем</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold">{userReplies}</p>
            <p className="text-xs text-white/50">Ответов</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold">{receivedLikes}</p>
            <p className="text-xs text-white/50">Лайков</p>
          </div>
        </div>

        {/* Actions */}
        {!isEditing && (
          <div className="flex gap-2">
            <button
              onClick={handleStartEdit}
              className="px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors flex items-center gap-2"
            >
              <img src="https://api.iconify.design/ph:pencil-fill.svg?color=white" alt="" className="w-4 h-4" />
              Редактировать
            </button>
            <a
              href={`https://steamcommunity.com/profiles/${currentUser.steamId64}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-[#1b2838] hover:bg-[#2a475e] rounded-lg transition-colors flex items-center gap-2"
            >
              <img src="https://api.iconify.design/mdi:steam.svg?color=white" alt="" className="w-4 h-4" />
              Steam профиль
            </a>
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors flex items-center gap-2"
            >
              <img src="https://api.iconify.design/ph:sign-out-fill.svg?color=%23f87171" alt="" className="w-4 h-4" />
              Выйти
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
