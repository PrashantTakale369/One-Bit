// =======================
// Sidebar highlight
// =======================
const sidebarItems = document.querySelectorAll('.sidebar-item');
const sidebarHighlight = document.getElementById('sidebarHighlight');

// function to move highlight
function moveHighlight(activeItem) {
  const rect = activeItem.getBoundingClientRect();
  const offsetTop = activeItem.offsetTop - activeItem.parentElement.offsetTop;
  sidebarHighlight.style.top = offsetTop + "px";
  sidebarHighlight.style.height = rect.height + "px";
}

// initialize on active item
const initialActive = document.querySelector('.sidebar-item.active');
if (initialActive) {
  moveHighlight(initialActive);
}

// click event
sidebarItems.forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    sidebarItems.forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    moveHighlight(item);
  });
});

// =======================
// Dark mode toggle
// =======================
const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
});

// =======================
// Modal + Resource handling
// =======================
const modal = document.getElementById("resourceModal");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");

// Define resource links
const videoLinks = {
  anxiety1: "https://www.youtube.com/embed/ZToicYcHIOU",  // example link
  dep2: "https://www.youtube.com/embed/2OEL4P1Rz04",
  stress1: "https://www.youtube.com/embed/86HUcX8ZtAk",
  focus1: "https://www.youtube.com/embed/5tB3x3X7p-Q"
};
const articleLinks = {
  anxiety2: "https://www.healthline.com/health/panic-attack-vs-anxiety-attack",
  stress2: "https://www.calm.com/blog/exam-stress-tips",
  focus2: "https://www.digitaldetox.com/guide"
};
const guideLinks = {
  dep1: "guides/daily-mood-tracking.pdf",
  sleep2: "guides/sleep-hygiene.pdf",
  mind2: "guides/mindfulness-beginners.pdf"
};
const audioLinks = {
  sleep1: "audio/sleep-story.mp3",
  mind1: "audio/morning-meditation.mp3"
};

// Open resource in modal
function openResource(type, id) {
  modal.classList.add("show");

  if (type === "video" && videoLinks[id]) {
    modalTitle.textContent = "Video Resource";
    modalBody.innerHTML = `
      <iframe width="100%" height="315"
        src="${videoLinks[id]}"
        frameborder="0" allowfullscreen>
      </iframe>`;
  }
  else if (type === "article" && articleLinks[id]) {
    modalTitle.textContent = "Article Resource";
    modalBody.innerHTML = `<a href="${articleLinks[id]}" target="_blank">Read Full Article</a>`;
  }
  else if (type === "guide" && guideLinks[id]) {
    modalTitle.textContent = "Guide Resource";
    modalBody.innerHTML = `<a href="${guideLinks[id]}" target="_blank">Open Guide</a>`;
  }
  else if (type === "audio" && audioLinks[id]) {
    modalTitle.textContent = "Audio Resource";
    modalBody.innerHTML = `
      <audio controls>
        <source src="${audioLinks[id]}" type="audio/mpeg">
        Your browser does not support audio.
      </audio>`;
  } else {
    modalTitle.textContent = "Resource";
    modalBody.innerHTML = `<p>Resource not found.</p>`;
  }
}

// Close modal
function closeModal() {
  modal.classList.remove("show");
  modalBody.innerHTML = ""; // clear content
}
