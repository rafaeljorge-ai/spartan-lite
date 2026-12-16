const themeButton = document.querySelector(".theme");
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  themeButton.setAttribute("aria-pressed", String(dark));
}

setTheme(systemTheme.matches);
themeButton.addEventListener("click", () => {
  setTheme(themeButton.getAttribute("aria-pressed") !== "true");
});
