document.addEventListener("DOMContentLoaded", function () {
  /* ═══════════════════════════════════════════
   CONFIG (injected by PHP via wp_localize_script)
  ═══════════════════════════════════════════ */
  const WW = window.wwBooking || {
    restUrl: '/wp-json/workwise/v1',
    nonce: '',
    currency: 'HKD',
    spaceSkuMap: {
      'Coworking Zone': 'ww-coworking',
      'Coworking zones': 'ww-coworking',
      'Private Office': 'ww-private-office',
      'Meeting Room': 'ww-meeting-room',
    },
  };
  document
    .querySelectorAll(".booking-step-next-btn")
    .forEach(function (booking_step) {
      booking_step.addEventListener("click", function () {
        const step = booking_step.getAttribute("data-step");
        const next_step = Number(step) + 1;
        document
          .querySelectorAll(".booking-steps button.active")
          .forEach(function (active_step) {
            active_step.classList.remove("active");
          });
        document
          .querySelectorAll(".booking-steps button.selected")
          .forEach(function (active_step) {
            active_step.classList.remove("selected");
          });
        const current_progress = document.querySelector(
          '.booking-steps button[data-step="' + next_step + '"]',
        );
        if (current_progress) {
          current_progress.classList.add("active");
        }
        document
          .querySelectorAll(".booking-step-content.active")
          .forEach(function (active_step) {
            active_step.classList.remove("active");
          });
        const current_step_content = document.querySelector(
          '.booking-step-content[data-step="' + next_step + '"]',
        );
        if (current_step_content) {
          current_step_content.classList.add("active");
        }
        for (var i = 1; i <= step; i++) {
          const prev_progress_btn = document
            .querySelector(".booking-steps>div:nth-child(" + i + ")")
            .querySelector("button");
          if (prev_progress_btn.classList.contains("active")) {
            prev_progress_btn?.classList?.remove("selected");
          } else {
            prev_progress_btn?.classList?.add("selected");
          }
        }
      });
    });
  document
    .querySelectorAll(".booking-step-prev-btn")
    .forEach(function (booking_step) {
      booking_step.addEventListener("click", function () {
        const step = Number(booking_step.getAttribute("data-step"));
        const next_step = step - 1;
        if (step === 1) return;
        document
          .querySelectorAll(".booking-steps button.active")
          .forEach((btn) => btn.classList.remove("active"));

        document
          .querySelectorAll(".booking-steps button.selected")
          .forEach((btn) => btn.classList.remove("selected"));

        const current_progress = document.querySelector(
          `.booking-steps button[data-step="${next_step}"]`,
        );
        if (current_progress) {
          current_progress.classList.add("active");
        }

        document
          .querySelectorAll(".booking-step-content.active")
          .forEach((el) => el.classList.remove("active"));

        const current_step_content = document.querySelector(
          `.booking-step-content[data-step="${next_step}"]`,
        );
        if (current_step_content) {
          current_step_content.classList.add("active");
        }

        for (let i = next_step; i >= 1; i--) {
          const stepEl = document.querySelector(
            `.booking-steps > div:nth-child(${i}) button`,
          );

          if (!stepEl) continue;

          if (stepEl.classList.contains("active")) {
            stepEl.classList.remove("selected");
          } else {
            stepEl.classList.add("selected");
          }
        }
      });
    });
  const calendar_prev_button = document.querySelector(
    ".calendar-buttons .prev-button",
  );
  const calendar_next_button = document.querySelector(
    ".calendar-buttons .next-button",
  );
  if (calendar_prev_button) {
    calendar_prev_button.addEventListener("click", function () {
      changeMonth(-1);
    });
  }
  if (calendar_next_button) {
    calendar_next_button.addEventListener("click", function () {
      changeMonth(1);
    });
  }
  document
    .querySelectorAll(".duration-list button")
    .forEach(function (duration) {
      duration.addEventListener("click", function () {
        const duration_type = duration.getAttribute("data-duration");
        if (duration_type) {
          setDuration(duration_type);
        }
      });
    });
  /* ═══════════════════════════════════════════
   STATE
  ═══════════════════════════════════════════ */
  const S = {
    space: null,
    spaceSku: null,
    loc: null,
    locSlug: null,
    dates: [],
    duration: null,
    hourStart: null,
    hourEnd: null,
    hoverIdx: null,
    allLocations: [],
  };

  /* ═══════════════════════════════════════════
   LOCATIONS — load from DOM (pre-rendered)
  ═══════════════════════════════════════════ */
  function initLocations() {
    const container = document.querySelector('.loc-pills');
    if (!container) return;
    
    const radios = container.querySelectorAll('input[type="radio"]');
    if (radios.length === 0) return;

    S.allLocations = [];
    
    radios.forEach((radio, idx) => {
      const name = radio.value;
      const slug = radio.dataset.slug;
      const spacesJson = radio.dataset.spaces || '[]';
      let availableSpaces = [];
      try {
        availableSpaces = JSON.parse(spacesJson);
      } catch (e) {}

      S.allLocations.push({
        name: name,
        slug: slug,
        available_spaces: availableSpaces,
        spaces_count: availableSpaces.length
      });

      // Auto-select first location if it's checked (it should be set by PHP)
      if (radio.checked) {
        S.loc = name;
        S.locSlug = slug;
        updateAvailText(name, availableSpaces.length);
        updateSummaryLoc(name);
      }

      // Attach change listeners
      radio.addEventListener('change', function() {
        S.loc = name;
        S.locSlug = slug;
        updateAvailText(name, availableSpaces.length);
        updateSummaryLoc(name);
        checkStep1();
      });
    });

    updateLocationAvailability();
  }

  function updateAvailText(locName, count) {
    const el = document.getElementById('availText');
    if (el) {
    const shortLocName = locName.split(',');
    let template = my_script_vars.status_message;

    // Replace the placeholders with your live data
    template = template
        .replace('%1$s', count)                       // e.g., "3"
        .replace('%2$s', WW.i18n.spaces_available)    // e.g., "spaces available"
        .replace('%3$s', shortLocName)   

    el.innerHTML = `${template} ${WW.i18n.updated_just_now}`;
}

    //if (el) el.innerHTML = `<strong>${count} ${WW.i18n.spaces_available} ${locName.split(',')[0]}.</strong> ${WW.i18n.updated_just_now}`;
  }

  function updateSummaryLoc(locName) {
    setSumVal('sumLoc', 'sumRowLoc', locName, false);
    make_next_button_active(1);
  }

  let calYear = new Date().getFullYear();
  let calMonth = new Date().getMonth();
  let currentStep = 1;
  let maxVisitedStep = 1;

  const MONTH_NAMES = wpmlCalendarData.monthNames;

  const HOURS = wpmlCalendarTimeData.hours;
  const UNAVAIL = new Set([]); // 7AM, 8AM demo unavailable

  // Prices are read dynamically from data-price on each radio input
  // RATES is kept as a fallback map for resilience
  const RATES = {};
  document.querySelectorAll('input[name="space-type"]').forEach(function(r) {
    const val = r.value;
    const price = parseFloat(r.dataset.price);
    if (val && !isNaN(price)) RATES[val] = price;
  });

  /* ═══════════════════════════════════════════
   STEP NAVIGATION
═══════════════════════════════════════════ */
  function goToStep(n) {
    document
      .querySelectorAll(".step-section")
      .forEach((s) => s.classList.remove("active"));
    document.getElementById("step" + n).classList.add("active");
    currentStep = n;
    maxVisitedStep = Math.max(maxVisitedStep, n);
    updateProgress(n);
    // Show confirm button only when on step 3
    document.getElementById("sumConfirmWrap").style.display =
      n === 3 ? "block" : "none";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clickProgressStep(n) {
    if (n <= maxVisitedStep) goToStep(n);
  }

  function updateProgress(n) {
    for (let i = 1; i <= 3; i++) {
      document.getElementById("ps" + i).className =
        "prog-step" + (i < n ? " done" : i === n ? " active" : "");
    }
    for (let i = 1; i <= 2; i++) {
      document.getElementById("pl" + i).className =
        "prog-line" + (i < n ? " done" : "");
    }
  }

  /* ═══════════════════════════════════════════
   SUMMARY FLASH
═══════════════════════════════════════════ */
  function flashRow(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("flash-row");
    void el.offsetWidth;
    el.classList.add("flash-row");
    setTimeout(() => el.classList.remove("flash-row"), 800);
  }
  function setSumVal(elId, rowId, text, empty) {
    const el = document.getElementById(elId);
    if (!el) return;
    if(elId==="sumDur"){
      const duration_text_content=document.querySelector('.duration-list button[data-duration="'+text+'"]')?.getAttribute('data-text');
      el.textContent = duration_text_content;
    }
    else{
      el.textContent = text;
    }
    // Toggle opacity only — preserve all other classes (text-right, pb-4, etc.)
    if (empty) {
      el.classList.add('opacity-60');
    } else {
      el.classList.remove('opacity-60');
    }
    if (!empty) flashRow(rowId);
  }

  /* ═══════════════════════════════════════════
   PRICING
═══════════════════════════════════════════ */
  function calcTotal() {
    if (!S.space || !S.duration) return "—";
    const rate = RATES[S.space] || 0;
    if (S.duration === "Hourly") {
      if (S.hourStart === null || S.hourEnd === null) return "—";
      const hrs = S.hourEnd - S.hourStart;
      const days = Math.max(1, S.dates.length);
      return WW.currency + " " + (rate * hrs * days).toLocaleString();
    }
    if (S.duration === "Full Day") {
      const days = Math.max(1, S.dates.length);
      return WW.currency + " " + (rate * 8 * days).toLocaleString();
    }
    if (S.duration === "Weekly")
      return WW.currency + " " + (rate * 8 * 5).toLocaleString() + workwiseVars.wk;
    if (S.duration === "Monthly")
      return WW.currency + " " + (rate * 8 * 22).toLocaleString() + workwiseVars.mo;
    return "—";
  }
  function refreshTotal() {
    if (document.getElementById("sumTotal"))
      document.getElementById("sumTotal").textContent = calcTotal();
  }

  /* ═══════════════════════════════════════════
   STEP 1
═══════════════════════════════════════════ */
  function selectSpace(name, _, cardKey) {
    S.space = name;
    S.spaceSku = WW.spaceSkuMap[name] || '';
    // Read price directly from the checked radio's data-price attribute
    const radio = document.querySelector(`input[name="space-type"][value="${name}"]`);
    if (radio && radio.dataset.price) {
      RATES[name] = parseFloat(radio.dataset.price) || 0;
    }
    setSumVal('sumSpace', 'sumRowSpace', name, false);
    refreshTotal();
    checkStep1();
    updateLocationAvailability();
  }

  function updateLocationAvailability() {
    if (!S.spaceSku || !S.allLocations || S.allLocations.length === 0) return;

    let validLocationSelected = false;

    // Loop through all rendered location inputs
    document.querySelectorAll('.loc-pills input[type="radio"]').forEach(radio => {
      const locSlug = radio.dataset.slug;
      const locData = S.allLocations.find(l => l.slug === locSlug);
      const label = radio.nextElementSibling;
      
      // Assume available if available_spaces is missing, otherwise check if spaceSku is in array
      const isAvailable = !locData.available_spaces || locData.available_spaces.includes(S.spaceSku);

      if (isAvailable) {
        // Location is available for this space
        radio.disabled = false;
        label.classList.remove('opacity-40', 'pointer-events-none');
        if (radio.checked) {
          validLocationSelected = true;
        }
      } else {
        // Location is NOT available for this space
        radio.disabled = true;
        label.classList.add('opacity-40', 'pointer-events-none');
        if (radio.checked) {
          radio.checked = false; // Deselect if it was selected but now invalid
        }
      }
    });

    // If currently selected location is no longer valid, auto-select the first valid one
    if (!validLocationSelected) {
      const firstValidRadio = document.querySelector('.loc-pills input[type="radio"]:not(:disabled)');
      if (firstValidRadio) {
        firstValidRadio.checked = true;
        // Trigger change so S.loc updates
        firstValidRadio.dispatchEvent(new Event('change'));
      } else {
        // No valid locations at all
        S.loc = null;
        S.locSlug = null;
        setSumVal('sumLoc', 'sumRowLoc', 'Not selected', true);
        checkStep1();
      }
    }
  }

  function checkStep1() {
    document
      .getElementById("next1")?.classList.toggle("ready", !!(S.space && S.loc));
    make_next_button_active(1);
  }

  /* ═══════════════════════════════════════════
   CALENDAR
═══════════════════════════════════════════ */
  function renderCalendar() {
    const body = document.getElementById("calBody");
    if (body) {
      body.innerHTML = "";
      const month_text=document.getElementById("calMonthLabel");
      if (month_text){
        const month_name=MONTH_NAMES[calMonth] + " " + calYear;
        setTimeout(()=>{
          month_text.textContent = month_name;
        },10);
      }

      const first = new Date(calYear, calMonth, 1);
      const lastDay = new Date(calYear, calMonth + 1, 0).getDate();
      const startDow = first.getDay();
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selSet = new Set(S.dates);

      // For weekly mode: identify start/end of selected week
      let wkStartStr = null,
        wkEndStr = null;
      if (S.duration === "Weekly" && S.dates.length > 0) {
        const sorted = [...S.dates].sort();
        wkStartStr = sorted[0];
        wkEndStr = sorted[sorted.length - 1];
      }

      for (let row = 0; row < 6; row++) {
        const rowDates = [];
        let hasThis = false;
        for (let col = 0; col < 7; col++) {
          const dayNum = row * 7 + col - startDow + 1;
          const d = new Date(calYear, calMonth, dayNum);
          rowDates.push(d);
          if (dayNum >= 1 && dayNum <= lastDay) hasThis = true;
        }
        if (!hasThis) break;

        const tr = document.createElement("tr");

        // Week selector icon cell
        const wkTd = document.createElement("td");
        wkTd.className = "wk-sel-td";
        wkTd.title = "Select entire week";
        wkTd.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M19 4H17V3C17 2.73478 16.8946 2.48043 16.7071 2.29289C16.5196 2.10536 16.2652 2 16 2C15.7348 2 15.4804 2.10536 15.2929 2.29289C15.1054 2.48043 15 2.73478 15 3V4H9V3C9 2.73478 8.89464 2.48043 8.70711 2.29289C8.51957 2.10536 8.26522 2 8 2C7.73478 2 7.48043 2.10536 7.29289 2.29289C7.10536 2.48043 7 2.73478 7 3V4H5C4.20435 4 3.44129 4.31607 2.87868 4.87868C2.31607 5.44129 2 6.20435 2 7V19C2 19.7956 2.31607 20.5587 2.87868 21.1213C3.44129 21.6839 4.20435 22 5 22H19C19.7956 22 20.5587 21.6839 21.1213 21.1213C21.6839 20.5587 22 19.7956 22 19V7C22 6.20435 21.6839 5.44129 21.1213 4.87868C20.5587 4.31607 19.7956 4 19 4ZM20 19C20 19.2652 19.8946 19.5196 19.7071 19.7071C19.5196 19.8946 19.2652 20 19 20H5C4.73478 20 4.48043 19.8946 4.29289 19.7071C4.10536 19.5196 4 19.2652 4 19V12H20V19ZM20 10H4V7C4 6.73478 4.10536 6.48043 4.29289 6.29289C4.48043 6.10536 4.73478 6 5 6H7V7C7 7.26522 7.10536 7.51957 7.29289 7.70711C7.48043 7.89464 7.73478 8 8 8C8.26522 8 8.51957 7.89464 8.70711 7.70711C8.89464 7.51957 9 7.26522 9 7V6H15V7C15 7.26522 15.1054 7.51957 15.2929 7.70711C15.4804 7.89464 15.7348 8 16 8C16.2652 8 16.5196 7.89464 16.7071 7.70711C16.8946 7.51957 17 7.26522 17 7V6H19C19.2652 6 19.5196 6.10536 19.7071 6.29289C19.8946 6.48043 20 6.73478 20 7V10Z" fill="#29246A"/></svg>`;
        wkTd.onclick = () => handleWeekIconClick(rowDates);
        tr.appendChild(wkTd);

        // Day cells
        rowDates.forEach((d, colIdx) => {
          const td = document.createElement("td");
          const isPast = d < today;
          const isOther = d.getMonth() !== calMonth;
          const isToday = d.toDateString() === today.toDateString();
          const ds = toDateStr(d);
          const isSel = selSet.has(ds);

          td.textContent = d.getDate();
          td.className = "cal-day";
          if (isOther) td.classList.add("other");
          else if (isPast) td.classList.add("past");
          else {
            if (isToday) td.classList.add("today");
            // Click only if not Monthly (monthly auto-selects, no manual clicks)
            if (S.duration !== "Monthly") {
              td.onclick = () => handleDayClick(ds, d);
            } else {
              td.classList.add("monthly-day"); // pointer-events handled by cursor:default
            }
          }

          // Selection styling
          if (isSel) {
            if (S.duration === "Weekly") {
              td.classList.add("week-sel");
              if (ds === wkStartStr || colIdx === 0)
                td.classList.add("wk-start");
              if (ds === wkEndStr || colIdx === 6) td.classList.add("wk-end");
            } else if (S.duration === "Monthly") {
              if (!isPast && !isOther) td.classList.add("monthly-day");
            } else {
              td.classList.add("selected");
            }
          }

          tr.appendChild(td);
        });

        body.appendChild(tr);
      }
    }
  }

  function toDateStr(d) {
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  }

  function changeMonth(dir) {
    calMonth += dir;
    if (calMonth > 11) {
      calMonth = 0;
      calYear++;
    }
    if (calMonth < 0) {
      calMonth = 11;
      calYear--;
    }
    if (S.duration === "Monthly") {
      selectFullMonth();
    } else {
      renderCalendar();
    }
  }

  /* Route click based on current duration */
  function handleDayClick(ds, dateObj) {
    if (S.duration === "Weekly") {
      selectWeekForDate(dateObj);
    } else {
      toggleDay(ds);
    }
  }

  /* Standard multi-toggle */
  function toggleDay(ds) {
    const i = S.dates.indexOf(ds);
    if (i === -1) S.dates.push(ds);
    else S.dates.splice(i, 1);
    renderCalendar();
    updateDateSummary();
    checkStep2();
  }

  /* Select full Sun–Sat week containing dateObj */
  function selectWeekForDate(dateObj) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dow = dateObj.getDay();
    const week = [];
    for (let off = 0; off < 7; off++) {
      const wd = new Date(dateObj);
      wd.setDate(dateObj.getDate() - dow + off);
      if (wd >= today) week.push(toDateStr(wd));
    }
    S.dates = week;
    renderCalendar();
    updateDateSummary();
    checkStep2();
  }

  /* Week-icon cell click */
  function handleWeekIconClick(rowDates) {
    if (S.duration === "Monthly") return;
    if (S.duration === "Weekly") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const pivot = rowDates.find(
        (d) => d >= today && d.getMonth() === calMonth,
      );
      if (pivot) selectWeekForDate(pivot);
      return;
    }
    // Standard multi-select for non-weekly modes
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const valid = rowDates.filter(
      (d) => d >= today && d.getMonth() === calMonth,
    );
    const strs = valid.map(toDateStr);
    const allSel = strs.every((s) => S.dates.includes(s));
    if (allSel)
      strs.forEach((s) => {
        const i = S.dates.indexOf(s);
        if (i !== -1) S.dates.splice(i, 1);
      });
    else
      strs.forEach((s) => {
        if (!S.dates.includes(s)) S.dates.push(s);
      });
    renderCalendar();
    updateDateSummary();
    checkStep2();
  }

  /* Monthly: select all remaining days of current month */
  function selectFullMonth() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastDay = new Date(calYear, calMonth + 1, 0).getDate();
    const dates = [];
    for (let d = 1; d <= lastDay; d++) {
      const dt = new Date(calYear, calMonth, d);
      if (dt >= today) dates.push(toDateStr(dt));
    }
    S.dates = dates;
    renderCalendar();

    // Date summary
    const el = document.getElementById("dateSummary");
    el.innerHTML = `<strong>${WW.i18n.month_selected} </strong> ${MONTH_NAMES[calMonth]} ${calYear}`;
    setSumVal(
      "sumDate",
      "sumRowDate",
      MONTH_NAMES[calMonth] + " " + calYear,
      false,
    );
    refreshTotal();
    checkStep2();
  }

  function updateDateSummary() {
    const el = document.getElementById("dateSummary");
    if (S.duration === "Monthly") return; // handled by selectFullMonth

    if (S.dates.length === 0) {
      el.innerHTML = WW.i18n.no_dates_selected;
      setSumVal("sumDate", "sumRowDate", WW.i18n.not_selected, true);
      refreshTotal();
      return;
    }

    const sorted = [...S.dates].sort();
    const fmt = (s) => {
      const [, m, d] = s.split("-");
      return parseInt(d) + "/" + parseInt(m);
    };

    if (S.duration === "Weekly") {
      const fst = sorted[0],
        lst = sorted[sorted.length - 1];
      el.innerHTML = `<strong>${WW.i18n.week_selected}</strong> ${fmt(fst)} – ${fmt(lst)}`;
      setSumVal("sumDate", "sumRowDate", `${fmt(fst)} – ${fmt(lst)}`, false);
    } else {
      const list = sorted.map(fmt);
      const rawLabel = S.dates.length > 1 ? WW.i18n.days_selected : WW.i18n.day_selected;
      const dayLabel = rawLabel.replace('%s', S.dates.length);
      el.innerHTML = `<strong>${dayLabel}</strong> ${list.join(", ")}`;
      const label = S.dates.length === 1
    ? formatDateFull(sorted[0])
    : dayLabel;
      setSumVal("sumDate", "sumRowDate", label, false);
    }
    refreshTotal();
  }

  function formatDateFull(s) {
    const [y, m, d] = s.split("-").map(Number);
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const dt = new Date(y, m - 1, d);
    return days[dt.getDay()] + ", " + d + " " + months[m - 1];
  }

  /* ═══════════════════════════════════════════
   DURATION
═══════════════════════════════════════════ */
  function setDuration(dur) {
    const prev = S.duration;
    S.duration = dur;

    document
      .querySelectorAll(".dur-btn")
      .forEach((b) => b.classList.remove("selected"));
    
    // HTML IDs don't have spaces (e.g., dur-FullDay), so strip them for lookup
    const btnId = "dur-" + dur.replace(/\s+/g, "");
    const btn = document.getElementById(btnId);
    if (btn) btn.classList.add("selected");

    const showPicker = dur === "Hourly";
    document.getElementById("hourPickerWrap").style.display = showPicker
      ? "block"
      : "none";

    // Reset hour state when changing away from Hourly
    if (dur !== "Hourly") {
      S.hourStart = null;
      S.hourEnd = null;
      //   document.getElementById("timeSummary").style.display = "none";
      //   document.getElementById("sumRowTime").style.display = "none";
    }
    // When entering Hourly fresh, reset & rebuild grid
    if (dur === "Hourly" && prev !== "Hourly") {
      S.hourStart = null;
      S.hourEnd = null;
      buildHourGrid();
      //   document.getElementById("timeSummary").style.display = "none";
      //   document.getElementById("sumRowTime").style.display = "none";
    }

    // Weekly: re-select as proper week from any existing selection
    if (dur === "Weekly") {
      if (S.dates.length > 0) {
        const sorted = [...S.dates].sort();
        selectWeekForDate(new Date(sorted[0] + "T00:00:00"));
      } else {
        renderCalendar();
      }
    } else if (dur === "Monthly") {
      selectFullMonth();
    } else {
      // If coming from Monthly, clear the auto-dates so user picks fresh
      if (prev === "Monthly") {
        S.dates = [];
        document.getElementById("dateSummary").innerHTML = WW.i18n.no_dates_selected;
        setSumVal("sumDate", "sumRowDate", "Not selected", true);
      }
      renderCalendar();
    }

    setSumVal("sumDur", "sumRowDur", dur, false);
    refreshTotal();
    checkStep2();
    //make_next_button_active(2);
  }

  /* ═══════════════════════════════════════════
   HOUR PICKER
═══════════════════════════════════════════ */
  function buildHourGrid() {
    const grid = document.getElementById("hourGrid");
    if (grid) {
      grid.innerHTML = "";
      HOURS.forEach((h, i) => {
        const div = document.createElement("div");
        div.className = "hour-slot" + (UNAVAIL.has(i) ? " unavail" : "");
        div.textContent = h;
        div.dataset.idx = i;
        if (!UNAVAIL.has(i)) {
          div.onclick = () => clickHour(i);
          div.onmouseenter = () => previewHour(i);
          div.onmouseleave = () => {
            S.hoverIdx = null;
            refreshHourSlots();
          };
        }
        grid.appendChild(div);
      });
    }
  }

  function clickHour(idx) {
    if (S.hourStart === null) {
      // First click — set start
      S.hourStart = idx;
      S.hourEnd = null;
    } else if (S.hourEnd === null) {
      // Second click — set end if later, else reset start
      if (idx > S.hourStart) {
        S.hourEnd = idx;
        updateTimeSummary();
      } else if (idx === S.hourStart) {
        S.hourStart = null;
      } else {
        // Clicked before start — move start
        S.hourStart = idx;
        S.hourEnd = null;
      }
    } else {
      // Range already set — start fresh
      S.hourStart = idx;
      S.hourEnd = null;
      document.getElementById("timeSummary").style.display = "none";
    }
    S.hoverIdx = null;
    refreshHourSlots();
    checkStep2();
  }

  function previewHour(idx) {
    S.hoverIdx = idx;
    refreshHourSlots();
  }

  function refreshHourSlots() {
    document.querySelectorAll(".hour-slot:not(.unavail)").forEach((slot) => {
      const i = parseInt(slot.dataset.idx);
      slot.classList.remove("start", "end", "in-range", "preview");
      if (S.hourStart !== null && S.hourEnd !== null) {
        if (i === S.hourStart) slot.classList.add("start");
        else if (i === S.hourEnd) slot.classList.add("end");
        else if (i > S.hourStart && i < S.hourEnd)
          slot.classList.add("in-range");
      } else if (S.hourStart !== null) {
        if (i === S.hourStart) slot.classList.add("start");
        else if (
          S.hoverIdx !== null &&
          S.hoverIdx > S.hourStart &&
          i > S.hourStart &&
          i <= S.hoverIdx
        ) {
          slot.classList.add("preview");
        }
      }
    });
  }

  function updateTimeSummary() {
    if (S.hourStart === null || S.hourEnd === null) {
      document.getElementById("timeSummary").style.display = "none";
      //   document.getElementById("sumRowTime").style.display = "none";
      refreshTotal();
      return;
    }
    const sl = HOURS[S.hourStart];
    const el = HOURS[S.hourEnd];
    const hrs = S.hourEnd - S.hourStart;
    // const hourLabel = hrs > 1 ? WW.i18n.hours : WW.i18n.hour;
    const hourLabel = hrs > 1 ? workwiseVars.hours : workwiseVars.hour;
    document.getElementById("tsText").textContent = `${sl} – ${el} (${hrs} ${hourLabel})`;

    document.getElementById("timeSummary").style.display = "flex";
    // document.getElementById("sumRowTime").style.display = "flex";
    setSumVal("sumTime", "sumRowTime", `${sl} – ${el}`, false);
    refreshTotal();
  }

  /* ═══════════════════════════════════════════
   STEP 2 VALIDATION
═══════════════════════════════════════════ */
  function checkStep2() {
    const hasDate = S.dates.length > 0;
    const hasDur = !!S.duration;
    const hourlyOk = S.duration !== "Hourly" || (S.hourStart !== null && S.hourEnd !== null);
    make_next_button_active(2);
   
  }

  /* ═══════════════════════════════════════════
   STEP 3 VALIDATION + GLOW
═══════════════════════════════════════════ */
  function checkStep3() {
    const first = document.getElementById("inFirst").value.trim();
    const email = document.getElementById("inEmail").value.trim();
    const ready = first && email && email.includes("@");
    const card = document.getElementById("summaryCard");
    const btn = document.getElementById("confirmBtn");
    card.classList.toggle("glow", ready);
    btn.classList.toggle("ready", ready);
    btn.classList.toggle("flash-confirm", ready);
  }

  /* ═══════════════════════════════════════════
   CONFIRM → RECEIPT
═══════════════════════════════════════════ */

const booking_phone_input = document.querySelector("#inPhone");
  if(booking_phone_input){
    window.iti=window.intlTelInput(booking_phone_input,({
      hiddenInput: (telInputName) => 'full_phone_number',
    }));
    window.iti.setCountry("hk");
    booking_phone_input.setAttribute('data-countrycode',iti.getSelectedCountryData().dialCode);
    booking_phone_input.addEventListener('countrychange', () => {
      booking_phone_input.setAttribute('data-countrycode',iti.getSelectedCountryData().dialCode);
    });
    booking_phone_input.addEventListener('input',function(){
      this.value = this.value.replace(/[^0-9.]/g, '').replace(/(\..*?)\..*/g, '$1');
      if (this.value.length > 15) {
        this.value = this.value.slice(0, 15);
      }
    })
  }
  async function handleConfirm() {
    // Collect Step 3 form fields
    const firstEl = document.getElementById('inFirst');
    const lastEl  = document.getElementById('inLast');
    const emailEl = document.getElementById('inEmail');
    const phoneEl = document.getElementById('inPhone');
    const errEl   = document.getElementById('bookingError');
    const btnEl   = document.getElementById('confirmBtn');

    const first = firstEl ? firstEl.value.trim() : '';
    const last  = lastEl  ? lastEl.value.trim()  : '';
    const email = emailEl ? emailEl.value.trim() : '';
    const phone = phoneEl ? phoneEl.value.trim() : '';

    const paymentMethodEl = document.querySelector('input[name="payment_method"]:checked');
    const paymentMethod = paymentMethodEl ? paymentMethodEl.value : 'bacs';
    const itiInstance = window.intlTelInput.getInstance(phoneEl);
    let iti_phone = itiInstance ? itiInstance.getNumber() : ''; 
    if (!iti_phone && itiInstance && phoneEl.value.trim()) {
      const dialCode = itiInstance.getSelectedCountryData().dialCode;
      const cleanDigits = phoneEl.value.replace(/[^0-9]/g, ''); 
      iti_phone = `+${dialCode}${cleanDigits}`; 
    }
    // Client-side validation
    if (!first) { firstEl && firstEl.focus(); showError(WW.i18n.err_first_name, errEl); return; }
    if (!email || !email.includes('@')) { emailEl && emailEl.focus(); showError(WW.i18n.err_email, errEl); return; }
    if (!phone) { phoneEl && phoneEl.focus(); showError(WW.i18n.err_phone, errEl); return; }
    
    let isPhoneValid = false;
    if (itiInstance) {
      if (typeof itiInstance.isValidNumber === 'function' && itiInstance.isValidNumber()) {
        isPhoneValid = true;
      } else {
        const rawDigitCount = phoneEl.value.replace(/[^0-9]/g, '').length;
        if (rawDigitCount >= 8 && rawDigitCount <= 11) {
          isPhoneValid = true;
        }
      }
    }
    if (!isPhoneValid) {
      phoneEl.style.borderColor='red';
        phoneEl && phoneEl.focus();
        showError(WW.i18n.err_phone_format || "Invalid phone number format", errEl);
        return;
    }else{
      phoneEl.style.borderColor='';
    }
    if (!S.space) { showError(WW.i18n.err_space, errEl); return; }
    if (!S.loc)   { showError(WW.i18n.err_loc, errEl); return; }
    if (S.dates.length === 0) { showError(WW.i18n.err_date, errEl); return; }
    if (!S.duration) { showError(WW.i18n.err_duration, errEl); return; }
    if (S.duration === 'Hourly' && (S.hourStart === null || S.hourEnd === null)) {
      showError(WW.i18n.err_time, errEl);
      return;
    }

    // Compute total from the summary element
    const totalText = calcTotal();
    const totalNum  = parseFloat(totalText.replace(/[^0-9.]/g, '')) || 0;

    // Build payload
    const payload = {
      space:         S.space,
      space_sku:     S.spaceSku || (WW.spaceSkuMap[S.space] || ''),
      location:      S.loc,
      location_slug: S.locSlug || '',
      dates:         S.dates,
      duration:      S.duration,
      time_start:    S.hourStart !== null ? HOURS[S.hourStart] : '',
      time_end:      S.hourEnd   !== null ? HOURS[S.hourEnd]   : '',
      first_name:    first,
      last_name:     last,
      email:         email,
      phone:         phone,
      payment_method: paymentMethod,
      total:         totalNum,
      nonce:         WW.nonce,
    };

    // Loading state
    if (btnEl) { btnEl.disabled = true; btnEl.textContent = WW.i18n.processing; }
    if (errEl) errEl.style.display = 'none';

    try {
      const res = await fetch(WW.restUrl + '/create-booking', {
        method:  'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success && data.redirect) {
        window.location.href = data.redirect;
      } else {
        showError(data.message || WW.i18n.err_general, errEl);
        if (btnEl) { btnEl.disabled = false; btnEl.textContent = WW.i18n.confirm_book; }
      }
    } catch (e) {
      showError(WW.i18n.err_network, errEl);
      if (btnEl) { btnEl.disabled = false; btnEl.textContent = WW.i18n.confirm_book; }
    }
  }

  function showError(msg, el) {
    if (!el) { alert(msg); return; }
    el.textContent = msg;
    el.style.display = 'block';
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ═══════════════════════════════════════════
   SPACE RADIO LISTENERS (Step 1)
  ═══════════════════════════════════════════ */
  document.querySelectorAll('input[name="space-type"]').forEach(function(radio) {
    radio.addEventListener('change', function() {
      // selectSpace() handles state update + setSumVal + refreshTotal + checkStep1
      selectSpace(this.value, null, null);
    });
  });

  /* Confirm button wiring */
  const confirmBtn = document.getElementById('confirmBtn');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', function(e) {
      e.preventDefault();
      handleConfirm();
    });
  }

  /* ═══════════════════════════════════════════
   INIT
  ═══════════════════════════════════════════ */
  renderCalendar();
  buildHourGrid();
  initLocations();
  function make_next_button_active(step) {
    document.querySelectorAll('.booking-step-next-btn').forEach(function(next_btn){
      const data_step=next_btn.getAttribute('data-step');
      if(Number(data_step)===step){
        if(step===1){
          const space=document.querySelector('#sumSpace.opacity-60');
          const location=document.querySelector('#sumLoc.opacity-60');
          if(!space && !location){
            next_btn.classList.add('active');
          }else{
            next_btn.classList.remove('active');
          }
        }
        else if(step==2){
           
          const date=document.querySelector('#sumDate.opacity-60');
          const duration=document.querySelector('#sumDur.opacity-60');
          if(!date && !duration){
            next_btn.classList.add('active');
          }else{
            next_btn.classList.remove('active');
          }
          const hasDate = S.dates.length > 0;
    const hasDur = !!S.duration;
    const hourlyOk = S.duration !== "Hourly" || (S.hourStart !== null && S.hourEnd !== null);
          next_btn.classList.toggle("active", hasDate && hasDur && hourlyOk);
        }
        
      }
    })
  }

  /* Pre-select space from URL parameter ?booking_space=... */
  const urlParams = new URLSearchParams(window.location.search);
  const spaceParam = urlParams.get('booking_space');
  if (spaceParam) {
    const spaceInput = document.getElementById(spaceParam);
    if (spaceInput) {
      spaceInput.checked = true;
      spaceInput.dispatchEvent(new Event('change'));
    }
  }
});
