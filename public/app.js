const TERMS_KEY = "termsAccepted";
const TERMS_MODAL_ID = "terms-modal";

const isLandingPage = () => window.location.pathname === "/" || window.location.pathname === "/index.html";

const getTermsAccepted = () => localStorage.getItem(TERMS_KEY) === "true";

const enforceTermsGate = () => {
  const accepted = getTermsAccepted();
  if (!accepted && !isLandingPage()) {
    window.location.href = "/";
  }

  if (isLandingPage()) {
    const modal = document.getElementById(TERMS_MODAL_ID);
    if (!modal) return;

    if (accepted) {
      modal.classList.add("hidden");
      document.body.style.overflow = "auto";
      return;
    }

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }
};

const setupTermsModal = () => {
  const modal = document.getElementById(TERMS_MODAL_ID);
  if (!modal) return;

  const scrollBox = modal.querySelector(".terms-box");
  const actions = modal.querySelector(".terms-actions");
  const agreeButton = modal.querySelector(".agree");
  const ageButton = modal.querySelector(".age");

  if (!scrollBox || !actions || !agreeButton || !ageButton) return;

  let agreeClicked = false;
  let ageClicked = false;

  const updateAcceptance = () => {
    if (agreeClicked && ageClicked) {
      localStorage.setItem(TERMS_KEY, "true");
      modal.classList.add("hidden");
      document.body.style.overflow = "auto";
      if (!isLandingPage()) {
        window.location.href = "/";
      }
    }
  };

  scrollBox.addEventListener("scroll", () => {
    const nearBottom = scrollBox.scrollTop + scrollBox.clientHeight >= scrollBox.scrollHeight - 4;
    if (nearBottom) {
      actions.classList.remove("hidden");
    }
  });

  agreeButton.addEventListener("click", () => {
    agreeClicked = true;
    agreeButton.textContent = "Agreed";
    agreeButton.disabled = true;
    updateAcceptance();
  });

  ageButton.addEventListener("click", () => {
    ageClicked = true;
    ageButton.textContent = "Verified";
    ageButton.disabled = true;
    updateAcceptance();
  });
};

const setupSignupPopup = () => {
  const signupButton = document.getElementById("signup-button");
  const popup = document.getElementById("construction-popup");
  if (!signupButton || !popup) return;

  signupButton.addEventListener("click", () => {
    popup.classList.remove("hidden");
    setTimeout(() => popup.classList.add("hidden"), 2400);
  });
};

const setupAdminUploads = () => {
  // Demo-only lock: this is client-side and not secure for real admin protection.
  const unlockButton = document.getElementById("unlock-uploads");
  const codeInput = document.getElementById("admin-code");
  const status = document.getElementById("admin-status");
  const zones = document.querySelectorAll(".upload-zone");

  if (!unlockButton || !codeInput || zones.length === 0) return;

  const toggleZones = (enabled) => {
    zones.forEach((zone) => {
      zone.classList.toggle("disabled", !enabled);
      zone.setAttribute("data-enabled", enabled ? "true" : "false");
    });
  };

  toggleZones(false);

  unlockButton.addEventListener("click", () => {
    if (codeInput.value.trim() === "0000") {
      toggleZones(true);
      status.textContent = "Uploads unlocked. Drag or click to add files.";
      status.style.color = "#2c0f3a";
    } else {
      toggleZones(false);
      status.textContent = "Invalid code. Uploads remain locked.";
      status.style.color = "#b00020";
    }
  });

  const handleFiles = async (files, zoneType) => {
    if (!files || files.length === 0) return;
    const allowedFiles = Array.from(files).filter((file) =>
      zoneType === "image" ? file.type.startsWith("image/") : file.type.startsWith("video/")
    );

    if (allowedFiles.length === 0) {
      status.textContent = `Please upload ${zoneType} files only.`;
      status.style.color = "#b00020";
      return;
    }

    const formData = new FormData();
    allowedFiles.forEach((file) => formData.append("files", file));

    try {
      status.textContent = "Uploading...";
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }
      status.textContent = `Uploaded ${data.uploaded.length} file(s).`;
    } catch (error) {
      status.textContent = error.message;
      status.style.color = "#b00020";
    }
  };

  zones.forEach((zone) => {
    const input = zone.querySelector("input");
    zone.addEventListener("click", () => {
      if (zone.dataset.enabled !== "true") return;
      input?.click();
    });

    zone.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (zone.dataset.enabled !== "true") return;
      zone.classList.add("dragover");
    });

    zone.addEventListener("dragleave", () => {
      zone.classList.remove("dragover");
    });

    zone.addEventListener("drop", (event) => {
      event.preventDefault();
      zone.classList.remove("dragover");
      if (zone.dataset.enabled !== "true") return;
      handleFiles(event.dataTransfer.files, zone.dataset.type || "image");
    });

    input?.addEventListener("change", (event) => {
      if (zone.dataset.enabled !== "true") return;
      handleFiles(event.target.files, zone.dataset.type || "image");
    });
  });
};

const initShared = () => {
  enforceTermsGate();
  setupTermsModal();
  setupSignupPopup();
  setupAdminUploads();
};

document.addEventListener("DOMContentLoaded", initShared);
