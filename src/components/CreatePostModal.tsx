import { useState } from 'react';
import { useForumStore } from '../store';

interface CreatePostModalProps {
  channelId: string;
  onClose: () => void;
}

export default function CreatePostModal({ channelId, onClose }: CreatePostModalProps) {
  const { currentUser, addPost } = useForumStore();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [media, setMedia] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleMediaUpload = (files: FileList | null) => {
    if (!files) return;
    
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        setMedia(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleMediaUpload(e.dataTransfer.files);
  };

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim() || !currentUser || isSubmitting) return;
    
    setIsSubmitting(true);
    
    await addPost({
      channelId,
      title,
      content,
      authorId: currentUser.steamId64,
      authorName: currentUser.name,
      authorAvatar: currentUser.avatar,
      authorRole: currentUser.role,
      likes: 0,
      likedBy: [],
      views: 0,
      viewedBy: [],
      media,
      replies: []
    });
    
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="glass rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-xl font-bold">Создать тему</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <img src="https://api.iconify.design/ph:x-bold.svg?color=white" alt="" className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="text-sm text-white/50 block mb-1">Заголовок</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Введите заголовок темы"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-white/30 transition-colors"
            />
          </div>

          <div>
            <label className="text-sm text-white/50 block mb-1">Содержание</label>
            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Опишите вашу тему подробно..."
              className="w-full h-40 px-4 py-3 bg-white/5 border border-white/10 rounded-xl resize-none focus:outline-none focus:border-white/30 transition-colors"
            />
          </div>

          {/* Media upload */}
          <div
            onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200 ${
              isDragging ? 'border-white bg-white/10' : 'border-white/20 hover:border-white/40'
            }`}
          >
            <input
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={e => handleMediaUpload(e.target.files)}
              className="hidden"
              id="media-upload"
            />
            <label htmlFor="media-upload" className="cursor-pointer">
              <img
                src="https://api.iconify.design/ph:cloud-arrow-up-fill.svg?color=white"
                alt=""
                className="w-12 h-12 mx-auto mb-3 opacity-40"
              />
              <p className="text-white/60">Перетащите файлы сюда или нажмите для выбора</p>
              <p className="text-sm text-white/40 mt-1">Фото и видео (макс. 50MB)</p>
            </label>
          </div>

          {/* Media preview */}
          {media.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {media.map((m, i) => (
                <div key={i} className="relative group">
                  {m.startsWith('data:video') ? (
                    <video src={m} className="w-full h-24 rounded-lg object-cover" />
                  ) : (
                    <img src={m} alt="" className="w-full h-24 rounded-lg object-cover" />
                  )}
                  <button
                    onClick={() => setMedia(prev => prev.filter((_, idx) => idx !== i))}
                    className="absolute top-1 right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <img src="https://api.iconify.design/ph:x-bold.svg?color=white" alt="" className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-white/10 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
          >
            Отмена
          </button>
          <button
            onClick={handleSubmit}
            disabled={!title.trim() || !content.trim() || isSubmitting}
            className="px-6 py-2 bg-white text-black rounded-lg font-medium hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSubmitting && (
              <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
            )}
            {isSubmitting ? 'Публикация...' : 'Опубликовать'}
          </button>
        </div>
      </div>
    </div>
  );
}
