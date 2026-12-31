// How many papers of the stack are drawn, counting from the top.
const MAX_DEPTH = 5;
const STORAGE_KEY = "spread";

const section = document.querySelector<HTMLElement>("#writing")!;
const list = section.querySelector("ol")!;
const spreadButton = section.querySelector<HTMLElement>("#spread")!;
const announcer = section.querySelector("[aria-live]")!;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const papers = [...list.children] as HTMLElement[];
// The same papers, ordered from the top of the stack to the bottom.
let stack = [...papers];
// Papers that are on their way out of the stack, which keep their own z-index.
const leaving = new Set<HTMLElement>();
let isSpread = false;

const random = (min: number, max: number) => min + Math.random() * (max - min);

function tilt(paper: HTMLElement, max: number) {
  const angle = random(0.8, max) * (Math.random() < 0.5 ? -1 : 1);
  paper.style.setProperty("--tilt", `${angle.toFixed(1)}deg`);
}

function arrange() {
  stack.forEach((paper, i) => {
    if (!leaving.has(paper)) {
      paper.style.setProperty("--z", `${stack.length - i}`);
      paper.style.visibility = isSpread || i < MAX_DEPTH ? "" : "hidden";
    }
    // Papers underneath the top one can't be read, so don't let them be focused.
    paper.inert = !isSpread && i > 0;
  });
}

// 1 pulls the top paper out to the right and tucks it under the stack. -1 pulls
// the bottom paper out to the left and drops it on top.
function shuffle(direction: number) {
  const hadFocus = list.contains(document.activeElement);

  if (direction > 0) stack.push(stack.shift()!);
  else stack.unshift(stack.pop()!);
  const paper = stack.at(direction > 0 ? -1 : 0)!;

  if (!reducedMotion.matches) {
    // Start from wherever the paper is now, in case it's still moving.
    const { translate, rotate } = getComputedStyle(paper);
    paper.getAnimations().forEach((animation) => animation.cancel());

    leaving.add(paper);
    paper.style.setProperty("--z", `${direction > 0 ? stack.length + 1 : 0}`);
    paper.style.visibility = "";

    const out = {
      translate: `${direction * random(102, 116)}% ${random(-7, 5)}%`,
      rotate: `${direction * random(4, 13)}deg`,
    };
    paper.animate([{ translate, rotate }, out], {
      duration: random(190, 250),
      easing: "cubic-bezier(.3, .1, .5, 1)",
    }).onfinish = () => {
      leaving.delete(paper);
      arrange();
      paper.animate([out, {}], {
        duration: random(300, 400),
        easing: "cubic-bezier(.3, 1.1, .5, 1)",
      });
    };
  }

  // The moved paper lands at a new angle, and nudges the others along the way.
  stack.forEach((other, i) => tilt(other, i ? 5 : 2.5));
  arrange();

  if (hadFocus) stack[0].querySelector("a")?.focus({ preventScroll: true });
  announcer.textContent =
    stack[0].querySelector("a")?.textContent ?? "Blank sheet of paper";
}

function setSpread(value: boolean) {
  isSpread = value;
  section.classList.toggle("spread", value);
  spreadButton.textContent = value ? "Stack up" : "Spread out";
  arrange();
}

// Lays the papers out, or stacks them back up, then slides everything that
// moved from its old position to its new one with transforms alone.
function toggleSpread() {
  const movers = [...papers, section.nextElementSibling as HTMLElement];
  // An element's center is the same no matter how it's rotated.
  const getCenters = () =>
    movers.map((mover) => {
      const { x, y, width, height } = mover.getBoundingClientRect();
      return [x + width / 2, y + height / 2];
    });

  const before = getCenters();
  setSpread(!isSpread);
  sessionStorage.setItem(STORAGE_KEY, isSpread ? "1" : "");
  if (reducedMotion.matches) return;

  movers.forEach((mover) =>
    mover.getAnimations().forEach((animation) => animation.cancel()),
  );
  const after = getCenters();
  movers.forEach((mover, i) => {
    const dx = before[i][0] - after[i][0];
    const dy = before[i][1] - after[i][1];
    mover.animate([{ translate: `${dx}px ${dy}px` }, {}], {
      duration: random(420, 560),
      easing: "cubic-bezier(.3, 1.1, .4, 1)",
    });
  });
  papers.forEach((paper) => tilt(paper, isSpread ? 2.5 : 5));
}

// Marks the one paper that the view transition to and from its article morphs.
function markOpen(paper: HTMLElement) {
  list.querySelector(".open")?.classList.remove("open");
  paper.classList.add("open");
}

section.addEventListener("click", ({ target }) => {
  const element = target as Element;
  const arrow = element.closest<HTMLElement>("[data-direction]");
  if (arrow) shuffle(Number(arrow.dataset.direction));
  else if (element === spreadButton) toggleSpread();
  else if (element.closest("a")) markOpen(element.closest("li")!);
});

section.addEventListener("keydown", (event) => {
  if (isSpread || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "ArrowRight") shuffle(1);
  else if (event.key === "ArrowLeft") shuffle(-1);
});

// When you come back from an article, its paper is on top of the stack.
const opened = stack.findIndex(
  (paper) => paper.querySelector("a")?.href === document.referrer,
);
if (document.referrer && opened >= 0) {
  stack = [...stack.slice(opened), ...stack.slice(0, opened)];
  markOpen(stack[0]);
}
setSpread(!!sessionStorage.getItem(STORAGE_KEY));

// Makes this file a module, so its names don't clash with the DOM's globals.
export {};
