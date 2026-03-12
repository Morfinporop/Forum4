export default function AboutPage() {
  return (
    <div className="glass rounded-2xl p-8 animate-fade-in">
      <div className="flex items-center gap-4 mb-8">
        <img
          src="https://www.alphr.com/wp-content/uploads/2022/07/z19-1200x1200.png"
          alt="LostRP"
          className="w-20 h-20 rounded-2xl"
        />
        <div>
          <h1 className="text-3xl font-bold">LostRP Forum</h1>
          <p className="text-white/60">Официальный форум Garry's Mod сервера</p>
        </div>
      </div>

      <div className="space-y-6 text-white/70">
        <section>
          <h2 className="text-xl font-semibold text-white mb-3">О проекте</h2>
          <p>
            LostRP — это игровой сервер Garry's Mod, предоставляющий уникальный опыт
            ролевой игры. Данный форум создан для общения игроков, подачи жалоб на
            администрацию, предложения идей и обсуждения игровых вопросов.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">Возможности форума</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>Подача жалоб на администрацию</li>
            <li>Предложение идей для сервера</li>
            <li>Обсуждение игровых вопросов</li>
            <li>Новости и объявления</li>
            <li>Авторизация через Steam</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">Технологии</h2>
          <div className="flex flex-wrap gap-2">
            {['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express', 'Steam OpenID'].map(tech => (
              <span key={tech} className="px-3 py-1 bg-white/10 rounded-full text-sm">
                {tech}
              </span>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-white mb-3">Контакты</h2>
          <a
            href="https://discord.gg/JhH7Tqfe3V"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#5865F2] hover:bg-[#4752C4] rounded-lg transition-colors"
          >
            <img
              src="https://api.iconify.design/ic:baseline-discord.svg?color=white"
              alt=""
              className="w-5 h-5"
            />
            Discord сервер
          </a>
        </section>

        <div className="pt-6 border-t border-white/10 flex items-center justify-between text-sm text-white/40">
          <span>Версия 2.0.26</span>
          <span>2024-2026 LostRP</span>
        </div>
      </div>
    </div>
  );
}
