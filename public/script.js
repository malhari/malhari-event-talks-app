document.addEventListener('DOMContentLoaded', () => {
  let allTalks = [];

  const fetchTalks = async () => {
    try {
      const response = await fetch('/api/talks');
      allTalks = await response.json();
      generateSchedule(allTalks);
    } catch (error) {
      console.error('Error fetching talks:', error);
      // Fallback for serverless mode: try to get talks from embedded data
      if (window.EMBEDDED_TALKS) {
        allTalks = window.EMBEDDED_TALKS;
        generateSchedule(allTalks);
      }
    }
  };

  const generateSchedule = (talksToDisplay) => {
    const scheduleDiv = document.getElementById('schedule');
    scheduleDiv.innerHTML = '';
    let currentTime = new Date();
    currentTime.setHours(10, 0, 0, 0); // Event starts at 10:00 AM

    const addTime = (date, minutes) => new Date(date.getTime() + minutes * 60000);

    let talkCounter = 0;
    for (let i = 0; i < talksToDisplay.length; i++) {
      const talk = talksToDisplay[i];

      // Add lunch break after 3rd talk
      if (talkCounter === 3) {
        const lunchStartTime = currentTime;
        const lunchEndTime = addTime(lunchStartTime, 60);
        scheduleDiv.innerHTML += `
          <div class="break-card">
            <h2>Lunch Break</h2>
            <span class="time">${lunchStartTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${lunchEndTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        `;
        currentTime = lunchEndTime;
      }

      const talkStartTime = currentTime;
      const talkEndTime = addTime(talkStartTime, talk.duration);

      // Check if talk matches search criteria
      const searchInput = document.getElementById('searchInput').value.toLowerCase();
      const categories = talk.category.map(cat => cat.toLowerCase());
      const matchesSearch = categories.some(cat => cat.includes(searchInput));

      if (matchesSearch || searchInput === '') {
        scheduleDiv.innerHTML += `
          <div class="talk-card">
            <span class="time">${talkStartTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${talkEndTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            <h2>${talk.title}</h2>
            <h3>${talk.speakers.join(' & ')}</h3>
            <p>${talk.description}</p>
            <p class="category">Category: ${talk.category.join(', ')}</p>
          </div>
        `;
      }
      currentTime = talkEndTime;
      talkCounter++;

      // Add transition time if not the last talk
      if (i < talksToDisplay.length - 1) {
        currentTime = addTime(currentTime, 10); // 10 minute transition
      }
    }
  };

  document.getElementById('searchInput').addEventListener('keyup', () => {
    generateSchedule(allTalks);
  });

  fetchTalks();
});
