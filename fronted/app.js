//логика карточки
fetch('schedule.json')
  .then(response => response.json())
  .then(data => {
    console.log(data);       
    const lesson = data.lessons[0];  
    document.getElementById('subject').textContent = lesson.subject;
    document.getElementById('room').textContent = 'каб. ' + lesson.room;
  })
  .catch(error => {
    console.error('Не удалось загрузить расписание:', error);
    document.getElementById('subject').textContent = 'Нет данных';
  });