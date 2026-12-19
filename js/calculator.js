// a = classes attended, t = classes held, g = target percentage.
// Round only what we display. Compare the original numbers for target checks.
const percent = (a, t) => (100 * a / t).toFixed(2) + "%";
const classes = n => n === 1 ? "1 class" : n + " classes";

// Recalculate both forecasts without writing anything to localStorage.
function update() {
  get("quip").textContent = "";
  if (!current && !get("attended").value && !get("held").value) {
    get("rate").textContent = "—";
    get("bar").style.width = "0%";
    get("target").textContent = "";
    get("target").hidden = get("mark").hidden = get("forecast").hidden = true;
    get("answer").textContent = "Can I miss the next class?";
    get("detail").textContent = "Enter your attendance so far to find out.";
    return false;
  }
  get("target").hidden = false;
  const a = get("attended").valueAsNumber;
  const t = get("held").valueAsNumber;
  const g = get("goal").valueAsNumber;
  let error = "";
  if (![a,t,g].every(Number.isInteger)) error = "Fill in all three fields using whole numbers.";
  else if (t < 1 || t > 100000) error = "Enter between 1 and 100,000 classes held.";
  else if (a < 0 || a > t) error = "Classes attended must be between 0 and the total held.";
  else if (g < 1 || g > 100) error = "Enter a target from 1 to 100.";

  get("forecast").hidden = Boolean(error);
  get("mark").hidden = Boolean(error);
  if (error) {
    get("rate").textContent = "—";
    get("target").textContent = "Check inputs";
    get("bar").style.width = "0%";
    get("answer").textContent = error;
    get("detail").textContent = "";
    return;
  }

  get("rate").textContent = percent(a,t);
  get("target").textContent = g + "% target";
  get("mark").style.left = g + "%";
  get("bar").style.width = (100 * a / t) + "%";

  // Missing a class increases only the total. Round down to stay at the target or above.
  const canMiss = Math.floor((100 * a - g * t) / g);
  if (canMiss > 0) {
    get("answer").textContent = "Yes. You can miss up to " + classes(canMiss) + " in a row.";
  } else if (canMiss === 0) {
    get("answer").textContent = "Attend the next class to stay on target.";
  } else if (g === 100) {
    get("answer").textContent = "100% is out of reach after an absence.";
  } else {
    // Attending increases both counts. Round up to the first class that meets the goal.
    const needed = Math.ceil((g * t - 100 * a) / (100 - g));
    get("answer").textContent = "Attend " + classes(needed) + " in a row to reach " + g + "%.";
  }
  get("detail").textContent = "If you miss the next class, you’ll be at " + percent(a,t+1) + ".";

  get("quip").textContent = quip(a,t,g);
  const n = get("thenCount").valueAsNumber;
  get("prediction").textContent = "—";
  get("planDetail").textContent = "Choose a valid number of missed classes above.";
  get("planMessage").textContent = "";
  get("thenLabel").textContent = "Classes attended after the break";

  // A missed class increases the total held, leaving attended unchanged.
  const missed = get("missed").valueAsNumber;
  if (Number.isInteger(missed) && missed >= 0 && missed <= 100000) {
    const total = t + missed;
    const projected = percent(a,total);
    get("thenLabel").textContent = missed ? "Classes attended after missing " + classes(missed) : "Classes attended in a row";

    // Start at the end of step 1. Attending increases both counts.
    if (Number.isInteger(n) && n >= 0 && n <= 100000) {
      const finalAttended = a + n;
      const finalHeld = total + n;
      const met = 100 * finalAttended >= g * finalHeld;
      get("prediction").textContent = projected + " → " + percent(finalAttended,finalHeld);
      get("planDetail").textContent = finalAttended + " of " + finalHeld + " attended · " +
        (met ? "On target" : "Below target") + " · Target " + g + "%";
      let reaction = quip(finalAttended,finalHeld,g);
      if (met && 100*a < g*total) {
        reaction = "🎉 Back on target! Pip’s doing a tiny victory waddle.";
      } else if (!met && g < 100) {
        const needed = Math.ceil((g*finalHeld - 100*finalAttended)/(100-g));
        reaction += " Attend " + classes(needed) + " more in a row to reach " + g + "%.";
      }
      get("planMessage").textContent = reaction;
    } else {
      get("planDetail").textContent = "Enter a whole number from 0 to 100,000.";
    }
    get("missRate").textContent = percent(a,t) + " → " + projected;
    get("missDetail").textContent = a + " of " + total + " attended · " +
      (100 * a >= g * total ? "On target" : "Below target");
  } else {
    get("missRate").textContent = "—";
    get("missDetail").textContent = "Enter a whole number from 0 to 100,000.";
  }
  return true;
}

function stepMissed(change) {
  const input = get("missed");
  input.value = Math.min(100000, Math.max(0, Math.trunc(input.valueAsNumber || 0) + change));
  update();
}
