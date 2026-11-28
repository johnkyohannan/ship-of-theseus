// Ship of Theseus - main script
// This file shows and hides the page sections and holds the app data.

// The app's data lives here so all screens can use it
var appData = {
  language: "",
  originalCode: "",
  cleanedCode: "",
  explanation: "",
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
var navHome = document.getElementById("nav-home");
var navUpload = document.getElementById("nav-upload");
var navReview = document.getElementById("nav-review");
var navDebug = document.getElementById("nav-debug");
var navExplanation = document.getElementById("nav-explanation");
var navSecurity = document.getElementById("nav-security");
var navExport = document.getElementById("nav-export");

navHome.onclick = function () { showSection("home"); };
navUpload.onclick = function () { showSection("upload"); };
navReview.onclick = function () { showSection("review"); };
navDebug.onclick = function () { showSection("debug"); };
navExplanation.onclick = function () { showSection("explanation"); };
navSecurity.onclick = function () { showSection("security"); };
navExport.onclick = function () { showSection("export"); };

// Submit button: save the code and go to the review screen
var submitBtn = document.getElementById("submit-btn");

submitBtn.onclick = function () {
  var codeBox = document.getElementById("code-input");
  var langBox = document.getElementById("language");

  appData.originalCode = codeBox.value;
  appData.language = langBox.value;

  // Fill in the review screen
  document.getElementById("review-code").textContent = appData.originalCode;
  document.getElementById("review-language").textContent = appData.language;

  showSection("review");
};

// Start on the home screen
showSection("home");
