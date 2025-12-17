async function checkPassword() {
  const password = document.getElementById("password").value;
  const fileDiv = document.getElementById("file-content");
  const gifDiv = document.getElementById("gif-container");

  fileDiv.textContent = "";
  gifDiv.innerHTML = "";

  const res = await fetch("/api/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  const data = await res.json();

  if (data.authorized === true) {
    const file = await fetch("/api/get-file", {
      headers: { "X-Client-Authorized": "true" },
    });
    const text = await file.text();

    
    if (/nexus\{.+\}/.test(text.trim())) {
  fileDiv.textContent = text.trim();
} else {
  fileDiv.textContent = 'Something went wrong!';
}


   
    gifDiv.innerHTML = `
      <video class="gif" autoplay loop muted>
        <source src="gifs/correct.mp4" type="video/mp4">
      </video>
    `;
  } else {
    fileDiv.textContent = "Incorrect password!";
    gifDiv.innerHTML = `
      <video class="gif" autoplay loop muted>
        <source src="gifs/wrong.mp4" type="video/mp4">
      </video>
    `;
  }
}
