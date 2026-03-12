import { useState } from 'react';
import { useForumStore } from '../store';
import CreatePostModal from './CreatePostModal';

interface ChannelViewProps {
  channelId: string;
  onBack: () => void;
  onOpenPost: (postId: string) => void;
}

export default function ChannelView({ channelId, onBack, onOpenPost }: ChannelViewProps) {
  const { channels, posts, currentUser } = useForumStore();
  const [showCreatePost, setShowCreatePost] = useState(false);

  const channel = channels.find(c => c.id === channelId);
  const channelPosts = posts
    .filter(p => p.channelId === channelId && !p.isHidden)
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  if (!channel) {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <p className="text-white/60">Канал не найден</p>
        <button onClick={onBack} className="mt-4 text-white/80 hover:text-white transition-colors">
          Вернуться
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="glass rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <img
              src="https://api.iconify.design/ph:arrow-left-bold.svg?color=white"
              alt="Back"
              className="w-5 h-5"
            />
          </button>
          <div>
            <h1 className="text-xl font-bold">{channel.name}</h1>
            <p className="text-sm text-white/50">{channel.description}</p>
          </div>
        </div>
        {currentUser && (
          <button
            onClick={() => setShowCreatePost(true)}
            className="px-4 py-2 bg-white text-black rounded-lg font-medium hover:bg-white/90 transition-all duration-200 hover:scale-105"
          >
            Создать тему
          </button>
        )}
      </div>

      {/* Posts */}
      {channelPosts.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <img
            src="https://api.iconify.design/ph:chat-circle-text-fill.svg?color=white"
            alt=""
            className="w-16 h-16 mx-auto mb-4 opacity-20"
          />
          <h2 className="text-xl font-semibold text-white/60 mb-2">Нет тем</h2>
          <p className="text-white/40">Будьте первым, кто создаст тему</p>
        </div>
      ) : (
        <div className="space-y-2">
          {channelPosts.map(post => (
            <button
              key={post.id}
              onClick={() => !post.isClosed && onOpenPost(post.id)}
              disabled={post.isClosed}
              className={`w-full glass rounded-xl p-4 flex items-center gap-4 text-left transition-all duration-200 group ${
                post.isClosed 
                  ? 'opacity-60 cursor-not-allowed' 
                  : 'hover:bg-white/10 hover:scale-[1.01]'
              }`}
            >
              {/* Author avatar */}
              <img
                src={post.authorAvatar || 'https://api.iconify.design/ph:user-fill.svg?color=white'}
                alt=""
                className="w-12 h-12 rounded-lg object-cover shrink-0"
              />

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  {post.isPinned && (
                    <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 text-xs rounded-full flex items-center gap-1">
                      <img src="https://api.iconify.design/ph:push-pin-fill.svg?color=%23f59e0b" alt="" className="w-3 h-3" />
                      Закреплено
                    </span>
                  )}
                  {post.isClosed && (
                    <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs rounded-full">
                      Закрыто
                    </span>
                  )}
                  {post.isLocked && (
                    <span className="px-2 py-0.5 bg-orange-500/20 text-orange-400 text-xs rounded-full">
                      Ответы запрещены
                    </span>
                  )}
                  <h3 className="font-semibold truncate">{post.title}</h3>
                </div>
                <p className="text-sm text-white/50 truncate">{post.content}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-white/40">
                  <span>{post.authorName}</span>
                  <span>•</span>
                  <span>{new Date(post.createdAt).toLocaleDateString('ru-RU')}</span>
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-4 text-sm text-white/40 shrink-0">
                <div className="flex items-center gap-1">
                  <img src="https://api.iconify.design/ph:chat-circle-fill.svg?color=white" alt="" className="w-4 h-4 opacity-50" />
                  <span>{post.replies?.length || 0}</span>
                </div>
                <div className="flex items-center gap-1">
                  <img src="https://api.iconify.design/ph:eye-fill.svg?color=white" alt="" className="w-4 h-4 opacity-50" />
                  <span>{post.views || 0}</span>
                </div>
                <div className="flex items-center gap-1">
                  <img src="https://api.iconify.design/ph:heart-fill.svg?color=white" alt="" className="w-4 h-4 opacity-50" />
                  <span>{post.likes || 0}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Create post modal */}
      {showCreatePost && (
        <CreatePostModal
          channelId={channelId}
          onClose={() => setShowCreatePost(false)}
        />
      )}
    </div>
  );
}
