(() => {
  "use strict";

  const apiBase = document.querySelector('meta[name="api-base"]')?.content.trim().replace(/\/+$/, "");
  const form = document.getElementById("assessment-form");
  const steps = Array.from(document.querySelectorAll(".wizard-step"));
  const progress = document.getElementById("progressbar");
  const progressFill = document.getElementById("progress-fill");
  const stepLabel = document.getElementById("step-label");
  const progressPercent = document.getElementById("progress-percent");
  const previousButton = document.getElementById("previous-step");
  const nextButton = document.getElementById("next-step");
  const submitButton = document.getElementById("submit-assessment");
  const wizardError = document.getElementById("wizard-error");
  const results = document.getElementById("results");
  const topCountries = new Set([
    "Other", "India", "USA", "Canada", "Australia", "UK",
    "Germany", "Mexico", "Turkey", "France",
  ]);
  const fieldLabels = {
    age: "Age",
    gender: "Gender",
    country: "Country",
    grouped_country: "Country group",
    academic_level: "Academic level",
    most_used_platform: "Most-used platform",
    purpose_of_use: "Primary purpose",
    avg_daily_usage_hours: "Daily usage",
    daily_unlocks: "Daily unlocks",
    study_hours: "Study hours",
    physical_activity_hours: "Physical activity",
    sleep_hours_per_night: "Sleep",
    stress_level: "Stress level",
  };
  let currentStep = 0;
  let isSubmitting = false;

  document.documentElement.classList.add("js");
  document.getElementById("current-year").textContent = String(new Date().getFullYear());

  const menuToggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("primary-nav");
  const header = document.querySelector(".site-header");

  function closeMenu() {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    nav.classList.remove("open");
    document.body.classList.remove("menu-open");
  }

  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    menuToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
    nav.classList.toggle("open", !expanded);
    document.body.classList.toggle("menu-open", !expanded);
  });
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  function setHeaderState() {
    header.classList.toggle("scrolled", window.scrollY > 12);
  }
  setHeaderState();
  window.addEventListener("scroll", setHeaderState, { passive: true });

  const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 })
    : null;
  document.querySelectorAll(".reveal").forEach((item) => {
    if (revealObserver) revealObserver.observe(item);
    else item.classList.add("is-visible");
  });

  const sectionObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeId = `#${entry.target.id}`;
        nav.querySelectorAll('a[href^="#"]').forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === activeId);
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px" })
    : null;
  if (sectionObserver) {
    document.querySelectorAll("main section[id], header[id], footer[id]").forEach((section) => sectionObserver.observe(section));
  }

  function groupedCountry(country) {
    return topCountries.has(country) ? country : "Other";
  }

  const countryInput = document.getElementById("country");
  const countryGroup = document.getElementById("grouped-country");
  function updateCountryGroup() {
    countryGroup.textContent = groupedCountry(countryInput.value.trim());
  }
  countryInput.addEventListener("input", updateCountryGroup);

  const stressInput = document.getElementById("stress_level");
  const stressError = document.getElementById("stress-error");
  const stressButtons = Array.from(document.querySelectorAll(".choice-button"));
  stressButtons.forEach((button) => {
    button.addEventListener("click", () => {
      stressInput.value = button.dataset.value;
      stressButtons.forEach((choice) => choice.setAttribute("aria-pressed", String(choice === button)));
      stressError.textContent = "";
      wizardError.hidden = true;
    });
  });

  function showStep(index, { focus = false } = {}) {
    currentStep = Math.max(0, Math.min(steps.length - 1, index));
    steps.forEach((step, stepIndex) => {
      step.hidden = stepIndex !== currentStep;
    });
    const stepNumber = currentStep + 1;
    const percentage = Math.round((stepNumber / steps.length) * 100);
    stepLabel.textContent = `Step ${stepNumber} of ${steps.length}`;
    progressPercent.textContent = `${percentage}%`;
    progressFill.style.width = `${percentage}%`;
    progress.setAttribute("aria-valuenow", String(stepNumber));
    document.querySelectorAll(".step-dots span").forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex < stepNumber);
    });
    previousButton.hidden = currentStep === 0;
    nextButton.hidden = currentStep === steps.length - 1;
    submitButton.hidden = currentStep !== steps.length - 1;
    wizardError.hidden = true;
    if (focus) {
      const legend = steps[currentStep].querySelector(".step-title");
      legend.setAttribute("tabindex", "-1");
      legend.focus({ preventScroll: true });
    }
  }

  function visibleStepIsValid() {
    const controls = Array.from(steps[currentStep].querySelectorAll("input, select"))
      .filter((input) => input.type !== "hidden" && !input.disabled);
    const invalid = controls.find((input) => !input.checkValidity());
    if (invalid) {
      invalid.reportValidity();
      return false;
    }
    if (currentStep === 2 && !stressInput.value) {
      stressError.textContent = "Choose a stress level to continue.";
      stressButtons[0].focus();
      return false;
    }
    return true;
  }

  function collectPayload() {
    const data = new FormData(form);
    return {
      age: Number(data.get("age")),
      gender: data.get("gender"),
      country: String(data.get("country") || "").trim(),
      academic_level: data.get("academic_level"),
      most_used_platform: data.get("most_used_platform"),
      purpose_of_use: data.get("purpose_of_use"),
      avg_daily_usage_hours: Number(data.get("avg_daily_usage_hours")),
      daily_unlocks: Number(data.get("daily_unlocks")),
      study_hours: Number(data.get("study_hours")),
      physical_activity_hours: Number(data.get("physical_activity_hours")),
      sleep_hours_per_night: Number(data.get("sleep_hours_per_night")),
      stress_level: data.get("stress_level"),
    };
  }

  function readableValue(key, value) {
    if (key === "avg_daily_usage_hours" || key === "study_hours" ||
        key === "physical_activity_hours" || key === "sleep_hours_per_night") {
      return `${value} hours`;
    }
    return String(value);
  }

  function appendSummary(container, payload) {
    container.replaceChildren();
    Object.entries(payload).forEach(([key, value]) => {
      const item = document.createElement("div");
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = fieldLabels[key] || key;
      description.textContent = readableValue(key, value);
      item.append(term, description);
      container.append(item);
    });
    const countryItem = document.createElement("div");
    const countryTerm = document.createElement("dt");
    const countryDescription = document.createElement("dd");
    countryTerm.textContent = fieldLabels.grouped_country;
    countryDescription.textContent = groupedCountry(payload.country);
    countryItem.append(countryTerm, countryDescription);
    container.append(countryItem);
  }

  function renderReview(payload) {
    const reviewPayload = { ...payload };
    delete reviewPayload.country;
    appendSummary(document.getElementById("review-summary"), reviewPayload);
    const summary = document.getElementById("review-summary");
    const countryItem = document.createElement("div");
    const countryTerm = document.createElement("dt");
    const countryDescription = document.createElement("dd");
    countryTerm.textContent = "Country";
    countryDescription.textContent = payload.country;
    countryItem.append(countryTerm, countryDescription);
    summary.insertBefore(countryItem, summary.children[3] || null);
  }

  function showValidationError(detail) {
    const firstError = Array.isArray(detail) ? detail[0] : null;
    const field = firstError?.loc?.at(-1);
    const stepByField = {
      age: 0, gender: 0, country: 0, academic_level: 1,
      most_used_platform: 1, purpose_of_use: 1, avg_daily_usage_hours: 1,
      daily_unlocks: 1, study_hours: 2, physical_activity_hours: 2,
      sleep_hours_per_night: 2, stress_level: 2,
    };
    if (field in stepByField) {
      showStep(stepByField[field]);
      const input = document.getElementById(field);
      const message = firstError?.msg || "Please check this value.";
      if (field === "stress_level") stressError.textContent = message;
      else if (input) {
        input.setCustomValidity(message);
        input.reportValidity();
        input.addEventListener("input", () => input.setCustomValidity(""), { once: true });
      }
    }
    wizardError.textContent = "Some responses were not accepted. Review the highlighted field and try again.";
    wizardError.hidden = false;
  }

  nextButton.addEventListener("click", () => {
    if (!visibleStepIsValid()) return;
    if (currentStep === 2) renderReview(collectPayload());
    showStep(currentStep + 1, { focus: true });
  });

  previousButton.addEventListener("click", () => showStep(currentStep - 1, { focus: true }));

  function setSubmitting(submitting) {
    isSubmitting = submitting;
    submitButton.disabled = submitting;
    submitButton.classList.toggle("loading", submitting);
    submitButton.querySelector(".submit-label").textContent = submitting ? "Calculating estimate" : "Get my estimate";
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmitting || !visibleStepIsValid()) return;
    wizardError.hidden = true;
    const payload = collectPayload();
    setSubmitting(true);

    try {
      const response = await fetch(`${apiBase}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await response.json().catch(() => null);
      if (response.status === 422) {
        showValidationError(body?.detail);
        return;
      }
      if (!response.ok) {
        throw new Error(typeof body?.detail === "string" ? body.detail : `The prediction service returned status ${response.status}.`);
      }
      const prediction = body?.predicted_mental_health_score;
      if (typeof prediction !== "number" || !Number.isFinite(prediction)) {
        throw new Error("The prediction service returned an unexpected response. Please try again.");
      }

      document.getElementById("prediction-value").textContent = prediction.toFixed(2);
      appendSummary(document.getElementById("result-summary"), payload);
      results.hidden = false;
      document.querySelector(".assessment-card").hidden = true;
      results.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (error) {
      wizardError.textContent = error instanceof TypeError
        ? `Unable to reach the prediction API at ${apiBase}. Confirm that the backend is running and try again.`
        : error.message;
      wizardError.hidden = false;
    } finally {
      setSubmitting(false);
    }
  });

  document.getElementById("retake-assessment").addEventListener("click", () => {
    results.hidden = true;
    document.querySelector(".assessment-card").hidden = false;
    form.reset();
    stressButtons.forEach((button) => button.setAttribute("aria-pressed", "false"));
    stressError.textContent = "";
    updateCountryGroup();
    showStep(0);
    document.getElementById("assessment").scrollIntoView({ behavior: "smooth" });
  });

  form.addEventListener("input", (event) => {
    if (event.target instanceof HTMLInputElement) event.target.setCustomValidity("");
    wizardError.hidden = true;
  });
  form.addEventListener("change", () => {
    wizardError.hidden = true;
  });

  showStep(0);
})();
