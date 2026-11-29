(async function(){
try {
const load=async name=>{const r=await fetch('./'+name+'.json?v=12.5');if(!r.ok)throw Error(name+' '+r.status);return r.json()};
const [ST,PDATA]=await Promise.all([load('words'),load('phrases')]);
if(!Array.isArray(ST)||!ST.length||new Set(ST.map(w=>w.id)).size!==ST.length||!Array.isArray(PDATA))throw Error('Invalid vocabulary');
const stableId=ru=>"w-"+Array.from(ru.toLowerCase().replace(/ё/g,"е").replace(/́/g,"").trim()).map(c=>c.codePointAt(0).toString(16)).join("-");
const LEGACY_WORDS=["привет", "здравствуйте", "спасибо", "пожалуйста", "да", "нет", "хорошо", "плохо", "извините", "до свидания", "помогите", "понимаю", "не понимаю", "повторите", "как дела", "очень", "можно", "где", "когда", "почему", "сколько", "что", "кто", "дом", "комната", "дверь", "окно", "стол", "стул", "кровать", "вода", "свет", "ключ", "кухня", "стена", "потолок", "шкаф", "двор", "улица", "книга", "тетрадь", "ручка", "студент", "преподаватель", "урок", "задание", "вопрос", "ответ", "экзамен", "лекция", "расписание", "оценка", "библиотека", "общежитие", "специальность", "доклад", "чертёж", "задача", "метод", "хлеб", "молоко", "мясо", "яблоко", "чай", "сахар", "соль", "масло", "сыр", "яйцо", "рыба", "суп", "рис", "картофель", "лук", "морковь", "вкусный", "голодный", "сегодня", "завтра", "вчера", "утро", "вечер", "сейчас", "день", "ночь", "неделя", "месяц", "год", "час", "минута", "рано", "поздно", "всегда", "иногда", "никогда", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота", "воскресенье", "друг", "семья", "мама", "папа", "человек", "ребёнок", "муж", "жена", "бабушка", "дедушка", "сосед", "врач", "учитель", "коллега", "девушка", "мужчина", "работа", "зарплата", "встреча", "договор", "деньги", "цена", "купить", "продать", "платить", "магазин", "рынок", "заказ", "клиент", "машина", "двигатель", "колесо", "тормоз", "провод", "кнопка", "напряжение", "ток", "скорость", "сила", "сеть", "ошибка", "зарядка", "экран", "датчик", "идти", "делать", "говорить", "знать", "хотеть", "читать", "писать", "учить", "видеть", "слушать", "ждать", "любить", "жить", "работать", "думать", "открыть", "закрыть", "давать", "брать", "забыть", "начать", "закончить", "отвечать", "приходить", "большой", "маленький", "новый", "старый", "быстрый", "медленный", "горячий", "холодный", "красивый", "трудный", "лёгкий", "дорогой", "дешёвый", "далеко", "близко", "много", "мало", "правильный", "важный", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять", "десять", "двадцать", "сто", "тысяча", "город", "дорога", "остановка", "больница", "аптека", "вокзал", "площадь", "мост", "налево", "направо", "прямо", "голова", "рука", "нога", "глаз", "ухо", "нос", "рот", "зуб", "волосы", "сердце", "спина", "палец", "лицо", "шея", "живот", "одежда", "рубашка", "брюки", "куртка", "обувь", "шапка", "носки", "пальто", "карман", "красный", "синий", "зелёный", "жёлтый", "белый", "чёрный", "серый", "розовый", "собака", "кошка", "лошадь", "корова", "овца", "птица", "волк", "медведь", "курица", "осёл", "коза", "верблюд", "погода", "дождь", "снег", "ветер", "солнце", "луна", "небо", "облако", "гора", "река", "озеро", "лес", "трава", "цветок", "дерево", "камень", "земля", "зима", "весна", "лето", "осень", "я", "ты", "он", "мы", "вы", "они", "мой", "твой", "наш", "это", "там", "здесь", "и", "но", "или", "потому что", "если", "тоже", "только", "уже", "ещё", "вместе", "для", "с", "в", "на", "под", "перед", "после", "до", "около", "быть", "мочь", "иметь", "ехать", "бежать", "стоять", "сидеть", "лежать", "спать", "есть", "пить", "мыть", "готовить", "смотреть", "искать", "найти", "терять", "звонить", "просить", "помогать", "понимать", "объяснять", "рассказывать", "слышать", "летать", "плавать", "танцевать", "петь", "играть", "рисовать", "ходить", "строить", "ломать", "чинить", "включить", "выключить", "носить", "ложка", "вилка", "нож", "тарелка", "чашка", "бутылка", "холодильник", "плита", "больной", "здоровье", "боль", "лекарство", "температура", "сын", "дочь", "мать", "родители", "внук", "транспорт", "поезд", "самолёт", "билет", "такси", "метро", "светофор", "перекрёсток", "тротуар", "парк", "кафе", "ресторан", "гостиница", "банк", "почта", "школа", "мечеть", "музей", "театр", "кинотеатр", "адрес", "карта", "центр", "район", "этаж", "лифт", "лестница", "вход", "выход", "граница", "паспорт", "багаж", "поездка", "путешествие", "отпуск", "турист", "продукты", "товар", "скидка", "касса", "чек", "сдача", "кошелёк", "наличные", "долг", "бесплатно", "размер", "упаковка", "пакет", "килограмм", "литр", "метр", "радость", "грусть", "страх", "злой", "добрый", "весёлый", "усталый", "счастливый", "удивление", "волноваться", "смеяться", "плакать", "улыбаться", "мечтать", "надеяться", "нравиться", "скучать", "профессия", "инженер", "программист", "водитель", "повар", "продавец", "строитель", "механик", "электрик", "сварщик", "юрист", "журналист", "директор", "секретарь", "художник", "музыкант", "фермер", "пастух", "бухгалтер", "образование", "знание", "наука", "исследование", "опыт", "практика", "теория", "презентация", "текст", "слово", "предложение", "язык", "перевод", "словарь", "грамматика", "правило", "пример", "упражнение", "тема", "результат", "информация", "страница", "буква", "число", "алфавит", "диплом", "стипендия", "аудитория", "деканат", "каникулы", "инструмент", "деталь", "механизм", "редуктор", "вал", "шестерня", "подшипник", "болт", "гайка", "сварка", "металл", "сталь", "железо", "алюминий", "пластик", "резина", "стекло", "бетон", "кирпич", "доска", "гвоздь", "молоток", "пила", "энергия", "электричество", "мощность", "давление", "вес", "объём", "длина", "ширина", "высота", "глубина", "схема", "модель", "устройство", "оборудование", "сигнал", "топливо", "бензин", "насос", "труба", "клапан", "генератор", "трансформатор", "лампочка", "розетка", "выключатель", "предохранитель", "простуда", "кашель", "скорая помощь", "рана", "кровь", "кость", "кожа", "желудок", "сон", "отдых", "спорт", "здоровый", "слабый", "сильный", "раньше", "потом", "сначала", "наконец", "скоро", "давно", "недавно", "каждый", "весь", "другой", "такой", "самый", "первый", "второй", "последний", "обязательно", "возможно", "конечно", "наверное", "например", "вдруг", "опять", "снова", "вверх", "вниз", "снаружи", "рядом", "между", "через", "вокруг", "стать", "остаться", "вернуться", "уйти", "прийти", "поехать", "встретить", "познакомиться", "попробовать", "получить", "отправить", "принести", "положить", "поставить", "взять", "выбрать", "решить", "изменить", "создать", "использовать", "показать", "проверить", "сохранить", "собрать", "считать", "измерить", "вспомнить", "объяснить", "согласиться", "отказаться", "успеть", "опоздать", "торопиться", "гулять", "встать", "лечь", "одеться", "убирать", "стирать", "ремонтировать", "стоить", "разговаривать", "спорить", "верить", "радоваться", "жаловаться", "простой", "сложный", "чистый", "грязный", "пустой", "полный", "тяжёлый", "светлый", "тёмный", "тихий", "громкий", "мокрый", "сухой", "мягкий", "твёрдый", "острый", "тонкий", "толстый", "широкий", "узкий", "глубокий", "высокий", "низкий", "длинный", "короткий", "живой", "свободный", "опасный", "безопасный", "полезный", "нужный", "интересный", "известный", "главный", "общий", "свой", "разный", "готовый", "тот", "этот", "себя", "какой", "который", "сам", "раз", "ничего", "несколько", "часто", "редко", "отдельно", "вперёд", "назад", "наружу", "против", "над", "ниже", "выше", "почти", "совсем", "просто", "особенно", "действительно", "точно", "понятно", "значит", "поэтому", "хотя", "пока", "тогда", "сразу", "также", "именно", "вообще", "скорее", "ладно", "отлично", "теперь", "даже", "должен", "вечером", "ночью", "быстро", "медленно", "долго", "позже", "сказать", "время", "дело", "жизнь", "мир", "место", "случай", "сторона", "взрослый", "отец", "родственник", "подруга", "товарищ", "ученик", "рабочий", "сотрудник", "покупатель", "мастер", "хозяин", "гость", "гражданин", "имя", "фамилия", "возраст", "тело", "колено", "плечо", "мозг", "голос", "улыбка", "слеза", "характер", "настроение", "чувство", "мысль", "память", "внимание", "привычка", "желание", "мечта", "цель", "план", "решение", "проблема", "причина", "возможность", "необходимость", "помощь", "совет", "выбор", "квартира", "туалет", "диван", "полка", "зеркало", "газ", "отопление", "ноутбук", "планшет", "телевизор", "приложение", "файл", "папка", "документ", "фотография", "видео", "звук", "музыка", "карандаш", "бумага", "лист", "сумка", "замок", "часы", "футболка", "ботинки", "юбка", "платье", "еда", "пища", "овощ", "фрукт", "банан", "апельсин", "кофе", "сок", "салат", "завтрак", "обед", "ужин", "покупка", "продажа", "деревня", "страна", "государство", "столица", "сад", "здание", "институт", "завод", "предприятие", "учёба", "занятие", "предмет", "цифра", "математика", "физика", "химия", "история", "география", "русский", "кыргызский", "английский", "техника", "технология", "автомобиль", "троллейбус", "велосипед", "мотоцикл", "пассажир", "маршрут", "расстояние", "движение", "направление", "поворот", "переход", "море", "океан", "поле", "звезда", "воздух", "жара", "холод", "мороз", "туман", "гроза", "природа", "животное", "лиса", "заяц", "мышь", "насекомое", "корень", "ветка", "растение", "сезон", "сутки", "секунда", "январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь", "начало", "конец", "период", "момент", "срок", "дата", "календарь", "праздник", "выходной", "событие", "разговор", "беседа", "новость", "сообщение", "письмо", "звонок", "объявление", "данные", "факт", "мнение", "идея", "ситуация", "условие", "следствие", "значение", "смысл", "понятие", "название", "описание", "содержание", "качество", "количество", "уровень", "форма", "цвет", "вид", "тип", "сорт", "класс", "группа", "команда", "общество", "народ", "культура", "традиция", "закон", "право", "свобода", "власть", "политика", "экономика", "бизнес", "доход", "расход", "прибыль", "налог", "счёт", "кредит", "подпись", "регистрация", "номер", "сайт", "ссылка", "пароль", "аккаунт", "пользователь", "система", "прибор", "аккумулятор", "мотор", "сопротивление", "кабель", "контроллер", "робот", "алгоритм", "способ", "процесс", "элемент", "материал", "медь", "мешать", "входить", "выходить", "уходить", "приезжать", "уезжать", "возвращаться", "родиться", "умирать", "расти", "менять", "пытаться", "успевать", "встречаться", "знакомиться", "ездить", "падать", "садиться", "подниматься", "спускаться", "держать", "класть", "ставить", "надевать", "снимать", "чистить", "просыпаться", "купаться", "болеть", "лечить", "кричать", "молчать", "применять", "исправлять", "повторять", "запоминать", "узнавать", "бояться", "переживать", "развивать", "улучшать", "увеличивать", "уменьшать", "добавлять", "удалять", "загружать", "скачивать", "устанавливать", "подключать", "отключать", "исследовать", "передавать", "принимать", "возвращать", "разрешать", "запрещать", "обещать", "предлагать", "советовать", "требовать", "благодарить", "извиняться", "поздравлять", "провожать", "приглашать", "посещать", "двигаться", "существовать", "происходить", "случаться", "казаться", "становиться", "появляться", "исчезать", "продолжать", "знакомый", "неизвестный", "необходимый", "вредный", "хороший", "плохой", "некрасивый", "тёплый", "прохладный", "свежий", "умный", "глупый", "богатый", "бедный", "занятый", "неправильный", "настоящий", "обычный", "странный", "следующий", "предыдущий", "ноль", "одиннадцать", "двенадцать", "тринадцать", "четырнадцать", "пятнадцать", "шестнадцать", "семнадцать", "восемнадцать", "девятнадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот", "миллион", "миллиард", "половина", "четверть", "пара", "процент", "больше", "меньше", "оба", "завтракать", "обедать", "ужинать", "покупать", "продавать", "умываться", "варить", "жарить", "резать", "гладить", "шить", "открывать", "закрывать", "включать", "выключать", "звать", "называться", "спрашивать", "ответить", "отдыхать", "ложиться", "третий", "четвёртый", "пятый", "шестой", "седьмой", "восьмой", "девятый", "десятый", "лететь", "плыть", "прыгать", "догонять", "нести", "везти", "вести", "переходить", "проходить", "подходить", "отходить", "заходить", "находиться", "оставаться", "бросать", "ловить", "толкать", "тянуть", "бить", "стучать", "прятать", "копать", "помнить", "забывать", "уметь", "решать", "желать", "ненавидеть", "удивляться", "сердиться", "беспокоиться", "сомневаться", "отправлять", "получать", "общаться", "обсуждать", "соглашаться", "отказываться", "дарить", "учиться", "изучать", "преподавать", "сдавать", "готовиться", "заниматься", "чертить", "проектировать", "программировать", "измерять", "проверять", "тестировать", "запускать", "останавливать", "настраивать", "зарабатывать", "тратить", "экономить", "заказывать", "доставлять", "хранить", "находить", "начинать", "заканчивать", "опаздывать", "спешить", "сваривать", "красить", "сверлить", "вращать", "вращаться", "нагревать", "охлаждать", "нагружать", "подавать", "заряжать", "разряжаться", "ломаться", "защищать", "управлять", "регулировать", "контролировать", "тормозить", "ускорять", "замедлять", "светить", "греть", "дуть", "течь", "гореть", "кипеть", "замерзать", "таять", "выздоравливать", "чувствовать", "трогать", "нюхать", "пробовать", "дышать", "кашлять", "чихать", "стремиться", "достигать", "выполнять", "сравнивать", "сообщать", "объединять", "разделять", "записывать", "составлять", "вычислять", "оценивать", "анализировать", "наблюдать", "следовать", "раздеваться", "бриться", "убегать", "договариваться", "встречать", "навещать", "угощать", "кормить", "поить", "вешать", "поднимать", "опускать", "наливать", "смешивать", "подметать", "привязывать", "говядина", "баранина", "макароны", "лапша", "торт", "конфета", "шоколад", "мороженое", "мёд", "варенье", "компот", "лимонад", "виноград", "арбуз", "дыня", "абрикос", "вишня", "клубника", "огурец", "помидор", "капуста", "чеснок", "перец", "тыква", "ёж", "лев", "тигр", "барс", "олень", "кабан", "змея", "лягушка", "бабочка", "пчела", "муха", "комар", "муравей", "паук", "орёл", "сова", "голубь", "гусь", "утка", "кролик", "старший", "младший", "парень", "девочка", "мальчик", "старик", "начальник", "лидер", "аспирант", "профессор", "декан", "ректор", "иностранец", "подросток", "памятник", "фонтан", "бульвар", "базар", "офис", "суд", "полицейский", "пожарный", "заправка", "парковка", "пешеход", "туннель", "пробка", "тупик", "без", "от", "про", "при", "напротив", "внутри", "слева", "справа", "посередине", "однако", "зато", "чтобы", "либо", "кроме", "всё", "насморк", "горло", "грипп", "таблетка", "укол", "рецепт", "мышца", "болезнь", "анализ", "операция", "травма", "перелом", "ожог", "аллергия", "закреплять", "ослаблять", "откручивать", "закручивать", "разбирать", "собирать", "монтировать", "демонтировать", "смазывать", "заправлять", "заводить", "глушить", "ампер", "вольт", "ватт", "ом", "заряд", "магнит", "конденсатор", "резистор", "транзистор", "диод", "реле", "батарея", "антенна", "микросхема", "плата", "пружина", "поршень", "цилиндр", "радиатор", "винт", "шайба", "шуруп", "отвёртка", "паяльник", "частота", "радуга", "молния", "гром", "град", "лёд", "пыль", "туча", "ураган", "землетрясение", "пустыня", "пещера", "ущелье", "ледник", "водопад", "берег", "остров", "вулкан", "болото", "долина", "перевал", "родник", "полночь", "полдень", "полчаса", "рассвет", "закат", "послезавтра", "позавчера", "будни", "еженедельно", "ежедневно", "ежегодно", "будущее", "прошлое", "настоящее", "вовремя", "семинар", "зачёт", "курсовая работа", "формула", "староста", "кафедра", "факультет", "учебник", "конспект", "лаборатория", "акция", "весы", "корзина", "перчатки", "шарф", "ремень", "галстук", "кроссовки", "сапоги", "очки", "зонт", "пол", "крыша", "подвал", "балкон", "одеяло", "подушка", "простыня", "ковёр", "занавеска", "лампа", "локоть", "грудь", "лёгкие", "печень", "бровь", "ресницы", "борода", "усы", "тупой", "мелкий", "прочный", "хрупкий", "аэропорт", "отправление", "прибытие", "виза", "нагрузка", "ускорение", "трение", "масса", "плотность", "цепь", "муфта", "сцепление", "смазка", "изоляция", "собеседование", "резюме", "смена", "интернет", "наушники", "клавиатура", "просьба", "приглашение", "обращаться", "участвовать", "предупреждать", "предпочитать", "зависеть", "выбирать", "пользоваться", "привыкать", "замечать", "избегать", "успех", "попытка", "самочувствие", "отношение", "поведение", "обязанность", "ответственность", "соседство", "влияние", "разница", "сходство", "польза", "вред", "прекращать", "изменяться", "проверяться", "собираться", "объяснение", "доверять", "поддерживать", "выяснять", "уточнять", "подтверждать", "напоминать", "откладывать", "справляться", "сталкиваться", "учитывать", "планировать", "организовывать", "обеспечивать", "советоваться", "обосновывать", "доказывать", "добиваться", "возражать", "признавать", "отрицать", "развиваться", "улучшаться", "уменьшаться", "увеличиваться", "вмешиваться", "влиять", "относиться", "проявлять", "возникать", "сохраняться"];
const CATMAP={"Күнүмдүк": "Үй жана күнүмдүк жашоо", "Кыска сөздөр": "Үй жана күнүмдүк жашоо", "Жалпы сөздөр": "Үй жана күнүмдүк жашоо", "Үй": "Үй жана күнүмдүк жашоо", "Үй жана буюмдар": "Үй жана күнүмдүк жашоо", "Ашкана": "Үй жана күнүмдүк жашоо", "Этиштер": "Үй жана күнүмдүк жашоо", "Сын атоочтор": "Үй жана күнүмдүк жашоо", "Түстөр": "Үй жана күнүмдүк жашоо", "Көлөм жана салыштыруу": "Үй жана күнүмдүк жашоо", "Кыймыл жана аракет": "Үй жана күнүмдүк жашоо", "Сапат жана абал": "Үй жана күнүмдүк жашоо", "Эмоциялар": "Эмоциялар жана сезимдер", "Адамдар": "Адамдар жана мамилелер", "Үй-бүлө": "Адамдар жана мамилелер", "Сүйлөшүү жана мамиле": "Адамдар жана мамилелер", "Өзгөрүү жана мамиле": "Адамдар жана мамилелер", "Коом жана маалымат": "Адамдар жана мамилелер", "Тамак-аш": "Тамак-аш жана соода", "Дүкөн": "Тамак-аш жана соода", "Соода": "Тамак-аш жана соода", "Кийим": "Кийим жана буюмдар", "Ден соолук": "Ден соолук жана дене", "Дене мүчөсү": "Ден соолук жана дене", "Билим": "Билим жана университет", "Университет": "Билим жана университет", "Тилдер": "Билим жана университет", "Техника": "Техника жана инженерия", "Инженерия": "Техника жана инженерия", "IT жана санарип": "Техника жана инженерия", "Жумуш": "Жумуш жана бизнес", "Кесиптер": "Жумуш жана бизнес", "Иш жана пландоо": "Жумуш жана бизнес", "Транспорт": "Транспорт жана саякат", "Транспорт жана шаар": "Транспорт жана саякат", "Шаар": "Транспорт жана саякат", "Өлкө жана география": "Транспорт жана саякат", "Эс алуу жана саякат": "Транспорт жана саякат", "Жаратылыш": "Жаратылыш жана аба ырайы", "Жаныбарлар": "Жаратылыш жана аба ырайы", "Убакыт": "Убакыт жана сандар", "Сандар": "Убакыт жана сандар"};
const CATLIST=[...new Set(Object.values(CATMAP))];
const catNorm=c=>CATLIST.includes(c)?c:(CATMAP[c]||CATLIST[0]);
const matchCat=(w,c)=>!c||w.cat===c||(c==="Эмоциялар жана сезимдер"&&w.emotion===true);
const GL={"м":"он · эркек род","ж":"она · ургаачы род","с":"оно · орто род","мн":"они · көптүк","общ":"он/она · жалпы род"};
const E=Object.fromEntries(ST.map(w=>[w.ru,{s:w.stress,g:w.gender}]));
const EX=Object.fromEntries(ST.filter(w=>w.example).map(w=>[w.ru,w.example.ru+'='+w.example.ky]));
const sf=w=>w.stress||w.ru;
const emoOf=w=>w.emo||"";
const KEY="orus_v12:"+new URL("./",location.href).pathname,IV=[0,1,3,7,16,35],DAY=864e5;
let S=null;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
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
 LEGACY_WORDS.forEach((ru,i)=>map.set(String(i),stableId(ru)));
 for(const w of (Array.isArray(raw.custom)?raw.custom:[]).slice(0,10000)){
  if(!w||typeof w!=="object")continue;
  const ru=str(w.ru,200).trim(),ky=str(w.ky).trim(),id=stableId(ru);
  if(!ru||!ky)continue;map.set(String(w.id),id);if(used.has(id))continue;used.add(id);
  custom.push({id,ru,ky,cat:catNorm(str(w.cat,100)),emo:str(w.emo,40)});
 }
 const resolve=id=>{const k=String(id);return used.has(k)?k:map.get(k)};
 const cards={},err={},hist={},orphans={cards:{},err:{},stars:[],notebook:{}};
 const safeId=k=>typeof k==="string"&&/^(?:w-[a-zA-Z0-9-]+|[0-9.]+)$/.test(k)&&k.length<=1200;
 const orphan=obj(raw.orphans);
 for(const [k,v] of Object.entries({...obj(orphan.cards),...obj(raw.cards)})){if(!safeId(k)||!v||typeof v!=="object")continue;const id=resolve(k);const c={b:num(v.b,5),d:num(v.d,8640000000000000),mc:num(v.mc,1)};if(id&&used.has(id))cards[id]=c;else orphans.cards[k]=c}
 for(const [k,v] of Object.entries({...obj(orphan.err),...obj(raw.err)})){if(!safeId(k))continue;const id=resolve(k);if(id&&used.has(id))err[id]=num(v);else orphans.err[k]=num(v)}
 for(const [k,v] of Object.entries(obj(raw.hist)))if(date(k))hist[k]=num(v);
 const stars=[];for(const k of [...(Array.isArray(orphan.stars)?orphan.stars:[]),...(Array.isArray(raw.stars)?raw.stars:[])].map(String)){if(!safeId(k))continue;const id=resolve(k);const dest=id&&used.has(id)?stars:orphans.stars;const val=id&&used.has(id)?id:k;if(!dest.includes(val))dest.push(val)}
 const notebook={};for(const k of new Set([...Object.keys(obj(raw.notebook)),...Object.keys(obj(orphan.notebook))])){if(!date(k))continue;const v=[...(Array.isArray(raw.notebook?.[k])?raw.notebook[k]:[]),...(Array.isArray(orphan.notebook?.[k])?orphan.notebook[k]:[])];notebook[k]=[];for(const old of v.slice(0,10000).map(String)){if(!safeId(old))continue;const id=resolve(old);const dest=id&&used.has(id)?notebook[k]:(orphans.notebook[k]??=[]);const val=id&&used.has(id)?id:old;if(!dest.includes(val))dest.push(val)}}
 return {orphans,notebook,dailyPos:typeof raw.dailyPos==="string"?raw.dailyPos:"", dailySize:[10,20,30,50].includes(raw.dailySize)?raw.dailySize:20,dailyCat:typeof raw.dailyCat==="string"&&CATLIST.includes(raw.dailyCat)?raw.dailyCat:"",dailyLv:["A1","A2","B1"].includes(raw.dailyLv)?raw.dailyLv:"",cards,custom,stars,hist,err,goal:[5,10,20,30].includes(raw.goal)?raw.goal:10,nt:{d:date(raw.nt?.d),n:num(raw.nt?.n)},sk:{last:date(raw.sk?.last),n:num(raw.sk?.n)},blitz:{mc:num(raw.blitz?.mc),write:num(raw.blitz?.write)},m:1,th:raw.th==="dark"?"dark":"light",schema:12};
}
S=cleanState(S);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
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
function save(){stats();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){console.warn("Прогресс сакталган жок",e)}renderAnalytics()}
function bump(){const t=today();if(S.sk.last!==t){const y=locDay(-1);S.sk.n=S.sk.last===y?S.sk.n+1:1;S.sk.last=t}}
function stats(){
 const c=Object.values(S.cards),n=Date.now(),t=today(),y=locDay(-1);
 if(S.nt.d!==t)S.nt={d:t,n:0};
 $("a1").textContent=W().length;
 $("a2").textContent=c.filter(x=>x.b>=3).length;
 $("a3").textContent=c.filter(x=>x.d<=n).length;
 $("a4").textContent=(S.sk.last===t||S.sk.last===y)?S.sk.n:0;

}
function say(t){if(!("speechSynthesis"in window)){alert("Бул браузерде үн жок.");return}speechSynthesis.cancel();const clean=String(t).replace(/́/g,"");const u=new SpeechSynthesisUtterance(clean);u.lang="ru-RU";u.rate=.85;speechSynthesis.speak(u)}

function isStar(id){return S.stars.includes(id)}
function toggleStar(id){
 if(id==null)return;
 const idx=S.stars.indexOf(id);
 if(idx>=0)S.stars.splice(idx,1);else S.stars.push(id);
 save();rd();renderReview();
}
function getEx(w){
 if(EX[w.ru]){const[r,k]=EX[w.ru].split("=");return{ru:r,ky:k}}
 return null;
}
function grade(id,ok,written=false){
 const old=S.cards[id],c=old||{b:0,d:0,mc:0};const now=Date.now();
 if(ok&&old&&c.d>now){bump();logHist(1);return false} // early review never advances SRS
 if(ok){if(written||c.mc===1){c.b=Math.min(5,c.b+1);c.mc=0;const due=new Date();due.setDate(due.getDate()+IV[c.b]);due.setHours(0,0,0,0);c.d=due.getTime()}
 else{c.mc=1;const due=new Date();due.setDate(due.getDate()+1);due.setHours(0,0,0,0);c.d=due.getTime()}}
 else{c.b=Math.max(0,c.b-2);c.mc=0;c.d=now;logErr(id)}
 S.cards[id]=c;bump();logHist(1);if(!old)S.nt.n++;return !old;
}
function stateMatch(w,f){const c=S.cards[w.id];return f==="all"||f===""||(f==="new"&&!c)||(f==="known"&&c&&c.b>=3)||(f==="unknown"&&c&&c.b<3)||(f==="due"&&c&&c.d<=Date.now())}
const POS=["Зат атооч","Этиш","Сын атооч","Тактооч","Башка"];
function posMatch(w,p){return !p||(p==="?"?!w.pos:w.pos===p)}
function fillPos(){for(const id of ["dailyPos","pracPos","reviewPos","dpos"]){const el=$(id),v=el.value;el.innerHTML='<option value="">Баары</option>'+POS.map(x=>'<option>'+x+'</option>').join('')+'<option value="?">Такталбаган</option>';el.value=v}}
const PAGE_SIZE=10;
function pager(id,total,page,onPage){const el=$(id),pages=Math.max(1,Math.ceil(total/PAGE_SIZE));el.replaceChildren();if(!total)return;
 const add=(label,target,disabled=false,current=false)=>{const b=document.createElement('button');b.type='button';b.className='page-btn'+(current?' current':'');b.textContent=label;b.disabled=disabled;if(current)b.setAttribute('aria-current','page');b.onclick=()=>onPage(target);el.append(b)};
 const meta=document.createElement('span');meta.className='page-meta';meta.textContent=(page*PAGE_SIZE+1)+'–'+Math.min(total,(page+1)*PAGE_SIZE)+' / '+total;el.append(meta);add('‹',page-1,page===0);
 const nums=[...new Set([0,Math.max(0,page-1),page,Math.min(pages-1,page+1),pages-1])].sort((a,b)=>a-b);let prev=-1;for(const n of nums){if(n-prev>1){const dot=document.createElement('span');dot.textContent='…';el.append(dot)}add(String(n+1),n,false,n===page);prev=n}add('›',page+1,page===pages-1);
}
function compactRows(rows,offset=0){return rows.map((w,i)=>'<div class="word-row"><span class="m sm">'+(offset+i+1)+'</span><strong lang="ru">'+esc(sf(w))+'</strong><span>'+esc(w.ky)+'</span><button class="btn n sm" data-s="'+esc(w.ru)+'" aria-label="Угуу">🔊</button><button class="btn n sm '+(isStar(w.id)?'star-on':'')+'" data-st="'+esc(w.id)+'" aria-label="Кыйын сөз">'+(isStar(w.id)?'★':'☆')+'</button></div>').join('')}
function bindWordRows(el){el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>say(b.dataset.s));el.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>toggleStar(b.dataset.st))}
const reviewTypes=[['due','◷','Бүгүн кайталоо керек'],['err','×','Ката кеткен сөздөр'],['star','☆','Кыйын сөздөр'],['known','✓','Үйрөнгөн сөздөр']];let reviewType='',reviewPage=0;
function reviewPool(type){return W().filter(w=>type==='due'?stateMatch(w,'due'):type==='err'?(S.err[w.id]||0)>0:type==='star'?isStar(w.id):stateMatch(w,'known')).sort((a,b)=>type==='due'?(S.cards[a.id].d-S.cards[b.id].d):type==='err'?(S.err[b.id]-S.err[a.id]):0)}
function renderReview(){const box=$('reviewGroups');box.innerHTML=reviewTypes.map(([key,ic,label])=>'<button class="review-tile'+(reviewType===key?' selected':'')+'" data-review="'+key+'"><span class="review-icon">'+ic+'</span><span>'+label+'</span><b>'+reviewPool(key).length+'</b><span>›</span></button>').join('');box.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>{reviewType=b.dataset.review;reviewPage=0;renderReview()});$('reviewDetail').classList.toggle('hid',!reviewType);if(!reviewType)return;
 const a=reviewPool(reviewType).filter(w=>matchCat(w,$('reviewCat').value)&&posMatch(w,$('reviewPos').value));reviewPage=Math.min(reviewPage,Math.max(0,Math.ceil(a.length/10)-1));const rows=a.slice(reviewPage*10,reviewPage*10+10);$('reviewTitle').textContent=reviewTypes.find(x=>x[0]===reviewType)[2];$('reviewList').innerHTML=compactRows(rows,reviewPage*10)||'<p class="m">Бул тизмеде сөз жок.</p>';bindWordRows($('reviewList'));pager('reviewPager',a.length,reviewPage,n=>{reviewPage=n;renderReview()});$('reviewQuiz').disabled=!rows.length;$('reviewQuiz').onclick=()=>launchQuiz(rows);
}
$('reviewBack').onclick=()=>{reviewType='';renderReview()};$('reviewCat').onchange=$('reviewPos').onchange=()=>{reviewPage=0;renderReview()};
function build(){stats();renderReview()}
function launchQuiz(rows){if(!rows.length)return;$('mode').value='0';document.querySelector('[data-p="prac"]').click();startP(rows)}
/* practice */
let PQ=[],pi=0,sc=0,done=false,pw=null,missed=[];
function filteredPool(){
 const tp=$("ptopic").value,st=$("starOnlyPrac").checked;
 return W().filter(x=>matchCat(x,tp)&&posMatch(x,$("pracPos").value)&&(!st||isStar(x.id)));
}
function startP(customList=null){
 stopBlitz();
 const m=+$("mode").value;
 const isNum=m===4,isBlitz=m===5;
 $("numBox").classList.toggle("hid",!isNum);
 $("blitzBox").classList.toggle("hid",!isBlitz);
 $("quizBox").classList.toggle("hid",isNum||isBlitz);
 $("stdOpts").classList.toggle("hid",isNum||isBlitz);
 if(isNum){nOk=nAll=0;nScore();nNext();return}
 if(isBlitz){prepBlitz();return}

 $("missWrap").classList.add("hid");$("rsmiss").classList.add("hid");
 const n=Date.now(),pool=filteredPool();
 const base=pool;
 if(Array.isArray(customList)){PQ=shuf(customList);}
 else if($("dueOnly").checked){
  const due=base.filter(x=>S.cards[x.id]&&S.cards[x.id].d<=n);
  PQ=due.sort((a,b)=>S.cards[a.id].d-S.cards[b.id].d).slice(0,10);
  
 }
 else{
  PQ=shuf(base).slice(0,10);
 }
 pi=0;sc=0;missed=[];q()
}

function renderWriteInput(inputId, btnId, onCheck, targetWord){
 const chars=[...new Set([...nz(targetWord.ru)].filter(ch=>/[а-яе]/.test(ch)))];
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
 const all=W().filter(w=>w.id!==word.id);
 for(const w of [...shuf(all.filter(w=>w.cat===word.cat)),...shuf(all)]){
  if(usedRu.has(nz(w.ru))||usedKy.has(nz(w.ky)))continue;
  usedRu.add(nz(w.ru));usedKy.add(nz(w.ky));out.push(w);if(out.length===4)break;
 }
 return shuf(out);
}
function q(){
 done=false;$("fb").textContent="";$("nq").classList.remove("hid");$("rs").classList.add("hid");$("rsmiss").classList.add("hid");
 if(!PQ.length){$("qemo").classList.add("hid");$("qsp").classList.add("hid");$("qw").textContent="Бул шартка ылайык сөз жок";$("an").innerHTML="";$("qp").textContent="0 / 0";$("qs").textContent="Упай: 0";$("nq").classList.add("hid");$("rs").classList.remove("hid");return;}
 if(pi>=PQ.length){
  $("qemo").classList.add("hid");
  $("qw").textContent="Бүттү!";$("an").innerHTML="";$("fb").textContent="Жыйынтык: "+sc+" / "+PQ.length;
  $("qp").style.setProperty("--p","100%");$("qs").style.setProperty("--p",(sc/PQ.length*100)+"%");
  $("nq").classList.add("hid");$("rs").classList.remove("hid");
  if(missed.length){
   $("rsmiss").classList.remove("hid");
   $("missWrap").classList.remove("hid");
   $("missWrap").innerHTML="<b>Ката кеткен сөздөр ("+missed.length+"):</b><div style='margin-top:6px'>"+missed.map(x=>"<div class='sm'>• <b>"+esc(sf(x))+"</b> — "+esc(x.ky)+"</div>").join("")+"</div>";
  }
  return;
 }
 pw=PQ[pi];const m=+$("mode").value;
 const em=emoOf(pw);
 $("qemo").textContent=em;$("qemo").classList.toggle("hid",!em||m===3);
 $("qp").textContent=(pi+1)+" / "+PQ.length;$("qs").textContent="Упай: "+sc;
 $("qp").style.setProperty("--p",(pi/PQ.length*100)+"%");$("qs").style.setProperty("--p",(sc/PQ.length*100)+"%");
 if(m===3){$("qw").textContent="🎧 Ук жана танда";$("qsp").classList.remove("hid");say(pw.ru)}
 else{$("qw").textContent=m===0?sf(pw):pw.ky+(pw.pos?" · "+pw.pos:"");$("qsp").classList.toggle("hid",m!==0)}
 if(m===2){
  $("an").innerHTML=renderWriteInput("ti","tc",()=>fin($("ti").value),pw);
  const ti=$("ti");
  bindChips($("an"),ti);
  $("tc").onclick=()=>fin(ti.value);
  ti.onkeydown=e=>{if(e.key==="Enter")fin(ti.value)};
  ti.focus();return
 }
 const o=choices(pw);
 const showRu=(m===1||m===3);
 $("an").innerHTML=shuf(o).map(c=>'<button class="ans" data-i="'+c.id+'">'+esc(showRu?sf(c):c.ky)+'</button>').join("");
 $("an").querySelectorAll("button").forEach(b=>b.onclick=()=>fin(b.dataset.i,b))
}
function writeOK(v,w){return nz(v)===nz(w.ru)||!!w.pos&&W().some(x=>x.pos===w.pos&&nz(x.ky)===nz(w.ky)&&nz(x.ru)===nz(v))}
function fin(v,b){
 if(done)return;done=true;const m=+$("mode").value;let ok=m===2?writeOK(v,pw):v===pw.id;
 if(ok)sc++;else if(!missed.some(x=>x.id===pw.id))missed.push(pw);
 grade(pw.id,ok,m===2);save();
 $("qs").textContent="Упай: "+sc;$("qs").style.setProperty("--p",(sc/PQ.length*100)+"%");$("qp").style.setProperty("--p",((pi+1)/PQ.length*100)+"%");
 if(m===2){$("fb").textContent=ok?"Туура! 👏":"Туура жооп: "+sf(pw)}
 else{$("an").querySelectorAll("button").forEach(x=>{x.disabled=true;if(x.dataset.i===pw.id)x.classList.add("c")});if(!ok&&b)b.classList.add("x");const ansTxt=(m===1||m===3)?sf(pw):pw.ky;$("fb").textContent=ok?"Туура! 👏":"Туура жооп: "+ansTxt}
 if(m!==3)say(pw.ru)
}
$("nq").onclick=()=>{if(!done){$("fb").textContent="Адегенде жооп бер.";return}pi++;q()};
$("rs").onclick=()=>startP();$("rsmiss").onclick=()=>startP([...missed]);
$("mode").onchange=()=>startP();$("dueOnly").onchange=()=>startP();$("starOnlyPrac").onchange=()=>startP();$("ptopic").onchange=$("pracPos").onchange=()=>startP();
$("qsp").onclick=()=>pw&&say(pw.ru);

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
 bDeck=shuf(W());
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
 if(!bDeck.length)bDeck=shuf(W());
 bCur=bDeck.pop();bLocked=false;
 const em=emoOf(bCur);
 $("bEmo").textContent=em;$("bEmo").classList.toggle("hid",!em);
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
function renderAnalytics(){
 const days=[];
 for(let i=6;i>=0;i--){const d=locDay(-i);days.push({d,lbl:d.slice(5),v:S.hist[d]||0})}
 const mx=Math.max(1,...days.map(x=>x.v));
 $("wkChart").innerHTML=days.map(x=>{
  const pct=Math.max(6,Math.round(x.v/mx*100));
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
 $('dictCategories').innerHTML=['',...cats()].map(cat=>'<button class="category-chip'+(c===cat?' selected':'')+'" data-cat="'+esc(cat)+'">'+esc(cat||'Баары')+' <small>'+W().filter(w=>matchCat(w,cat)).length+'</small></button>').join('');
 $('dictCategories').querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{$('dc').value=b.dataset.cat;dictPage=0;rd()});
 $('wl').innerHTML=a.slice(dictPage*10,dictPage*10+10).map((w,i)=>compactRows([w],dictPage*10+i)+(cIds.has(w.id)?'<button class="btn r sm" data-del="'+esc(w.id)+'">Жеке сөздү өчүрүү</button>':'')).join('')||'<p class="m">Табылган жок.</p>';
 pager('dictPager',a.length,dictPage,n=>{dictPage=n;rd()});bindWordRows($('wl'));
 $("wl").querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{
  const id=b.dataset.del;
  if(!confirm("Бул жеке сөздү өчүрөсүңбү?"))return;S.custom=S.custom.filter(x=>x.id!==id);delete S.cards[id];S.stars=S.stars.filter(x=>x!==id);for(const d of Object.keys(S.notebook))S.notebook[d]=S.notebook[d].filter(x=>x!==id);
  save();fillC();build();renderDaily();rd()
 });
}
$("se").oninput=()=>{clearTimeout(dictTimer);dictTimer=setTimeout(()=>{dictPage=0;rd()},180)};$("dc").onchange=$("dstar").onchange=$("dpos").onchange=()=>{dictPage=0;rd()};

$("ad").onclick=()=>{
 const r=$("nr").value.trim(),k=$("nk").value.trim(),em=$("ne").value.trim();
 if(!r||!k){$("am").textContent="Эки талааны толтур.";return}
 if(r.length>200||k.length>500||em.length>40){$("am").textContent="Сөз же котормо өтө узун.";return}
 if(W().some(w=>nz(w.ru)===nz(r))){$("am").textContent="Бул сөз бар.";return}
 const nw={id:stableId(r),ru:r,ky:k,cat:$("nc").value,emo:em};
 S.custom.push(nw);S=cleanState(S);save();fillC();$("nr").value=$("nk").value=$("ne").value="";
 build();renderDaily();$("am").textContent="Сакталды! Сөздүктөн таба аласың.";
};


/* Daily notebook: immutable per-day selection of stable IDs. */
let dailySelected="",dailyHidden=false,dailyPage=0,lastToday=today();
function dailyWords(){const lookup=new Map(W().map(w=>[w.id,w]));return (S.notebook[dailySelected]||[]).map(id=>lookup.get(id)).filter(Boolean)}
function renderDaily(){
 const t=today();if(!dailySelected||dailySelected===lastToday&&t!==lastToday){dailySelected=t;dailyPage=0;dailyHidden=false}lastToday=t;
 $('dailyDate').max=t;$('dailyDate').value=dailySelected;
 const rows=dailyWords(),exists=Object.hasOwn(S.notebook,dailySelected);
 $('dailySaved').textContent=exists?'✓ Сакталган':'';
 $('dailyInfo').textContent=exists?rows.length+' сөз':'Бул күнгө тизме жок';
 $('dailyCreate').hidden=dailySelected!==t||Object.hasOwn(S.notebook,t);
 dailyPage=Math.min(dailyPage,Math.max(0,Math.ceil(rows.length/10)-1));
 $("dailyRows").innerHTML=rows.slice(dailyPage*10,dailyPage*10+10).map((w,i)=>'<tr><td>'+(dailyPage*10+i+1)+'</td><td lang="ru"><strong>'+esc(sf(w))+'</strong></td><td>'+(dailyHidden?'•••••':esc(w.ky))+'</td><td><button class="btn n sm" data-dsay="'+esc(w.id)+'" aria-label="Угуу">🔊</button></td></tr>').join("");
 $("dailyRows").querySelectorAll('[data-dsay]').forEach(b=>b.onclick=()=>{const w=rows.find(x=>x.id===b.dataset.dsay);if(w)say(w.ru)});
 pager("dailyPager",rows.length,dailyPage,n=>{dailyPage=n;renderDaily()});
 for(const id of ["dailyHide","dailyCopy","dailyQuiz"])$(id).disabled=!rows.length;
 $("dailyHide").textContent=dailyHidden?'Котормону көрсөтүү':'Котормону жашыруу';
}
function dailySettings(){S.dailySize=+$("dailySize").value;S.dailyCat=$("dailyCat").value;S.dailyLv=$("dailyLv").value;S.dailyPos=$("dailyPos").value;save()}
function restoreDailySettings(){$("dailySize").value=S.dailySize;$("dailyCat").value=S.dailyCat;$("dailyLv").value=S.dailyLv;$("dailyPos").value=S.dailyPos||""}
for(const id of ["dailySize","dailyCat","dailyLv","dailyPos"])$(id).onchange=dailySettings;
$("dailyCreate").onclick=()=>{const t=today();if(Object.hasOwn(S.notebook,t))return;dailySettings();const pool=W().filter(w=>matchCat(w,S.dailyCat)&&posMatch(w,S.dailyPos)&&(!S.dailyLv||w.lvl===S.dailyLv));if(!pool.length){$("dailyMsg").textContent="Бул шартка ылайык сөз жок.";return}const used=new Set(Object.values(S.notebook).flat());const fresh=pool.filter(w=>!used.has(w.id));const rest=pool.filter(w=>used.has(w.id));S.notebook[t]=[...fresh,...rest].slice(0,S.dailySize).map(w=>w.id);dailySelected=t;dailyPage=0;dailyHidden=false;save();renderDaily();$("dailyMsg").textContent="Тизме сакталды. Мурунку күндөр архивде калат."};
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
 const f=e.target.files[0];if(!f)return;
 const rdFile=new FileReader();
 rdFile.onload=()=>{
  try{
   const d=JSON.parse(rdFile.result);
   if(!d||typeof d!=="object"||!d.cards)throw 0;
   S=cleanState(d);
   save();applyTheme();fillC();restoreDailySettings();dailySelected=today();renderDaily();build();rd();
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
 document.querySelectorAll(".pg").forEach(x=>x.classList.toggle("hid",x.id!==b.dataset.p));
 if(b.dataset.p==="prac"){startP();renderAnalytics()}
 if(b.dataset.p==="dict")rd();
 if(b.dataset.p==="learn")renderReview();if(b.dataset.p==="daily")renderDaily()
});
applyTheme();initPhrases();fillC();fillPos();restoreDailySettings();renderDaily();build();renderAnalytics();document.querySelector(".tab.on").setAttribute("aria-current","page");

} catch(error){console.error(error); const msg=document.createElement('p');msg.textContent='Сөздүк жүктөлгөн жок. Интернетти текшерип, баракты жаңыртыңыз.';msg.setAttribute('role','alert');document.querySelector('main').prepend(msg);}
})();
