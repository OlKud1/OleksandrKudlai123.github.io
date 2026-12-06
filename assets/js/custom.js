document.addEventListener("DOMContentLoaded", () => {
  setupContactForm();
  setupProgressModule();
});

/* LW11: contact form */
function setupContactForm() {
  const form = document.getElementById("contact-form");
  const result = document.getElementById("form-result");
  const resultList = document.getElementById("form-result-list");
  const resultAverage = document.getElementById("form-result-average");

  if (!form) {
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  const clearButton = document.getElementById("clear-button");

  const labels = {
    firstName: "First name",
    lastName: "Last name",
    email: "Email",
    phone: "Phone number",
    address: "Address",
    ratingDesign: "Website design rating",
    ratingNavigation: "Ease of finding information rating",
    ratingPortfolio: "Projects rating",
  };

  const lettersOnly = /^\p{L}+$/u;
  const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneFormat = /^\+370 6\d{2} \d{5}$/;

  function validateRequired(value) {
    if (value === "") {
      return "This field is required.";
    }
    return "";
  }

  function validateName(value) {
    if (value === "") {
      return "This field is required.";
    }
    if (!lettersOnly.test(value)) {
      return "Use letters only.";
    }
    return "";
  }

  function validateEmail(value) {
    if (value === "") {
      return "This field is required.";
    }
    if (!emailFormat.test(value)) {
      return "Enter a valid email, e.g. name@example.com.";
    }
    return "";
  }

  function validatePhone(value) {
    if (value === "") {
      return "This field is required.";
    }
    if (!phoneFormat.test(value)) {
      return "Enter a full number in the format +370 6xx xxxxx.";
    }
    return "";
  }

  function validateRating(value) {
    if (value === "") {
      return "This field is required.";
    }
    const rating = Number(value);
    if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
      return "Enter a whole number from 1 to 10.";
    }
    return "";
  }

  const validators = {
    firstName: validateName,
    lastName: validateName,
    email: validateEmail,
    phone: validatePhone,
    address: validateRequired,
    ratingDesign: validateRating,
    ratingNavigation: validateRating,
    ratingPortfolio: validateRating,
  };

  const fieldNames = Object.keys(validators);

  function getError(name) {
    const value = form.elements[name].value.trim();
    return validators[name](value);
  }

  function showError(name) {
    const field = form.elements[name];
    const message = getError(name);
    field.classList.toggle("is-invalid", message !== "");
    document.getElementById(field.id + "-error").textContent = message;
  }

  function hideError(name) {
    const field = form.elements[name];
    field.classList.remove("is-invalid");
    document.getElementById(field.id + "-error").textContent = "";
  }

  function isFormValid() {
    return fieldNames.every((name) => getError(name) === "");
  }

  function updateSubmitButton() {
    submitButton.disabled = !isFormValid();
  }

  function formatPhone(value) {
    let digits = value.replace(/\D/g, "");

    if (digits === "") {
      return "";
    }

    if ("370".startsWith(digits)) {
      return "+" + digits;
    }

    if (digits.startsWith("370")) {
      digits = digits.slice(3);
    }

    digits = digits.slice(0, 8);

    let formatted = "+370 " + digits.slice(0, 3);
    if (digits.length > 3) {
      formatted += " " + digits.slice(3);
    }
    return formatted;
  }

  updateSubmitButton();

  form.addEventListener("input", (event) => {
    const field = event.target;

    if (field.name === "phone") {
      field.value = formatPhone(field.value);
    }

    if (field.name in validators) {
      showError(field.name);
    }

    updateSubmitButton();
  });

  form.addEventListener("focusout", (event) => {
    if (event.target.name in validators) {
      showError(event.target.name);
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!isFormValid()) {
      fieldNames.forEach(showError);
      updateSubmitButton();
      return;
    }

    const fields = form.elements;
    const formData = {
      firstName: fields.firstName.value.trim(),
      lastName: fields.lastName.value.trim(),
      email: fields.email.value.trim(),
      phone: fields.phone.value.trim(),
      address: fields.address.value.trim(),
      ratingDesign: Number(fields.ratingDesign.value),
      ratingNavigation: Number(fields.ratingNavigation.value),
      ratingPortfolio: Number(fields.ratingPortfolio.value),
    };

    console.log(formData);

    resultList.innerHTML = "";

    for (const key in formData) {
      const row = document.createElement("p");
      const label = document.createElement("strong");
      label.textContent = labels[key] + ": ";
      row.append(label, String(formData[key]));
      resultList.append(row);
    }

    const average =
      (formData.ratingDesign + formData.ratingNavigation + formData.ratingPortfolio) / 3;

    resultAverage.textContent =
      formData.firstName + " " + formData.lastName + ": " + average.toFixed(1);

    result.hidden = false;
  });

  clearButton.addEventListener("click", () => {
    form.reset();
    fieldNames.forEach(hideError);
    resultList.innerHTML = "";
    resultAverage.textContent = "";
    result.hidden = true;
    updateSubmitButton();
    form.elements.firstName.focus();
  });
}

/* LW12: learning progress module */
function setupProgressModule() {
  const board = document.querySelector(".progress-categories");

  if (!board) {
    return;
  }

  const statuses = ["Planned", "In Progress", "Completed"];

  const skills = [
    { name: "SQL & database design", status: "Planned", xp: 40 },
    { name: "CI/CD fundamentals", status: "Planned", xp: 30 },
    { name: "Spring Boot", status: "In Progress", xp: 70 },
    { name: "REST API development", status: "In Progress", xp: 50 },
    { name: "Docker", status: "In Progress", xp: 40 },
    { name: "Java fundamentals", status: "Completed", xp: 80 },
    { name: "HTML & CSS", status: "Completed", xp: 60 },
    { name: "Git & GitHub", status: "Completed", xp: 50 },
  ];

  const levels = [
    { level: 1, minXp: 0, rank: "Beginner" },
    { level: 2, minXp: 50, rank: "Trainee" },
    { level: 3, minXp: 150, rank: "Specialist" },
    { level: 4, minXp: 300, rank: "Professional" },
  ];

  const storageKey = "skillStatuses";

  function saveSkillStatuses() {
    const savedStatuses = {};
    for (const skill of skills) {
      savedStatuses[skill.name] = skill.status;
    }
    localStorage.setItem(storageKey, JSON.stringify(savedStatuses));
  }

  function loadSkillStatuses() {
    const savedText = localStorage.getItem(storageKey);

    if (savedText === null) {
      return;
    }

    let savedStatuses;
    try {
      savedStatuses = JSON.parse(savedText);
    } catch (error) {
      localStorage.removeItem(storageKey);
      return;
    }

    for (const skill of skills) {
      const savedStatus = savedStatuses[skill.name];
      if (statuses.includes(savedStatus)) {
        skill.status = savedStatus;
      }
    }
  }

  function getList(status) {
    return board.querySelector(`.skill-xp-list[data-status="${status}"]`);
  }

  function sumXp(skillList) {
    return skillList.reduce((total, skill) => total + skill.xp, 0);
  }

  function createSkillCard(skill) {
    const card = document.createElement("li");

    const name = document.createElement("span");
    name.className = "skill-name";
    name.textContent = skill.name;

    const xp = document.createElement("strong");
    xp.textContent = skill.xp + " XP";

    const select = document.createElement("select");
    select.className = "status-select";
    select.setAttribute("aria-label", "Status of " + skill.name);

    for (const status of statuses) {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      option.selected = status === skill.status;
      select.append(option);
    }

    select.addEventListener("change", () => {
      skill.status = select.value;
      getList(skill.status).append(card);
      select.focus();
      saveSkillStatuses();
      updateProgress();
    });

    card.append(name, xp, select);
    return card;
  }

  function getLevel(totalXp) {
    let current = levels[0];
    for (const level of levels) {
      if (totalXp >= level.minXp) {
        current = level;
      }
    }
    return current;
  }

  function getNextLevel(totalXp) {
    return levels.find((level) => level.minXp > totalXp);
  }

  function renderSkillCards() {
    for (const status of statuses) {
      getList(status).innerHTML = "";
    }
    for (const skill of skills) {
      getList(skill.status).append(createSkillCard(skill));
    }
  }

  function updateCategories() {
    for (const status of statuses) {
      const inCategory = skills.filter((skill) => skill.status === status);
      const column = getList(status).closest(".progress-category");
      const word = inCategory.length === 1 ? " skill" : " skills";

      column.querySelector(".category-count").textContent = inCategory.length + word;
      column.querySelector(".category-xp").textContent = sumXp(inCategory) + " XP";
    }
  }

  function updateLevelAndRank(totalXp) {
    const current = getLevel(totalXp);
    const next = getNextLevel(totalXp);
    const description = document.getElementById("level-description");

    document.getElementById("total-xp").textContent = totalXp;
    document.getElementById("level-text").textContent = "Level " + current.level;
    document.getElementById("rank-text").textContent = current.rank;

    if (next) {
      description.textContent =
        "Level " + current.level + " covers " + current.minXp + "–" + (next.minXp - 1) +
        " earned XP. Earn " + (next.minXp - totalXp) + " more XP to reach Level " + next.level + ".";
    } else {
      description.textContent =
        "Level " + current.level + " starts at " + current.minXp + " XP. This is the highest level.";
    }
  }

  function updateProgressBar(totalXp) {
    const current = getLevel(totalXp);
    const next = getNextLevel(totalXp);
    const track = document.getElementById("xp-track");
    const fill = document.getElementById("xp-fill");
    const nextText = document.getElementById("xp-next-level");

    if (!next) {
      fill.style.width = "100%";
      track.setAttribute("aria-valuemin", current.minXp);
      track.setAttribute("aria-valuemax", totalXp);
      track.setAttribute("aria-valuenow", totalXp);
      nextText.textContent = "Highest level reached";
      return;
    }

    const earnedInLevel = totalXp - current.minXp;
    const levelSize = next.minXp - current.minXp;
    const percent = (earnedInLevel / levelSize) * 100;

    fill.style.width = percent + "%";
    track.setAttribute("aria-valuemin", current.minXp);
    track.setAttribute("aria-valuemax", next.minXp);
    track.setAttribute("aria-valuenow", totalXp);
    nextText.textContent =
      earnedInLevel + " / " + levelSize + " XP in Level " + current.level +
      " · " + (next.minXp - totalXp) + " XP to Level " + next.level;
  }

  function updateStatistics() {
    const completedCount = skills.filter((skill) => skill.status === "Completed").length;
    const percent = Math.round((completedCount / skills.length) * 1000) / 10;

    document.getElementById("stat-total").textContent = skills.length;
    document.getElementById("stat-completed").textContent = completedCount;
    document.getElementById("stat-percent").textContent = percent + "%";
  }

  function updateProgress() {
    const completedSkills = skills.filter((skill) => skill.status === "Completed");
    const totalXp = sumXp(completedSkills);

    updateCategories();
    updateLevelAndRank(totalXp);
    updateProgressBar(totalXp);
    updateStatistics();
  }

  loadSkillStatuses();
  renderSkillCards();
  updateProgress();
}
