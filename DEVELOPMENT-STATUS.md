# Arcade Legends 1.2 — разработка

## Этап 1
Аудит 1.1. Основная ветка 7860db3ac5746925e3ac432a668841ab28531841, сайт 35da6994cc8c8114955dedcd1cf21ed5a809710d. CI 50451314120 и Pages 50451313297 успешны. Ветка backup/1.1-before-arcade-legends, тег backup/1.1-pages, локальные pre12.bundle и pages-before-12.zip. SHA256 снимка Pages c19a05f0bdcc597cd37e06ec7763d6e762a2caaa113c7080cadaadacae92fe34.

Исходный Stage совмещает параметры одиночного героя, состояние волны и AI. Движок использует фиксированный шаг 60 Гц. Ввод читал только нулевой контроллер. Старый загрузчик JSON не обрабатывал повреждения. Введена схема 12 с отдельной предыдущей копией. Старые ключи остаются для отката.

Базовая сборка и проверка 13 атласов прошли. FFprobe прочитал пять дорожек длительностью 52–80 секунд. Сохранены исходные сравнительные кадры. Следующий этап — совместное прохождение.

## Этап 2
Два игрока, два набора ввода, выбор, командные приёмы, распределение противников, спасение блоком, статистика и опыт. sh check.sh проверяет в том числе естественное падение и спасение. campaign.mjs в Chromium и WebKit прошёл улицы и метро парой Аксель + Джей без подмены состояния игры. В тесте ускоряются только метки времени requestAnimationFrame. Следующий этап — клуб.
## Этап 3
Пять сцен AFTER HOURS, охрана и DJ с тремя фазами. В Chromium и WebKit Аксель и пара Ника + Мисти прошли клуб. Фоновые танцоры приглушены после просмотра. Синхронизация с новыми треками запланирована на этап 7. Следующий этап — квартал.

## Этап 4
Ника через рынок и Аксель с Мисти через крыши победили DJ и Jade Phantom в обоих браузерах. Награда за второй маршрут с кристаллом 375 XP против 300. Следующий этап — автоматы.

## Этап 5
Реализованы гонка, космический шутер и испытание на время. После изменения частоты вражеского огня все три автомата пройдены в обоих браузерах. Награды и возврат проверены. Следующий этап — костюмы.

## Этап 6
Двенадцать вариантов героев с портретами, предпросмотр, условия выдачи за игру, эффекты суперударов и уровни развития. Проверка wardrobe.mjs в двух браузерах прошла после исправления загрузки несуществующего костюма прохожего. Следующий этап — арт и музыка.

## Этап 7
Изменены подготовка, экстремумы конечностей и восстановление атак, стойки и одежда. Проверка 27 атласов прошла после доработки победной позы. Добавлены детали фасадов. Созданы 12 тем, 2:19–2:29, пиковые уровни от −4,2 до −2,4 dBFS. Прослушаны короткие фрагменты каждой. Следующий этап — интерфейс, история и оптимизация.

## Этап 8
Добавлены режимы вывода и сложности, переключение профилей управления, загрузка ресурсов района, история, ретрозагрузка и локальный обмен сохранениями. devices.mjs подтвердил экспорт и импорт, повреждённую запись, переход с RC1 и 1.1, два виртуальных контроллера с отключением и повторным подключением и паузу в Chromium и WebKit. Следующий этап — полная матрица проверок.

## Этап 9
[CI 50494847887](https://github.com/shzapas/midnight-riot-1994/actions/runs/50494847887) прошёл на 1b4a90b. Chromium и WebKit, 32 одиночных и 48 совместных прохождений районов, все боссы, 6 пар, сбор кристаллов, спасение жителей и командные атаки. Ускоренная матрица использует ввод клавиш. Отдельно проверены спасение напарника (IMPORT_ONLY=1 node rescue.mjs), запись кампании в реальном времени и частота кадров (IMPORT_ONLY=1 node performance.mjs). На первой улице без записи 59,22–60,06 FPS. Проверены 27 атласов и сравнения улицы, выбора героя, управления, анимации удара и двух боссов с 1.1.

Ограничения проверки и дизайна. Контроллеры виртуальные, iPhone не проверялся на устройстве. Прослушаны фрагменты 12 тем. В автоматах хранится лучший результат, навыки открываются линейно. У героев общая базовая модель анимации. Полностью свободное размещение кнопок не предусмотрено.

## Этап 10
Повторная сборка совпала по SHA256 со всеми 73 проверенными файлами. Архив releases/midnight-riot-1.2.zip содержит SHA256SUMS для проверки после распаковки. SHA256 ZIP проверяется из корня проекта командой sha256sum -c SHA256SUMS. Сборка для gh-pages соответствует тегу v1.2. Для отката сайта используйте backup/1.1-pages по инструкции README. Результаты выкладки и повторного CI доступны на вкладке Actions.

## Дополнительный цикл 1.2.1
Перед изменениями подтверждены main 03b526dd5816265943253f8828f25f8154c8f445 и gh-pages ae1763e1d34d9a60ed6347fa02f184a846c28f66. Теги v1.2 и backup/1.2-pages сохраняют исходное состояние.
Исправлены привязка контроллеров и ошибка отрицательного таймера защиты от атак DJ. Тест воспроизвёл отсутствие урона и после исправления подтвердил урон 17 и три способа защиты. Для автоматов введены таблицы на пять мест, для каждого героя две ветки развития с порогами 2 и 4. Добавлены индивидуальные и парные вступительные реплики и оригинальный атлас разрушаемых объектов клуба. Миграция использует необязательные поля схемы 12. Проверены оба порядка отключения контроллеров и восстановление выбора ветки после прохождения с перезагрузкой. Полная матрица запускается в Actions.
Остаются художественная доработка анатомии и уникальных анимаций, свободное размещение мобильных кнопок, проверка на реальных устройствах и расширение сюжетных решений. Следующий этап — отдельные рисованные ключевые позы и сравнение их в движении.

## 1.3 Street Legends • подготовка
main 3d411c3decdf47d9616d801990817f3a18403183, gh-pages 30c6d25d4cd7b65a5dcfb7238f70b162e645c049. Резерв исходников backup/1.2.1-before-street-legends, сайта backup/1.2.1-pages. ZIP релиза 4749461ee8c6374330fe0a81ccbd70b7b226bb8116c74e67eb8abbb29b3f9ac3. Снимок git archive сайта 9d5a20fbf113d3d70181881c11b90ee9a19257d845ad2033d1cc3da1fe36d5c5. Для отката восстановить дерево gh-pages из тега backup/1.2.1-pages отдельным коммитом. Релиз 1.3 не разрешён до полной проверки. Следующий этап P0 — рисованный боевой эпизод.

## 1.3 P0 • Rainfall Avenue
Вход через F3 или ?street. Отдельная сцена на общем Stage, Canvas, Gamepad API и Web Audio, без наград и изменений сохранения. Сгенерированы оригинальные независимые листы Axel, Misty, Raze по 24 позы с прозрачностью, опоры подобраны вручную. Улица 1672×941. Не используется модель art.py. Проверены TypeScript и street-test.mjs, победа обоими героями в Chromium и WebKit. В первичной записи нет совместного суперудара, выбор перекрывает обувь. Далее P1 — уточнить анимацию, визуальный контроль и сравнение.

## 1.3 P1 • контроль сцены
Сравнены запись 1.2.1 и Rainfall Avenue. Улучшены читаемость силуэтов, точка контакта и отражения, устранено перекрытие обуви панелью. В тесте в Chromium и WebKit проведён воздушный удар и совместный суперудар с победой. Исправлена потеря энергии при разной длительности подготовки атаки. Импорт использует модальное окно с видимой системной кнопкой. После экспорта без задержки прошли 3 последовательных проверки в каждом браузере. Ветка отображает 1.3.0-dev. Далее независимые листы оставшихся бойцов, контроль кадров.

## 1.3 P0–P1 • расширение состава
Подключены отдельные иллюстрированные атласы Jay, Nika и Ghost. В песочнице можно выбрать двух бойцов независимо. После первой победы нужно удерживать блок слева у прачечной до приёма 94.0 и победить повторно. Прогресс хранится отдельно в riot13.signal. В Chromium и WebKit через игровой ввод проверены победа в паре, приём сигнала за Мисти, открытие, перезагрузка и победа GHOST с Никой. GHOST ещё не встроен в основную кампанию. Следующий шаг — портреты, проверка одиночного HTML.

## 1.3 P1 • портреты и автономный эпизод
Вместо фрагментов боевых кадров подключён отдельный лист шести портретов. node street-offline.mjs создаёт самостоятельный HTML с изображениями и двумя используемыми композициями. Проверено через Playwright с сетью offline, отдан только HTML. Прямой file:// блокируется в облачном Chromium. Далее P2 — оружие, дерево, клуб.

## 1.3 P2 • подбор
Подход и X дают дубинку VOLT на четыре взмаха или +35 энергии. Механика общая для кампании и эпизода, расход у каждого игрока отдельный. sh check.sh проверяет владение и расход. Оба браузера подняли оружие и завершили эпизод и цепочку Ghost. Далее — подпольная арена.

## 1.3 P2 • Underground
Клавиша M на выборе переключает улицу, тренировку с восстанавливаемой мишенью, три раунда турнира, выживание и Boss Rush четырёх действующих боссов. Последние используют исходные боевые листы 1.2.1, нужна замена. Локальные рекорды клуба ring13.*. В обоих браузерах IMPORT_ONLY=1 node club-test.mjs завершил турнир и Boss Rush, прошёл три волны выживания и сброс мишени. Встроены музыка клуба и Ghost, четыре следующие темы зарезервированы для P3. Следующий шаг — разветвление специализаций.

## 1.3 P2 • специализации
Три специализации, уровни 2, 4 и 6. На LV6 игрок выбирает один из двух конечных эффектов. Сохранены старые значения paths, добавлены проверяемые массивы impulse и leaf. В эпизоде Q и E независимо переключают пресеты бойцов для пробного боя, без изменения прокачки. Модульные проверки подтвердили стоимость суперприёма и выдачу щита обоим игрокам. Исправлена активация щита при гибели последнего противника от первого удара. Следующий шаг — сверка обновлённой кампании по CI.

## 1.3 • контрольная точка после P2
[Шесть заданий CI](https://github.com/shzapas/midnight-riot-1994/actions/runs/50526657100) пройдены на 73f27bb. После этого закэшированы фасады, неподвижное освещение и градиент пара. В 8-секундном тесте street-perf.mjs без ускорения WebKit solo/coop вырос с 53,31/52,70 до 57,49/58,06 FPS, Chromium 59,07/59,94. Это облачные браузеры, физический iPhone не проверялся. Все материалы и вход в сцену описаны в STREET-LEGENDS.md.

Следующий конкретный этап P3 — первая арена BLACKWATER DOCKS с независимыми слоями причала и корабля, подвижной платформой, первым докером и тестом перехода двух игроков на склад. Затем остальные сцены, IRON DOCK и PROJECT ECHO. Для интеграции GHOST в кампанию расширить модели выбора, сохранений и экипировки. Нужны недостающие ряды анимаций, отдельные костюмы нового стандарта и свободная расстановка сенсорных элементов. Версия 1.3 не готова к публикации. main и gh-pages не обновлять.

## 1.3.0-dev • Cinematic campaign pass

From 3a3ab52, six sequential campaign districts, nine market encounters, Misty's lantern route and epilogue, two new bosses, unlocked GHOST in campaign, a currency shop, FM player and eight new original stereo recordings. The first six-area Misty keyboard run passed on Chromium and WebKit before the second enemy atlas and shop UI. Repeat on the integrated build. Boss Rush now has six rounds. Four poses per new enemy are temporary. Remaining work includes animation in-betweens, individual costumes, continuous interiors, cranes and interactive laboratory terminals. No release or deployment.

## Display and input pass

Classic preserves the original 960×540 framing. Z cycles modes in menu/pause. Widescreen adds lateral fighting room in 16:9. F11 requests browser fullscreen and adjusts the canvas width in landscape. The home-screen manifest requests standalone mode, which does not guarantee hiding system UI. Settings → controller → R edits the six buttons and stick. npm test passed locally, plus display-test.mjs in Chromium and WebKit (844×390 and rotated window, not hardware). No physical device testing.

## Cinematic district and costume pass

[CI 50586227329](https://github.com/shzapas/midnight-riot-1994/actions/runs/50586227329) passed at 3875c6a for 60 solo and 120 pair district clears. Matrix tests use real inputs and an unlocked profile fixture for GHOST only. street-test covers unlocking. After the viewport changes, Misty again finished all six areas in Chromium and WebKit. New original station, garage, tower, metro and club plates, short camera dissolves, optional ECHO frequency terminal (E after server-room combat), separate N ambience setting. Street and Dynasty sheets each cover all five heroes in six poses. U opens the underground club. No publication. Final candidate still needs richer animation, costume-specific portraits, living shops, explorable doorways and routes, audio mastering, physical phone checks and full visual/performance review.

## 5ddb0aa • integration check and offline fix

Chromium and WebKit cleared the six districts with Misty + GHOST, including the shop purchase and 940 terminal reward. WebKit under concurrent browser load fell to 23–26 FPS. Standalone 8-second WebKit measurements on the opening street were 58.41 / 59.12 / 59.60 FPS (solo / duo / landscape). Chromium measured 60.04 / 60.05 / 59.94. These do not describe full-game or hardware iPhone performance. Local static development ZIP SHA256 be402e7288515a01b6faab088397d31d9b05a5a887e3bb92407325aae75a773e, 112 files verified against the embedded manifest.

CI 50586999657 reported the offline preview requesting riot.svg. Embedded the icon and omitted PWA link tags only in the standalone file. Local street-file-test passed both engines after the fix. Main distribution unchanged. Next work is animation and interaction depth, especially dedicated weapon and fall frames, autonomous market characters, explorable interiors and industrial moving platforms. Keep stable Pages on 30c6d25 until release gates pass.

## Street Legends 1.3.0 • Gold Master

Built from 9247f0d. Added dedicated combat poses, enemy and outfit recovery frames, animated vendors, indoor shop and market door input, crane and load-bearing dock decks. Preserved all 26 MP3 masters. Matched integrated loudness at playback, added loop edge fades, bus compression and cancellation of obsolete requests. Source atlases are outside public. Display regression checks now include fullscreen exit and context menus. Test both browsers via CI before merging. Local keyboard run with Misty and GHOST cleared all six districts including the shop purchase and server terminal on both engines. Physical iPhone unavailable. Supplemental animations have limited in-betweens. Previous public tree 30c6d25 and source 3d411c3 remain rollback references.
