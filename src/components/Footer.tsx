interface FooterProps {
  onNavigate: (page: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="glass border-t border-white/10 mt-12">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo & info */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src="https://www.alphr.com/wp-content/uploads/2022/07/z19-1200x1200.png"
                alt="LostRP"
                className="w-10 h-10 rounded-lg"
              />
              <div>
                <span className="font-bold text-lg">LostRP</span>
                <span className="text-white/40 text-sm ml-2">Forum</span>
              </div>
            </div>
            <p className="text-white/50 text-sm">
              Официальный форум Garry's Mod сервера LostRP.
              Жалобы, предложения, обсуждения.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold mb-4">Навигация</h3>
            <div className="space-y-2">
              <button
                onClick={() => onNavigate('home')}
                className="block text-white/50 hover:text-white transition-colors text-sm"
              >
                Главная
              </button>
              <button
                onClick={() => onNavigate('rules')}
                className="block text-white/50 hover:text-white transition-colors text-sm"
              >
                Правила
              </button>
              <button
                onClick={() => onNavigate('policy')}
                className="block text-white/50 hover:text-white transition-colors text-sm"
              >
                Политика конфиденциальности
              </button>
              <button
                onClick={() => onNavigate('about')}
                className="block text-white/50 hover:text-white transition-colors text-sm"
              >
                О проекте
              </button>
            </div>
          </div>

          {/* Discord */}
          <div>
            <h3 className="font-semibold mb-4">Сообщество</h3>
            <a
              href="https://discord.gg/JhH7Tqfe3V"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#5865F2] hover:bg-[#4752C4] rounded-lg transition-colors text-sm font-medium"
            >
              <img
                src="https://api.iconify.design/ic:baseline-discord.svg?color=white"
                alt=""
                className="w-5 h-5"
              />
              Discord сервер
            </a>
          </div>
        </div>

        <div className="border-t border-white/10 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/30 text-sm">
            © 2024-2026 LostRP. Все права защищены.
          </p>
          <p className="text-white/30 text-sm">
            Версия 2.0.26
          </p>
        </div>
      </div>
    </footer>
  );
}
