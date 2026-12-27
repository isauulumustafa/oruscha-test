'use strict';
// write: only questions with one expected form; cue is shown, accept lists equal answers.
// line: permitted word orders besides the model. Anything else is reported as unlisted, not as an error.
const DrillData={
 "write": {
  "ru": {
   "book-ru-01-p1": {
    "cue": "«Анна» сөзүнүн ордуна ат атооч"
   },
   "book-ru-01-p2": {
    "cue": "Мен жана досум = кайсы ат атооч?"
   },
   "g2-1": {
    "cue": "новый"
   },
   "g2-2": {
    "cue": "новый"
   },
   "book-ru-02-p1": {
    "cue": "мой"
   },
   "book-ru-02-p2": {
    "cue": "моя"
   },
   "g3-1": {
    "cue": "книга · көптүк сан"
   },
   "g3-2": {
    "cue": "стол · көптүк сан"
   },
   "book-ru-03-p1": {
    "cue": "стол · көптүк сан"
   },
   "book-ru-03-p2": {
    "cue": "книга · көптүк сан"
   },
   "g4-1": {
    "cue": "читать · азыркы чак"
   },
   "g4-2": {
    "cue": "говорить · азыркы чак"
   },
   "book-ru-04-p3": {
    "cue": "строить · азыркы чак"
   },
   "book-ru-04-p4": {
    "cue": "читать · азыркы чак"
   },
   "book-ru-04-r2": {
    "cue": "читать · азыркы чак"
   },
   "g5-1": {
    "cue": "дом · өз үйүмө, бир сөз"
   },
   "g5-2": {
    "cue": "университет"
   },
   "book-ru-05-p1": {
    "cue": "библиотека · ичине барабыз, предлогу менен"
   },
   "book-ru-05-p2": {
    "cue": "дом · өз үйүндө, бир сөз"
   },
   "g6-1": {
    "cue": "книга · жекелик"
   },
   "g6-2": {
    "cue": "тетради · жекелик"
   },
   "book-ru-06-p1": {
    "cue": "лампа · жекелик"
   },
   "book-ru-06-p2": {
    "cue": "студент · жекелик"
   },
   "g7-1": {
    "cue": "книга · жекелик"
   },
   "g7-2": {
    "cue": "время · жекелик"
   },
   "book-ru-07-p1": {
    "cue": "лампа · жекелик"
   },
   "book-ru-07-p2": {
    "cue": "быть · азыркы чак"
   },
   "g8-1": {
    "cue": "читать · өткөн чак"
   },
   "g8-2": {
    "cue": "готовить · өткөн чак"
   },
   "book-ru-08-p1": {
    "cue": "работать · өткөн чак"
   },
   "book-ru-08-p2": {
    "cue": "решать · өткөн чак"
   },
   "g9-1": {
    "cue": "я читаю · инфинитив"
   },
   "g9-2": {
    "cue": "написать · келер чак"
   },
   "book-ru-09-p1": {
    "cue": "я читаю · инфинитив"
   },
   "book-ru-09-p2": {
    "cue": "решить · келер чак"
   },
   "g10-1": {
    "cue": "позавтракать · өткөн чак"
   },
   "g10-2": {
    "cue": "завтракать · азыркы чак"
   },
   "book-ru-10-p1": {
    "cue": "читать · өткөн чак, эркек род"
   },
   "book-ru-10-p2": {
    "cue": "нарисовать · өткөн чак, эркек род"
   },
   "g11-1": {
    "cue": "друг · жекелик"
   },
   "g11-2": {
    "cue": "сестра · жекелик"
   },
   "book-ru-11-p1": {
    "cue": "брат · жекелик"
   },
   "book-ru-11-p2": {
    "cue": "я"
   },
   "g12-1": {
    "cue": "друг · жекелик"
   },
   "g12-2": {
    "cue": "ручка · жекелик",
    "accept": [
     "ручкою"
    ]
   },
   "book-ru-12-p1": {
    "cue": "подруга · жекелик",
    "accept": [
     "подругою"
    ]
   },
   "book-ru-12-p2": {
    "cue": "ножницы"
   },
   "g13-1": {
    "cue": "ехать · азыркы чак"
   },
   "g13-2": {
    "cue": "ездить · азыркы чак"
   },
   "book-ru-13-p1": {
    "cue": "идти · азыркы чак"
   },
   "book-ru-13-p2": {
    "cue": "ездить · азыркы чак"
   },
   "g14-2": {
    "cue": "короткий · салыштыруу, бир сөз"
   },
   "book-ru-14-p1": {
    "cue": "короткий · салыштыруу, бир сөз"
   },
   "g15-1": {
    "cue": "я задам · инфинитив"
   },
   "book-ru-15-p2": {
    "cue": "сказать · вы, өтүнүч"
   },
   "g16-1": {
    "cue": "саат сегизде · предлог"
   },
   "g16-2": {
    "cue": "Качан?"
   },
   "book-ru-16-p1": {
    "cue": "саат тогузда · предлог"
   },
   "book-ru-16-p2": {
    "cue": "саат онго чейин · предлог"
   },
   "g17-1": {
    "cue": "я"
   },
   "g17-2": {
    "cue": "мы едем · инфинитив"
   },
   "book-ru-17-p1": {
    "cue": "мы"
   },
   "book-ru-17-p2": {
    "cue": "мы шумим · инфинитив"
   },
   "book-ru-17-r2": {
    "cue": "я подготовлю · инфинитив"
   },
   "g18-1": {
    "cue": "повторить · вы, өтүнүч"
   },
   "g18-2": {
    "cue": "значить · азыркы чак"
   },
   "book-ru-18-p1": {
    "cue": "говорить · вы, өтүнүч"
   },
   "book-ru-18-p2": {
    "cue": "понять · өткөн чак, эркек род"
   },
   "book-ru-18-r2": {
    "cue": "Эмне?"
   },
   "g19-1": {
    "cue": "стоить · азыркы чак"
   },
   "g19-2": {
    "cue": "карта · жекелик",
    "accept": [
     "картою"
    ]
   },
   "book-ru-19-p1": {
    "cue": "стоить · азыркы чак"
   },
   "book-ru-19-p2": {
    "cue": "наличные"
   },
   "book-ru-19-r2": {
    "cue": "стоить · азыркы чак"
   },
   "g20-1": {
    "cue": "проект · жекелик"
   },
   "g20-2": {
    "cue": "экзамен · жекелик"
   },
   "book-ru-20-p1": {
    "cue": "преподаватель · жекелик"
   },
   "book-ru-20-p2": {
    "cue": "экзамен · жекелик"
   },
   "book-ru-20-r2": {
    "cue": "проект · жекелик"
   },
   "pilot-ru-1-1": {
    "cue": "университет · ичине барам, предлогу менен"
   },
   "pilot-ru-1-2": {
    "cue": "университет · кайда? предлогу менен"
   },
   "pilot-ru-1-3": {
    "cue": "дом · өз үйүмө, бир сөз"
   },
   "book-ru-21-p1": {
    "cue": "библиотека · ичинен чыктым, предлог"
   },
   "book-ru-21-p2": {
    "cue": "ишке барам · предлог"
   },
   "book-ru-21-r2": {
    "cue": "университет · кайда? предлогу менен"
   },
   "a1-ru-22-1": {
    "cue": "новая"
   },
   "a1-ru-22-2": {
    "cue": "светлый"
   },
   "a1-ru-22-3": {
    "cue": "яркий"
   },
   "a1-ru-22-4": {
    "cue": "новый"
   },
   "book-ru-22-p1": {
    "cue": "новая"
   },
   "book-ru-22-p2": {
    "cue": "светлый"
   },
   "book-ru-22-r2": {
    "cue": "тетрадь"
   },
   "a1-ru-23-1": {
    "cue": "карандаши"
   },
   "a1-ru-23-2": {
    "cue": "тетрадь"
   },
   "a1-ru-23-3": {
    "cue": "стул"
   },
   "a1-ru-23-4": {
    "cue": "билет"
   },
   "book-ru-23-p1": {
    "cue": "книги"
   },
   "book-ru-23-p2": {
    "cue": "студент"
   },
   "book-ru-23-r2": {
    "cue": "тетрадь"
   },
   "book-ru-26-p1": {
    "cue": "эгер"
   }
  },
  "en": {
   "pilot-en-1-1": {
    "cue": "a же an"
   },
   "pilot-en-1-2": {
    "cue": "a же an"
   },
   "pilot-en-1-3": {
    "cue": "a же an"
   },
   "a1-en-02-1": {
    "cue": "be · азыркы чак"
   },
   "a1-en-02-2": {
    "cue": "be · азыркы чак"
   },
   "a1-en-02-3": {
    "cue": "be · азыркы чак"
   },
   "a1-en-02-4": {
    "cue": "be · азыркы чак"
   },
   "a1-en-03-1": {
    "cue": "study · Present Simple"
   },
   "a1-en-03-2": {
    "cue": "work · Present Simple"
   },
   "a1-en-03-3": {
    "cue": "takes · баштапкы форма"
   },
   "a1-en-03-4": {
    "cue": "do + not · Present Simple",
    "accept": [
     "does not"
    ]
   },
   "a1-en-04-1": {
    "cue": "knock · Present Continuous",
    "accept": [
     "'s knocking"
    ]
   },
   "a1-en-04-2": {
    "cue": "do · Present Continuous",
    "accept": [
     "'m doing"
    ]
   },
   "a1-en-04-3": {
    "cue": "be · азыркы чак"
   },
   "a1-en-04-4": {
    "cue": "drink · Present Simple"
   },
   "a1-en-05-1": {
    "cue": "uses · баштапкы форма"
   },
   "a1-en-05-2": {
    "cue": "can + not",
    "accept": [
     "cannot",
     "can not"
    ]
   },
   "a1-en-06-1": {
    "cue": "be · азыркы чак"
   },
   "a1-en-06-2": {
    "cue": "be · азыркы чак"
   },
   "a1-en-06-3": {
    "cue": "be · азыркы чак"
   },
   "a1-en-06-4": {
    "cue": "be + not · азыркы чак",
    "accept": [
     "are not"
    ]
   },
   "a1-en-07-1": {
    "cue": "much же many"
   },
   "a1-en-07-2": {
    "cue": "much же many"
   },
   "a1-en-07-4": {
    "cue": "cup"
   },
   "v1371-en-8-1": {
    "cue": "key"
   },
   "v1371-en-8-2": {
    "cue": "switch"
   },
   "v1371-en-8-3": {
    "cue": "city"
   },
   "v1371-en-9-1": {
    "cue": "do · Present Simple"
   },
   "v1371-en-9-2": {
    "cue": "do · Present Simple"
   },
   "v1371-en-9-3": {
    "cue": "drinks · баштапкы форма"
   },
   "v1371-en-10-1": {
    "cue": "at, on же in"
   },
   "v1371-en-10-2": {
    "cue": "at, on же in"
   },
   "v1371-en-10-3": {
    "cue": "at, on же in"
   },
   "v1371-en-11-1": {
    "cue": "clean · Past Simple"
   },
   "v1371-en-11-2": {
    "cue": "go · Past Simple"
   },
   "v1371-en-11-3": {
    "cue": "saved · баштапкы форма"
   }
  },
  "de": {
   "pilot-de-1-1": {
    "cue": "der Bus · белгилүү артикль"
   },
   "pilot-de-1-2": {
    "cue": "der Stift · белгисиз артикль"
   },
   "pilot-de-1-3": {
    "cue": "der Stift · белгисиз артикль"
   },
   "a1-de-02-1": {
    "cue": "sein · Präsens"
   },
   "a1-de-02-2": {
    "cue": "haben · Präsens"
   },
   "a1-de-02-3": {
    "cue": "sein · Präsens"
   },
   "a1-de-02-4": {
    "cue": "haben · Präsens"
   },
   "a1-de-04-1": {
    "cue": "kein · der Stift"
   },
   "a1-de-04-2": {
    "cue": "kein · die Lampe"
   },
   "a1-de-04-3": {
    "cue": "«эмес» · nicht же kein"
   },
   "a1-de-04-4": {
    "cue": "«иштебейбиз» · nicht же kein"
   },
   "a1-de-05-1": {
    "cue": "müssen · Präsens"
   },
   "a1-de-05-2": {
    "cue": "können · Präsens"
   },
   "a1-de-05-3": {
    "cue": "er lernt · Infinitiv"
   },
   "a1-de-05-4": {
    "cue": "können · Präsens"
   },
   "a1-de-06-1": {
    "cue": "aufstehen · Präsens"
   },
   "a1-de-06-2": {
    "cue": "anrufen · Präsens"
   },
   "a1-de-06-3": {
    "cue": "wir kaufen ein · Infinitiv"
   },
   "a1-de-06-4": {
    "cue": "aufstehen · Präsens"
   },
   "a1-de-07-1": {
    "cue": "der Bus · белгилүү артикль"
   },
   "a1-de-07-2": {
    "cue": "die Lehrerin · белгилүү артикль"
   },
   "a1-de-07-3": {
    "cue": "das Werkzeug · белгилүү артикль"
   },
   "a1-de-07-4": {
    "cue": "die Freunde · белгилүү артикль"
   },
   "v1371-de-8-1": {
    "cue": "wohnen · Präsens"
   },
   "v1371-de-8-2": {
    "cue": "hören · Präsens"
   },
   "v1371-de-8-3": {
    "cue": "ich spiele · туура жак"
   },
   "v1371-de-9-1": {
    "cue": "in + der Schrank",
    "accept": [
     "in dem"
    ]
   },
   "v1371-de-9-2": {
    "cue": "in + der Schrank"
   },
   "v1371-de-9-3": {
    "cue": "in + das Kino",
    "accept": [
     "in das"
    ]
   },
   "v1371-de-10-1": {
    "cue": "sie же Sie · баш тамгага көңүл бур",
    "caseSensitive": true
   },
   "v1371-de-10-2": {
    "cue": "sie же Sie · баш тамгага көңүл бур",
    "caseSensitive": true
   },
   "v1371-de-10-3": {
    "cue": "sie же Sie · баш тамгага көңүл бур",
    "caseSensitive": true
   },
   "v1371-de-11-1": {
    "cue": "haben же sein · Präsens"
   },
   "v1371-de-11-2": {
    "cue": "haben же sein · Präsens"
   },
   "v1371-de-11-3": {
    "cue": "prüfen · Partizip II"
   }
  }
 },
 "line": {
  "ru": {
   "Объясните ещё раз, пожалуйста.": [
    "пожалуйста объясните ещё раз",
    "объясните пожалуйста ещё раз",
    "ещё раз объясните пожалуйста"
   ],
   "Какой у меня вариант?": [
    "какой вариант у меня",
    "у меня какой вариант"
   ],
   "Когда сдавать отчёт?": [
    "отчёт когда сдавать",
    "когда отчёт сдавать"
   ],
   "Я не понял условие задачи.": [
    "условие задачи я не понял",
    "я условие задачи не понял"
   ],
   "Можно показать решение?": [
    "решение можно показать",
    "можно решение показать",
    "показать решение можно"
   ],
   "Я отправил файл вчера.": [
    "я вчера отправил файл",
    "вчера я отправил файл",
    "файл я отправил вчера",
    "я файл отправил вчера",
    "я отправил вчера файл",
    "файл я вчера отправил",
    "я файл вчера отправил",
    "я вчера файл отправил",
    "вчера я файл отправил"
   ],
   "Вы получили мою работу?": [
    "получили вы мою работу",
    "мою работу вы получили",
    "вы мою работу получили"
   ],
   "Можно исправить ошибку?": [
    "ошибку можно исправить",
    "можно ошибку исправить",
    "исправить ошибку можно"
   ],
   "Где проходит лекция?": [
    "где лекция проходит",
    "лекция где проходит"
   ],
   "Я готов к экзамену.": [
    "к экзамену я готов",
    "я к экзамену готов"
   ],
   "Давайте проверим результат.": [
    "давайте результат проверим"
   ],
   "Я пока учусь говорить.": [
    "пока я учусь говорить",
    "я говорить пока учусь",
    "говорить я пока учусь"
   ],
   "Как это произносится?": [
    "как произносится это",
    "это как произносится"
   ],
   "Куда падает ударение?": [
    "куда ударение падает",
    "ударение куда падает"
   ],
   "Я правильно вас понял?": [
    "правильно я вас понял",
    "я вас правильно понял",
    "я правильно понял вас",
    "вас я правильно понял"
   ],
   "Приведите пример, пожалуйста.": [
    "пожалуйста приведите пример",
    "приведите пожалуйста пример",
    "пример приведите пожалуйста"
   ],
   "Что ты имеешь в виду?": [
    "ты что имеешь в виду",
    "что ты в виду имеешь"
   ],
   "Дай мне минуту подумать.": [
    "дай минуту мне подумать",
    "дай мне подумать минуту",
    "мне дай минуту подумать"
   ],
   "Я с тобой согласен.": [
    "я согласен с тобой",
    "с тобой я согласен",
    "согласен я с тобой"
   ],
   "У меня другое мнение.": [
    "другое мнение у меня",
    "мнение у меня другое",
    "у меня мнение другое"
   ],
   "Давай попробуем вместе.": [
    "давай вместе попробуем"
   ],
   "Я перезвоню тебе позже.": [
    "я тебе перезвоню позже",
    "я позже тебе перезвоню",
    "позже я тебе перезвоню",
    "я тебе позже перезвоню",
    "я перезвоню позже тебе",
    "позже я перезвоню тебе",
    "я позже перезвоню тебе",
    "тебе я перезвоню позже"
   ],
   "Вы едете в Ош?": [
    "в ош вы едете",
    "едете вы в ош",
    "вы в ош едете"
   ],
   "Есть свободное место?": [
    "свободное место есть",
    "место свободное есть"
   ],
   "Сколько стоит поездка?": [
    "поездка сколько стоит",
    "сколько поездка стоит"
   ],
   "Можно немного дешевле?": [
    "немного дешевле можно"
   ],
   "Где мы встретимся?": [
    "мы где встретимся",
    "где встретимся мы"
   ],
   "Я уже в пути.": [
    "уже я в пути",
    "я в пути уже",
    "в пути я уже"
   ],
   "Я буду через десять минут.": [
    "через десять минут я буду",
    "буду я через десять минут",
    "я через десять минут буду"
   ],
   "Сколько ещё ехать?": [
    "ещё сколько ехать",
    "сколько ехать ещё"
   ],
   "Можно заплатить картой?": [
    "картой можно заплатить",
    "можно картой заплатить",
    "заплатить картой можно"
   ],
   "Я оставил сумку в машине.": [
    "я оставил в машине сумку",
    "сумку я оставил в машине",
    "в машине я оставил сумку",
    "я сумку оставил в машине",
    "я в машине оставил сумку",
    "я сумку в машине оставил",
    "я в машине сумку оставил"
   ],
   "Сообщи, когда доедешь.": [
    "когда доедешь сообщи"
   ],
   "Покажи мне схему.": [
    "покажи схему мне",
    "мне покажи схему",
    "схему покажи мне",
    "схему мне покажи",
    "мне схему покажи"
   ],
   "Какое здесь напряжение?": [
    "какое напряжение здесь",
    "здесь какое напряжение",
    "напряжение здесь какое"
   ],
   "У меня нет мультиметра.": [
    "мультиметра у меня нет",
    "нет у меня мультиметра",
    "у меня мультиметра нет"
   ],
   "Датчик не отвечает.": [
    "не отвечает датчик"
   ],
   "Где лежит отвёртка?": [
    "где отвёртка лежит",
    "отвёртка где лежит"
   ],
   "Плата сильно нагревается.": [
    "сильно нагревается плата",
    "плата нагревается сильно",
    "сильно плата нагревается"
   ],
   "Двигатель не запускается.": [
    "не запускается двигатель"
   ],
   "Батарея почти разряжена.": [
    "почти разряжена батарея"
   ],
   "Этот провод слишком короткий.": [
    "слишком короткий этот провод",
    "провод этот слишком короткий"
   ],
   "Нам нужна другая деталь.": [
    "нужна нам другая деталь",
    "другая деталь нам нужна",
    "нам другая деталь нужна"
   ],
   "Программа выдаёт ошибку.": [
    "ошибку выдаёт программа",
    "программа ошибку выдаёт"
   ],
   "Теперь всё работает.": [
    "всё теперь работает",
    "всё работает теперь",
    "теперь работает всё"
   ],
   "Всё хорошо, спасибо.": [
    "спасибо всё хорошо"
   ],
   "Меня зовут Азамат.": [
    "азамат меня зовут",
    "зовут меня азамат"
   ],
   "Очень приятно познакомиться.": [
    "познакомиться очень приятно"
   ],
   "Откуда вы приехали?": [
    "вы откуда приехали",
    "откуда приехали вы"
   ],
   "Я из Кыргызстана.": [
    "из кыргызстана я"
   ],
   "Извините за беспокойство.": [
    "за беспокойство извините"
   ],
   "Сколько это стоит?": [
    "это сколько стоит",
    "сколько стоит это"
   ],
   "Покажите, пожалуйста, этот товар.": [
    "пожалуйста покажите этот товар",
    "покажите этот товар пожалуйста",
    "этот товар покажите пожалуйста"
   ],
   "Есть ли у вас другой размер?": [
    "есть ли другой размер у вас"
   ],
   "Можно оплатить картой?": [
    "картой можно оплатить",
    "можно картой оплатить",
    "оплатить картой можно"
   ],
   "Дайте пакет, пожалуйста.": [
    "пожалуйста дайте пакет",
    "дайте пожалуйста пакет",
    "пакет дайте пожалуйста"
   ],
   "Это слишком дорого.": [
    "слишком дорого это"
   ],
   "Сделайте скидку, пожалуйста.": [
    "пожалуйста сделайте скидку",
    "сделайте пожалуйста скидку",
    "скидку сделайте пожалуйста"
   ],
   "Подскажите, как пройти к вокзалу?": [
    "подскажите как к вокзалу пройти",
    "как пройти к вокзалу подскажите"
   ],
   "Где находится ближайшая аптека?": [
    "ближайшая аптека где находится",
    "где ближайшая аптека находится"
   ],
   "Этот автобус идёт в центр?": [
    "в центр идёт этот автобус",
    "идёт этот автобус в центр",
    "в центр этот автобус идёт",
    "этот автобус в центр идёт"
   ],
   "Остановите здесь, пожалуйста.": [
    "пожалуйста остановите здесь",
    "здесь остановите пожалуйста",
    "остановите пожалуйста здесь"
   ],
   "Я заблудился, помогите мне.": [
    "помогите мне я заблудился"
   ],
   "Идите прямо, потом направо.": [
    "прямо идите потом направо"
   ],
   "Когда начинается лекция?": [
    "лекция когда начинается",
    "когда лекция начинается"
   ],
   "В какой аудитории будет урок?": [
    "урок в какой аудитории будет",
    "урок будет в какой аудитории",
    "в какой аудитории урок будет"
   ],
   "Можно задать вопрос?": [
    "вопрос можно задать",
    "можно вопрос задать",
    "задать вопрос можно"
   ],
   "Повторите, пожалуйста, ещё раз.": [
    "пожалуйста повторите ещё раз",
    "повторите ещё раз пожалуйста",
    "ещё раз повторите пожалуйста"
   ],
   "Я не совсем понял тему.": [
    "тему я не совсем понял",
    "я тему не совсем понял"
   ],
   "Где находится деканат?": [
    "деканат где находится",
    "где деканат находится"
   ],
   "Принесите меню, пожалуйста.": [
    "пожалуйста принесите меню",
    "принесите пожалуйста меню",
    "меню принесите пожалуйста"
   ],
   "Я буду чай без сахара.": [
    "чай без сахара я буду",
    "я чай буду без сахара",
    "чай я буду без сахара",
    "я чай без сахара буду"
   ],
   "Сколько с меня?": [
    "с меня сколько"
   ],
   "Было очень вкусно, спасибо!": [
    "спасибо было очень вкусно",
    "очень вкусно было спасибо"
   ],
   "Это стоит пятьсот сомов.": [
    "пятьсот сомов это стоит",
    "стоит это пятьсот сомов",
    "это пятьсот сомов стоит"
   ],
   "Сколько вам лет?": [
    "вам сколько лет",
    "сколько лет вам"
   ],
   "Мне двадцать лет.": [
    "двадцать лет мне"
   ],
   "Сколько сейчас времени?": [
    "сейчас сколько времени",
    "сколько времени сейчас"
   ],
   "Сейчас три часа.": [
    "три часа сейчас"
   ],
   "Дайте две бутылки воды.": [
    "две бутылки воды дайте"
   ],
   "Мой номер — сорок пять.": [
    "сорок пять мой номер",
    "номер мой сорок пять"
   ],
   "В котором часу начало?": [
    "начало в котором часу"
   ],
   "Урок в восемь часов.": [
    "в восемь часов урок"
   ],
   "Встретимся завтра утром.": [
    "завтра утром встретимся",
    "завтра встретимся утром"
   ],
   "Я опаздываю на пять минут.": [
    "на пять минут я опаздываю",
    "я на пять минут опаздываю",
    "опаздываю я на пять минут"
   ],
   "Сейчас половина третьего.": [
    "половина третьего сейчас"
   ],
   "У меня болит голова.": [
    "голова у меня болит",
    "болит у меня голова",
    "у меня голова болит",
    "голова болит у меня"
   ],
   "У меня температура.": [
    "температура у меня"
   ],
   "Мне нужен врач.": [
    "нужен мне врач",
    "врач мне нужен",
    "мне врач нужен"
   ],
   "Принимайте таблетки после еды.": [
    "таблетки принимайте после еды",
    "после еды принимайте таблетки",
    "принимайте после еды таблетки"
   ],
   "У меня аллергия.": [
    "аллергия у меня"
   ],
   "Где находится библиотека?": [
    "библиотека где находится",
    "где библиотека находится"
   ],
   "Я живу в общежитии.": [
    "в общежитии я живу",
    "я в общежитии живу",
    "живу я в общежитии"
   ],
   "Когда начало занятий?": [
    "начало занятий когда"
   ],
   "Один билет до Бишкека.": [
    "до бишкека один билет",
    "билет до бишкека один"
   ],
   "Где мой багаж?": [
    "мой багаж где"
   ],
   "Покажите паспорт, пожалуйста.": [
    "пожалуйста покажите паспорт",
    "покажите пожалуйста паспорт",
    "паспорт покажите пожалуйста"
   ],
   "Сколько стоит номер в сутки?": [
    "номер сколько стоит в сутки",
    "сколько в сутки стоит номер",
    "сколько номер стоит в сутки",
    "сколько стоит в сутки номер"
   ],
   "Это далеко отсюда?": [
    "далеко это отсюда",
    "далеко отсюда это",
    "отсюда это далеко",
    "это отсюда далеко"
   ],
   "Я скучаю по тебе.": [
    "по тебе я скучаю",
    "я по тебе скучаю",
    "скучаю я по тебе"
   ],
   "Мне всё равно.": [
    "всё равно мне"
   ],
   "Я не в духе.": [
    "не в духе я"
   ],
   "Я в шоке.": [
    "в шоке я"
   ],
   "Меня это раздражает.": [
    "это меня раздражает",
    "меня раздражает это",
    "раздражает меня это",
    "это раздражает меня"
   ],
   "Я горжусь собой.": [
    "собой я горжусь",
    "я собой горжусь",
    "горжусь я собой"
   ],
   "Я не ожидал этого.": [
    "этого я не ожидал",
    "я этого не ожидал",
    "не ожидал я этого"
   ],
   "Я не могу успокоиться.": [
    "успокоиться я не могу",
    "не могу я успокоиться"
   ]
  },
  "en": {
   "Please explain that again.": [
    "explain that again please"
   ],
   "I sent the file yesterday.": [
    "yesterday I sent the file"
   ],
   "Please give me an example.": [
    "give me an example please"
   ],
   "I'll call you back later.": [
    "later I'll call you back"
   ],
   "I'll be there in ten minutes.": [
    "in ten minutes I'll be there"
   ],
   "Please stop here.": [
    "stop here please"
   ],
   "Let me know when you arrive.": [
    "when you arrive let me know"
   ],
   "I left my bag in the car.": [
    "in the car I left my bag"
   ],
   "Everything works now.": [
    "now everything works"
   ],
   "Everything is fine, thank you.": [
    "thank you everything is fine"
   ],
   "My name is Azamat.": [
    "Azamat is my name"
   ],
   "Where do you come from?": [
    "from where do you come"
   ],
   "Please show me this product.": [
    "show me this product please"
   ],
   "Could I have a bag, please?": [
    "please could I have a bag",
    "could I please have a bag"
   ],
   "Stop here, please.": [
    "please stop here"
   ],
   "Could you say that again, please?": [
    "could you please say that again",
    "please could you say that again"
   ],
   "Could you bring me the menu, please?": [
    "could you please bring me the menu",
    "please could you bring me the menu"
   ],
   "It was very tasty, thank you!": [
    "thank you it was very tasty"
   ],
   "What time is it now?": [
    "now what time is it"
   ],
   "It's three o'clock now.": [
    "now it's three o'clock",
    "it's now three o'clock"
   ],
   "My number is forty-five.": [
    "forty-five is my number"
   ],
   "Please repeat that.": [
    "repeat that please"
   ],
   "Show your passport, please.": [
    "please show your passport"
   ],
   "I'm feeling down today.": [
    "today I'm feeling down"
   ],
   "Take the tablets after meals.": [
    "after meals take the tablets"
   ],
   "How much does a room cost per night?": [
    "how much per night does a room cost"
   ]
  },
  "de": {
   "Erklären Sie das bitte noch einmal.": [
    "bitte erklären Sie das noch einmal",
    "erklären Sie das noch einmal bitte",
    "erklären Sie bitte das noch einmal"
   ],
   "Ich habe die Aufgabenstellung nicht verstanden.": [
    "die Aufgabenstellung habe ich nicht verstanden"
   ],
   "Ich habe die Datei gestern geschickt.": [
    "ich habe gestern die Datei geschickt",
    "gestern habe ich die Datei geschickt",
    "die Datei habe ich gestern geschickt"
   ],
   "Ich bin bereit für die Prüfung.": [
    "ich bin für die Prüfung bereit",
    "für die Prüfung bin ich bereit"
   ],
   "Ich lerne noch zu sprechen.": [
    "noch lerne ich zu sprechen"
   ],
   "Geben Sie mir bitte ein Beispiel.": [
    "bitte geben Sie mir ein Beispiel",
    "geben Sie mir ein Beispiel bitte"
   ],
   "Gib mir eine Minute zum Nachdenken.": [
    "gib mir zum Nachdenken eine Minute"
   ],
   "Ich stimme dir zu.": [
    "dir stimme ich zu"
   ],
   "Ich bin anderer Meinung.": [
    "anderer Meinung bin ich"
   ],
   "Ich rufe dich später zurück.": [
    "später rufe ich dich zurück",
    "dich rufe ich später zurück"
   ],
   "Ist noch ein Platz frei?": [
    "ist ein Platz noch frei"
   ],
   "Ich bin schon unterwegs.": [
    "unterwegs bin ich schon"
   ],
   "Ich bin in zehn Minuten da.": [
    "in zehn Minuten bin ich da"
   ],
   "Halten Sie bitte hier an.": [
    "bitte halten Sie hier an",
    "halten Sie hier bitte an"
   ],
   "Ich habe meine Tasche im Auto gelassen.": [
    "meine Tasche habe ich im Auto gelassen",
    "im Auto habe ich meine Tasche gelassen",
    "ich habe im Auto meine Tasche gelassen"
   ],
   "Sag mir Bescheid, wenn du ankommst.": [
    "wenn du ankommst sag mir Bescheid"
   ],
   "Wie hoch ist die Spannung hier?": [
    "wie hoch ist hier die Spannung"
   ],
   "Ich habe kein Multimeter.": [
    "kein Multimeter habe ich"
   ],
   "Die Platine wird sehr heiß.": [
    "sehr heiß wird die Platine"
   ],
   "Dieses Kabel ist zu kurz.": [
    "zu kurz ist dieses Kabel"
   ],
   "Wir brauchen ein anderes Bauteil.": [
    "ein anderes Bauteil brauchen wir"
   ],
   "Das Programm zeigt einen Fehler an.": [
    "einen Fehler zeigt das Programm an"
   ],
   "Jetzt funktioniert alles.": [
    "alles funktioniert jetzt"
   ],
   "Alles ist in Ordnung, danke.": [
    "danke alles ist in Ordnung"
   ],
   "Mein Name ist Azamat.": [
    "Azamat ist mein Name"
   ],
   "Es ist sehr schön, Sie kennenzulernen.": [
    "sehr schön ist es Sie kennenzulernen"
   ],
   "Ich komme aus Kirgisistan.": [
    "aus Kirgisistan komme ich"
   ],
   "Bitte zeigen Sie mir dieses Produkt.": [
    "zeigen Sie mir bitte dieses Produkt",
    "zeigen Sie mir dieses Produkt bitte"
   ],
   "Könnte ich bitte eine Tüte haben?": [
    "könnte ich eine Tüte haben bitte"
   ],
   "Es ist zu teuer.": [
    "zu teuer ist es"
   ],
   "Bitte halten Sie hier an.": [
    "halten Sie bitte hier an",
    "halten Sie hier bitte an"
   ],
   "Gehen Sie geradeaus und biegen Sie dann rechts ab.": [
    "gehen Sie geradeaus und dann biegen Sie rechts ab"
   ],
   "Bitte wiederholen Sie es noch einmal.": [
    "wiederholen Sie es bitte noch einmal",
    "wiederholen Sie es noch einmal bitte"
   ],
   "Ich habe das Thema nicht ganz verstanden.": [
    "das Thema habe ich nicht ganz verstanden"
   ],
   "Bringen Sie mir bitte die Speisekarte.": [
    "bitte bringen Sie mir die Speisekarte",
    "bringen Sie mir die Speisekarte bitte"
   ],
   "Ich nehme einen Tee ohne Zucker.": [
    "einen Tee ohne Zucker nehme ich"
   ],
   "Die Rechnung, bitte.": [
    "bitte die Rechnung"
   ],
   "Es war sehr lecker, danke!": [
    "danke es war sehr lecker",
    "sehr lecker war es danke"
   ],
   "Es kostet fünfhundert Soms.": [
    "fünfhundert Soms kostet es"
   ],
   "Ich bin zwanzig Jahre alt.": [
    "zwanzig Jahre alt bin ich"
   ],
   "Es ist jetzt drei Uhr.": [
    "jetzt ist es drei Uhr",
    "drei Uhr ist es jetzt"
   ],
   "Zwei Flaschen Wasser, bitte.": [
    "bitte zwei Flaschen Wasser"
   ],
   "Meine Nummer ist fünfundvierzig.": [
    "fünfundvierzig ist meine Nummer"
   ],
   "Der Unterricht beginnt um acht Uhr.": [
    "um acht Uhr beginnt der Unterricht"
   ],
   "Wir sehen uns morgen früh.": [
    "morgen früh sehen wir uns"
   ],
   "Ich komme fünf Minuten zu spät.": [
    "fünf Minuten zu spät komme ich"
   ],
   "Ich habe Kopfschmerzen.": [
    "Kopfschmerzen habe ich"
   ],
   "Ich habe Fieber.": [
    "Fieber habe ich"
   ],
   "Ich brauche einen Arzt.": [
    "einen Arzt brauche ich"
   ],
   "Nehmen Sie die Tabletten nach den Mahlzeiten ein.": [
    "nehmen Sie nach den Mahlzeiten die Tabletten ein",
    "nach den Mahlzeiten nehmen Sie die Tabletten ein"
   ],
   "Ich habe Allergien.": [
    "Allergien habe ich"
   ],
   "Wiederholen Sie das bitte.": [
    "bitte wiederholen Sie das"
   ],
   "Ich wohne in einem Studentenwohnheim.": [
    "in einem Studentenwohnheim wohne ich"
   ],
   "Bitte zeigen Sie Ihren Reisepass vor.": [
    "zeigen Sie bitte Ihren Reisepass vor",
    "zeigen Sie Ihren Reisepass bitte vor"
   ],
   "Ist es weit von hier?": [
    "ist es von hier weit"
   ],
   "Ich bin heute niedergeschlagen.": [
    "heute bin ich niedergeschlagen"
   ],
   "Ich mache mir Sorgen.": [
    "Sorgen mache ich mir"
   ],
   "Ich vermisse dich.": [
    "dich vermisse ich"
   ],
   "Ich habe Angst.": [
    "Angst habe ich"
   ],
   "Es ist mir egal.": [
    "mir ist es egal"
   ],
   "Das nervt mich.": [
    "mich nervt das"
   ],
   "Ich bin stolz auf mich.": [
    "stolz bin ich auf mich",
    "auf mich bin ich stolz"
   ],
   "Das habe ich nicht erwartet.": [
    "ich habe das nicht erwartet"
   ],
   "Ich kann mich nicht beruhigen.": [
    "beruhigen kann ich mich nicht"
   ]
  }
 }
};
