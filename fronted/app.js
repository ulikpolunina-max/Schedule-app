// 1. ОПРЕДЕЛЕНИЕ ОПОРНОГО ПОНЕДЕЛЬНИКА УЧЕБНОГО ГОДА (НЕДЕЛЯ С 1 СЕНТЯБРЯ)
function getAcademicStartMonday(date = new Date()) {
  const year = date.getFullYear();
  // Если сейчас январь–август, учебный год начался 1 сентября прошлого года
  const academicYear = date.getMonth() >= 8 ? year : year - 1;

  const sep1 = new Date(academicYear, 8, 1); // 1 сентября (месяцы в JS с 0: 8 = сентябрь)
  const sep1Utc = new Date(Date.UTC(sep1.getFullYear(), sep1.getMonth(), sep1.getDate()));
  const dayOfWeek = sep1Utc.getUTCDay(); // 0 = вс, 1 = пн ... 6 = сб
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  sep1Utc.setUTCDate(sep1Utc.getUTCDate() + diffToMonday);
  return sep1Utc;
}

// 2. ФУНКЦИЯ ОПРЕДЕЛЕНИЯ ЧЕТНОСТИ НЕДЕЛИ ОТ 1 СЕНТЯБРЯ
function getWeekType(date = new Date()) {
  const startMondayUtc = getAcademicStartMonday(date);
  const currentUtc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const msPerWeek = 7 * 24 * 60 * 60 * 1000;

  const weeksPassed = Math.floor((currentUtc - startMondayUtc) / msPerWeek);
  const weekNumber = Math.max(0, weeksPassed) + 1;

  // 1-я учебная неделя (с 1 сентября) -> 'upper', 2-я -> 'lower'
  return weekNumber % 2 === 0 ? 'lower' : 'upper';
}

// 3. ФУНКЦИЯ ОПРЕДЕЛЕНИЯ ДНЯ НЕДЕЛИ (1-6, ВЫХОДНОЙ ТОЛЬКО ВОСКРЕСЕНЬЕ)
function getCurrentDayNumber(date = new Date()) {
  const day = date.getDay();
  if (day === 0) return null;
  return day.toString();
}

// 4. ПЕРЕВОД "HH:MM" В МИНУТЫ ОТ НАЧАЛА СУТОК
function timeToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

// 5. ФУНКЦИЯ ПОИСКА НУЖНОГО УРОКА
function findCurrentOrNextLesson(lessons, date = new Date()) {
  const nowMinutes = date.getHours() * 60 + date.getMinutes();

  const currentLesson = lessons.find(
    l => nowMinutes >= timeToMinutes(l.start) && nowMinutes <= timeToMinutes(l.end)
  );
  if (currentLesson) return { lesson: currentLesson, status: 'Идёт сейчас' };

  const nextLesson = lessons.find(l => nowMinutes < timeToMinutes(l.start));
  if (nextLesson) return { lesson: nextLesson, status: 'Следующий урок' };

  return { lesson: null, status: 'Уроки закончились' };
}

// 6. ОТРИСОВКА КАРТОЧКИ
let cachedSchedule = null;
let midnightTimerId = null;

function renderScheduleCard(data) {
  const now = new Date();
  const weekType = getWeekType(now);
  const dayNumber = getCurrentDayNumber(now);

  const elSubject = document.getElementById('subject');
  const elRoom = document.getElementById('room');
  const elTeacher = document.getElementById('teacher');
  const elTime = document.getElementById('time');
  const elLabel = document.getElementById('card-label');
  const elBadge = document.getElementById('replaced-badge');

  if (elBadge) {
    elBadge.style.display = 'none';
  }

  if (!dayNumber) {
    elLabel.textContent = 'Выходной';
    elSubject.textContent = 'Отдыхай!';
    elRoom.textContent = '';
    elTeacher.textContent = '';
    elTime.textContent = '';
    return;
  }

  const todayLessons = data?.[weekType]?.[dayNumber];

  if (!todayLessons || todayLessons.length === 0) {
    elLabel.textContent = 'Статус';
    elSubject.textContent = 'Нет расписания на сегодня';
    elRoom.textContent = '';
    elTeacher.textContent = '';
    elTime.textContent = '';
    return;
  }

  const result = findCurrentOrNextLesson(todayLessons, now);

  if (result.lesson) {
    const lesson = result.lesson;

    elLabel.textContent = result.status;
    elSubject.textContent = lesson.subject;
    elRoom.textContent = 'каб. ' + lesson.room;
    elTeacher.textContent = lesson.teacher;
    elTime.textContent = lesson.start + ' – ' + lesson.end;

    if (lesson.replaced && elBadge) {
      elBadge.style.display = 'inline-block';
    }
  } else {
    elLabel.textContent = 'Статус';
    elSubject.textContent = result.status;
    elRoom.textContent = '';
    elTeacher.textContent = '';
    elTime.textContent = '';
  }
}

function scheduleMidnightRefresh() {
  if (midnightTimerId) {
    clearTimeout(midnightTimerId);
  }
  const now = new Date();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
  const msUntilMidnight = nextMidnight - now;

  midnightTimerId = setTimeout(() => {
    if (cachedSchedule) {
      renderScheduleCard(cachedSchedule);
    }
    scheduleMidnightRefresh();
  }, msUntilMidnight);
}

// 7. ГЛАВНАЯ ЛОГИКА
// Убедитесь, что имя файла совпадает с вашим JSON-файлом (например, 'scheldue.json' или 'schedule.json')
fetch('schedule.json')
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
  })
  .then(data => {
    cachedSchedule = data;
    renderScheduleCard(cachedSchedule);
    scheduleMidnightRefresh();
  })
  .catch(error => {
    console.error('Ошибка загрузки:', error);
    document.getElementById('subject').textContent = 'Ошибка данных';
  });

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && cachedSchedule) {
    renderScheduleCard(cachedSchedule);
    scheduleMidnightRefresh();
  }
});

// 8. СВОРАЧИВАНИЕ КАРТОЧКИ
const card = document.getElementById('card');
card.addEventListener('click', () => {
  card.classList.toggle('collapsed');
});