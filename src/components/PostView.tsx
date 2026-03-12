import { useState, useEffect, useRef } from 'react';
import { useForumStore } from '../store';
import VideoPlayer from './VideoPlayer';

interface PostViewProps {
  postId: string;
  onBack: () => void;
}

export default function PostView({ postId, onBack }: PostViewProps) {
  const { 
    posts, currentUser, labels, isAdmin,
    addView, toggleLike, addReply, deleteReply, toggleReplyLike, 
    setReplyLabel, updatePost, deletePost
  } = useForumStore();
  
  const [replyText, setReplyText] = useState('');
  const [replyMedia, setReplyMedia] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showLabelMenu, setShowLabelMenu] = useState<string | null>(null);
  const [mediaViewer, setMediaViewer] = useState<string | null>(null);
  const labelMenuRef = useRef<HTMLDivElement>(null);

  const post = posts.find(p => p.id === postId);

  useEffect(() => {
    if (post) {
      addView(postId);
    }
  }, [postId]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (labelMenuRef.current && !labelMenuRef.current.contains(e.target as Node)) {
        setShowLabelMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!post) {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <p className="text-white/60">Тема не найдена</p>
        <button onClick={onBack} className="mt-4 text-white/80 hover:text-white transition-colors">
          Вернуться
        </button>
      </div>
    );
  }

  const handleSubmitReply = async () => {
    if (!replyText.trim() || !currentUser || isSubmitting) return;
    
    setIsSubmitting(true);
    await addReply(postId, {
      content: replyText,
      authorId: currentUser.steamId64,
      authorName: currentUser.name,
      authorAvatar: currentUser.avatar,
      authorRole: currentUser.role,
      media: replyMedia,
      likes: 0,
      likedBy: []
    });
    setReplyText('');
    setReplyMedia([]);
    setIsSubmitting(false);
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        setReplyMedia(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const isLiked = post.likedBy?.includes(currentUser?.steamId64 || '');
  const canReply = currentUser && !post.isLocked && !post.isClosed;
  const adminUser = isAdmin();

  const handleDownload = async (url: string, filename: string) => {
    try {
      if (url.startsWith('data:')) {
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
      } else {
        const response = await fetch(url);
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(blobUrl);
      }
    } catch (err) {
      console.error('Download error:', err);
    }
  };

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
          <h1 className="text-xl font-bold truncate">{post.title}</h1>
        </div>

        {/* Admin controls */}
        {adminUser && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => updatePost(postId, { isPinned: !post.isPinned })}
              className={`p-2 rounded-lg transition-colors ${post.isPinned ? 'bg-amber-500/20 text-amber-400' : 'hover:bg-white/10 text-white/60'}`}
              title="Закрепить"
            >
              <img src="https://api.iconify.design/ph:push-pin-fill.svg?color=currentColor" alt="" className="w-5 h-5" />
            </button>
            <button
              onClick={() => updatePost(postId, { isLocked: !post.isLocked })}
              className={`p-2 rounded-lg transition-colors ${post.isLocked ? 'bg-orange-500/20 text-orange-400' : 'hover:bg-white/10 text-white/60'}`}
              title="Запретить ответы"
            >
              <img src="https://api.iconify.design/ph:lock-fill.svg?color=currentColor" alt="" className="w-5 h-5" />
            </button>
            <button
              onClick={() => updatePost(postId, { isClosed: !post.isClosed })}
              className={`p-2 rounded-lg transition-colors ${post.isClosed ? 'bg-red-500/20 text-red-400' : 'hover:bg-white/10 text-white/60'}`}
              title="Закрыть тему"
            >
              <img src="https://api.iconify.design/ph:x-circle-fill.svg?color=currentColor" alt="" className="w-5 h-5" />
            </button>
            <button
              onClick={() => updatePost(postId, { isHidden: !post.isHidden })}
              className={`p-2 rounded-lg transition-colors ${post.isHidden ? 'bg-purple-500/20 text-purple-400' : 'hover:bg-white/10 text-white/60'}`}
              title="Скрыть"
            >
              <img src="https://api.iconify.design/ph:eye-slash-fill.svg?color=currentColor" alt="" className="w-5 h-5" />
            </button>
            <button
              onClick={() => { deletePost(postId); onBack(); }}
              className="p-2 rounded-lg hover:bg-red-500/20 text-white/60 hover:text-red-400 transition-colors"
              title="Удалить"
            >
              <img src="https://api.iconify.design/ph:trash-fill.svg?color=currentColor" alt="" className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* Post content */}
      <div className="glass rounded-2xl p-6">
        <div className="flex gap-4">
          <img
            src={post.authorAvatar || 'https://api.iconify.design/ph:user-fill.svg?color=white'}
            alt=""
            className="w-14 h-14 rounded-xl object-cover shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="font-semibold">{post.authorName}</span>
              <span className="text-white/40 text-sm">
                {new Date(post.createdAt).toLocaleString('ru-RU')}
              </span>
            </div>
            <p className="text-white/80 whitespace-pre-wrap">{post.content}</p>

            {/* Media */}
            {post.media && post.media.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mt-4">
                {post.media.map((m, i) => (
                  <div key={i} className="relative group">
                    {m.startsWith('data:video') || m.includes('.mp4') ? (
                      <VideoPlayer src={m} />
                    ) : (
                      <>
                        <img
                          src={m}
                          alt=""
                          className="rounded-lg w-full h-48 object-cover cursor-pointer hover:scale-[1.02] transition-transform"
                          onClick={() => setMediaViewer(m)}
                        />
                        <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleDownload(m, `image_${i}.jpg`)}
                            className="p-2 glass rounded-lg hover:bg-white/20 transition-colors"
                          >
                            <img src="https://api.iconify.design/ph:download-fill.svg?color=white" alt="" className="w-4 h-4" />
                          </button>
                        </div>
                        {/* Watermark */}
                        <span className="absolute bottom-2 right-2 text-white/30 text-xs font-medium pointer-events-none">
                          LostRP
                        </span>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/10">
              <button
                onClick={() => currentUser && toggleLike(postId)}
                disabled={!currentUser}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200 ${
                  isLiked ? 'bg-red-500/20 text-red-400' : 'hover:bg-white/10 text-white/60'
                }`}
              >
                <img 
                  src={`https://api.iconify.design/ph:heart-fill.svg?color=${isLiked ? '%23f87171' : 'white'}`}
                  alt="" 
                  className="w-5 h-5" 
                />
                <span>{post.likes || 0}</span>
              </button>
              <div className="flex items-center gap-2 text-white/40">
                <img src="https://api.iconify.design/ph:eye-fill.svg?color=white" alt="" className="w-5 h-5 opacity-50" />
                <span>{post.views || 0}</span>
              </div>
              <div className="flex items-center gap-2 text-white/40">
                <img src="https://api.iconify.design/ph:chat-circle-fill.svg?color=white" alt="" className="w-5 h-5 opacity-50" />
                <span>{post.replies?.length || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reply form - always on top */}
      {canReply && (
        <div className="glass rounded-2xl p-4">
          <h3 className="font-semibold mb-3">Написать ответ</h3>
          <textarea
            value={replyText}
            onChange={e => setReplyText(e.target.value)}
            placeholder="Ваш ответ..."
            className="w-full h-24 bg-white/5 border border-white/10 rounded-xl p-3 text-white placeholder-white/40 resize-none focus:outline-none focus:border-white/30 transition-colors"
          />
          
          {/* Media preview */}
          {replyMedia.length > 0 && (
            <div className="flex gap-2 mt-2 flex-wrap">
              {replyMedia.map((m, i) => (
                <div key={i} className="relative">
                  {m.startsWith('data:video') ? (
                    <video src={m} className="w-20 h-20 rounded-lg object-cover" />
                  ) : (
                    <img src={m} alt="" className="w-20 h-20 rounded-lg object-cover" />
                  )}
                  <button
                    onClick={() => setReplyMedia(prev => prev.filter((_, idx) => idx !== i))}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
                  >
                    <img src="https://api.iconify.design/ph:x-bold.svg?color=white" alt="" className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between mt-3">
            <label className="cursor-pointer p-2 rounded-lg hover:bg-white/10 transition-colors">
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={handleMediaUpload}
                className="hidden"
              />
              <img src="https://api.iconify.design/ph:image-fill.svg?color=white" alt="" className="w-5 h-5 opacity-60" />
            </label>
            <button
              onClick={handleSubmitReply}
              disabled={!replyText.trim() || isSubmitting}
              className="px-4 py-2 bg-white text-black rounded-lg font-medium hover:bg-white/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Отправка...' : 'Отправить'}
            </button>
          </div>
        </div>
      )}

      {post.isLocked && !post.isClosed && (
        <div className="glass rounded-xl p-4 text-center text-orange-400">
          <img src="https://api.iconify.design/ph:lock-fill.svg?color=%23fb923c" alt="" className="w-6 h-6 mx-auto mb-2" />
          Ответы в этой теме запрещены
        </div>
      )}

      {/* Replies */}
      <div className="space-y-3">
        <h3 className="font-semibold text-white/80">Ответы ({post.replies?.length || 0})</h3>
        
        {(!post.replies || post.replies.length === 0) ? (
          <div className="glass rounded-xl p-6 text-center text-white/40">
            Пока нет ответов
          </div>
        ) : (
          post.replies.map(reply => {
            const replyLiked = reply.likedBy?.includes(currentUser?.steamId64 || '');
            const canDelete = adminUser || reply.authorId === currentUser?.steamId64;

            return (
              <div key={reply.id} className="glass rounded-xl p-4">
                <div className="flex gap-4">
                  <img
                    src={reply.authorAvatar || 'https://api.iconify.design/ph:user-fill.svg?color=white'}
                    alt=""
                    className="w-12 h-12 rounded-lg object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium">{reply.authorName}</span>
                        {reply.label && (
                          <span 
                            className="px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1"
                            style={{ backgroundColor: `${reply.label.color}20`, color: reply.label.color }}
                          >
                            <img src={`https://api.iconify.design/${reply.label.icon}.svg?color=${encodeURIComponent(reply.label.color)}`} alt="" className="w-3 h-3" />
                            {reply.label.name}
                          </span>
                        )}
                        <span className="text-white/40 text-sm">
                          {new Date(reply.createdAt).toLocaleString('ru-RU')}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        {/* Label button for admins */}
                        {adminUser && (
                          <div className="relative" ref={showLabelMenu === reply.id ? labelMenuRef : null}>
                            <button
                              onClick={() => setShowLabelMenu(showLabelMenu === reply.id ? null : reply.id)}
                              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/40 hover:text-white"
                            >
                              <img src="https://api.iconify.design/ph:tag-fill.svg?color=currentColor" alt="" className="w-4 h-4" />
                            </button>
                            {showLabelMenu === reply.id && (
                              <div className="absolute right-0 top-full mt-1 w-40 glass rounded-lg border border-white/10 overflow-hidden z-50">
                                {labels.map(label => (
                                  <button
                                    key={label.id}
                                    onClick={() => {
                                      setReplyLabel(postId, reply.id, label);
                                      setShowLabelMenu(null);
                                    }}
                                    className="w-full px-3 py-2 text-left text-sm hover:bg-white/10 transition-colors flex items-center gap-2"
                                  >
                                    <img 
                                      src={`https://api.iconify.design/${label.icon}.svg?color=${encodeURIComponent(label.color)}`} 
                                      alt="" 
                                      className="w-4 h-4" 
                                    />
                                    <span style={{ color: label.color }}>{label.name}</span>
                                  </button>
                                ))}
                                {reply.label && (
                                  <button
                                    onClick={() => {
                                      setReplyLabel(postId, reply.id, null);
                                      setShowLabelMenu(null);
                                    }}
                                    className="w-full px-3 py-2 text-left text-sm hover:bg-white/10 transition-colors text-red-400"
                                  >
                                    Убрать метку
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                        {/* Delete button */}
                        {canDelete && (
                          <button
                            onClick={() => deleteReply(postId, reply.id)}
                            className="p-1.5 rounded-lg hover:bg-red-500/20 transition-colors text-white/40 hover:text-red-400"
                          >
                            <img src="https://api.iconify.design/ph:trash-fill.svg?color=currentColor" alt="" className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-white/80 whitespace-pre-wrap">{reply.content}</p>

                    {/* Media */}
                    {reply.media && reply.media.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 mt-3">
                        {reply.media.map((m, i) => (
                          <div key={i} className="relative group">
                            {m.startsWith('data:video') || m.includes('.mp4') ? (
                              <VideoPlayer src={m} />
                            ) : (
                              <>
                                <img
                                  src={m}
                                  alt=""
                                  className="rounded-lg w-full h-32 object-cover cursor-pointer hover:scale-[1.02] transition-transform"
                                  onClick={() => setMediaViewer(m)}
                                />
                                <span className="absolute bottom-2 right-2 text-white/30 text-xs font-medium pointer-events-none">
                                  LostRP
                                </span>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Like button */}
                    <button
                      onClick={() => currentUser && toggleReplyLike(postId, reply.id)}
                      disabled={!currentUser}
                      className={`flex items-center gap-2 mt-3 px-3 py-1 rounded-lg transition-all duration-200 ${
                        replyLiked ? 'bg-red-500/20 text-red-400' : 'hover:bg-white/10 text-white/60'
                      }`}
                    >
                      <img 
                        src={`https://api.iconify.design/ph:heart-fill.svg?color=${replyLiked ? '%23f87171' : 'white'}`}
                        alt="" 
                        className="w-4 h-4" 
                      />
                      <span className="text-sm">{reply.likes || 0}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Media viewer modal */}
      {mediaViewer && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setMediaViewer(null)}
        >
          <button
            onClick={() => setMediaViewer(null)}
            className="absolute top-4 right-4 p-2 glass rounded-lg hover:bg-white/20 transition-colors"
          >
            <img src="https://api.iconify.design/ph:x-bold.svg?color=white" alt="" className="w-6 h-6" />
          </button>
          <img 
            src={mediaViewer} 
            alt="" 
            className="max-w-full max-h-full object-contain rounded-lg"
            onClick={e => e.stopPropagation()}
          />
          <button
            onClick={(e) => { e.stopPropagation(); handleDownload(mediaViewer, 'image.jpg'); }}
            className="absolute bottom-4 right-4 px-4 py-2 glass rounded-lg hover:bg-white/20 transition-colors flex items-center gap-2"
          >
            <img src="https://api.iconify.design/ph:download-fill.svg?color=white" alt="" className="w-5 h-5" />
            Скачать
          </button>
          <span className="absolute bottom-4 left-4 text-white/30 text-lg font-medium">LostRP</span>
        </div>
      )}
    </div>
  );
}
