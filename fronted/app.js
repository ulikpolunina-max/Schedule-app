//логика карточки
// 1. ФУНКЦИЯ ОПРЕДЕЛЕНИЯ ЧЕТНОСТИ НЕДЕЛИ
function getWeekType() {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const days = Math.floor((now - startOfYear) / (24 * 60 * 60 * 1000));
  const weekNumber = Math.ceil((now.getDay() + 1 + days) / 7);
  return (weekNumber % 2 === 0) ? 'lower' : 'upper'; 
}

// 2. ФУНКЦИЯ ОПРЕДЕЛЕНИЯ ДНЯ НЕДЕЛИ (1-5)
function getCurrentDayNumber() {
  const day = new Date().getDay();
  if (day === 0 || day === 6) return null; 
  return day.toString(); 
}

// 3. ФУНКЦИЯ ПОИСКА НУЖНОГО УРОКА
function timeToMinutes(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

function findCurrentOrNextLesson(lessons) {
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  let currentLesson = lessons.find(
    l => nowMinutes >= timeToMinutes(l.start) && nowMinutes <= timeToMinutes(l.end)
  );
  if (currentLesson) return { lesson: currentLesson, status: 'Идёт сейчас' };

  let nextLesson = lessons.find(l => nowMinutes < timeToMinutes(l.start));
  if (nextLesson) return { lesson: nextLesson, status: 'Следующий урок' };

  return { lesson: null, status: 'Уроки закончились' };
}

// 4. ГЛАВНАЯ ЛОГИКА
fetch('schedule.json')
  .then(response => response.json())
  .then(data => {
    const weekType = getWeekType();
    const dayNumber = getCurrentDayNumber();

    const elSubject = document.getElementById('subject');
    const elRoom = document.getElementById('room');
    const elTeacher = document.getElementById('teacher');
    const elTime = document.getElementById('time');
    const elLabel = document.getElementById('card-label');
    const elBadge = document.getElementById('replaced-badge');

    if (!dayNumber) {
      elLabel.textContent = 'Выходной';
      elSubject.textContent = 'Отдыхай!';
      elRoom.textContent = ''; elTeacher.textContent = ''; elTime.textContent = '';
      return; 
    }

    const todayLessons = data[weekType][dayNumber]; 

    if (!todayLessons || todayLessons.length === 0) {
      elLabel.textContent = 'Статус';
      elSubject.textContent = 'Нет расписания на сегодня';
      elRoom.textContent = ''; elTeacher.textContent = ''; elTime.textContent = '';
      return;
    }

    const result = findCurrentOrNextLesson(todayLessons);

    if (result.lesson) {
      const lesson = result.lesson;
      
      elLabel.textContent = result.status;
      elSubject.textContent = lesson.subject;
      elRoom.textContent = 'каб. ' + lesson.room;
      elTeacher.textContent = lesson.teacher;
      elTime.textContent = lesson.start + ' – ' + lesson.end;

      if (lesson.replaced) {
        elBadge.style.display = 'inline-block';
      }
    } else {
      elLabel.textContent = 'Статус';
      elSubject.textContent = result.status;
      elRoom.textContent = ''; elTeacher.textContent = ''; elTime.textContent = '';
    }
  })
  .catch(error => {
    console.error('Ошибка загрузки:', error);
    document.getElementById('subject').textContent = 'Ошибка данных';
  });

// 5. СВОРАЧИВАНИЕ КАРТОЧКИ
const card = document.getElementById('card');
card.addEventListener('click', () => {
  card.classList.toggle('collapsed');
});