import { useForumStore } from '../store';

interface SidebarProps {
  onNavigate: (page: string, id?: string) => void;
  currentPage: string;
}

export default function Sidebar({ onNavigate, currentPage }: SidebarProps) {
  const { categories, channels, posts } = useForumStore();

  const stats = {
    categories: categories.length,
    channels: channels.length,
    posts: posts.length,
    replies: posts.reduce((acc, p) => acc + (p.replies?.length || 0), 0)
  };

  const pages = [
    { id: 'policy', label: 'Политика', icon: 'ph:shield-check-fill' },
    { id: 'rules', label: 'Правила', icon: 'ph:scroll-fill' },
    { id: 'about', label: 'О проекте', icon: 'ph:info-fill' }
  ];

  return (
    <aside className="hidden lg:block w-64 shrink-0">
      <div className="sticky top-24 space-y-4">
        {/* Stats */}
        <div className="glass rounded-xl p-4">
          <h3 className="font-semibold mb-3 text-white/80">Статистика</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/5 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold">{stats.categories}</p>
              <p className="text-xs text-white/50">Разделов</p>
            </div>
            <div className="bg-white/5 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold">{stats.channels}</p>
              <p className="text-xs text-white/50">Каналов</p>
            </div>
            <div className="bg-white/5 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold">{stats.posts}</p>
              <p className="text-xs text-white/50">Тем</p>
            </div>
            <div className="bg-white/5 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold">{stats.replies}</p>
              <p className="text-xs text-white/50">Ответов</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="glass rounded-xl p-4">
          <h3 className="font-semibold mb-3 text-white/80">Навигация</h3>
          <div className="space-y-1">
            {pages.map(page => (
              <button
                key={page.id}
                onClick={() => onNavigate(page.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 ${
                  currentPage === page.id
                    ? 'bg-white text-black'
                    : 'text-white/60 hover:text-white hover:bg-white/10'
                }`}
              >
                <img
                  src={`https://api.iconify.design/${page.icon}.svg?color=${currentPage === page.id ? 'black' : 'white'}`}
                  alt=""
                  className="w-4 h-4"
                />
                <span className="text-sm">{page.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Discord */}
        <a
          href="https://discord.gg/JhH7Tqfe3V"
          target="_blank"
          rel="noopener noreferrer"
          className="glass rounded-xl p-4 flex items-center gap-3 hover:bg-white/10 transition-all duration-200 group"
        >
          <img
            src="https://api.iconify.design/ic:baseline-discord.svg?color=white"
            alt="Discord"
            className="w-8 h-8 opacity-70 group-hover:opacity-100 transition-opacity"
          />
          <div>
            <p className="font-medium text-sm">Discord сервер</p>
            <p className="text-xs text-white/50">Присоединяйтесь!</p>
          </div>
        </a>
      </div>
    </aside>
  );
}
