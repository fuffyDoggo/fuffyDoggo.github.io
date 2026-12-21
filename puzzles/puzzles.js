function imgClicked(button) {
  let toCopy = button.dataset.toCopy;

  navigator.clipboard.writeText(toCopy);
}

let answerHashes = {};

async function getHashes() {
  try {
    const JSONdata = await fetch("answers.json");
    answerHashes = await JSONdata.json();
  } catch (err) {
    console.error("error loading answers:", err);
  }
}

async function superHash(input, salt, iterations) {
  const encoder = new TextEncoder();

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(input),
    "PBKDF2",
    false,
    ["deriveBits"],
  );

  const data = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations: iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );

  const hash = Array.from(new Uint8Array(data))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  return hash;
}

async function checkAnswer(button, lower) {
  const puzzleId = button.closest(".grid-item").id;
  const input = button.parentElement.querySelector("input");
  let answer = input.value.trim();
  if (!answer) return;
  if (lower) answer = answer.toLowerCase();

  button.textContent = "...";

  await new Promise((r) => setTimeout(r, 1000));

  const answerHash = await superHash(answer, puzzleId, 1000_000);

  button.textContent = "ENTER";
  if (answerHash === answerHashes[puzzleId]) {
    button.disabled = true;
    input.disabled = true;
  }
}

getHashes();
