const imageInput = document.getElementById("imageInput");
const result = document.getElementById("result");
const loader = document.getElementById("loader");

/* OCR */
function scanImage() {
  const file = imageInput.files[0];
  if (!file) {
    alert("Please select an image");
    return;
  }

  loader.style.display = "block";
  result.value = "";

  Tesseract.recognize(file, "eng", {
    logger: m => {
      if (m.status === "recognizing text") {
        loader.innerText = `Scanning ${Math.floor(m.progress * 100)}%`;
      }
    }
  })
  .then(({ data }) => {
    loader.style.display = "none";
    result.value = data.text.trim() || "No text found";
  })
  .catch(() => {
    loader.style.display = "none";
    result.value = "OCR failed";
  });
}

/* COPY */
function copyText() {
  if (!result.value) return;
  result.select();
  document.execCommand("copy");
  alert("Copied!");
}

/* TXT */
function downloadTXT() {
  if (!result.value) return;
  const blob = new Blob([result.value], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "Pic2Text.txt";
  a.click();
}

/* PDF (SAFE & SIMPLE) */
function downloadPDF() {
  if (!result.value.trim()) {
    alert("No text to export");
    return;
  }

  // New window for print
  const win = window.open("", "_blank");

  win.document.write(`
    <html>
      <head>
        <title>Pic2Text PDF</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            white-space: pre-wrap;
          }
        </style>
      </head>
      <body>
        ${result.value.replace(/</g, "&lt;").replace(/>/g, "&gt;")}
      </body>
    </html>
  `);

  win.document.close();

  // Wait & trigger print
  setTimeout(() => {
    win.print();
  }, 500);
}