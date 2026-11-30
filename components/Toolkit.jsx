"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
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
import { toolkit } from "@/lib/data";
import { SectionLabel, RevealWords } from "./ui";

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

const tileVariants = {
  hidden: { opacity: 0, scale: 0.6, y: 12 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 20 } },
};

function LogoTile({ name }) {
  const [Icon, color] = ICONS[name] ?? [TbCube];
  const brand = Boolean(color);

  return (
    <motion.li variants={tileVariants} className="group/tile relative">
      <div
        role="img"
        aria-label={name}
        tabIndex={0}
        style={{ "--brand": color ?? "#38bdf8" }}
        className="flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-ink/60 outline-none transition-all duration-300 ease-expo hover:-translate-y-1 hover:border-[var(--brand)] hover:shadow-[0_10px_30px_-10px_var(--brand)] focus-visible:-translate-y-1 focus-visible:border-[var(--brand)] md:h-16 md:w-16"
      >
        <Icon
          aria-hidden
          className={`h-7 w-7 transition-all duration-300 group-hover/tile:scale-110 md:h-8 md:w-8 ${
            brand ? "" : "text-bone/70 group-hover/tile:text-brand"
          }`}
          style={brand ? { color } : undefined}
        />
      </div>
      {/* Name appears only on hover / focus — the tile itself is logo-only */}
      <span className="pointer-events-none absolute -top-9 left-1/2 z-10 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md bg-bone px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-ink opacity-0 transition-all duration-200 group-hover/tile:translate-y-0 group-hover/tile:opacity-100 group-focus-within/tile:translate-y-0 group-focus-within/tile:opacity-100">
        {name}
      </span>
    </motion.li>
  );
}

function SpotlightCard({ group, index }) {
  const ref = useRef(null);

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: (index % 3) * 0.08 }}
      className="group relative rounded-2xl border border-line bg-ink-2/60 p-7 md:p-8"
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(420px circle at var(--mx) var(--my), rgb(56 189 248 / 0.14), transparent 60%)",
        }}
      />
      <div className="relative">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-semibold tracking-tight">{group.title}</h3>
          <span className="font-mono text-[11px] text-muted">0{index + 1}</span>
        </div>
        <motion.ul
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ staggerChildren: 0.05, delayChildren: 0.2 + (index % 3) * 0.08 }}
          className="mt-10 flex flex-wrap gap-3"
        >
          {group.items.map((item) => (
            <LogoTile key={item} name={item} />
          ))}
        </motion.ul>
      </div>
    </motion.div>
  );
}

export default function Toolkit() {
  const root = useRef(null);
  const { scrollYProgress } = useScroll({ target: root, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["-15%", "5%"]);

  return (
    <section ref={root} className="relative overflow-hidden px-5 py-28 md:px-10 md:py-40">
      <motion.div
        aria-hidden
        style={{ x }}
        className="text-outline pointer-events-none absolute left-0 top-10 whitespace-nowrap font-display text-[22vw] font-bold uppercase leading-none tracking-tighter"
      >
        Toolkit · Toolkit
      </motion.div>

      <div className="relative">
        <SectionLabel index="04">Toolkit</SectionLabel>
        <h2 className="mt-8 max-w-4xl font-display text-6xl font-semibold leading-[0.92] tracking-[-0.04em] md:text-8xl">
          <RevealWords text="The stack I" className="block" />
          <span className="block">
            <RevealWords text="reach for" delay={0.08} />{" "}
            <span className="font-serif font-normal italic text-brand">
              <RevealWords text="daily." delay={0.16} />
            </span>
          </span>
        </h2>

        <div className="mt-16 grid gap-4 md:mt-24 md:grid-cols-2 lg:grid-cols-3">
          {toolkit.map((g, i) => (
            <SpotlightCard key={g.title} group={g} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
