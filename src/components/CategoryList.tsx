import { useForumStore } from '../store';

interface CategoryListProps {
  onOpenChannel: (channelId: string) => void;
}

export default function CategoryList({ onOpenChannel }: CategoryListProps) {
  const { categories, channels, posts } = useForumStore();

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome banner */}
      <div className="glass rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent"></div>
        <div className="relative flex items-center gap-4">
          <img
            src="https://www.alphr.com/wp-content/uploads/2022/07/z19-1200x1200.png"
            alt="LostRP"
            className="w-16 h-16 rounded-xl"
          />
          <div>
            <h1 className="text-2xl font-bold">Добро пожаловать на LostRP Forum</h1>
            <p className="text-white/60">Garry's Mod сервер - жалобы, предложения, обсуждения</p>
          </div>
        </div>
      </div>

      {/* Categories */}
      {categories.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <img
            src="https://api.iconify.design/ph:folder-open-fill.svg?color=white"
            alt=""
            className="w-16 h-16 mx-auto mb-4 opacity-20"
          />
          <h2 className="text-xl font-semibold text-white/60 mb-2">Нет разделов</h2>
          <p className="text-white/40">Администратор ещё не создал разделы</p>
        </div>
      ) : (
        categories.map(category => {
          const categoryChannels = channels.filter(c => c.categoryId === category.id);
          
          return (
            <div key={category.id} className="glass rounded-2xl overflow-hidden">
              {/* Category header */}
              <div className="p-4 border-b border-white/10 flex items-center gap-3">
                {category.icon ? (
                  <img
                    src={category.icon}
                    alt=""
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                    <img
                      src="https://api.iconify.design/ph:folder-fill.svg?color=white"
                      alt=""
                      className="w-5 h-5 opacity-70"
                    />
                  </div>
                )}
                <div>
                  <h2 className="font-semibold">{category.name}</h2>
                  <p className="text-sm text-white/50">{category.description}</p>
                </div>
              </div>

              {/* Channels */}
              {categoryChannels.length === 0 ? (
                <div className="p-6 text-center text-white/40 text-sm">
                  Нет каналов в этом разделе
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {categoryChannels.map(channel => {
                    const channelPosts = posts.filter(p => p.channelId === channel.id && !p.isHidden);
                    const lastPost = channelPosts.sort((a, b) => 
                      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                    )[0];

                    return (
                      <button
                        key={channel.id}
                        onClick={() => onOpenChannel(channel.id)}
                        className="w-full p-4 flex items-center gap-4 hover:bg-white/5 transition-all duration-200 text-left group"
                      >
                        <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                          <img
                            src="https://api.iconify.design/ph:hash-bold.svg?color=white"
                            alt=""
                            className="w-5 h-5 opacity-70"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium group-hover:text-white transition-colors">{channel.name}</h3>
                          <p className="text-sm text-white/50 truncate">{channel.description}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm text-white/60">{channelPosts.length} тем</p>
                          {lastPost && (
                            <p className="text-xs text-white/40 truncate max-w-[120px]">
                              {lastPost.title}
                            </p>
                          )}
                        </div>
                        <img
                          src="https://api.iconify.design/ph:caret-right-bold.svg?color=white"
                          alt=""
                          className="w-4 h-4 opacity-30 group-hover:opacity-70 transition-opacity"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
