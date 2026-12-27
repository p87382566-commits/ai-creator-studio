const $ = (id) => document.getElementById(id);

document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(x =>
      x.classList.toggle("active", x === btn)
    );
    document.querySelectorAll(".panel").forEach(x =>
      x.classList.toggle("active", x.id === btn.dataset.tab)
    );
  });
});

function show(id, text) {
  const el = $(id);
  el.textContent = text;
  el.classList.remove("empty");
}

function splitSentences(text) {
  return text.replace(/\s+/g, " ")
    .split(/(?<=[.!?।])\s+/)
    .map(s => s.trim())
    .filter(Boolean);
}

$("makeScenes").onclick = () => {
  const parts = splitSentences($("storyInput").value);
  if (!parts.length)
    return show("sceneOutput", "Please paste a story first.");

  show("sceneOutput", parts.map((s, i) =>
    `SCENE ${i + 1}\nNarration: ${s}\nVisual idea: Colourful animated story illustration.`
  ).join("\n\n"));
};

$("clearStory").onclick = () => {
  $("storyInput").value = "";
  show("sceneOutput", "Your scene breakdown will appear here.");
};

$("makeImagePrompt").onclick = () => {
  const idea = $("imageIdea").value.trim();
  if (!idea) return show("imageOutput", "Please describe your image first.");

  show("imageOutput",
    `${idea}. Style: ${$("imageStyle").value}. High-quality composition, expressive details and appealing lighting.`
  );
};

$("makeVideoPlan").onclick = () => {
  const idea = $("videoIdea").value.trim();
  if (!idea) return show("videoOutput", "Please enter a video concept first.");

  show("videoOutput",
    `VIDEO PLAN\nConcept: ${idea}\nFormat: ${$("videoFormat").value}\n\n1. Opening hook\n2. Scene sequence\n3. Voiceover\n4. Closing`
  );
};

$("makeVoiceScript").onclick = () => {
  const text = $("voiceText").value.trim();
  if (!text) return show("voiceOutput", "Please paste narration text first.");

  show("voiceOutput",
    `VOICEOVER SCRIPT\nLanguage: ${$("voiceLanguage").value}\n\n${text}\n\nRead clearly with natural pauses.`
  );
};
