const DOM = {
  currentTimeDOM: document.getElementById("track-currenttime"),
  trackDurationDOM: document.getElementById("track-duration"),
  trackNameDOM: document.getElementById("track-name"),
  inputTrackDOM: document.getElementById("input-track-container"),
  repeatDOM: document.getElementById("repeat-toggle"),
  exampleTracksList: document.getElementById("example-tracks-list"),
  progressBarContainer: document.getElementById("progress-bar-container"),
  progressBarIndicator: document.getElementById("progress-bar-indicator"),
  loopControlsContainer: document.getElementById("loop-container"),
  loopControls: document.getElementById("loop-controls"),
  abLoopAlert: document.getElementById("ab-loop-alert"),
  abLoopIndicatorA: document.getElementById("ab-loop-indicator-a"),
  abLoopIndicatorB: document.getElementById("ab-loop-indicator-b"),
};

const CONTROLS = {
  inputFile: document.getElementById("input-file"),
  playbackBtn: document.getElementById("playback-toggle"),
  stopBtn: document.getElementById("control-stop"),
  volumeInput: document.getElementById("volumen-input"),
  repeatBtn: document.getElementById("repeat-toggle"),
};

const TRACKS_EXAMPLES = [
  {
    id: 1,
    name: "Meditation/Spiritual",
    artist: "Alex Morgan",
    fileSrc: document.getElementById("audio-example-1").src,
  },
  {
    id: 2,
    name: "Funk",
    artist: "Moodmode",
    fileSrc: document.getElementById("audio-example-2").src,
  },
];

const TRACK_CLASS_NAME = "track-item";

const audio = new Audio();
const savedVolumen = localStorage.getItem("volume") || "0.50";

const audioContext = new AudioContext();
const analyser = audioContext.createAnalyser();

const source = audioContext.createMediaElementSource(audio);
source.connect(analyser);
analyser.connect(audioContext.destination);

analyser.fftSize = 2048;
analyser.minDecibels = -90;
analyser.maxDecibels = -10;

const bufferLength = analyser.frequencyBinCount;
const dataArray = new Uint8Array(bufferLength);
analyser.getByteTimeDomainData(dataArray);

const visualyserCanvas = document.getElementById("visualyser-canvas");
const canvasCtx = visualyserCanvas.getContext("2d");
visualyserCanvas.width = 500;
visualyserCanvas.height = 200;

let uploadedFile;
let animationFrameId;
let abLoopAlertTimeoutId;

// A - B loop isn't part of the Audio constructor, I need a custom implementation.
const abLoopInterval = {
  a: null,
  b: null,
};

const proxyHandler = {
  set: function (_, prop, value) {
    if (prop === "playback") {
      CONTROLS.playbackBtn.textContent = value;
    }
    if (prop === "currentTime") {
      DOM.currentTimeDOM.textContent = value;
    }
    if (prop === "progressBarIndicator") {
      DOM.progressBarIndicator.style.width = value;
    }
    if (prop === "trackDuration") {
      DOM.trackDurationDOM.textContent = value;
    }
    if (prop === "loop") {
      DOM.repeatDOM.textContent = value ? "Repeat: On" : "Repeat";
      DOM.repeatDOM.classList.toggle("active", value);
    }
    if (prop === "trackName") {
      DOM.trackNameDOM.textContent = value;
    }
    if (prop === "volume") {
      CONTROLS.volumeInput.value = value;
    }
    if (prop === "selectedTrack") {
      const isUpload = value === "upload";
      DOM.inputTrackDOM.dataset.selected = isUpload;
      [...DOM.exampleTracksList.children].forEach(function (el) {
        el.dataset.selected =
          !isUpload && el.id === `${TRACK_CLASS_NAME}-${value}`;
      });
    }
    if (prop === "abLoop") {
      if (value === "0") {
        [...DOM.loopControls.children].forEach(function (el) {
          el.dataset.active = "false";
        });
      } else {
        [...DOM.loopControls.children].forEach(function (el) {
          if (el.value === value) {
            el.dataset.active = "true";
          }
        });
      }
    }

    if (prop === "abLoopAlert") {
      if (value === "hide") {
        DOM.abLoopAlert.hidden = true;
      } else {
        DOM.abLoopAlert.hidden = false;
      }
    }

    return true;
  },
};

const proxy = new Proxy({}, proxyHandler);

function drawAnalyser() {
  animationFrameId = requestAnimationFrame(drawAnalyser);
  analyser.getByteFrequencyData(dataArray);

  const rect = visualyserCanvas.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;

  canvasCtx.fillStyle = "rgb(0 0 0)";
  canvasCtx.fillRect(0, 0, width, height);

  const barCount = 10;
  const gap = 12;
  const barWidth = (width - gap * (barCount - 1)) / barCount;

  const frequencyRanges = [
    [0, 3],
    [3, 6],
    [6, 12],
    [12, 24],
    [24, 48],
    [48, 80],
    [80, 120],
    [120, 180],
    [180, 300],
    [300, 500],
  ];

  for (let i = 0; i < barCount; i++) {
    const [start, end] = frequencyRanges[i];

    let sum = 0;

    for (let j = start; j < end; j++) {
      sum += dataArray[j];
    }

    const average = sum / (end - start);
    const barHeight = Math.max(3, (average / 255) * height);
    const x = i * (barWidth + gap);
    const y = height - barHeight;

    const intensity = average / 255;
    canvasCtx.fillStyle = `rgb(255 ${Math.floor(37 + intensity * 25)} ${Math.floor(37 + intensity * 25)})`;
    canvasCtx.fillRect(x, y, barWidth, barHeight);
  }
}

function clearCanvas() {
  canvasCtx.clearRect(0, 0, visualyserCanvas.width, visualyserCanvas.height);
}

function updateVolume(event) {
  const value = event.target.value;
  localStorage.setItem("volume", value);
  audio.volume = Number(value);
  proxy.volume = value;
}

function isValidFile(file) {
  const audioExtensions = [
    ".mpeg",
    ".mpg",
    ".mp2",
    ".mp3",
    ".mpga",
    ".m4a",
    ".aac",
    ".wav",
    ".ogg",
    ".oga",
    ".opus",
    ".flac",
    ".weba",
    ".aif",
    ".aiff",
  ];
  const fileName = file.name.toLowerCase();
  return (
    file.type.startsWith("audio/") ||
    audioExtensions.some((extension) => fileName.endsWith(extension))
  );
}

function uploadFile(event) {
  const files = event.target.files;

  if (files && files.length > 0) {
    uploadedFile = files[0];
    loadTrack(uploadedFile, "upload");
    DOM.inputTrackDOM.classList.add(TRACK_CLASS_NAME);
    DOM.inputTrackDOM.querySelector("h3").textContent = uploadedFile.name;
  } else {
    resetFileInput();
  }
}

function loadTrack(file, from) {
  if (from === "upload" && isValidFile(file) === false) {
    resetFileInput();
    return;
  }

  restartABLoop();
  clearABLoopInterval();
  proxy.abLoop = "0";
  proxy.selectedTrack = from === "upload" ? "upload" : String(file.id);
  proxy.progressBarIndicator = "0%";
  proxy.trackName = file.name;
  updateAudioFile(file, from);
  play();
  CONTROLS.playbackBtn.disabled = false;
}

function updateAudioFile(file, from) {
  if (audio.src) {
    URL.revokeObjectURL(audio.src);
  }
  if (from === "upload") {
    audio.src = URL.createObjectURL(file);
  } else {
    audio.src = file.fileSrc;
  }
}

async function play() {
  try {
    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }

    clearCanvas();
    await audio.play();
    proxy.playback = "Pause";
    animationFrameId = undefined;
    drawAnalyser();
  } catch (error) {
    console.error("Error al reproducir el audio:", error);
    proxy.playback = "Play";
    cancelAnimationFrameHandler();
  }
}

function pause() {
  proxy.playback = "Play";
  audio.pause();
  cancelAnimationFrameHandler();
}

function cancelAnimationFrameHandler() {
  if (animationFrameId !== undefined) {
    cancelAnimationFrame(animationFrameId);
  }
  animationFrameId = undefined;
}

function playbackToggle() {
  if (!audio.src || audio.src === "") return;
  if (audio.paused) {
    play();
  } else {
    pause();
  }
}

function stop() {
  audio.pause();
  audio.currentTime = 0;
  proxy.playback = "Play";
  proxy.currentTime = "0:00";
  proxy.progressBarIndicator = "0%";
  clearABLoopInterval();
  restartABLoop();
  cancelAnimationFrameHandler();
  clearCanvas();
}

function configureAudioEvents() {
  audio.addEventListener("loadedmetadata", function () {
    if (!audio.src || audio.src === "") return;
    const mins = Math.floor(audio.duration / 60);
    const seconds = Math.floor(audio.duration % 60);
    const duration = `${mins}:${seconds}`;
    proxy.trackDuration = duration;
    updateABLoopIndicators();
  });
  audio.addEventListener("timeupdate", function () {
    const seconds = audio.currentTime;

    if (abLoopInterval.a !== null && abLoopInterval.b !== null) {
      if (seconds > abLoopInterval.a && seconds >= abLoopInterval.b) {
        audio.currentTime = abLoopInterval.a;
        return;
      }
    }

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const newTime = `${mins}:${secs.toString().padStart(2, "0")}`;
    proxy.currentTime = newTime;
    const progressBarPorcent = (seconds / audio.duration) * 100;
    proxy.progressBarIndicator = `${progressBarPorcent}%`;
  });
  audio.addEventListener("ended", stop);
}

function resetFileInput() {
  CONTROLS.inputFile.files = null;
  CONTROLS.inputFile.value = "";
}

function configureExampleTracks() {
  const examplesAsListItem = TRACKS_EXAMPLES.map((track) => {
    const listItem = document.createElement("li");
    listItem.innerHTML = `
        <h3 class='example-track-title'>${track.name}</h3>
        <p class='example-track-artist'>${track.artist}</p>
      `;
    listItem.id = `${TRACK_CLASS_NAME}-${track.id}`;
    listItem.dataset.selected = "false";
    listItem.classList.add(TRACK_CLASS_NAME);
    listItem.draggable = true;
    return listItem;
  });

  examplesAsListItem.forEach((item) => DOM.exampleTracksList.appendChild(item));
}

function configureExampleTracksInteraction() {
  DOM.exampleTracksList.addEventListener("click", async (event) => {
    const composedPath = event.composedPath();

    const trackClicked = composedPath.find((element) => {
      const el = element;
      return el.classList && el.classList.contains(TRACK_CLASS_NAME);
    });

    if (trackClicked === undefined) return;
    if (trackClicked.dataset.selected === "true") return;

    const trackClickedId = trackClicked.id.replace(`${TRACK_CLASS_NAME}-`, "");

    const track = TRACKS_EXAMPLES.find(
      (track) => track.id === Number(trackClickedId),
    );

    if (track === undefined) return;

    try {
      loadTrack(track, "selection");
    } catch (error) {
      console.error("No se pudo cargar la pista:", error);
    }
  });
}

function calculateHoverTime(event) {
  if (audio.src) {
    const rect = DOM.progressBarContainer.getBoundingClientRect();
    const relativeX = event.clientX - rect.left;
    const totalWidth = rect.width;

    if (audio.duration && totalWidth > 0) {
      const fraction = relativeX / totalWidth;
      const seconds = fraction * audio.duration;
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      const hoverOn = `${mins}:${secs.toString().padStart(2, "0")}`;
      DOM.progressBarContainer.setAttribute("data-time", hoverOn);
      DOM.progressBarContainer.style.setProperty("--mouse-x", `${relativeX}px`);
    }
  }
}

function resizeCanvas() {
  const rect = visualyserCanvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  visualyserCanvas.width = rect.width * dpr;
  visualyserCanvas.height = rect.height * dpr;
  canvasCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function restartABLoop() {
  abLoopInterval.a = null;
  abLoopInterval.b = null;
  updateABLoopIndicators();
}

function clearABLoopInterval() {
  if (abLoopAlertTimeoutId !== undefined) {
    clearTimeout(abLoopAlertTimeoutId);
    abLoopAlertTimeoutId = undefined;
  }
}

function updateABLoopIndicators() {
  const { a, b } = abLoopInterval;

  if (!audio.duration) return;

  if (a !== null) {
    DOM.abLoopIndicatorA.style.left = `${(a / audio.duration) * 100}%`;
    DOM.abLoopIndicatorA.hidden = false;
  } else {
    DOM.abLoopIndicatorA.hidden = true;
  }

  if (b !== null) {
    DOM.abLoopIndicatorB.style.left = `${(b / audio.duration) * 100}%`;
    DOM.abLoopIndicatorB.hidden = false;
  } else {
    DOM.abLoopIndicatorB.hidden = true;
  }
}

CONTROLS.inputFile.addEventListener("change", uploadFile);
CONTROLS.volumeInput.addEventListener("input", updateVolume);
CONTROLS.playbackBtn.addEventListener("click", playbackToggle);
CONTROLS.stopBtn.addEventListener("click", stop);

CONTROLS.repeatBtn.addEventListener("click", function () {
  audio.loop = !audio.loop;
  proxy.loop = audio.loop;
});

DOM.inputTrackDOM.addEventListener("click", function () {
  if (uploadedFile) {
    loadTrack(uploadedFile, "upload");
  }
});

DOM.loopControlsContainer.addEventListener("click", function (event) {
  const clickedBtn = event.target.closest(".loop-control");
  if (clickedBtn === null) {
    return;
  }
  const value = clickedBtn.value;
  if (value === "0") {
    proxy.abLoop = event.target.value;
    clearABLoopInterval();
    restartABLoop();
    return;
  }

  let renderAlert = false;
  const { a, b } = abLoopInterval;

  if (value === "a") {
    if (b === null || audio.currentTime < b) {
      abLoopInterval.a = audio.currentTime;
      proxy.abLoop = event.target.value;
      updateABLoopIndicators();
    } else {
      renderAlert = true;
    }
  } else {
    if (a === null || audio.currentTime > a) {
      abLoopInterval.b = audio.currentTime;
      proxy.abLoop = event.target.value;
      updateABLoopIndicators();
    } else {
      renderAlert = true;
    }
  }

  if (renderAlert === true) {
    proxy.abLoopAlert = "show";
    abLoopAlertTimeoutId = setTimeout(function () {
      proxy.abLoopAlert = "hide";
    }, 5000);
  } else {
    clearABLoopInterval();
    proxy.abLoopAlert = "hide";
  }
});

document.addEventListener("keydown", function (event) {
  if (event.code !== "Space") return;
  event.preventDefault();
  playbackToggle();
});

window.addEventListener("resize", resizeCanvas);

DOM.progressBarContainer.addEventListener("mouseenter", calculateHoverTime);
DOM.progressBarContainer.addEventListener("mousemove", calculateHoverTime);
DOM.progressBarContainer.addEventListener("mouseleave", function () {
  DOM.progressBarContainer.removeAttribute("data-time");
  DOM.progressBarContainer.style.removeProperty("--mouse-x");
});

DOM.progressBarContainer.addEventListener("click", function (event) {
  if (audio.src) {
    const rect = DOM.progressBarContainer.getBoundingClientRect();
    const relativeX = event.clientX - rect.left;
    const totalWidth = rect.width;

    if (audio.duration && totalWidth > 0) {
      const fraction = relativeX / totalWidth;
      const seconds = fraction * audio.duration;

      if (abLoopInterval.a !== null && abLoopInterval.b !== null) {
        if (seconds <= abLoopInterval.a || seconds >= abLoopInterval.b) {
          audio.currentTime = abLoopInterval.a;
          return;
        }
      }
      audio.currentTime = seconds;
    }
  }
});

audio.volume = Number(savedVolumen);
proxy.volume = savedVolumen;
resizeCanvas();
configureAudioEvents();
configureExampleTracks();
configureExampleTracksInteraction();
