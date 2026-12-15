"use client";

import {
  SiReact,
  SiJavascript,
  SiHtml5,
  SiCss,
  SiTailwindcss,
  SiNodedotjs,
  SiExpress,
  SiMongodb,
  SiMysql,
  SiJsonwebtokens,
  SiPostman,
  SiGit,
  SiGithub,
  SiNpm,
  SiVercel,
} from "react-icons/si";
import {
  TbBrandFramerMotion,
  TbDevices,
  TbComponents,
  TbApi,
  TbDatabaseEdit,
  TbPlugConnected,
  TbSql,
  TbDatabaseShare,
  TbHash,
  TbShieldLock,
  TbKey,
  TbChecklist,
  TbApiApp,
  TbBinaryTree,
  TbCube,
  TbTerminal2,
  TbDatabase,
  TbChartLine,
} from "react-icons/tb";
import { VscVscode } from "react-icons/vsc";
import { FaJava } from "react-icons/fa";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { toolkit } from "@/lib/data";
import { sceneState } from "@/lib/scene-state";
import { STACK_PROPS } from "./three/teletext";
import { Chapter, ChapterHead } from "./Chapter";

// name -> [Icon, brand colour]. No colour = concept icon (no official logo), drawn in bone.
const ICONS = {
  "React.js": [SiReact, "#61DAFB"],
  "JavaScript (ES6+)": [SiJavascript, "#F7DF1E"],
  HTML5: [SiHtml5, "#E34F26"],
  CSS3: [SiCss, "#1572B6"],
  "Tailwind CSS": [SiTailwindcss, "#06B6D4"],
  "Framer Motion": [TbBrandFramerMotion, "#FFF312"],
  "Responsive Design": [TbDevices],
  "Component Architecture": [TbComponents],
  "Node.js": [SiNodedotjs, "#5FA04E"],
  "Express.js": [SiExpress, "var(--color-bone)"],
  "REST APIs": [TbApi],
  "CRUD Operations": [TbDatabaseEdit],
  "Frontend ↔ Backend Integration": [TbPlugConnected],
  MongoDB: [SiMongodb, "#47A248"],
  MySQL: [SiMysql, "#5FA8DC"], // brand #4479A1, lightened for contrast on dark
  SQL: [TbSql],
  "Database Integration": [TbDatabaseShare],
  "JWT Authentication": [SiJsonwebtokens, "#FB015B"],
  "Bcrypt Hashing": [TbHash],
  "Protected Routes": [TbShieldLock],
  Authorization: [TbKey],
  "Input Validation": [TbChecklist],
  Postman: [SiPostman, "#FF6C37"],
  "Third-party APIs": [TbApiApp],
  Git: [SiGit, "#F05032"],
  GitHub: [SiGithub, "var(--color-bone)"],
  "VS Code": [VscVscode, "#22A6F2"],
  npm: [SiNpm, "#CB3837"],
  Vercel: [SiVercel, "var(--color-bone)"],
  Java: [FaJava, "#F89820"],
  "Data Structures & Algorithms": [TbBinaryTree],
  OOP: [TbCube],
  "Operating Systems": [TbTerminal2],
  DBMS: [TbDatabase],
  "Complexity Analysis": [TbChartLine],
};

function Tool({ name }) {
  const [Icon, color] = ICONS[name] ?? [TbCube];
  return (
    <li className="flex items-center gap-2 rounded-[4px] border border-line px-2.5 py-1.5 text-[13px]">
      <Icon aria-hidden className={`h-4 w-4 shrink-0 ${color ? "" : "text-bone/70"}`} style={color ? { color } : undefined} />
      {name}
    </li>
  );
}

/*
 * Stack. Every layer of the stack lives in a piece of the bench: the console is the frontend, the
 * circuit board the backend, the cassette deck the databases… Click a piece in the 3D scene (or a
 * key on the remote) and the big TV tunes to that layer's teletext page.
 */
export default function Toolkit() {
  const root = useRef(null);
  const [selected, setSelected] = useState(0);
  const [hover, setHover] = useState(null);

  useEffect(() => {
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: "top 55%",
      end: "bottom 45%",
      onToggle: (self) => {
        sceneState.stack.active = self.isActive;
        if (!self.isActive) sceneState.stack.hover = null;
        sceneState.screen = self.isActive ? `s:${sceneState.stack.selected}` : null;
      },
    });
    const onPick = (e) => setSelected(e.detail);
    const onHover = (e) => setHover(e.detail);
    window.addEventListener("bench-pick", onPick);
    window.addEventListener("bench-hover", onHover);
    return () => {
      st.kill();
      sceneState.stack.active = false;
      window.removeEventListener("bench-pick", onPick);
      window.removeEventListener("bench-hover", onHover);
    };
  }, []);

  useEffect(() => {
    sceneState.stack.selected = selected;
    if (sceneState.stack.active) sceneState.screen = `s:${selected}`;
  }, [selected]);

  const hoverIndex = hover ? STACK_PROPS.indexOf(hover) : -1; // a bench piece under the pointer lights its button

  return (
    <div ref={root}>
      <Chapter id="stack" scene="8.3,8.6" side="right">
        <div className="panel w-full max-w-[400px] p-6 md:p-7">
          <ChapterHead title="What I work with." />
          <p className="mt-3 text-[15px] leading-relaxed text-bone/70 max-md:hidden">
            Six layers, front to back. Pick one and the big screen shows its skills.
          </p>

          {/* phones: the panel would cover the TV, so every layer is listed right here */}
          <dl className="mt-5 space-y-4 md:hidden">
            {toolkit.map((g) => (
              <div key={g.title}>
                <dt className="text-sm font-semibold">{g.title}</dt>
                <dd>
                  <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={`${g.title} skills`}>
                    {g.items.map((item) => (
                      <Tool key={item} name={item} />
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>

          <div role="group" aria-label="Stack layers" className="mt-5 grid grid-cols-2 gap-2 max-md:hidden">
            {toolkit.map((g, i) => {
              const on = i === selected;
              const lit = i === hoverIndex;
              return (
                <button
                  key={g.title}
                  onClick={() => setSelected(i)}
                  aria-pressed={on}
                  onMouseEnter={() => (sceneState.stack.hover = STACK_PROPS[i])}
                  onMouseLeave={() => (sceneState.stack.hover = null)}
                  className={`rounded-[4px] border px-3 py-2.5 text-left transition-all duration-300 ease-expo hover:-translate-y-0.5 active:translate-y-0 ${
                    on ? "border-brand bg-brand text-on-brand" : lit ? "border-bone/60" : "border-line hover:border-bone/50"
                  }`}
                >
                  <span className={`block text-xs ${on ? "text-on-brand" : "text-muted"}`}>
                    {g.items.length} skills
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold">{g.title}</span>
                </button>
              );
            })}
          </div>

          {/* the selected layer as a list too: recruiters scan these words */}
          <p className="hud mt-5 max-md:hidden">{toolkit[selected].title}</p>
          <ul className="mt-2 flex min-h-[6.5rem] flex-wrap content-start gap-1.5 max-md:hidden" aria-label={`${toolkit[selected].title} skills`}>
            {toolkit[selected].items.map((item) => (
              <Tool key={item} name={item} />
            ))}
          </ul>
        </div>
      </Chapter>
    </div>
  );
}
