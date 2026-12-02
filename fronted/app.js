// 1. ОПРЕДЕЛЕНИЕ ОПОРНОГО ПОНЕДЕЛЬНИКА УЧЕБНОГО ГОДА (НЕДЕЛЯ С 1 СЕНТЯБРЯ)
function getAcademicStartMonday(date = new Date()) {
  const year = date.getFullYear();
  const academicYear = date.getMonth() >= 8 ? year : year - 1;

  const sep1Utc = new Date(Date.UTC(academicYear, 8, 1));
  const dayOfWeek = sep1Utc.getUTCDay(); // 0 = вс, 1 = пн ... 6 = сб
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  sep1Utc.setUTCDate(sep1Utc.getUTCDate() + diffToMonday);
  return sep1Utc;
}

// 2. ОПРЕДЕЛЕНИЕ ЧЕТНОСТИ НЕДЕЛИ ОТ 1 СЕНТЯБРЯ
function getWeekType(date = new Date()) {
  const startMondayUtc = getAcademicStartMonday(date);
  const currentUtc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const msPerWeek = 7 * 24 * 60 * 60 * 1000;

  const weeksPassed = Math.floor((currentUtc - startMondayUtc) / msPerWeek);
  const weekNumber = Math.max(0, weeksPassed) + 1;

  return weekNumber % 2 === 0 ? 'lower' : 'upper';
}

// 3. ОПРЕДЕЛЕНИЕ ДНЯ НЕДЕЛИ (1-6, ВОСКРЕСЕНЬЕ -> NULL)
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

// 5. ПОИСК ТЕКУЩЕГО ИЛИ СЛЕДУЮЩЕГО УРОКА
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
    if (elLabel) elLabel.textContent = '';
    if (elSubject) elSubject.textContent = 'Выходной';
    if (elRoom) elRoom.textContent = '';
    if (elTeacher) elTeacher.textContent = '';
    if (elTime) elTime.textContent = '';
    return;
  }

  const todayLessons = data?.[weekType]?.[dayNumber];

  if (!Array.isArray(todayLessons) || todayLessons.length === 0) {
    if (elLabel) elLabel.textContent = '';
    if (elSubject) elSubject.textContent = 'Нет расписания на сегодня';
    if (elRoom) elRoom.textContent = '';
    if (elTeacher) elTeacher.textContent = '';
    if (elTime) elTime.textContent = '';
    return;
  }

  const result = findCurrentOrNextLesson(todayLessons, now);

  if (result.lesson) {
    const lesson = result.lesson;

    if (elLabel) elLabel.textContent = result.status;
    if (elSubject) elSubject.textContent = lesson.subject ?? '';
    if (elRoom) elRoom.textContent = lesson.room ? 'каб. ' + lesson.room : '';
    if (elTeacher) elTeacher.textContent = lesson.teacher ?? '';
    if (elTime) elTime.textContent = lesson.start && lesson.end ? `${lesson.start} – ${lesson.end}` : '';

    if (lesson.replaced === true && elBadge) {
      elBadge.style.display = 'inline-block';
    }
  } else {
    if (elLabel) elLabel.textContent = 'Статус';
    if (elSubject) elSubject.textContent = result.status;
    if (elRoom) elRoom.textContent = '';
    if (elTeacher) elTeacher.textContent = '';
    if (elTime) elTime.textContent = '';
  }
}

// 7. ЗАГРУЗКА ДАННЫХ
fetch('schedule.json')
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
  })
  .then(data => {
    renderScheduleCard(data);
  })
  .catch(error => {
    console.error('Ошибка загрузки:', error);
    const elSubject = document.getElementById('subject');
    if (elSubject) {
      elSubject.textContent = 'Ошибка данных';
    }
  });

// 8. СВОРАЧИВАНИЕ КАРТОЧКИ
const card = document.getElementById('card');
if (card) {
  card.addEventListener('click', () => {
    card.classList.toggle('collapsed');
  });
}