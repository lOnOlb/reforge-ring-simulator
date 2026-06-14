const ringSelect = document.getElementById("ringSelect");
const talismanSelect = document.getElementById("talismanSelect");
const attemptInput = document.getElementById("attemptInput");
const chanceText = document.getElementById("chanceText");
const nicknameToggle = document.getElementById("nicknameToggle");
const nicknameArea = document.getElementById("nicknameArea");
const nicknameList = document.getElementById("nicknameList");
const clearNicknamesButton = document.getElementById("clearNicknamesButton");
const runButton = document.getElementById("runButton");
const resetButton = document.getElementById("resetButton");

const resultPanel = document.getElementById("resultPanel");
const conditionText = document.getElementById("conditionText");
const summaryChanceText = document.getElementById("summaryChanceText");
const summaryAttemptText = document.getElementById("summaryAttemptText");
const successCountText = document.getElementById("successCountText");
const failCountText = document.getElementById("failCountText");
const resultList = document.getElementById("resultList");

function clampAttempts(value) {
  const numberValue = Number(value);

  if (Number.isNaN(numberValue) || numberValue < 1) {
    return 1;
  }

  if (numberValue > 30) {
    return 30;
  }

  return Math.floor(numberValue);
}

function selectedLabel(selectElement) {
  const option = selectElement.options[selectElement.selectedIndex];
  return option.dataset.label || option.textContent.trim();
}

function getChance() {
  const ringChance = Number(ringSelect.value);
  const talismanBonus = Number(talismanSelect.value);
  return ringChance + talismanBonus;
}

function updateChanceText() {
  chanceText.textContent = `${getChance()}%`;
}

function updateNicknameInputs() {
  const attempts = clampAttempts(attemptInput.value);
  attemptInput.value = attempts;

  if (!nicknameToggle.checked) {
    nicknameArea.classList.add("hidden");
    nicknameList.innerHTML = "";
    return;
  }

  nicknameArea.classList.remove("hidden");

  const oldValues = Array.from(nicknameList.querySelectorAll("input")).map((input) => input.value);
  nicknameList.innerHTML = "";

  for (let i = 1; i <= attempts; i += 1) {
    const wrapper = document.createElement("div");
    wrapper.className = "nicknameItem";

    const label = document.createElement("label");
    label.setAttribute("for", `nickname-${i}`);
    label.textContent = `${i}회차 닉네임`;

    const input = document.createElement("input");
    input.id = `nickname-${i}`;
    input.type = "text";
    input.maxLength = 20;
    input.placeholder = `${i}회차`;
    input.value = oldValues[i - 1] || "";

    wrapper.appendChild(label);
    wrapper.appendChild(input);
    nicknameList.appendChild(wrapper);
  }
}

function getNicknames(attempts) {
  if (!nicknameToggle.checked) {
    return Array.from({ length: attempts }, (_, index) => `${index + 1}회차`);
  }

  const inputs = Array.from(nicknameList.querySelectorAll("input"));

  return Array.from({ length: attempts }, (_, index) => {
    const value = inputs[index]?.value.trim();
    return value || `${index + 1}회차`;
  });
}

function runSimulation() {
  const attempts = clampAttempts(attemptInput.value);
  attemptInput.value = attempts;

  const chance = getChance();
  const ringName = selectedLabel(ringSelect);
  const talismanName = selectedLabel(talismanSelect);
  const nicknames = getNicknames(attempts);

  let successCount = 0;
  const results = [];

  for (let i = 0; i < attempts; i += 1) {
    const success = Math.random() * 100 < chance;

    if (success) {
      successCount += 1;
    }

    results.push({
      name: nicknames[i],
      success,
    });
  }

  renderResults({
    condition: `${ringName} + ${talismanName}`,
    chance,
    attempts,
    successCount,
    failCount: attempts - successCount,
    results,
  });
}

function renderResults(summary) {
  resultPanel.classList.remove("hidden");

  conditionText.textContent = summary.condition;
  summaryChanceText.textContent = `${summary.chance}%`;
  summaryAttemptText.textContent = `${summary.attempts}회`;
  successCountText.textContent = `${summary.successCount}회`;
  failCountText.textContent = `${summary.failCount}회`;

  resultList.innerHTML = "";

  summary.results.forEach((result) => {
    const item = document.createElement("div");
    item.className = `resultItem ${result.success ? "success" : "fail"}`;

    const name = document.createElement("span");
    name.className = "name";
    name.textContent = result.name;

    const status = document.createElement("span");
    status.className = "status";
    status.textContent = result.success ? "성공" : "실패";

    item.appendChild(name);
    item.appendChild(status);
    resultList.appendChild(item);
  });

  resultPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetResults() {
  resultPanel.classList.add("hidden");
  resultList.innerHTML = "";
  conditionText.textContent = "-";
  summaryChanceText.textContent = "-";
  summaryAttemptText.textContent = "-";
  successCountText.textContent = "-";
  failCountText.textContent = "-";
}

function clearNicknames() {
  nicknameList.querySelectorAll("input").forEach((input) => {
    input.value = "";
  });
}

ringSelect.addEventListener("change", updateChanceText);
talismanSelect.addEventListener("change", updateChanceText);
attemptInput.addEventListener("input", updateNicknameInputs);
attemptInput.addEventListener("blur", updateNicknameInputs);
nicknameToggle.addEventListener("change", updateNicknameInputs);
clearNicknamesButton.addEventListener("click", clearNicknames);
runButton.addEventListener("click", runSimulation);
resetButton.addEventListener("click", resetResults);

updateChanceText();
updateNicknameInputs();
