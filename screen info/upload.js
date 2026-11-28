const instructions = [
  "instructions go here blah blah blah"
];

const instructionsList = document.getElementById("instructions-list");
const form = document.getElementById("upload-form");
const fileInput = document.getElementById("files");
const fileBox = document.getElementById("file-box");
const fileList = document.getElementById("file-list");
const message = document.getElementById("message");

const selectedFiles = [];

function showInstructions() {
  for (const text of instructions) {
    const item = document.createElement("li");
    item.textContent = text;
    instructionsList.appendChild(item);
  }
}

// error/success
function showMessage(text, type) {
  message.textContent = text;
  message.className = "message " + type;
}

function addFiles(files) {
  for (const file of files) {
    selectedFiles.push(file);

    const item = document.createElement("li");
    item.textContent = file.name;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.className = "remove-button";

    // Node deletion: take the file out of the array and the <li> off the page.
    removeButton.addEventListener("click", function () {
      selectedFiles.splice(selectedFiles.indexOf(file), 1);
      item.remove();
    });

    item.appendChild(removeButton);
    fileList.appendChild(item);
  }
}

// ===== Event handling =====

// 1. The visitor picks files with the file chooser.
fileInput.addEventListener("change", function () {
  addFiles(fileInput.files);
  fileInput.value = "";   // reset so the same file can be picked again
});

// 2. The visitor drags files into the box.
fileBox.addEventListener("dragover", function (event) {
  event.preventDefault();   // required, or the browser opens the file instead
  fileBox.classList.add("highlight");
});
fileBox.addEventListener("dragleave", function () {
  fileBox.classList.remove("highlight");
});
fileBox.addEventListener("drop", function (event) {
  event.preventDefault();
  fileBox.classList.remove("highlight");
  addFiles(event.dataTransfer.files);
});

// 3. The visitor clicks Submit: send each file to the server with fetch.
form.addEventListener("submit", async function (event) {
  event.preventDefault();   // stop the page from reloading

  if (selectedFiles.length === 0) {
    showMessage("Please choose at least one file first.", "error");
    return;
  }

  try {
    for (const file of selectedFiles) {
      const request = {
        method: "POST",
        headers: { "X-File-Name": encodeURIComponent(file.name) },
        body: file
      };
      const response = await fetch("/upload", request);
      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }
    }
    showMessage("generic success message", "success");
    selectedFiles.length = 0;   // empty the array
    fileList.innerHTML = "";    // remove the file rows from the page
  } catch (error) {
    showMessage("generic failure message", "error");
  }
});

showInstructions();