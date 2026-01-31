const mediaGrid = document.getElementById("media-grid");
const mainHeading = document.getElementById("main-heading");
const mainDescription = document.getElementById("main-description");
const contactButton = document.getElementById("sidebar-contact");
const contactModal = document.getElementById("contact-modal");
const contactForm = document.getElementById("contact-form");
const descriptionInput = document.getElementById("contact-description");
const wordCount = document.getElementById("word-count");
const contactStatus = document.getElementById("contact-status");

const renderMedia = (items) => {
  mediaGrid.innerHTML = "";
  if (!items.length) {
    mediaGrid.innerHTML = "<p>No uploads yet. Add media on the landing page.</p>";
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "media-card";
    if (item.type === "video") {
      const video = document.createElement("video");
      video.controls = true;
      video.src = item.url;
      card.appendChild(video);
    } else {
      const image = document.createElement("img");
      image.src = item.url;
      image.alt = "Uploaded media";
      card.appendChild(image);
    }
    mediaGrid.appendChild(card);
  });
};

const loadMedia = async () => {
  try {
    const response = await fetch("/api/media");
    const data = await response.json();
    renderMedia(data);
  } catch (error) {
    mediaGrid.innerHTML = "<p>Unable to load media right now.</p>";
  }
};

const setMainContent = (title, description, showGrid) => {
  mainHeading.textContent = title;
  mainDescription.textContent = description;
  mediaGrid.style.display = showGrid ? "grid" : "none";
};

const setupSidebar = () => {
  document.getElementById("sidebar-home").addEventListener("click", () => {
    setMainContent("Your Media Feed", "Fresh uploads from the community.", true);
    loadMedia();
  });

  document.getElementById("sidebar-account").addEventListener("click", () => {
    setMainContent("Account", "Manage your membership, payouts, and profile preferences here.", false);
  });

  document.getElementById("sidebar-support").addEventListener("click", () => {
    setMainContent("Support", "Need help? Review FAQs or reach out for personalized support.", false);
  });
};

const updateWordCount = () => {
  const words = descriptionInput.value.trim().split(/\s+/).filter(Boolean);
  const count = words.length;
  wordCount.textContent = `${count}/200 words`;
  if (count > 200) {
    wordCount.style.color = "#b00020";
  } else {
    wordCount.style.color = "#5e3b73";
  }
};

const setupContactModal = () => {
  if (!contactButton || !contactModal) return;

  contactButton.addEventListener("click", () => {
    contactModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  });

  descriptionInput.addEventListener("input", updateWordCount);

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    updateWordCount();

    const words = descriptionInput.value.trim().split(/\s+/).filter(Boolean);
    if (words.length > 200) {
      contactStatus.textContent = "Please keep the description within 200 words.";
      contactStatus.style.color = "#b00020";
      return;
    }

    const formData = new FormData(contactForm);
    const payload = Object.fromEntries(formData.entries());

    try {
      contactStatus.textContent = "Sending...";
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to send message.");
      }
      contactStatus.textContent = "Sent! We will get back to you soon.";
      contactStatus.style.color = "#2c0f3a";
      setTimeout(() => {
        contactModal.classList.add("hidden");
        document.body.style.overflow = "auto";
        contactForm.reset();
        updateWordCount();
      }, 800);
    } catch (error) {
      contactStatus.textContent = error.message;
      contactStatus.style.color = "#b00020";
    }
  });
};

window.addEventListener("DOMContentLoaded", () => {
  loadMedia();
  setupSidebar();
  setupContactModal();
  updateWordCount();
});
