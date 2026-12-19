// Pip’s comments in the calculator depend on the actual attendance and goal.
// Use exact counts so rounding on the screen never changes the advice.
function quip(a,t,g) {
  if (100*a < g*t) {
    if (g === 100) return "🐥 The perfect streak flew south. Every class still counts!";
    if (100*a < 50*t) return "🐥 Pip’s been saving you a seat. It’s starting to grow daisies.";
    if (100*(a+1) >= g*(t+1)) return "👟 One class from a comeback. Get those shoes on!";
    if (100*a >= (g-3)*t) return "🤏 So close! Tell your snooze button you need some space.";
    return "🚌 Pip says the next bus goes straight to your comeback.";
  }
  if (100*a < g*(t+1)) {
    if (a === t) return "💯 Perfect streak! One skip and the crown slips. 👑";
    return "🚨 Skip request denied. Your blanket can appeal after class.";
  }
  if (a === t) return "🌻 Perfect attendance! Pip wants your autograph on his lunchbox.";
  if (100*a >= 90*t) return "🥐 You’re on a roll. Pip thought that meant breakfast.";
  if (100*a >= 80*t) return "😎 Looking good! Even your alarm clock is feeling appreciated.";
  return "🍀 Still on target. Spend those skips like it’s the end of the month.";
}

// Pip keeps a shuffled stack of pep talks, separate from saved attendance.
// Pip rotates through saved subjects. With no saved subjects, use "class".
const pepTalks = [
  "Come onnn, let's go to {class} together! 🐥",
  "I saved you a seat in {class}. It's next to me! 🌷",
  "If you go to {class}, I'll do a little happy dance!",
  "Pretty please go to {class}? With cherries on top? 🍒",
  "I woke up early for {class}. You can do it too!",
  "Your little attendance buddy believes in you! 🌱",
  "Let's go to {class} and get a little treat afterwards!",
  "I packed us sandwiches for after {class}! 🥪",
  "One tiny step out of bed, one giant step for attendance.",
  "Can we please be academically responsible today? 🥺",

  "Don't leave me alone in {class}. I'm literally so small.",
  "I have no idea what's happening in {class} either. Let's go!",
  "I ironed my tiny uniform for this. We're going.",
  "You can be sleepy in {class}. That's allowed! 💤",
  "I asked your bed. It'll still be here after {class}.",
  "Your attendance called. It wants a little attention.",
  "I'm just a baby duck. Why am I managing your attendance? 😭",
  "I'll carry your emotional baggage to {class}. 🎒",
  "Get up bestie, we have a future to secure!",
  "The urge to skip is temporary. I remember everything. 👀",

  "Imagine how proud we'll be after {class}! 🌼",
  "You don't have to have a perfect day. Just show up.",
  "Some days, making it to {class} is enough. 💛",
  "A little effort today makes tomorrow a little lighter.",
  "Even slow waddles get us to {class} eventually.",
  "It's okay to feel tired. Let's take it one class at a time.",
  "Showing up counts, even on your quiet days. 🌱",
  "I'm proud of you for trying, you know?",
  "Let's make future you breathe a little easier.",
  "Tiny duck, big dreams, excellent attendance. 🐣",

  "I'll give you one imaginary cupcake if you attend {class}. 🧁",
  "Attendance first, sweet little nap second.",
  "Let's romanticise going to {class} today! 🌸",
  "Put on your cutest outfit. We're going to {class}!",
  "What if something really funny happens in {class} today?",
  "Your favourite pen is getting lonely. Take it to {class}!",
  "Let's go collect another little 'present'! 🎀",
  "The sun came out to walk you to {class}. ☀️",
  "I made a little playlist for our walk to {class}! 🎧",
  "Maybe today is a good day to surprise your professor.",

  "You wouldn't disappoint a duck with a backpack, would you? 🥺",
  "I'm holding your hand. Academically. 🤝",
  "If you skip {class}, who am I supposed to gossip with?",
  "I've already told my mum you're going to {class}.",
  "Please attend {class}. I have a reputation to maintain.",
  "I believe in you more than you believe in your alarm.",
  "I brought my tiny water bottle. We're committed now. 💧",
  "No thoughts. Just waddling to {class}.",
  "I'll be right here cheering when you get back! 🌻",
  "Go make your little duck proud today. 💛"
];
let nextSubject = 0;
function classNameForPip() {
  if (!subjects.length) return "class";
  const subject = subjects[nextSubject % subjects.length];
  nextSubject = (nextSubject + 1) % subjects.length;
  const letters = Array.from(subject.name);
  return letters.length > 20 ? letters.slice(0,19).join("") + "…" : subject.name;
}
let remaining = [];
let lastTalk = "";
let bubbleTimer;
let tapAudio;

// A short rising drop sound. The browser creates it only after a tap.
function playTap() {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) return;
  try {
    if (!tapAudio || tapAudio.state === "closed") tapAudio = new AudioEngine();
    if (tapAudio.state !== "running") tapAudio.resume().catch(() => {});
    const start = tapAudio.currentTime;
    const note = tapAudio.createOscillator();
    const volume = tapAudio.createGain();
    note.type = "sine";
    note.frequency.setValueAtTime(520, start);
    note.frequency.exponentialRampToValueAtTime(940, start + 0.055);
    note.frequency.exponentialRampToValueAtTime(815, start + 0.115);
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(0.105, start + 0.008);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
    note.connect(volume);
    volume.connect(tapAudio.destination);
    note.start(start);
    note.stop(start + 0.17);
  } catch {
    // Keep the chat available even when the browser blocks audio.
  }
}

function clearTalk() {
  clearTimeout(bubbleTimer);
  get("pipChat").replaceChildren();
}

function talkToPip() {
  playTap();
  clearTalk();
  if (!remaining.length) remaining = [...pepTalks];
  let index = Math.floor(Math.random() * remaining.length);
  if (remaining[index] === lastTalk) index = (index + 1) % remaining.length;
  lastTalk = remaining.splice(index, 1)[0];
  const bubble = document.createElement("span");
  bubble.textContent = lastTalk.replace("{class}", () => classNameForPip());
  get("pipChat").append(bubble);
  bubbleTimer = setTimeout(clearTalk, 5000);
}
