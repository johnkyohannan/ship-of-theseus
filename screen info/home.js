const latestUpdate = {
  date: "October 9, 2026",
  text: "update text goes here"
};

// Element selection
const updateBox = document.getElementById("update-box");

// build  date and text line, then add them to the box.
function showLatestUpdate() {
  const dateLine = document.createElement("p");
  dateLine.textContent = latestUpdate.date;
  dateLine.className = "update-date";

  const textLine = document.createElement("p");
  textLine.textContent = latestUpdate.text;

  updateBox.appendChild(dateLine);
  updateBox.appendChild(textLine);
}

showLatestUpdate();