let timer: number | undefined;

export function showToast(msg: string) {
  let el = document.getElementById("xyg-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "xyg-toast";
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  if (timer) window.clearTimeout(timer);
  timer = window.setTimeout(() => el!.classList.remove("show"), 2200);
}