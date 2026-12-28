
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

async function callAI(endpoint, prompt, outputId, buttonId) {
  const button = $(buttonId);

  button.disabled = true;
  show(outputId, "Connecting to Gemini AI... Please wait.");

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "AI connection failed");
    }

    show(outputId, data.result || "No result generated.");
  } catch (error) {
    show(outputId, "AI Error: " + error.message);
  } finally {
    button.disabled = false;
  }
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

  if (!idea)
    return show("imageOutput", "Please describe your image first.");

  const prompt =
    `Create a detailed image generation prompt for: ${idea}.
    Visual style: ${$("imageStyle").value}.
    Include characters, background, lighting, composition,
    camera angle and consistent visual details.`;

  callAI("/api/image-prompt", prompt, "imageOutput", "makeImagePrompt");
};

$("makeVideoPlan").onclick = () => {
  const idea = $("videoIdea").value.trim();

  if (!idea)
    return show("videoOutput", "Please enter a video concept first.");

  const prompt =
    `Create a detailed video production plan for: ${idea}.
    Video format: ${$("videoFormat").value}.
    Divide into scenes with visual descriptions,
    actions, camera movements, narration and durations.
    Include an opening hook and closing scene.`;

  callAI("/api/video-prompt", prompt, "videoOutput", "makeVideoPlan");
};

$("makeVoiceScript").onclick = () => {
  const text = $("voiceText").value.trim();

  if (!text)
    return show("voiceOutput", "Please paste narration text first.");

  show("voiceOutput",
    `VOICEOVER SCRIPT\nLanguage: ${$("voiceLanguage").value}\n\n${text}\n\nRead clearly with natural pauses.`
  );
};
