// Ship of Theseus - main script
// Shows/hides sections, holds the app data, and talks to the server.

// The app's data lives here so all screens can use it
var appData = {
  language: "",
  originalCode: "",
  cleanedCode: "",
  explanation: "",
  tips: "",
  securityOld: "",
  securityNew: ""
};

// Grab all the sections
var sections = document.querySelectorAll(".section");

// Show one section, hide the rest
function showSection(name) {
  for (var i = 0; i < sections.length; i++) {
    if (sections[i].id === name) {
      sections[i].style.display = "block";
    } else {
      sections[i].style.display = "none";
    }
  }
}

// Wire up the nav links
document.getElementById("nav-home").onclick = function () { showSection("home"); };
document.getElementById("nav-upload").onclick = function () { showSection("upload"); };
document.getElementById("nav-review").onclick = function () { showSection("review"); };
document.getElementById("nav-debug").onclick = function () { showSection("debug"); };
document.getElementById("nav-explanation").onclick = function () { showSection("explanation"); };
document.getElementById("nav-security").onclick = function () { showSection("security"); };
document.getElementById("nav-export").onclick = function () { showSection("export"); };

// Submit button: save the code and go to the review screen
document.getElementById("submit-btn").onclick = function () {
  var codeBox = document.getElementById("code-input");
  var langBox = document.getElementById("language");

  appData.originalCode = codeBox.value;
  appData.language = langBox.value;

  // Fill in the review screen
  document.getElementById("review-code").textContent = appData.originalCode || "(no code pasted)";
  document.getElementById("review-language").textContent = appData.language;

  showSection("review");
};

// Clean button: ask the server (which asks OpenAI) to clean the code
var cleanBtn = document.getElementById("clean-btn");

cleanBtn.onclick = async function () {
  cleanBtn.textContent = "Working...";
  cleanBtn.disabled = true;

  try {
    var response = await fetch("/api/clean", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: appData.originalCode,
        language: appData.language
      })
    });

    var result = await response.json();

    if (!response.ok) {
      alert("Something went wrong: " + (result.error || response.status));
      return;
    }

    // Save everything the AI sent back
    appData.cleanedCode = result.cleanedCode;
    appData.explanation = result.explanation;
    appData.tips = result.tips;
    appData.securityOld = result.securityOld;
    appData.securityNew = result.securityNew;

    // Fill in the cleaned code screen
    document.getElementById("old-code").textContent = appData.originalCode;
    document.getElementById("new-code").textContent = appData.cleanedCode;

    // Fill in the explanation screen
    document.getElementById("explanation-text").textContent = appData.explanation;
    document.getElementById("tips-text").textContent = appData.tips;

    // Fill in the security screen
    document.getElementById("old-security").textContent = appData.securityOld;
    document.getElementById("new-security").textContent = appData.securityNew;

    // Fill in the export screen
    document.getElementById("final-code").textContent = appData.cleanedCode;

    showSection("debug");
  } catch (err) {
    alert("Could not reach the server. Is server.js running?");
  } finally {
    cleanBtn.textContent = "Clean My Code";
    cleanBtn.disabled = false;
  }
};

// Copy button on the debug screen
document.getElementById("copy-btn").onclick = function () {
  navigator.clipboard.writeText(appData.cleanedCode)
    .then(function () { alert("Copied the cleaned code!"); })
    .catch(function () { alert("Copy did not work."); });
};

// Copy and download buttons on the export screen
document.getElementById("export-copy-btn").onclick = function () {
  navigator.clipboard.writeText(appData.cleanedCode)
    .then(function () { alert("Copied the final code!"); })
    .catch(function () { alert("Copy did not work."); });
};

document.getElementById("export-download-btn").onclick = function () {
  var blob = new Blob([appData.cleanedCode], { type: "text/plain" });
  var link = document.createElement("a");
  link.href = URL.createObjectURL(blob);

  // Pick a file ending based on the language
  var endings = {
    "Python": ".py",
    "JavaScript": ".js",
    "Java": ".java",
    "C++": ".cpp",
    "Other": ".txt"
  };
  link.download = "cleaned-code" + (endings[appData.language] || ".txt");
  link.click();
};

// Start on the home screen
showSection("home");
