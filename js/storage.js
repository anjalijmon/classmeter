// Saved subjects live in this browser. Keep the key and record format stable.
// A record holds id, name, attended, held and goal.
const storageKey = "classmeter.subjects.v1";
let subjects = [];
let blocked = false;

function loadSubjects() {
  try {
    const records = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(records) || !records.every(item =>
      Number.isSafeInteger(item.id) && typeof item.name === "string" &&
      [item.attended,item.held,item.goal].every(Number.isInteger) &&
      item.held > 0 && item.attended >= 0 && item.attended <= item.held &&
      item.goal > 0 && item.goal <= 100)) throw new Error("Invalid data");
    subjects = records;
    blocked = false;
  } catch {
    blocked = true;
    get("notice").textContent = "Could not read saved subjects. Check browser storage before saving.";
  }
}

function saveList(next) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
    subjects = next;
    return true;
  } catch {
    message.textContent = "Could not save. Check this browser’s site storage settings.";
    return false;
  }
}
