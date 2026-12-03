(async function(){
try {
const load=async name=>{const r=await fetch('./'+name+'.json?v=12.6.4');if(!r.ok)throw Error(name+' '+r.status);return r.json()};
const [ST,PDATA,GDATA]=await Promise.all([load('words'),load('phrases'),load('grammar')]);
if(!Array.isArray(ST)||!ST.length||new Set(ST.map(w=>w.id)).size!==ST.length||!Array.isArray(PDATA))throw Error('Invalid vocabulary');
const grammarById=new Map(GDATA.map(g=>[g.wordId,g]));
if(!Array.isArray(GDATA)||grammarById.size!==GDATA.length||GDATA.some(g=>!ST.some(w=>w.id===g.wordId)||typeof g.sentence!=="string"||g.sentence.split("___").length!==2||typeof g.ky!=="string"||typeof g.explanation!=="string"||!Array.isArray(g.options)||g.options.length!==4||new Set(g.options).size!==4||!g.options.includes(g.answer)))throw Error("Invalid grammar data");
const SKILL_MODES=[[0,"Орусча → кыргызча"],[1,"Кыргызча → орусча"],[2,"Өз алдынча жазуу"],[3,"Угуп түшүнүү"],[7,"Грамматика"]];
const exact=s=>String(s).normalize("NFC").toLowerCase().replace(/́/g,"").replace(/\s+/g," ").trim();
const legacyId=ru=>"w-"+Array.from(ru.toLowerCase().replace(/ё/g,"е").replace(/́/g,"").trim()).map(c=>c.codePointAt(0).toString(16)).join("-");
const stableId=ru=>"w-"+Array.from(exact(ru)).map(c=>c.codePointAt(0).toString(16)).join("-");
const LEGACY_WORDS=["привет", "здравствуйте", "спасибо", "пожалуйста", "да", "нет", "хорошо", "плохо", "извините", "до свидания", "помогите", "понимаю", "не понимаю", "повторите", "как дела", "очень", "можно", "где", "когда", "почему", "сколько", "что", "кто", "дом", "комната", "дверь", "окно", "стол", "стул", "кровать", "вода", "свет", "ключ", "кухня", "стена", "потолок", "шкаф", "двор", "улица", "книга", "тетрадь", "ручка", "студент", "преподаватель", "урок", "задание", "вопрос", "ответ", "экзамен", "лекция", "расписание", "оценка", "библиотека", "общежитие", "специальность", "доклад", "чертёж", "задача", "метод", "хлеб", "молоко", "мясо", "яблоко", "чай", "сахар", "соль", "масло", "сыр", "яйцо", "рыба", "суп", "рис", "картофель", "лук", "морковь", "вкусный", "голодный", "сегодня", "завтра", "вчера", "утро", "вечер", "сейчас", "день", "ночь", "неделя", "месяц", "год", "час", "минута", "рано", "поздно", "всегда", "иногда", "никогда", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота", "воскресенье", "друг", "семья", "мама", "папа", "человек", "ребёнок", "муж", "жена", "бабушка", "дедушка", "сосед", "врач", "учитель", "коллега", "девушка", "мужчина", "работа", "зарплата", "встреча", "договор", "деньги", "цена", "купить", "продать", "платить", "магазин", "рынок", "заказ", "клиент", "машина", "двигатель", "колесо", "тормоз", "провод", "кнопка", "напряжение", "ток", "скорость", "сила", "сеть", "ошибка", "зарядка", "экран", "датчик", "идти", "делать", "говорить", "знать", "хотеть", "читать", "писать", "учить", "видеть", "слушать", "ждать", "любить", "жить", "работать", "думать", "открыть", "закрыть", "давать", "брать", "забыть", "начать", "закончить", "отвечать", "приходить", "большой", "маленький", "новый", "старый", "быстрый", "медленный", "горячий", "холодный", "красивый", "трудный", "лёгкий", "дорогой", "дешёвый", "далеко", "близко", "много", "мало", "правильный", "важный", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять", "десять", "двадцать", "сто", "тысяча", "город", "дорога", "остановка", "больница", "аптека", "вокзал", "площадь", "мост", "налево", "направо", "прямо", "голова", "рука", "нога", "глаз", "ухо", "нос", "рот", "зуб", "волосы", "сердце", "спина", "палец", "лицо", "шея", "живот", "одежда", "рубашка", "брюки", "куртка", "обувь", "шапка", "носки", "пальто", "карман", "красный", "синий", "зелёный", "жёлтый", "белый", "чёрный", "серый", "розовый", "собака", "кошка", "лошадь", "корова", "овца", "птица", "волк", "медведь", "курица", "осёл", "коза", "верблюд", "погода", "дождь", "снег", "ветер", "солнце", "луна", "небо", "облако", "гора", "река", "озеро", "лес", "трава", "цветок", "дерево", "камень", "земля", "зима", "весна", "лето", "осень", "я", "ты", "он", "мы", "вы", "они", "мой", "твой", "наш", "это", "там", "здесь", "и", "но", "или", "потому что", "если", "тоже", "только", "уже", "ещё", "вместе", "для", "с", "в", "на", "под", "перед", "после", "до", "около", "быть", "мочь", "иметь", "ехать", "бежать", "стоять", "сидеть", "лежать", "спать", "есть", "пить", "мыть", "готовить", "смотреть", "искать", "найти", "терять", "звонить", "просить", "помогать", "понимать", "объяснять", "рассказывать", "слышать", "летать", "плавать", "танцевать", "петь", "играть", "рисовать", "ходить", "строить", "ломать", "чинить", "включить", "выключить", "носить", "ложка", "вилка", "нож", "тарелка", "чашка", "бутылка", "холодильник", "плита", "больной", "здоровье", "боль", "лекарство", "температура", "сын", "дочь", "мать", "родители", "внук", "транспорт", "поезд", "самолёт", "билет", "такси", "метро", "светофор", "перекрёсток", "тротуар", "парк", "кафе", "ресторан", "гостиница", "банк", "почта", "школа", "мечеть", "музей", "театр", "кинотеатр", "адрес", "карта", "центр", "район", "этаж", "лифт", "лестница", "вход", "выход", "граница", "паспорт", "багаж", "поездка", "путешествие", "отпуск", "турист", "продукты", "товар", "скидка", "касса", "чек", "сдача", "кошелёк", "наличные", "долг", "бесплатно", "размер", "упаковка", "пакет", "килограмм", "литр", "метр", "радость", "грусть", "страх", "злой", "добрый", "весёлый", "усталый", "счастливый", "удивление", "волноваться", "смеяться", "плакать", "улыбаться", "мечтать", "надеяться", "нравиться", "скучать", "профессия", "инженер", "программист", "водитель", "повар", "продавец", "строитель", "механик", "электрик", "сварщик", "юрист", "журналист", "директор", "секретарь", "художник", "музыкант", "фермер", "пастух", "бухгалтер", "образование", "знание", "наука", "исследование", "опыт", "практика", "теория", "презентация", "текст", "слово", "предложение", "язык", "перевод", "словарь", "грамматика", "правило", "пример", "упражнение", "тема", "результат", "информация", "страница", "буква", "число", "алфавит", "диплом", "стипендия", "аудитория", "деканат", "каникулы", "инструмент", "деталь", "механизм", "редуктор", "вал", "шестерня", "подшипник", "болт", "гайка", "сварка", "металл", "сталь", "железо", "алюминий", "пластик", "резина", "стекло", "бетон", "кирпич", "доска", "гвоздь", "молоток", "пила", "энергия", "электричество", "мощность", "давление", "вес", "объём", "длина", "ширина", "высота", "глубина", "схема", "модель", "устройство", "оборудование", "сигнал", "топливо", "бензин", "насос", "труба", "клапан", "генератор", "трансформатор", "лампочка", "розетка", "выключатель", "предохранитель", "простуда", "кашель", "скорая помощь", "рана", "кровь", "кость", "кожа", "желудок", "сон", "отдых", "спорт", "здоровый", "слабый", "сильный", "раньше", "потом", "сначала", "наконец", "скоро", "давно", "недавно", "каждый", "весь", "другой", "такой", "самый", "первый", "второй", "последний", "обязательно", "возможно", "конечно", "наверное", "например", "вдруг", "опять", "снова", "вверх", "вниз", "снаружи", "рядом", "между", "через", "вокруг", "стать", "остаться", "вернуться", "уйти", "прийти", "поехать", "встретить", "познакомиться", "попробовать", "получить", "отправить", "принести", "положить", "поставить", "взять", "выбрать", "решить", "изменить", "создать", "использовать", "показать", "проверить", "сохранить", "собрать", "считать", "измерить", "вспомнить", "объяснить", "согласиться", "отказаться", "успеть", "опоздать", "торопиться", "гулять", "встать", "лечь", "одеться", "убирать", "стирать", "ремонтировать", "стоить", "разговаривать", "спорить", "верить", "радоваться", "жаловаться", "простой", "сложный", "чистый", "грязный", "пустой", "полный", "тяжёлый", "светлый", "тёмный", "тихий", "громкий", "мокрый", "сухой", "мягкий", "твёрдый", "острый", "тонкий", "толстый", "широкий", "узкий", "глубокий", "высокий", "низкий", "длинный", "короткий", "живой", "свободный", "опасный", "безопасный", "полезный", "нужный", "интересный", "известный", "главный", "общий", "свой", "разный", "готовый", "тот", "этот", "себя", "какой", "который", "сам", "раз", "ничего", "несколько", "часто", "редко", "отдельно", "вперёд", "назад", "наружу", "против", "над", "ниже", "выше", "почти", "совсем", "просто", "особенно", "действительно", "точно", "понятно", "значит", "поэтому", "хотя", "пока", "тогда", "сразу", "также", "именно", "вообще", "скорее", "ладно", "отлично", "теперь", "даже", "должен", "вечером", "ночью", "быстро", "медленно", "долго", "позже", "сказать", "время", "дело", "жизнь", "мир", "место", "случай", "сторона", "взрослый", "отец", "родственник", "подруга", "товарищ", "ученик", "рабочий", "сотрудник", "покупатель", "мастер", "хозяин", "гость", "гражданин", "имя", "фамилия", "возраст", "тело", "колено", "плечо", "мозг", "голос", "улыбка", "слеза", "характер", "настроение", "чувство", "мысль", "память", "внимание", "привычка", "желание", "мечта", "цель", "план", "решение", "проблема", "причина", "возможность", "необходимость", "помощь", "совет", "выбор", "квартира", "туалет", "диван", "полка", "зеркало", "газ", "отопление", "ноутбук", "планшет", "телевизор", "приложение", "файл", "папка", "документ", "фотография", "видео", "звук", "музыка", "карандаш", "бумага", "лист", "сумка", "замок", "часы", "футболка", "ботинки", "юбка", "платье", "еда", "пища", "овощ", "фрукт", "банан", "апельсин", "кофе", "сок", "салат", "завтрак", "обед", "ужин", "покупка", "продажа", "деревня", "страна", "государство", "столица", "сад", "здание", "институт", "завод", "предприятие", "учёба", "занятие", "предмет", "цифра", "математика", "физика", "химия", "история", "география", "русский", "кыргызский", "английский", "техника", "технология", "автомобиль", "троллейбус", "велосипед", "мотоцикл", "пассажир", "маршрут", "расстояние", "движение", "направление", "поворот", "переход", "море", "океан", "поле", "звезда", "воздух", "жара", "холод", "мороз", "туман", "гроза", "природа", "животное", "лиса", "заяц", "мышь", "насекомое", "корень", "ветка", "растение", "сезон", "сутки", "секунда", "январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь", "начало", "конец", "период", "момент", "срок", "дата", "календарь", "праздник", "выходной", "событие", "разговор", "беседа", "новость", "сообщение", "письмо", "звонок", "объявление", "данные", "факт", "мнение", "идея", "ситуация", "условие", "следствие", "значение", "смысл", "понятие", "название", "описание", "содержание", "качество", "количество", "уровень", "форма", "цвет", "вид", "тип", "сорт", "класс", "группа", "команда", "общество", "народ", "культура", "традиция", "закон", "право", "свобода", "власть", "политика", "экономика", "бизнес", "доход", "расход", "прибыль", "налог", "счёт", "кредит", "подпись", "регистрация", "номер", "сайт", "ссылка", "пароль", "аккаунт", "пользователь", "система", "прибор", "аккумулятор", "мотор", "сопротивление", "кабель", "контроллер", "робот", "алгоритм", "способ", "процесс", "элемент", "материал", "медь", "мешать", "входить", "выходить", "уходить", "приезжать", "уезжать", "возвращаться", "родиться", "умирать", "расти", "менять", "пытаться", "успевать", "встречаться", "знакомиться", "ездить", "падать", "садиться", "подниматься", "спускаться", "держать", "класть", "ставить", "надевать", "снимать", "чистить", "просыпаться", "купаться", "болеть", "лечить", "кричать", "молчать", "применять", "исправлять", "повторять", "запоминать", "узнавать", "бояться", "переживать", "развивать", "улучшать", "увеличивать", "уменьшать", "добавлять", "удалять", "загружать", "скачивать", "устанавливать", "подключать", "отключать", "исследовать", "передавать", "принимать", "возвращать", "разрешать", "запрещать", "обещать", "предлагать", "советовать", "требовать", "благодарить", "извиняться", "поздравлять", "провожать", "приглашать", "посещать", "двигаться", "существовать", "происходить", "случаться", "казаться", "становиться", "появляться", "исчезать", "продолжать", "знакомый", "неизвестный", "необходимый", "вредный", "хороший", "плохой", "некрасивый", "тёплый", "прохладный", "свежий", "умный", "глупый", "богатый", "бедный", "занятый", "неправильный", "настоящий", "обычный", "странный", "следующий", "предыдущий", "ноль", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать", "шестнадцать", "семнадцать", "восемнадцать", "девятнадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот", "миллион", "миллиард", "половина", "четверть", "пара", "процент", "больше", "меньше", "оба", "завтракать", "обедать", "ужинать", "покупать", "продавать", "умываться", "варить", "жарить", "резать", "гладить", "шить", "открывать", "закрывать", "включать", "выключать", "звать", "называться", "спрашивать", "ответить", "отдыхать", "ложиться", "третий", "четвёртый", "пятый", "шестой", "седьмой", "восьмой", "девятый", "десятый", "лететь", "плыть", "прыгать", "догонять", "нести", "везти", "вести", "переходить", "проходить", "подходить", "отходить", "заходить", "находиться", "оставаться", "бросать", "ловить", "толкать", "тянуть", "бить", "стучать", "прятать", "копать", "помнить", "забывать", "уметь", "решать", "желать", "ненавидеть", "удивляться", "сердиться", "беспокоиться", "сомневаться", "отправлять", "получать", "общаться", "обсуждать", "соглашаться", "отказываться", "дарить", "учиться", "изучать", "преподавать", "сдавать", "готовиться", "заниматься", "чертить", "проектировать", "программировать", "измерять", "проверять", "тестировать", "запускать", "останавливать", "настраивать", "зарабатывать", "тратить", "экономить", "заказывать", "доставлять", "хранить", "находить", "начинать", "заканчивать", "опаздывать", "спешить", "сваривать", "красить", "сверлить", "вращать", "вращаться", "нагревать", "охлаждать", "нагружать", "подавать", "заряжать", "разряжаться", "ломаться", "защищать", "управлять", "регулировать", "контролировать", "тормозить", "ускорять", "замедлять", "светить", "греть", "дуть", "течь", "гореть", "кипеть", "замерзать", "таять", "выздоравливать", "чувствовать", "трогать", "нюхать", "пробовать", "дышать", "кашлять", "чихать", "стремиться", "достигать", "выполнять", "сравнивать", "сообщать", "объединять", "разделять", "записывать", "составлять", "вычислять", "оценивать", "анализировать", "наблюдать", "следовать", "раздеваться", "бриться", "убегать", "договариваться", "встречать", "навещать", "угощать", "кормить", "поить", "вешать", "поднимать", "опускать", "наливать", "смешивать", "подметать", "привязывать", "говядина", "баранина", "макароны", "лапша", "торт", "конфета", "шоколад", "мороженое", "мёд", "варенье", "компот", "лимонад", "виноград", "арбуз", "дыня", "абрикос", "вишня", "клубника", "огурец", "помидор", "капуста", "чеснок", "перец", "тыква", "ёж", "лев", "тигр", "барс", "олень", "кабан", "змея", "лягушка", "бабочка", "пчела", "муха", "комар", "муравей", "паук", "орёл", "сова", "голубь", "гусь", "утка", "кролик", "старший", "младший", "парень", "девочка", "мальчик", "старик", "начальник", "лидер", "аспирант", "профессор", "декан", "ректор", "иностранец", "подросток", "памятник", "фонтан", "бульвар", "базар", "офис", "суд", "полицейский", "пожарный", "заправка", "парковка", "пешеход", "туннель", "пробка", "тупик", "без", "от", "про", "при", "напротив", "внутри", "слева", "справа", "посередине", "однако", "зато", "чтобы", "либо", "кроме", "всё", "насморк", "горло", "грипп", "таблетка", "укол", "рецепт", "мышца", "болезнь", "анализ", "операция", "травма", "перелом", "ожог", "аллергия", "закреплять", "ослаблять", "откручивать", "закручивать", "разбирать", "собирать", "монтировать", "демонтировать", "смазывать", "заправлять", "заводить", "глушить", "ампер", "вольт", "ватт", "ом", "заряд", "магнит", "конденсатор", "резистор", "транзистор", "диод", "реле", "батарея", "антенна", "микросхема", "плата", "пружина", "поршень", "цилиндр", "радиатор", "винт", "шайба", "шуруп", "отвёртка", "паяльник", "частота", "радуга", "молния", "гром", "град", "лёд", "пыль", "туча", "ураган", "землетрясение", "пустыня", "пещера", "ущелье", "ледник", "водопад", "берег", "остров", "вулкан", "болото", "долина", "перевал", "родник", "полночь", "полдень", "полчаса", "рассвет", "закат", "послезавтра", "позавчера", "будни", "еженедельно", "ежедневно", "ежегодно", "будущее", "прошлое", "настоящее", "вовремя", "семинар", "зачёт", "курсовая работа", "формула", "староста", "кафедра", "факультет", "учебник", "конспект", "лаборатория", "акция", "весы", "корзина", "перчатки", "шарф", "ремень", "галстук", "кроссовки", "сапоги", "очки", "зонт", "пол", "крыша", "подвал", "балкон", "одеяло", "подушка", "простыня", "ковёр", "занавеска", "лампа", "локоть", "грудь", "лёгкие", "печень", "бровь", "ресницы", "борода", "усы", "тупой", "мелкий", "прочный", "хрупкий", "аэропорт", "отправление", "прибытие", "виза", "нагрузка", "ускорение", "трение", "масса", "плотность", "цепь", "муфта", "сцепление", "смазка", "изоляция", "собеседование", "резюме", "смена", "интернет", "наушники", "клавиатура", "просьба", "приглашение", "обращаться", "участвовать", "предупреждать", "предпочитать", "зависеть", "выбирать", "пользоваться", "привыкать", "замечать", "избегать", "успех", "попытка", "самочувствие", "отношение", "поведение", "обязанность", "ответственность", "соседство", "влияние", "разница", "сходство", "польза", "вред", "прекращать", "изменяться", "проверяться", "собираться", "объяснение", "доверять", "поддерживать", "выяснять", "уточнять", "подтверждать", "напоминать", "откладывать", "справляться", "сталкиваться", "учитывать", "планировать", "организовывать", "обеспечивать", "советоваться", "обосновывать", "доказывать", "добиваться", "возражать", "признавать", "отрицать", "развиваться", "улучшаться", "уменьшаться", "увеличиваться", "вмешиваться", "влиять", "относиться", "проявлять", "возникать", "сохраняться"];
const CATMAP={"Күнүмдүк": "Үй жана күнүмдүк жашоо", "Кыска сөздөр": "Үй жана күнүмдүк жашоо", "Жалпы сөздөр": "Үй жана күнүмдүк жашоо", "Үй": "Үй жана күнүмдүк жашоо", "Үй жана буюмдар": "Үй жана күнүмдүк жашоо", "Ашкана": "Үй жана күнүмдүк жашоо", "Этиштер": "Үй жана күнүмдүк жашоо", "Сын атоочтор": "Үй жана күнүмдүк жашоо", "Түстөр": "Үй жана күнүмдүк жашоо", "Көлөм жана салыштыруу": "Үй жана күнүмдүк жашоо", "Кыймыл жана аракет": "Үй жана күнүмдүк жашоо", "Сапат жана абал": "Үй жана күнүмдүк жашоо", "Эмоциялар": "Эмоциялар жана сезимдер", "Адамдар": "Адамдар жана мамилелер", "Үй-бүлө": "Адамдар жана мамилелер", "Сүйлөшүү жана мамиле": "Адамдар жана мамилелер", "Өзгөрүү жана мамиле": "Адамдар жана мамилелер", "Коом жана маалымат": "Адамдар жана мамилелер", "Тамак-аш": "Тамак-аш жана соода", "Дүкөн": "Тамак-аш жана соода", "Соода": "Тамак-аш жана соода", "Кийим": "Кийим жана буюмдар", "Ден соолук": "Ден соолук жана дене", "Дене мүчөсү": "Ден соолук жана дене", "Билим": "Билим жана университет", "Университет": "Билим жана университет", "Тилдер": "Билим жана университет", "Техника": "Техника жана инженерия", "Инженерия": "Техника жана инженерия", "IT жана санарип": "Техника жана инженерия", "Жумуш": "Жумуш жана бизнес", "Кесиптер": "Жумуш жана бизнес", "Иш жана пландоо": "Жумуш жана бизнес", "Транспорт": "Транспорт жана саякат", "Транспорт жана шаар": "Транспорт жана саякат", "Шаар": "Транспорт жана саякат", "Өлкө жана география": "Транспорт жана саякат", "Эс алуу жана саякат": "Транспорт жана саякат", "Жаратылыш": "Жаратылыш жана аба ырайы", "Жаныбарлар": "Жаратылыш жана аба ырайы", "Убакыт": "Убакыт жана сандар", "Сандар": "Убакыт жана сандар"};
const CATLIST=[...new Set(Object.values(CATMAP)),"Жалпы аракеттер","Сапат жана абал","Байланыш жана жалпы сөздөр"];
const catNorm=c=>CATLIST.includes(c)?c:(CATMAP[c]||CATLIST[0]);
const matchCat=(w,c)=>!c||w.cat===c||false;
const GL={"м":"он · эркек род","ж":"она · ургаачы род","с":"оно · орто род","мн":"они · көптүк","общ":"он/она · жалпы род"};
const E=Object.fromEntries(ST.map(w=>[w.ru,{s:w.stress,g:w.gender}]));
const EX=Object.fromEntries(ST.filter(w=>w.example).map(w=>[w.ru,w.example.ru+'='+w.example.ky]));
const sf=w=>w.stress||w.ru;
const emoOf=w=>w.emo||"";
const KEY="orus_v12:"+new URL("./",location.href).pathname,IV=[0,1,3,7,16,35],DAY=864e5;
let persisted=null,S=null,storageBlocked=false;try{persisted=localStorage.getItem(KEY);S=JSON.parse(persisted)}catch(e){}
if(!S){try{S=JSON.parse(localStorage.getItem("orus_v12"))}catch(e){}}
if(!S){try{S=JSON.parse(localStorage.getItem("orus_v7"))}catch(e){}}
if(!S){
 try{const prev=JSON.parse(localStorage.getItem("orus_v6")||"null");if(prev&&typeof prev==="object")S=prev;}catch(e){}
}
if(!S){
 try{const prev=JSON.parse(localStorage.getItem("orus_v4")||"null");if(prev&&typeof prev==="object")S=prev;}catch(e){}
}
S=Object.assign({cards:{},custom:[],stars:[],goal:10,nt:{d:"",n:0},sk:{last:"",n:0},hist:{},err:{},blitz:{mc:0,write:0},m:1,th:""},S||{});
S.cards=S.cards||{};S.custom=S.custom||[];S.stars=S.stars||[];S.hist=S.hist||{};S.err=S.err||{};
S.blitz=Object.assign({mc:0,write:0},S.blitz||{});
if(!S.m){
 S.m=1;
 try{
  const old=JSON.parse(localStorage.getItem("oruscha_words_v3")||"null");
  (old?.words||[]).filter(w=>w.custom).forEach(w=>{
   if(!S.custom.some(x=>x.ru.toLowerCase()===String(w.ru).toLowerCase())){
    S.custom.push({id:w.id||Date.now()+Math.random(),ru:w.ru,ky:w.ky,cat:w.cat||"Башка",emo:""});
   }
  });
 }catch(e){}
}

function cleanState(raw){
 const obj=x=>x&&typeof x==="object"&&!Array.isArray(x)?x:{};
 const num=(x,max=1e9)=>typeof x==="number"&&Number.isFinite(x)?Math.max(0,Math.min(max,Math.floor(x))):0;
 const str=(x,max=500)=>typeof x==="string"?x.slice(0,max):"";
 const date=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)?x:"";
 const custom=[],map=new Map(), used=new Set(ST.map(w=>w.id));
 LEGACY_WORDS.forEach((ru,i)=>map.set(String(i),legacyId(ru)));
 for(const w of (Array.isArray(raw.custom)?raw.custom:[]).slice(0,10000)){
  if(!w||typeof w!=="object")continue;
  const ru=str(w.ru,200).trim(),ky=str(w.ky).trim(),id=ST.find(x=>exact(x.ru)===exact(ru))?.id||((w.id===legacyId(ru)&&!used.has(w.id))?w.id:stableId(ru));
  if(!ru||!ky)continue;map.set(String(w.id),id);if(used.has(id))continue;used.add(id);
  custom.push({id,ru,ky,cat:catNorm(str(w.cat,100)),emo:str(w.emo,40),pos:str(w.pos,40)});
 }
 const resolve=id=>{const k=String(id);return used.has(k)?k:map.get(k)};
 const cards={},err={},hist={},orphans={cards:{},err:{},stars:[],notebook:{}};
 const safeId=k=>typeof k==="string"&&/^(?:w-[a-zA-Z0-9-]+|[0-9.]+)$/.test(k)&&k.length<=1200;
 const orphan=obj(raw.orphans);
 for(const [k,v] of Object.entries({...obj(orphan.cards),...obj(raw.cards)})){if(!safeId(k)||!v||typeof v!=="object")continue;const id=resolve(k);const c={b:num(v.b,5),d:num(v.d,8640000000000000),mc:num(v.mc,1)};if(id&&used.has(id))cards[id]=c;else orphans.cards[k]=c}
 for(const [k,v] of Object.entries({...obj(orphan.err),...obj(raw.err)})){if(!safeId(k))continue;const id=resolve(k);if(id&&used.has(id))err[id]=num(v);else orphans.err[k]=num(v)}
 for(const [k,v] of Object.entries(obj(raw.hist)))if(date(k))hist[k]=num(v);
 const validList=a=>[...new Set((Array.isArray(a)?a:[]).map(resolve).filter(id=>id&&used.has(id)))];
 const manual=validList(raw.manual),retry=validList(raw.retry===undefined?Object.keys(err).filter(id=>cards[id]?.d<=Date.now()):raw.retry);
 const xpDays={};for(const [id,d] of Object.entries(obj(raw.xpDays))){const k=resolve(id);if(k&&used.has(k)&&date(d))xpDays[k]=d}
 const stars=[];for(const k of [...(Array.isArray(orphan.stars)?orphan.stars:[]),...(Array.isArray(raw.stars)?raw.stars:[])].map(String)){if(!safeId(k))continue;const id=resolve(k);const dest=id&&used.has(id)?stars:orphans.stars;const val=id&&used.has(id)?id:k;if(!dest.includes(val))dest.push(val)}
 const notebook={};for(const k of new Set([...Object.keys(obj(raw.notebook)),...Object.keys(obj(orphan.notebook))])){if(!date(k))continue;const v=[...(Array.isArray(raw.notebook?.[k])?raw.notebook[k]:[]),...(Array.isArray(orphan.notebook?.[k])?orphan.notebook[k]:[])];notebook[k]=[];for(const old of v.slice(0,10000).map(String)){if(!safeId(old))continue;const id=resolve(old);const dest=id&&used.has(id)?notebook[k]:(orphans.notebook[k]??=[]);const val=id&&used.has(id)?id:old;if(!dest.includes(val))dest.push(val)}}
 const retryHits={},earned={},skills={};for(const id of used){const old=raw.earned?.[id];earned[id]=num(old,63)||((raw.schema!==1261&&raw.xpDays?.[id])?1:0);if(!earned[id])delete earned[id];const skill=num(raw.skills?.[id],15);if(skill)skills[id]=skill;if(retry.includes(id)&&raw.retryHits?.[id])retryHits[id]=num(raw.retryHits[id],1)}
 const modeStats={},grammarStats={};
 for(const [m] of SKILL_MODES){const v=obj(raw.modeStats?.[m]),a=num(v.total);modeStats[m]={total:a,correct:Math.min(a,num(v.correct))}}
 for(const id of grammarById.keys()){const v=obj(raw.grammarStats?.[id]),a=num(v.total);if(a)grammarStats[id]={total:a,correct:Math.min(a,num(v.correct)),needs:num(v.needs,2),last:num(v.last,8640000000000000)}}
 const q=obj(raw.session),ids=Array.isArray(q.ids)?q.ids:[],session=ids.length>0&&ids.length<=10000&&ids.every(id=>used.has(id))&&new Set(ids).size===ids.length&&[0,1,2,3,6,7].includes(q.mode)&&(q.mode!==7||ids.every(id=>grammarById.has(id)))&&Number.isInteger(q.pi)&&q.pi>=0&&q.pi<ids.length?{ids,mode:q.mode,pi:q.pi,sc:num(q.sc,q.pi+1),xp:num(q.xp),missed:validList(q.missed),modes:ids.map((_,i)=>[0,1,2,3].includes(q.modes?.[i])?q.modes[i]:0),answer:typeof q.answer==='string'?str(q.answer,500):null,options:validList(q.options)}:null;
 const dailyCorrect=validList(raw.dailyCorrect),achievements=(Array.isArray(raw.achievements)?raw.achievements:[]).filter(x=>["7 күн","100 сөз","500 XP","500 сөз","100 жооп","Legend"].includes(x));
 return {modeStats,grammarStats,orphans,notebook,manual,retry,retryHits,earned,skills,session,dailyCorrect,achievements,xpDays,xp:num(raw.xp),answers:num(raw.answers),correct:Math.min(num(raw.correct),num(raw.answers)),quizSize:[10,20,30,50].includes(raw.quizSize)?raw.quizSize:10,dailyPos:typeof raw.dailyPos==="string"?raw.dailyPos:"", dailySize:[10,20,30,50].includes(raw.dailySize)?raw.dailySize:20,dailyCat:typeof raw.dailyCat==="string"&&CATLIST.includes(raw.dailyCat)?raw.dailyCat:"",dailyLv:["A1","A2","B1"].includes(raw.dailyLv)?raw.dailyLv:"",cards,custom,stars,hist,err,goal:[5,10,20,30].includes(raw.goal)?raw.goal:10,nt:{d:date(raw.nt?.d),n:num(raw.nt?.n)},sk:{last:date(raw.sk?.last),n:num(raw.sk?.n)},blitz:{mc:num(raw.blitz?.mc),write:num(raw.blitz?.write)},m:1,th:raw.th==="dark"?"dark":"light",schema:1261};
}
try{if(S.schema!==1261&&!localStorage.getItem(KEY+":before-v12.6.1"))localStorage.setItem(KEY+":before-v12.6.1",JSON.stringify(S))}catch(e){}
S=cleanState(S);
const $=i=>document.getElementById(i),W=()=>[...ST,...S.custom];
function locDay(offsetDays=0){
 const d=new Date(Date.now()+offsetDays*DAY);
 return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
}
const today=()=>locDay(0);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuf=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const nz=s=>String(s).toLowerCase().replace(/ё/g,"е").replace(/́/g,"").replace(/\s+/g," ").trim();

function applyTheme(){
 const mode=S.th==="dark"?"dark":"light";
 S.th=mode;
 document.documentElement.setAttribute("data-theme",mode);
 $("thBtn").textContent=mode==="dark"?"☀️":"🌙";
 $("thBtn").title=mode==="dark"?"Жарык режимге өтүү":"Караңгы режимге өтүү";
 $("thBtn").setAttribute("aria-label",$("thBtn").title);
}
$("thBtn").onclick=()=>{S.th=S.th==="dark"?"light":"dark";save();applyTheme()};

function logHist(inc=1){
 const t=today();
 S.hist[t]=(S.hist[t]||0)+inc;
}
function logErr(id){
 S.err[id]=(S.err[id]||0)+1;
}
function storageError(conflict=false){storageBlocked=storageBlocked||conflict;$("storageWarning").hidden=false;$("storageText").textContent=conflict?"Башка вкладка прогрессти өзгөрттү. Бул вкладкада сактоо токтотулду. JSON көчүрмө алып, кайра ач.":"Прогресс сакталган жок. JSON көчүрмө алып, кайра аракет кыл.";}
function save(){stats();unlockAchievements();try{if(storageBlocked||localStorage.getItem(KEY)!==persisted){storageError(true);return false}const next=JSON.stringify(S);if(next!==persisted){localStorage.setItem(KEY,next);persisted=next}$("storageWarning").hidden=true}catch(e){storageError();return false}if(!$("profile").classList.contains("hid"))renderAnalytics();return true}
window.addEventListener('storage',e=>{if(e.key===KEY||e.key===null)if(e.newValue!==persisted)storageError(true)});
$("emergencyExport").onclick=()=>$("expBtn").click();$("storageReload").onclick=()=>{if(confirm("Сакталбаган өзгөртүүлөр жоголушу мүмкүн. Кайра ачасыңбы?"))location.reload()};
function bump(){const t=today();if(S.sk.last!==t){const y=locDay(-1);S.sk.n=S.sk.last===y?S.sk.n+1:1;S.sk.last=t}}
function stats(){
 const c=Object.values(S.cards),n=Date.now(),t=today(),y=locDay(-1);
 if(S.nt.d!==t){S.nt={d:t,n:0};S.dailyCorrect=[]}else if(S.dailyCorrect.length)S.nt.n=S.dailyCorrect.filter(id=>(S.notebook[t]||[]).includes(id)).length;
 $("a1").textContent=W().length;
 $("a2").textContent=Object.entries(S.cards).filter(([id,x])=>x.b>=3&&!S.manual.includes(id)).length;
 $("a3").textContent=Object.entries(S.cards).filter(([id,x])=>x.d<=n&&!S.manual.includes(id)).length;
 $("a4").textContent=(S.sk.last===t||S.sk.last===y)?S.sk.n:0;$("rankMini").textContent=rankFor(S.xp)[0];

}
function say(t){if(!("speechSynthesis"in window)){alert("Бул браузерде үн жок.");return}speechSynthesis.cancel();const clean=String(t).replace(/́/g,"");const u=new SpeechSynthesisUtterance(clean);u.lang="ru-RU";u.rate=.85;speechSynthesis.speak(u)}

function isStar(id){return S.stars.includes(id)}
function toggleStar(id){
 if(id==null)return;
 const idx=S.stars.indexOf(id);
 if(idx>=0)S.stars.splice(idx,1);else S.stars.push(id);
 save();rd();renderReview();
}
function getEx(w){if(w.example)return w.example;
 if(EX[w.ru]){const[r,k]=EX[w.ru].split("=");return{ru:r,ky:k}}
 return null;
}
function grade(id,ok,written=false){
 const old=S.cards[id],c=old||{b:0,d:0,mc:0};const now=Date.now();
 if(ok&&old&&c.d>now){bump();logHist(1);return false} // early review never advances SRS
 if(ok){if(written||c.mc===1){c.b=Math.min(5,c.b+1);c.mc=0;const due=new Date();due.setDate(due.getDate()+IV[c.b]);due.setHours(0,0,0,0);c.d=due.getTime()}
 else{c.mc=1;const due=new Date();due.setDate(due.getDate()+1);due.setHours(0,0,0,0);c.d=due.getTime()}}
 else{c.b=Math.max(0,c.b-2);c.mc=0;c.d=now;logErr(id)}
 S.cards[id]=c;bump();logHist(1);return !old;
}
function stateMatch(w,f){const c=S.cards[w.id];return f==="manual"?S.manual.includes(w.id):f==="retry"?S.retry.includes(w.id):f==="all"||f===""||(f==="new"&&!c&&!S.manual.includes(w.id))||(f==="known"&&c&&c.b>=3&&!S.manual.includes(w.id))||(f==="unknown"&&c&&c.b<3&&!S.manual.includes(w.id))||(f==="due"&&c&&c.d<=Date.now()&&!S.manual.includes(w.id))}
const POS=["Зат атооч","Этиш","Сын атооч","Тактооч","Сан атооч","Ат атооч","Жандооч","Байламта","Бөлүкчө","Сырдык сөз","Сөз айкашы","Башка"];
function posMatch(w,p){return !p||(p==="?"?!w.pos:w.pos===p)}
function fillPos(){for(const id of ["dailyPos","pracPos","reviewPos","dpos"]){const el=$(id),v=el.value;el.innerHTML='<option value="">Баары</option>'+POS.map(x=>'<option>'+x+'</option>').join('')+'<option value="?">Такталбаган</option>';el.value=v}}
const PAGE_SIZE=10;
function pager(id,total,page,onPage){const el=$(id),pages=Math.max(1,Math.ceil(total/PAGE_SIZE));el.replaceChildren();if(!total)return;
 const add=(label,target,disabled=false,current=false)=>{const b=document.createElement('button');b.type='button';b.className='page-btn'+(current?' current':'');b.textContent=label;b.disabled=disabled;if(current)b.setAttribute('aria-current','page');b.onclick=()=>onPage(target);el.append(b)};
 const meta=document.createElement('span');meta.className='page-meta';meta.textContent=(page*PAGE_SIZE+1)+'–'+Math.min(total,(page+1)*PAGE_SIZE)+' / '+total;el.append(meta);add('‹',page-1,page===0);
 const nums=[...new Set([0,Math.max(0,page-1),page,Math.min(pages-1,page+1),pages-1])].sort((a,b)=>a-b);let prev=-1;for(const n of nums){if(n-prev>1){const dot=document.createElement('span');dot.textContent='…';el.append(dot)}add(String(n+1),n,false,n===page);prev=n}add('›',page+1,page===pages-1);
}
function compactRows(rows,offset=0){return rows.map((w,i)=>'<div class="word-row"><span class="m sm">'+(offset+i+1)+'</span><button class="word-detail-link" data-detail="'+esc(w.id)+'" lang="ru">'+esc(sf(w))+'</button><span>'+esc(w.ky)+'</span><button class="btn n sm" data-s="'+esc(w.ru)+'" aria-label="Угуу">🔊</button><button class="btn n sm '+(isStar(w.id)?'star-on':'')+'" data-st="'+esc(w.id)+'" aria-label="Кыйын сөз">'+(isStar(w.id)?'★':'☆')+'</button></div>').join('')}
function bindWordRows(el){el.querySelectorAll("[data-detail]").forEach(b=>b.onclick=()=>showWord(b.dataset.detail));el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>say(b.dataset.s));el.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>toggleStar(b.dataset.st))}
const reviewTypes=[['due','◷','Бүгүн кайталоо керек'],['err','×','Ката кеткен сөздөр'],['star','☆','Кыйын сөздөр'],['known','✓','Үйрөнгөн сөздөр']];let reviewType='',reviewPage=0;
function reviewPool(type){return W().filter(w=>type==='due'?stateMatch(w,'due'):type==='err'?S.retry.includes(w.id):type==='star'?isStar(w.id):stateMatch(w,'known')).sort((a,b)=>type==='due'?(S.cards[a.id].d-S.cards[b.id].d):type==='err'?(S.err[b.id]-S.err[a.id]):0)}
function renderReview(){const box=$('reviewGroups');box.innerHTML=reviewTypes.map(([key,ic,label])=>'<button class="review-tile'+(reviewType===key?' selected':'')+'" data-review="'+key+'"><span class="review-icon">'+ic+'</span><span>'+label+'</span><b>'+reviewPool(key).length+'</b><span>›</span></button>').join('');box.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>{reviewType=b.dataset.review;reviewPage=0;renderReview()});$('reviewDetail').classList.toggle('hid',!reviewType);if(!reviewType)return;
 const a=reviewPool(reviewType).filter(w=>matchCat(w,$('reviewCat').value)&&posMatch(w,$('reviewPos').value));reviewPage=Math.min(reviewPage,Math.max(0,Math.ceil(a.length/10)-1));const rows=a.slice(reviewPage*10,reviewPage*10+10);$('reviewTitle').textContent=reviewTypes.find(x=>x[0]===reviewType)[2];$('reviewList').innerHTML=compactRows(rows,reviewPage*10)||'<p class="m">Бул тизмеде сөз жок.</p>';bindWordRows($('reviewList'));pager('reviewPager',a.length,reviewPage,n=>{reviewPage=n;renderReview()});$('reviewQuiz').disabled=!rows.length;$('reviewQuiz').onclick=()=>launchQuiz(rows);
}
$('reviewBack').onclick=()=>{reviewType='';renderReview()};$('reviewCat').onchange=$('reviewPos').onchange=()=>{reviewPage=0;renderReview()};
function build(){stats();renderReview()}
let launchingCustom=false;function launchQuiz(rows){if(!rows.length)return;if(S.session&&!confirm("Учурдагы тесттин ордуна жаңы тест баштайсыңбы?"))return;S.session=null;$('mode').value='6';launchingCustom=true;document.querySelector('[data-p="prac"]').click();launchingCustom=false;startP(rows)}
/* practice */
let activeMode=6;let PQ=[],pi=0,sc=0,done=false,pw=null,missed=[],quizXP=0,modes=[],lastAnswer=null,optionIds=[];
const questionMode=()=>activeMode===6?(modes[pi]??0):activeMode;
function canWrite(w){return !W().some(x=>x.id!==w.id&&exact(x.ky)===exact(w.ky)&&(!w.pos||!x.pos||w.pos===x.pos));}
function smartMode(w){const bits=S.skills[w.id]||0;if(!(bits&1))return 0;if(!(bits&2))return 1;if(!(bits&4)&&canWrite(w))return 2;if(!(bits&8))return ("speechSynthesis" in window)?3:1;return canWrite(w)?2:1;}
function snapshot(){S.session=PQ.length&&pi<PQ.length?{ids:PQ.map(w=>w.id),mode:activeMode,pi,sc,xp:quizXP,missed:missed.map(w=>w.id),modes,answer:lastAnswer,options:optionIds}:null;}
function resumeP(){const a=S.session;if(!a)return false;const by=new Map(W().map(w=>[w.id,w]));if(!a.ids.every(id=>by.has(id))){S.session=null;return false}activeMode=a.mode;$("mode").value=String(a.mode);syncQuizFilters();$("numBox").classList.add("hid");$("blitzBox").classList.add("hid");$("quizBox").classList.remove("hid");$("quizMeta").textContent=$("mode").selectedOptions[0].textContent;PQ=a.ids.map(id=>by.get(id));pi=a.pi;sc=a.sc;quizXP=a.xp;missed=a.missed.map(id=>by.get(id)).filter(Boolean);modes=a.modes;lastAnswer=a.answer;optionIds=a.options;q(true);return true;}
function buildDeck(base,size,smart){const by=new Map(base.map(w=>[w.id,w])),pending=S.retry.map(id=>by.get(id)).filter(Boolean),pendingIds=new Set(pending.map(w=>w.id)),due=base.filter(w=>!pendingIds.has(w.id)&&stateMatch(w,'due')).sort((a,b)=>S.cards[a.id].d-S.cards[b.id].d),todayIds=new Set(S.notebook[today()]||[]),fresh=shuf(base.filter(w=>todayIds.has(w.id)&&!pendingIds.has(w.id)&&!stateMatch(w,'due')&&!S.manual.includes(w.id))),other=shuf(base.filter(w=>!pendingIds.has(w.id)&&!stateMatch(w,'due')&&!S.manual.includes(w.id))),out=[],used=new Set();const take=(arr,n)=>{let k=0;for(const w of arr){if(k>=n||out.length>=size)break;if(!used.has(w.id)){out.push(w);used.add(w.id);k++}}};take(pending,Math.ceil(size/2));take(due,smart?Math.ceil(size*.25):size);if(smart)take(fresh,Math.ceil(size*.3));take(due,size);take(fresh,size);take(other.filter(w=>S.cards[w.id]),smart?Math.ceil(size*.2):0);take(other,size);take(pending,size);return shuf(out)}
function filteredPool(){
 const tp=$("ptopic").value,st=$("starOnlyPrac").checked;
 return W().filter(x=>matchCat(x,tp)&&posMatch(x,$("pracPos").value)&&(!st||isStar(x.id)));
}
function grammarDeck(base,size,onlyRetry=false){
 const records=S.grammarStats;
 const pool=base.filter(w=>grammarById.has(w.id)&&(!onlyRetry||records[w.id]?.needs));
 return shuf(pool).sort((a,b)=>{const x=records[a.id],y=records[b.id];return Number(!!y?.needs)-Number(!!x?.needs)||(x?.last||0)-(y?.last||0)}).slice(0,size);
}
function syncQuizFilters(){const m=+$('mode').value;$('stdOpts').classList.toggle('hid',m===4||m===5);$('dueLabel').textContent=m===7?'Ката кеткен сүйлөмдөр гана':'Кайталоо керек болгон сөздөр гана';}
function startP(customList=null){
 stopBlitz();
 const m=activeMode=+$("mode").value;$("quizOptions").hidden=true;$("quizSettings").setAttribute("aria-expanded","false");$("quizMeta").textContent=$("mode").selectedOptions[0].textContent;
 const isNum=m===4,isBlitz=m===5;S.session=null;
 $("numBox").classList.toggle("hid",!isNum);
 $("blitzBox").classList.toggle("hid",!isBlitz);
 $("quizBox").classList.toggle("hid",isNum||isBlitz);
 syncQuizFilters();
 if(isNum){save();nOk=nAll=0;nScore();nNext();return}
 if(isBlitz){save();prepBlitz();return}

 $("missWrap").classList.add("hid");$("rsmiss").classList.add("hid");
 const n=Date.now(),pool=filteredPool();quizXP=0;$("quizOptions").hidden=true;$("quizSettings").setAttribute("aria-expanded","false");$("quizMeta").textContent=$("mode").selectedOptions[0].textContent;
 const size=+$('quizSize').value||10,base=m===2?pool.filter(canWrite):pool;if(m===2)$("quizMeta").textContent+=" · Бир маанилүү тапшырмалар";
 if(m===7)PQ=grammarDeck(Array.isArray(customList)?customList:pool,size,$("dueOnly").checked);
 else if(Array.isArray(customList))PQ=shuf(m===2?customList.filter(canWrite):customList);
 else if($("dueOnly").checked)PQ=base.filter(x=>stateMatch(x,'due')).sort((a,b)=>S.cards[a.id].d-S.cards[b.id].d).slice(0,size);
 else PQ=buildDeck(base,size,m===6);
 modes=PQ.map(w=>m===6?smartMode(w):m);pi=0;sc=0;missed=[];lastAnswer=null;optionIds=[];q();snapshot();save();
}

function renderWriteInput(inputId, btnId, onCheck, targetWord){
 const chars=[...new Set([...exact(targetWord.ru)].filter(ch=>/[а-яё]/.test(ch)))];
 const hintChips=shuf(chars).slice(0,6);
 return '<input id="'+inputId+'" autocomplete="off" autocapitalize="off" placeholder="Орусча жаз…">'
  +(hintChips.length?'<div class="hint-row"><span class="m sm" style="align-self:center">Тамга жардам:</span>'+hintChips.map(c=>'<button type="button" class="hchip" data-ch="'+esc(c)+'">'+esc(c)+'</button>').join("")+'</div>':"")
  +'<button class="btn" id="'+btnId+'" style="margin-top:8px;width:100%">Текшерүү</button>';
}
function bindChips(container, inputEl){
 container.querySelectorAll("[data-ch]").forEach(btn=>{
  btn.onclick=()=>{inputEl.value=(inputEl.value||"")+btn.dataset.ch;inputEl.focus()};
 });
}

function choices(word){
 const usedRu=new Set([nz(word.ru)]),usedKy=new Set([nz(word.ky)]),out=[word];
 const all=W().filter(w=>w.id!==word.id&&exact(w.ky)!==exact(word.ky));
 for(const w of [...shuf(all.filter(w=>w.cat===word.cat)),...shuf(all)]){
  if(usedRu.has(nz(w.ru))||usedKy.has(nz(w.ky)))continue;
  usedRu.add(nz(w.ru));usedKy.add(nz(w.ky));out.push(w);if(out.length===4)break;
 }
 return shuf(out);
}
function q(resume=false){if(!resume){lastAnswer=null;optionIds=[]}
 $("grammarHint").hidden=true;$("grammarHint").textContent="";$("qw").classList.remove("sentence-question");$("quizProgress").value=PQ.length?Math.min(100,pi/PQ.length*100):0;$("qsp").hidden=false;done=false;$("missWrap").classList.add("hid");$("fb").textContent="";$("nq").classList.remove("hid");$("rs").classList.add("hid");$("rsmiss").classList.add("hid");
 if(!PQ.length){$("qemo").classList.add("hid");$("qsp").classList.add("hid");$("qw").textContent=activeMode===7?"Бул шартка ылайык сүйлөм жок":"Бул шартка ылайык сөз жок";$("an").innerHTML="";$("qp").textContent="0 / 0";$("qs").textContent="Упай: 0";$("nq").classList.add("hid");$("rs").classList.remove("hid");return;}
 if(pi>=PQ.length){
  $("qemo").classList.add("hid");
  $("qw").textContent=Math.round(sc/PQ.length*100)+"%";$("qsp").hidden=true;$("an").innerHTML="";$("fb").textContent=sc+" туура · "+(PQ.length-sc)+" ката · +"+quizXP+" XP";done=true;pw=null;$("qp").textContent=PQ.length+" / "+PQ.length;
  $("qp").style.setProperty("--p","100%");$("qs").style.setProperty("--p",(sc/PQ.length*100)+"%");
  $("nq").classList.add("hid");$("rs").classList.remove("hid");
  if(missed.length){
   $("rsmiss").classList.add("hid");
   $("missWrap").classList.remove("hid");
   $("missWrap").textContent="Ката кеткен "+missed.length+(activeMode===7?" сүйлөм кийинки грамматика тесттерине кошулат.":" сөз кийинки ылайыктуу тесттерге кошулат.");
  }
  return;
 }
 pw=PQ[pi];const m=questionMode();
 const em=emoOf(pw);
 $("qemo").textContent=em;$("qemo").classList.add("hid");
 $("qp").textContent=(pi+1)+" / "+PQ.length;$("qs").textContent="Туура: "+sc;
 $("qp").style.setProperty("--p",(pi/PQ.length*100)+"%");$("qs").style.setProperty("--p",(sc/PQ.length*100)+"%");
 if(m===7){const g=grammarById.get(pw.id);$("qw").textContent=g.sentence;$("qw").classList.add("sentence-question");$("grammarHint").hidden=false;$("grammarHint").textContent=g.ky;$("qsp").classList.add("hid");optionIds=[];$("an").innerHTML=g.options.map(v=>'<button class="ans" data-grammar="'+esc(v)+'" lang="ru">'+esc(v)+'</button>').join("");$("an").querySelectorAll("button").forEach(b=>b.onclick=()=>fin(b.dataset.grammar));if(resume&&lastAnswer!==null)paintAnswer(lastAnswer===g.answer,lastAnswer);return}
 if(m===3){$("qw").textContent="🎧 Ук жана танда";$("qsp").classList.remove("hid");say(pw.ru)}
 else{$("qw").textContent=m===0?sf(pw):pw.ky+(pw.pos?" · "+pw.pos:"");$("qsp").classList.toggle("hid",m!==0)}
 if(m===2){
  $("an").innerHTML=renderWriteInput("ti","tc",()=>fin($("ti").value),pw);
  const ti=$("ti");
  bindChips($("an"),ti);
  $("tc").onclick=()=>fin(ti.value);
  ti.onkeydown=e=>{if(e.key==="Enter")fin(ti.value)};
  if(!matchMedia("(pointer: coarse)").matches)ti.focus();if(resume&&lastAnswer!==null){ti.value=lastAnswer;paintAnswer(writeOK(lastAnswer,pw),lastAnswer)}return
 }
 const by=new Map(W().map(w=>[w.id,w]));const o=resume&&optionIds.length?optionIds.map(id=>by.get(id)).filter(Boolean):shuf(choices(pw));optionIds=o.map(w=>w.id);
 const showRu=m===1;
 $("an").innerHTML=o.map(c=>'<button class="ans" data-i="'+c.id+'">'+esc(showRu?sf(c):c.ky)+'</button>').join("");
 $("an").querySelectorAll("button").forEach(b=>b.onclick=()=>fin(b.dataset.i,b));if(resume&&lastAnswer!==null)paintAnswer(lastAnswer===pw.id,lastAnswer)
}
function writeOK(v,w){return exact(v)===exact(w.ru)}
function recordMode(m,ok){const t=S.modeStats[m];if(t){t.total++;if(ok)t.correct++}}
function finishGrammar(v){const g=grammarById.get(pw.id);if(!g||!g.options.includes(v))return;const id=pw.id,ok=v===g.answer,prevRank=rankFor(S.xp)[0];lastAnswer=v;const rec=S.grammarStats[id]||{total:0,correct:0,needs:0,last:0};rec.total++;rec.last=Date.now();S.answers++;recordMode(7,ok);if(ok){sc++;S.correct++;rec.correct++;rec.needs=Math.max(0,rec.needs-1);if(!((S.earned[id]||0)&32)){S.earned[id]=(S.earned[id]||0)|32;S.xp+=5;quizXP+=5}}else{rec.needs=2;if(!missed.some(w=>w.id===id))missed.push(pw)}S.grammarStats[id]=rec;bump();logHist(1);snapshot();save();if(rankFor(S.xp)[0]!==prevRank)announceRank(rankFor(S.xp)[0]);paintAnswer(ok,v)}
function fin(v,b){
 if(done||!pw||storageBlocked)return;const m=questionMode();if(m===7){finishGrammar(v);return}if(m===2&&!String(v).trim())return;if(m!==2&&!optionIds.includes(String(v)))return;const ok=m===2?writeOK(v,pw):v===pw.id;lastAnswer=String(v);if(ok)sc++;else if(!missed.some(x=>x.id===pw.id))missed.push(pw);
 const id=pw.id,wasRetry=S.retry.includes(id),prevRank=rankFor(S.xp)[0],old=S.cards[id],due=!old||old.d<=Date.now();S.answers++;recordMode(m,ok);
 if(ok){S.correct++;S.skills[id]=(S.skills[id]||0)|(1<<m);if(wasRetry){S.retry=S.retry.filter(x=>x!==id);if(S.retryHits[id])delete S.retryHits[id];else{S.retryHits[id]=1;S.retry.push(id)}}if(S.nt.d!==today()){S.nt={d:today(),n:0};S.dailyCorrect=[]}if((S.notebook[today()]||[]).includes(id)&&!S.dailyCorrect.includes(id)){S.dailyCorrect.push(id);S.nt.n=S.dailyCorrect.length}}
 else{S.retry=S.retry.filter(x=>x!==id);S.retry.push(id);delete S.retryHits[id];S.manual=S.manual.filter(x=>x!==id);S.skills[id]=(S.skills[id]||0)&~(1<<m)}
 grade(id,ok,m===2);if(ok){let flags=S.earned[id]||0,gain=0;const reward=(bit,n)=>{if(!(flags&bit)){flags|=bit;gain+=n}};if(!S.manual.includes(id)){reward(1,5);if(m===2)reward(2,10);if(wasRetry&&!S.retry.includes(id))reward(4,10);if(due&&old&&old.b>=1)reward(8,5);if(S.cards[id]?.b>=3)reward(16,20)}if(flags)S.earned[id]=flags;S.xp+=gain;quizXP+=gain}
 snapshot();save();if(rankFor(S.xp)[0]!==prevRank)announceRank(rankFor(S.xp)[0]);paintAnswer(ok,lastAnswer);if(m!==3)say(pw.ru)
}
function paintAnswer(ok,v){done=true;const m=questionMode();$("quizProgress").value=(pi+1)/PQ.length*100;$("qs").textContent="Туура: "+sc;$("qs").style.setProperty("--p",(sc/PQ.length*100)+"%");$("qp").style.setProperty("--p",((pi+1)/PQ.length*100)+"%");if(m===7){const g=grammarById.get(pw.id);$("an").querySelectorAll("button").forEach(x=>{x.disabled=true;if(x.dataset.grammar===g.answer)x.classList.add("c");else if(!ok&&x.dataset.grammar===v)x.classList.add("x")});$("fb").textContent=(ok?"Туура! ":"Туура жооп: "+g.answer+". ")+g.explanation;$("qw").textContent=g.sentence.replace("___",g.answer);$("qsp").classList.remove("hid");return}if(m===2){$("ti").disabled=true;$("tc").disabled=true;$("fb").textContent=ok?"Туура!":"Туура жооп: "+sf(pw)}else{$("an").querySelectorAll("button").forEach(x=>{x.disabled=true;if(x.dataset.i===pw.id)x.classList.add("c");else if(!ok&&x.dataset.i===v)x.classList.add("x")});$("fb").textContent=ok?"Туура!":"Туура жооп: "+(m===1?sf(pw):pw.ky)}}
$("nq").onclick=()=>{if(!done||storageBlocked){$("fb").textContent="Адегенде жооп бер же сактоо маселесин чеч.";return}pi++;q();snapshot();save()};
$("rs").onclick=()=>startP();$("rsmiss").onclick=()=>startP([...missed]);
$("mode").onchange=syncQuizFilters;$("quizSettings").onclick=()=>{const el=$("quizOptions");el.hidden=!el.hidden;$("quizSettings").setAttribute("aria-expanded",String(!el.hidden))};$("applyQuiz").onclick=()=>{if(S.session&&!confirm("Учурдагы тестти алмаштырасыңбы?"))return;S.quizSize=+$("quizSize").value;startP()};$("exitQuiz").onclick=()=>document.querySelector('[data-p="daily"]').click();
$("qsp").onclick=()=>{if(pw){if(questionMode()===7){const g=grammarById.get(pw.id);if(done&&g)say(g.sentence.replace("___",g.answer))}else say(pw.ru)}};

/* 60s blitz mode (isolated from SRS & daily goal) */
let bTimer=null,bSec=60,bScore=0,bDeck=[],bCur=null,bActive=false,bLocked=false;
function stopBlitz(){if(bTimer){clearInterval(bTimer);bTimer=null}bActive=false}
function curBest(){return +($("bKind").value==="write"?S.blitz.write:S.blitz.mc)||0}
function prepBlitz(){
 stopBlitz();bSec=60;bScore=0;bLocked=false;bCur=null;
 $("bTime").textContent="⏱ 60 сек";$("bScore").textContent="Туура: 0";$("bBest").textContent="Рекорд: "+curBest();
 $("bEmo").classList.add("hid");$("bw").textContent="Баштоону бас";$("bsp").classList.add("hid");
 $("bArea").innerHTML="";$("bfb").textContent="";
}
function startBlitz(){
 stopBlitz();bSec=60;bScore=0;bActive=true;bLocked=false;
 bDeck=shuf($("bKind").value==="write"?W().filter(canWrite):W());
 $("bScore").textContent="Туура: 0";$("bBest").textContent="Рекорд: "+curBest();$("bfb").textContent="";
 nextBlitzWord();
 bTimer=setInterval(()=>{
  bSec--;
  $("bTime").textContent="⏱ "+bSec+" сек";
  if(bSec<=0){finishBlitz()}
 },1000);
}
function finishBlitz(){
 stopBlitz();
 const kind=$("bKind").value;
 if(bScore>curBest()){
  if(kind==="write")S.blitz.write=bScore;else S.blitz.mc=bScore;
  save();
  $("bfb").textContent="🏆 Жаңы рекорд: "+bScore+"! (Негизги прогресс өзгөргөн жок)";
 }else{
  $("bfb").textContent="Убакыт бүттү! Жыйынтык: "+bScore+" сөз. Рекорд: "+curBest();
 }
 $("bBest").textContent="Рекорд: "+curBest();
 $("bArea").innerHTML="";$("bsp").classList.add("hid");
}
function nextBlitzWord(){
 if(!bActive)return;
 if(!bDeck.length)bDeck=shuf($("bKind").value==="write"?W().filter(canWrite):W());if(!bDeck.length){stopBlitz();return}
 bCur=bDeck.pop();bLocked=false;
 const em=emoOf(bCur);
 $("bEmo").textContent=em;$("bEmo").classList.add("hid");
 $("bw").textContent=bCur.ky;
 $("bsp").classList.remove("hid");
 const kind=$("bKind").value;
 if(kind==="write"){
  $("bArea").innerHTML=renderWriteInput("bti","btc",()=>{},bCur);
  const bti=$("bti");bindChips($("bArea"),bti);
  const checkW=()=>{
   if(!bActive||bLocked)return;bLocked=true;
   const ok=writeOK(bti.value,bCur);
   if(ok){bScore++;$("bScore").textContent="Туура: "+bScore;$("bfb").textContent="✓ Туура: "+sf(bCur)}
   else{$("bfb").textContent="✕ Туурасы: "+sf(bCur)}
   setTimeout(nextBlitzWord,380);
  };
  $("btc").onclick=checkW;bti.onkeydown=e=>{if(e.key==="Enter")checkW()};bti.focus();
 }else{
  const all=W();
  const o=choices(bCur);
  $("bArea").innerHTML=o.map(c=>'<button class="ans" data-bi="'+c.id+'">'+esc(sf(c))+'</button>').join("");
  $("bArea").querySelectorAll("button").forEach(btn=>{
   btn.onclick=()=>{
    if(!bActive||bLocked)return;bLocked=true;
    const ok=btn.dataset.bi===bCur.id;
    btn.classList.add(ok?"c":"x");
    if(ok){bScore++;$("bScore").textContent="Туура: "+bScore;$("bfb").textContent="✓ Туура"}
    else{$("bfb").textContent="✕ Туурасы: "+sf(bCur)}
    setTimeout(nextBlitzWord,350);
   };
  });
 }
}
$("bStart").onclick=startBlitz;
$("bKind").onchange=prepBlitz;
$("bsp").onclick=()=>bCur&&say(bCur.ru);

/* weekly stats & difficult words */
function renderSkills(){
 const rows=SKILL_MODES.map(([m,label])=>{const t=S.modeStats[m],pct=t.total?Math.round(100*t.correct/t.total):null;return {m,label,...t,pct}});
 $("skillStats").innerHTML=rows.map(t=>'<div class="skill-row"><div class="skill-label"><span>'+esc(t.label)+'</span><b>'+(t.pct===null?'—':t.pct+'%')+'</b></div>'+(t.pct===null?'<div class="m sm">Маалымат жок</div>':'<progress max="100" value="'+t.pct+'" aria-label="'+esc(t.label)+'"></progress><div class="m sm">'+t.correct+' / '+t.total+' туура'+(t.total<5?' · маалымат аз':'')+'</div>')+'</div>').join('');
 const ready=rows.filter(t=>t.total>=5).sort((a,b)=>a.pct-b.pct),weak=ready[0];
 $("skillAdvice").textContent=!weak?'Сунуш үчүн бир режимде кеминде 5 жооп бер.':weak.pct<80?'Көбүрөөк машыгуу сунушталат: '+weak.label+'.':'Текшерилген көндүмдөр жакшы. Азыраак машыккан режимдерди да колдон.';
 const recs=Object.entries(S.grammarStats),pending=recs.filter(([,v])=>v.needs).length;
 const top=recs.filter(([,v])=>v.total>v.correct).sort((a,b)=>(b[1].total-b[1].correct)-(a[1].total-a[1].correct)).slice(0,5);$("grammarErrors").hidden=!top.length;$("grammarErrorList").innerHTML=top.map(([id,v])=>'<p class="sm">'+esc(grammarById.get(id).sentence)+' · '+(v.total-v.correct)+' ката'+(v.needs?' · кайталоо керек':'')+'</p>').join("");
 $("grammarSummary").textContent='Грамматика: '+recs.length+' / '+GDATA.length+' тапшырма сыналды · '+pending+' кайталоо керек.';
}
function renderAnalytics(){
 renderProfile();renderSkills();const days=[];
 for(let i=6;i>=0;i--){const d=locDay(-i);days.push({d,lbl:d.slice(5),v:S.hist[d]||0})}
 const mx=Math.max(1,...days.map(x=>x.v));
 $("wkChart").innerHTML=days.map(x=>{
  const pct=Math.round(x.v/mx*100);
  return '<div class="wk-col"><span class="wk-v">'+x.v+'</span><div class="wk-bar" style="height:'+pct+'%"></div><span class="wk-d">'+x.lbl+'</span></div>';
 }).join("");

 const byId=new Map(W().map(w=>[w.id,w]));
 const topErr=Object.entries(S.err).sort((a,b)=>b[1]-a[1]).slice(0,6)
  .map(([id,cnt])=>({w:byId.get(id),cnt})).filter(x=>x.w);
 if(!topErr.length){
  $("errBox").innerHTML="<span class='m sm'>Азырынча ката статистикасы бош. Машыгуу учурунда ката кеткен сөздөр ушул жерде көрүнөт.</span>";
 }else{
  $("errBox").innerHTML="<b>Көп ката кеткен сөздөр:</b><div style='margin-top:6px'>"+topErr.map(x=>"<div class='sm'>• <b>"+esc(sf(x.w))+"</b> ("+esc(x.w.ky)+") — <span class='m'>"+esc(x.w.cat)+", "+x.cnt+" ката</span></div>").join("")+"</div>";
 }
}

/* phrases */
function initPhrases(){
 $("pcat").innerHTML='<option value="">Бардык темалар</option>'+PDATA.map((g,i)=>'<option value="'+i+'">'+esc(g.cat)+'</option>').join("");
 renderPhrases();
}
let phrasePage=0;
function renderPhrases(){
 const q=nz($("pse").value),ci=$("pcat").value;
 const groups=ci===""?PDATA:[PDATA[+ci]].filter(Boolean);
 const rows=[];
 groups.forEach(g=>g.items.forEach(it=>{if(!q||nz(it.ru).includes(q)||nz(it.ky).includes(q))rows.push({...it,cat:g.cat})}));
 phrasePage=Math.min(phrasePage,Math.max(0,Math.ceil(rows.length/10)-1));
 $("plist").innerHTML=rows.slice(phrasePage*10,phrasePage*10+10).map(it=>'<div class="phr"><div><b>'+esc(it.ru)+'</b><span>'+esc(it.ky)+'</span>'+(ci===""?'<div class="m sm" style="margin-top:2px">'+esc(it.cat)+'</div>':"")+'</div><button class="btn n sm" data-ps="'+esc(it.ru)+'">🔊 Угуу</button></div>').join("")||'<p class="m">Фраза табылган жок.</p>';
 $("plist").querySelectorAll("[data-ps]").forEach(b=>b.onclick=()=>say(b.dataset.ps));pager("phrasePager",rows.length,phrasePage,n=>{phrasePage=n;renderPhrases()});
}
$("pcat").onchange=$("pse").oninput=()=>{phrasePage=0;renderPhrases()};

/* dict */
function cats(){return CATLIST}
function fillT(){categoryOptions("ptopic")}
function categoryOptions(id,all=true){const el=$(id),v=el.value;el.innerHTML=(all?'<option value="">Бардык темалар</option>':'')+cats().map(c=>'<option value="'+esc(c)+'">'+esc(c)+' ('+W().filter(w=>matchCat(w,c)).length+')</option>').join("");if(cats().includes(v))el.value=v}
function fillC(){fillT();for(const id of ["dc","reviewCat","dailyCat"])categoryOptions(id);categoryOptions("nc",false)}
let dictPage=0,dictTimer;
function rd(){
 const t=nz($("se").value),c=$("dc").value,stOnly=$("dstar").value,pos=$("dpos").value;
 const a=W().filter(w=>matchCat(w,c)&&(stOnly==="1"?isStar(w.id):stateMatch(w,stOnly))&&(!pos||(pos==="?"?!w.pos:w.pos===pos))&&(nz(w.ru).includes(t)||nz(w.ky).includes(t)));
 const cIds=new Set(S.custom.map(x=>x.id));
 dictPage=Math.min(dictPage,Math.max(0,Math.ceil(a.length/10)-1));
 $('dictSummary').textContent=(c||'Бардык темалар')+' · '+a.length+' сөз';
 $('dictActive').textContent=[a.length+' сөз',c,pos&&pos!=='?'?pos:'',stOnly?$('dstar').selectedOptions[0].textContent:''].filter(Boolean).join(' · ');
 $('wl').innerHTML=a.slice(dictPage*10,dictPage*10+10).map((w,i)=>compactRows([w],dictPage*10+i)+(cIds.has(w.id)?'<button class="btn r sm" data-del="'+esc(w.id)+'">Жеке сөздү өчүрүү</button>':'')).join('')||'<p class="m">Табылган жок.</p>';
 pager('dictPager',a.length,dictPage,n=>{dictPage=n;rd()});bindWordRows($('wl'));
 $("wl").querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{
  const id=b.dataset.del;
  if(!confirm("Бул жеке сөздү өчүрөсүңбү?"))return;S.custom=S.custom.filter(x=>x.id!==id);delete S.cards[id];delete S.err[id];delete S.xpDays[id];S.manual=S.manual.filter(x=>x!==id);S.retry=S.retry.filter(x=>x!==id);S.stars=S.stars.filter(x=>x!==id);for(const d of Object.keys(S.notebook))S.notebook[d]=S.notebook[d].filter(x=>x!==id);
  save();fillC();build();renderDaily();rd()
 });
}
$("dictClear").onclick=()=>{for(const id of ["dc","dstar","dpos"])$(id).value="";dictPage=0;rd()};$("se").oninput=()=>{clearTimeout(dictTimer);dictTimer=setTimeout(()=>{dictPage=0;rd()},180)};$("dc").onchange=$("dstar").onchange=$("dpos").onchange=()=>{dictPage=0;rd()};

$("ad").onclick=()=>{
 const r=$("nr").value.trim(),k=$("nk").value.trim(),em=$("ne").value.trim();
 if(!r||!k){$("am").textContent="Эки талааны толтур.";return}
 if(r.length>200||k.length>500||em.length>40){$("am").textContent="Сөз же котормо өтө узун.";return}
 if(W().some(w=>exact(w.ru)===exact(r))){$("am").textContent="Бул сөз бар.";return}
 const nw={id:stableId(r),ru:r,ky:k,cat:$("nc").value,emo:em};
 S.custom.push(nw);S=cleanState(S);save();fillC();$("nr").value=$("nk").value=$("ne").value="";
 build();renderDaily();$("am").textContent="Сакталды! Сөздүктөн таба аласың.";
};


/* Daily notebook: stable IDs; only today is editable. */
let dailySelected="",dailyHidden=false,dailyPage=0,lastToday=today();
function dailyWords(){const lookup=new Map(W().map(w=>[w.id,w]));return (S.notebook[dailySelected]||[]).map(id=>lookup.get(id)).filter(Boolean)}
function renderDaily(){
 const t=today();if(!dailySelected||dailySelected===lastToday&&t!==lastToday){dailySelected=t;dailyPage=0;dailyHidden=false}lastToday=t;
 $('dailyDate').max=t;$('dailyDate').value=dailySelected;
 const rows=dailyWords(),exists=Object.hasOwn(S.notebook,dailySelected);
 $('dailySaved').textContent=exists?'✓ Сакталган':'';
 $('dailyUndo').hidden=!(dailySelected===t&&undoDaily?.day===t&&S.notebook[t]?.[undoDaily.idx]===undoDaily.next);
 $('dailyInfo').textContent=exists?rows.length+' сөз':'Бул күнгө тизме жок';
 $('dailyCreate').hidden=dailySelected!==t||Object.hasOwn(S.notebook,t);
 dailyPage=Math.min(dailyPage,Math.max(0,Math.ceil(rows.length/10)-1));
 $("dailyRows").innerHTML=rows.slice(dailyPage*10,dailyPage*10+10).map((w,i)=>'<tr><td>'+(dailyPage*10+i+1)+'</td><td lang="ru"><strong>'+esc(sf(w))+'</strong></td><td>'+(dailyHidden?'•••••':esc(w.ky))+'</td><td><button class="btn n sm" data-dsay="'+esc(w.id)+'" aria-label="Угуу">🔊</button></td></tr>').join("");
 bindSwipe(rows);$("dailyRows").querySelectorAll('[data-dsay]').forEach(b=>b.onclick=()=>{const w=rows.find(x=>x.id===b.dataset.dsay);if(w)say(w.ru)});
 pager("dailyPager",rows.length,dailyPage,n=>{dailyPage=n;renderDaily()});
 for(const id of ["dailyHide","dailyCopy","dailyQuiz"])$(id).disabled=!rows.length;
 $("dailyHide").textContent=dailyHidden?'Котормону көрсөтүү':'Котормону жашыруу';
}
// Today's notebook can be resized; archived dates and learning records stay intact.
function dailyPool(exclude=[]){
 const excluded=new Set(exclude),used=new Set(Object.values(S.notebook).flat());
 const pool=W().filter(w=>!excluded.has(w.id)&&!S.manual.includes(w.id)&&!stateMatch(w,"known")&&matchCat(w,S.dailyCat)&&posMatch(w,S.dailyPos)&&(!S.dailyLv||w.lvl===S.dailyLv));
 const fresh=pool.filter(w=>!used.has(w.id)).sort((a,b)=>({A1:0,A2:1,B1:2}[a.lvl]??3)-({A1:0,A2:1,B1:2}[b.lvl]??3));
 return [...fresh,...pool.filter(w=>used.has(w.id))];
}
function readDailySettings(){S.dailySize=+$('dailySize').value;S.dailyCat=$('dailyCat').value;S.dailyLv=$('dailyLv').value;S.dailyPos=$('dailyPos').value}
function restoreDailySettings(){$("dailySize").value=S.dailySize;$("dailyCat").value=S.dailyCat;$("dailyLv").value=S.dailyLv;$("dailyPos").value=S.dailyPos||""}
function dailySettings(){
 const previous=JSON.parse(JSON.stringify(S)),t=today(),old=S.notebook[t]?.slice();
 readDailySettings();
 let next=old,changed=false;
 if(old){
  if(old.length<S.dailySize){next=[...old,...dailyPool(old).slice(0,S.dailySize-old.length).map(w=>w.id)];}
  else if(old.length>S.dailySize){
   const completed=new Set(S.nt.d===t?S.dailyCorrect:[]);
   const keep=new Set([...old.filter(id=>completed.has(id)),...old.filter(id=>!completed.has(id))].slice(0,S.dailySize));
   next=old.filter(id=>keep.has(id));
  }
  changed=next.length!==old.length||next.some((id,i)=>id!==old[i]);
  if(changed)S.notebook[t]=next;
 }
 if(!save()){S=previous;restoreDailySettings();stats();renderDaily();$('dailyMsg').textContent='Жөндөөлөр сакталган жок. Кайра аракет кыл.';return;}
 if(old&&(changed||S.dailySize!==previous.dailySize)){
  dailySelected=t;dailyPage=Math.min(dailyPage,Math.max(0,Math.ceil(next.length/10)-1));
  if(undoDaily&&(undoDaily.day!==t||next[undoDaily.idx]!==undoDaily.next)){undoDaily=null;$('dailyUndo').hidden=true;}
  renderDaily();
  const diff=next.length-old.length;
  $('dailyMsg').textContent=(diff>0?diff+' сөз кошулду. ':diff<0?(-diff)+' сөз тизмеден алынды. Прогресс сакталды. ':'')+(next.length<S.dailySize?'Бул чыпкаларга ылайык сөз жетишсиз: '+next.length+' / '+S.dailySize+'.':'Бүгүнкү тизме: '+next.length+' сөз.');
 }else if(old){$('dailyMsg').textContent=next.length<S.dailySize?'Бул чыпкаларга ылайык сөз жетишсиз: '+next.length+' / '+S.dailySize+'.':'Чыпкалар кийинки кошулуучу сөздөргө колдонулат.';}
}
for(const id of ["dailySize","dailyCat","dailyLv","dailyPos"])$(id).onchange=dailySettings;
$("dailyCreate").onclick=()=>{const t=today();if(Object.hasOwn(S.notebook,t))return;const previous=JSON.parse(JSON.stringify(S));readDailySettings();const pool=dailyPool();if(!pool.length){if(!save()){S=previous;restoreDailySettings();stats();}$("dailyMsg").textContent="Бул шартка ылайык сөз жок.";return}S.notebook[t]=pool.slice(0,S.dailySize).map(w=>w.id);if(!save()){S=previous;restoreDailySettings();stats();renderDaily();$("dailyMsg").textContent="Тизме сакталган жок.";return}dailySelected=t;dailyPage=0;dailyHidden=false;renderDaily();$("dailyMsg").textContent=S.notebook[t].length<S.dailySize?"Бул шартка ылайык "+S.notebook[t].length+" сөз табылды (максат: "+S.dailySize+").":"Тизме сакталды. Мурунку күндөр архивде калат."};
$("dailyDate").onchange=()=>{dailySelected=$("dailyDate").value||today();dailyPage=0;dailyHidden=false;renderDaily()};$("dailyToday").onclick=()=>{dailySelected=today();dailyPage=0;dailyHidden=false;renderDaily()};$("dailyHide").onclick=()=>{dailyHidden=!dailyHidden;renderDaily()};
$("dailyCopy").onclick=async()=>{const t=dailyWords().map((w,i)=>(i+1)+'. '+sf(w)+' — '+w.ky).join('\n');try{await navigator.clipboard.writeText(t);$("dailyMsg").textContent="Көчүрүлдү."}catch(e){$("dailyMsg").textContent="Автоматтык көчүрүү мүмкүн болбоду. Тизмени кол менен белгиле."}};
$("dailyQuiz").onclick=()=>launchQuiz(dailyWords());
$("dailySettingsToggle").onclick=()=>{const el=$("dailySettingsPanel");el.open=!el.open;$("dailySettingsToggle").setAttribute("aria-expanded",String(el.open))};$("dailySettingsDone").onclick=()=>{$("dailySettingsPanel").open=false;$("dailySettingsToggle").setAttribute("aria-expanded","false")};

/* backup */
$("expBtn").onclick=()=>{
 const blob=new Blob([JSON.stringify(S,null,2)],{type:"application/json"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="oruscha_v12_progress_"+today()+".json";a.click();URL.revokeObjectURL(a.href);
 $("bkMsg").textContent="Резервдик файл жүктөлдү.";
};
$("impBtn").onclick=()=>$("impFile").click();
$("impFile").onchange=e=>{
 const f=e.target.files[0];if(!f)return;if(f.size>10*1024*1024){$("bkMsg").textContent="Файл өтө чоң.";return}if(storageBlocked){$("bkMsg").textContent="Башка вкладканы жаап, кайра ач.";return}
 const rdFile=new FileReader();
 rdFile.onload=()=>{
  try{
   const d=JSON.parse(rdFile.result);
   if(!d||typeof d!=="object"||Array.isArray(d)||!d.cards||typeof d.cards!=="object"||Array.isArray(d.cards)|| (d.correct!==undefined&&(!Number.isInteger(d.correct)||d.correct<0||d.correct>(d.answers??0))))throw 0;
   if(!confirm("Учурдагы прогресс импорттолгон файл менен алмашат. Улантасыңбы?"))return;localStorage.setItem(KEY+":before-import",JSON.stringify(S));const previous=S;S=cleanState(d);$("quizSize").value=S.quizSize;
   if(!save()){S=previous;throw Error("Сактоо катасы")}applyTheme();fillC();restoreDailySettings();dailySelected=today();renderDaily();build();rd();
   $("bkMsg").textContent="Прогресс ийгиликтүү калыбына келтирилди!";
  }catch(err){$("bkMsg").textContent="Файл туура эмес форматта."}
 };
 rdFile.readAsText(f);e.target.value="";
};

/* number dictation */
const NU=["ноль","один","два","три","четыре","пять","шесть","семь","восемь","девять","десять","одиннадцать","двенадцать","тринадцать","четырнадцать","пятнадцать","шестнадцать","семнадцать","восемнадцать","девятнадцать"],NT=["","","двадцать","тридцать","сорок","пятьдесят","шестьдесят","семьдесят","восемьдесят","девяносто"],NH=["","сто","двести","триста","четыреста","пятьсот","шестьсот","семьсот","восемьсот","девятьсот"],NK=["","одна","две","три","четыре","пять","шесть","семь","восемь","девять"];
function ruNum(n){if(n<20)return NU[n];if(n<100)return NT[n/10|0]+(n%10?" "+NU[n%10]:"");if(n<1000)return NH[n/100|0]+(n%100?" "+ruNum(n%100):"");const k=n/1000|0,r=n%1000,kw=k===1?"тысяча":k<5?"тысячи":"тысяч";return (k===1?"":NK[k]+" ")+kw+(r?" "+ruNum(r):"")}
let nCur=0,nOk=0,nAll=0,nDone=false;
function nNext(){const mx=+$("nlv").value;nCur=Math.floor(Math.random()*(mx+1));nDone=false;$("nw").textContent="🎧";$("nfb").textContent="";$("ni").value="";$("ni").focus();say(ruNum(nCur))}
function nScore(){$("nsc").textContent="Упай: "+nOk+" / "+nAll;$("nsc").style.setProperty("--p",(nAll?nOk/nAll*100:0)+"%")}
function nCheck(){if(nDone)return;const v=$("ni").value.replace(/\s/g,"");if(v==="")return;nDone=true;nAll++;const ok=+v===nCur;if(ok)nOk++;$("nw").textContent=nCur+" — "+ruNum(nCur);$("nfb").textContent=ok?"Туура! 👏":"Туура жооп: "+nCur;logHist(1);bump();save();nScore()}
$("nsp").onclick=()=>say(ruNum(nCur));$("nck").onclick=nCheck;$("nnx").onclick=nNext;$("ni").onkeydown=e=>{if(e.key==="Enter"){nDone?nNext():nCheck()}};$("nlv").onchange=()=>{nOk=nAll=0;nScore();nNext()};

window.addEventListener("focus",()=>{stats();if(!$("daily").classList.contains("hid"))renderDaily();if(!$("learn").classList.contains("hid"))renderReview()});
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{
 stopBlitz();
 document.querySelectorAll(".tab").forEach(x=>{x.classList.toggle("on",x===b);if(x===b)x.setAttribute("aria-current","page");else x.removeAttribute("aria-current")});
 document.querySelectorAll(".pg").forEach(x=>x.classList.toggle("hid",x.id!==b.dataset.p));document.body.classList.toggle("quiz-screen",b.dataset.p==="prac");lastPage=b.dataset.p;window.scrollTo(0,0);
 if(b.dataset.p==="prac"){if(!launchingCustom&&!resumeP())startP()}
 if(b.dataset.p==="dict")rd();
 if(b.dataset.p==="learn")renderReview();if(b.dataset.p==="daily")renderDaily()
});

const RANKS=[["BRONZE",0,"#b98a58"],["SILVER",500,"#a5b7ca"],["GOLD",1500,"#d6a93d"],["PLATINUM",3000,"#54b9c4"],["DIAMOND",5000,"#6499e5"],["MASTER",10000,"#a685df"],["LEGEND",20000,"#d6a93d"]];
function announceRank(rank){const el=document.createElement("div");el.className="rank-toast";el.setAttribute("role","status");el.textContent="Жаңы ранг: "+rank;document.body.append(el);setTimeout(()=>el.remove(),3500)}
function rankFor(xp){return [...RANKS].reverse().find(r=>xp>=r[1])||RANKS[0]}
function unlockAchievements(){const mastered=Object.entries(S.cards).filter(([id,c])=>c.b>=3&&!S.manual.includes(id)).length;for(const [ok,label] of [[S.sk.n>=7,"7 күн"],[mastered>=100,"100 сөз"],[S.xp>=500,"500 XP"],[mastered>=500,"500 сөз"],[S.answers>=100,"100 жооп"],[S.xp>=20000,"Legend"]])if(ok&&!S.achievements.includes(label))S.achievements.push(label)}
function renderProfile(){const r=rankFor(S.xp),next=RANKS[RANKS.indexOf(r)+1];$('rankCard').innerHTML='<div class="rank-card"><span class="rank-icon" style="color:'+r[2]+'">◆</span><div><b style="color:'+r[2]+'">'+r[0]+'</b><p>'+S.xp+' XP'+(next?' / '+next[1]:'')+'</p><progress max="100" value="'+(next?Math.round((S.xp-r[1])/(next[1]-r[1])*100):100)+'"></progress></div></div>';const mastered=Object.entries(S.cards).filter(([id,c])=>c.b>=3&&!S.manual.includes(id)).length;const streak=+$('a4').textContent;const monthTotal=Object.entries(S.hist).filter(([d])=>d.startsWith(today().slice(0,7))).reduce((n,[,v])=>n+v,0);const items=[[mastered,'Өздөштүрүлгөн'],[S.manual.length,'Мурунтан билем'],[S.answers?Math.round(S.correct/S.answers*100)+'%':'—','Тактык (v12.6дан)'],[streak,'Катар күн'],[S.retry.length,'Ката кезеги'],[S.nt.n+' / '+(S.notebook[today()]?.length||S.dailySize),'Бүгүнкү туура сөздөр'],[monthTotal,'Бул айдагы аракеттер'],[S.answers,'Тест жооптору (v12.6дан)']];$('profileStats').innerHTML=items.map(([v,l])=>'<div><b>'+v+'</b><span>'+l+'</span></div>').join('');$('achievements').innerHTML=["7 күн","100 сөз","500 XP","500 сөз","100 жооп","Legend"].map(l=>[S.achievements.includes(l),l]).map(([ok,l])=>'<div class="'+(ok?'unlocked':'locked')+'"><b>'+(ok?'✓':'◇')+'</b><span>'+l+'</span></div>').join('')}
let lastPage='daily';$('profileBtn').onclick=()=>{stopBlitz();document.body.classList.remove('quiz-screen');document.querySelectorAll('.pg').forEach(x=>x.classList.toggle('hid',x.id!=='profile'));document.querySelectorAll('.tab').forEach(x=>{x.classList.remove('on');x.removeAttribute('aria-current')});stats();renderAnalytics();window.scrollTo(0,0)};$('profileBack').onclick=()=>document.querySelector('[data-p="'+lastPage+'"]').click();
function showWord(id,fromDaily=false){const w=W().find(x=>x.id===id);if(!w)return;const d=document.createElement('dialog');d.className='word-dialog';const ex=getEx(w);d.innerHTML='<div class="section-head"><h2 lang="ru">'+esc(sf(w))+'</h2><button class="btn n sm" data-close>Жабуу</button></div><p>'+esc(w.ky)+'</p><p class="m sm">'+esc([w.pos||'Сөз түркүмү такталууда',w.cat,w.gender?GL[w.gender]||w.gender:''].filter(Boolean).join(' · '))+'</p>'+(ex?'<div class="example-box"><b>'+esc(ex.ru)+'</b><p>'+esc(ex.ky)+'</p></div>':'<p class="m sm">Мисал азырынча кошула элек.</p>')+'<button class="btn n sm" data-audio>🔊 Угуу</button>'+(fromDaily&&dailySelected===today()&&S.notebook[today()]?.includes(id)?'<button class="btn g sm" data-known>Билем · жаңы сөзгө алмаштыруу</button>':'')+(S.manual.includes(id)?'<button class="btn n sm" data-restore>Кайра үйрөнүү</button>':'');document.body.append(d);d.querySelector('[data-close]').onclick=()=>d.close();d.querySelector('[data-audio]').onclick=()=>say(w.ru);d.querySelector('[data-known]')?.addEventListener('click',()=>{d.close();replaceDaily(id)});d.querySelector('[data-restore]')?.addEventListener('click',()=>{S.manual=S.manual.filter(x=>x!==id);save();d.close();rd();renderDaily()});d.addEventListener('close',()=>d.remove());d.showModal()}
let undoDaily=null;
function replaceDaily(id){if(dailySelected!==today())return;const list=S.notebook[today()],idx=list?.indexOf(id);if(idx==null||idx<0)return;const w=W().find(x=>x.id===id);const used=new Set(Object.values(S.notebook).flat());const candidates=W().filter(x=>!used.has(x.id)&&!S.manual.includes(x.id)&&!stateMatch(x,'known')&&matchCat(x,S.dailyCat)&&posMatch(x,S.dailyPos)&&(!S.dailyLv||x.lvl===S.dailyLv));const next=candidates.find(x=>x.cat===w.cat&&x.lvl===w.lvl)||candidates[0];if(!next){$('dailyMsg').textContent='Жаңы сөз калган жок. Чыпкаларды өзгөрт.';return}undoDaily={day:today(),idx,id,next:next.id,had:S.manual.includes(id)};if(!undoDaily.had)S.manual.push(id);list[idx]=next.id;save();renderDaily();$('dailyUndo').hidden=false;$('dailyMsg').textContent=sf(w)+' — билем деп белгиленди.'}
$('dailyUndo').onclick=()=>{const u=undoDaily;if(!u||u.day!==today()||S.notebook[u.day]?.[u.idx]!==u.next)return;S.notebook[u.day][u.idx]=u.id;if(!u.had)S.manual=S.manual.filter(x=>x!==u.id);undoDaily=null;$('dailyUndo').hidden=true;save();renderDaily();$('dailyMsg').textContent='Артка кайтарылды.'};
function bindSwipe(rows){
 const trs=[...$('dailyRows').querySelectorAll('tr')];
 trs.forEach((tr,i)=>{
  const w=rows[dailyPage*10+i];if(!w)return;
  const word=tr.querySelector('strong');word.tabIndex=0;word.setAttribute('role','button');
  word.onclick=()=>showWord(w.id,dailySelected===today());
  word.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();word.click()}};
  if(dailySelected!==today())return;
  const cell=tr.lastElementChild,act=document.createElement('button');
  act.type='button';act.className='btn know-action';act.textContent='Билем';act.hidden=true;
  act.setAttribute('aria-label',sf(w)+' — билем, жаңы сөзгө алмаштыруу');
  act.onclick=()=>replaceDaily(w.id);cell.append(act);
  function close(){tr.classList.remove('swipe-open');act.hidden=true}
  function reveal(){trs.forEach(t=>{t.classList.remove('swipe-open');const a=t.querySelector('.know-action');if(a)a.hidden=true});tr.classList.add('swipe-open');act.hidden=false}
  let gesture=null,suppressUntil=0;
  const begin=(x,y,id)=>{gesture={x,y,id,axis:null}};
  function move(x,y){if(!gesture)return null;const dx=x-gesture.x,dy=y-gesture.y;if(!gesture.axis&&Math.max(Math.abs(dx),Math.abs(dy))>=10)gesture.axis=Math.abs(dx)>Math.abs(dy)*1.35?'x':'y';return gesture.axis}
  function finish(x,y){if(!gesture)return false;const dx=x-gesture.x,dy=y-gesture.y,axis=move(x,y);gesture=null;if(axis!=='x')return false;suppressUntil=Date.now()+350;if(Math.abs(dx)>=48&&Math.abs(dx)>Math.abs(dy)*1.35){dx<0?reveal():close()}return true}
  tr.addEventListener('click',e=>{if(Date.now()<suppressUntil&&!e.target.closest('button')){e.preventDefault();e.stopImmediatePropagation()}},true);
  // Touch events handle Android/iOS even when the browser cancels touch pointers.
  tr.addEventListener('touchstart',e=>{if(e.touches.length!==1||e.target.closest('button')){gesture=null;return}const t=e.changedTouches[0];begin(t.clientX,t.clientY,t.identifier)},{passive:true});
  tr.addEventListener('touchmove',e=>{if(!gesture||e.touches.length!==1){gesture=null;return}const t=Array.from(e.touches).find(t=>t.identifier===gesture.id);if(t&&move(t.clientX,t.clientY)==='x'&&e.cancelable)e.preventDefault()},{passive:false});
  tr.addEventListener('touchend',e=>{if(!gesture)return;const t=Array.from(e.changedTouches).find(t=>t.identifier===gesture.id);if(t&&finish(t.clientX,t.clientY)&&e.cancelable)e.preventDefault()},{passive:false});
  tr.addEventListener('touchcancel',()=>{gesture=null});
  tr.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0||e.target.closest('button'))return;begin(e.clientX,e.clientY,e.pointerId)});
  tr.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||!gesture||gesture.id!==e.pointerId)return;if(move(e.clientX,e.clientY)==='x'){try{tr.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()}});
  tr.addEventListener('pointerup',e=>{if(e.pointerType!=='touch'&&gesture?.id===e.pointerId)finish(e.clientX,e.clientY)});
  tr.addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')gesture=null});
  tr.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&gesture&&!tr.hasPointerCapture(e.pointerId))gesture=null});
  word.onkeydown=e=>{if(e.shiftKey&&e.key==='ArrowLeft'){e.preventDefault();reveal();act.focus()}else if(e.key==='Enter'||e.key===' '){e.preventDefault();word.click()}};
  act.onkeydown=e=>{if(e.key==='Escape'){close();word.focus()}};
 });
}

$("restoreBackup").onclick=()=>{try{if(storageBlocked)throw Error();const keys=[KEY+":before-restore",KEY+":before-import",KEY+":before-v12.6.1",KEY+":before-v12.6"],available=keys.filter(k=>localStorage.getItem(k));if(!available.length){$("bkMsg").textContent="Резервдик көчүрмө жок.";return}const choice=prompt(available.map((k,i)=>(i+1)+". "+k.split(":").pop()).join("\n")+"\nКалыбына келтире турган номер:","1");if(choice===null)return;const k=available[Number(choice)-1];if(!k)return;const restored=cleanState(JSON.parse(localStorage.getItem(k)));if(!confirm("Учурдагы прогресс алмашат. Улантасыңбы?"))return;localStorage.setItem(KEY+":before-restore",JSON.stringify(S));S=restored;if(save())location.reload()}catch(e){$("bkMsg").textContent="Калыбына келтирүү ишке ашкан жок."}};
$("quizSize").value=S.quizSize;applyTheme();initPhrases();fillC();fillPos();restoreDailySettings();renderDaily();build();save();renderAnalytics();document.querySelector(".tab.on").setAttribute("aria-current","page");

} catch(error){console.error(error); const msg=document.createElement('p');msg.textContent='Сөздүк жүктөлгөн жок. Интернетти текшерип, баракты жаңыртыңыз.';msg.setAttribute('role','alert');document.querySelector('main').prepend(msg);}
})();
