import { getProject, types as t } from "@theatre/core";

/*
 * Theatre.js drives the whole film. One sheet ("Scene"), one sequence 10 units long; the page
 * scroll position is mapped onto that sequence (see ScrollTimeline). Sections claim a slice of it
 * with data-scene="start,end" in the DOM:
 *
 *   0       hero      the TVs warm up, the big one types out a terminal
 *   2–2.8   about     camera drifts left, the set sits on the right
 *   4–6     work      close on the big tube, which changes channel for each project
 *   7–7.4   journey   close on the big tube again (left), which shows each role as a teletext page
 *   8.3–8.6 stack     close on the big tube (left) so its teletext skill list is readable
 *   10      contact   front again, the set switches off
 *
 * Editing: run `npm run dev` and open http://localhost:3000/?studio. Theatre Studio opens on top of
 * the page; scrub the timeline and move keyframes. When happy, "Export" in Studio downloads a JSON
 * file: save it as components/three/theatre-state.json and return it from loadState() below.
 * (In Studio mode the scroll no longer moves the playhead, so the timeline can be scrubbed freely.)
 */

export const SEQUENCE_LENGTH = 10;

// ease-in-out (cubic-bezier .65,0,.35,1) on every keyframe
const HANDLES = [0.35, 1, 0.65, 0];

// object → prop path → [[time, value], …]
const KEYFRAMES = {
  Camera: {
    // desktop framing: hero/about/work put the TVs on the right (copy on the left),
    // journey/stack put them on the left (panel on the right), contact centres them
    "position.x": [[0, -1.5], [2, -1.6], [2.8, -1.4], [4, -0.6], [6, -0.5], [7, 0.25], [7.4, 0.2], [8.3, 0.38], [8.6, 0.36], [10, -0.1]],
    "position.y": [[0, 2.0], [2, 1.5], [2.8, 1.4], [4, 0.95], [6, 0.9], [7, 0.95], [7.4, 0.9], [8.3, 0.95], [8.6, 0.92], [10, 2.0]],
    "position.z": [[0, 9.3], [2, 6.0], [2.8, 5.6], [4, 3.45], [6, 3.25], [7, 3.7], [7.4, 3.55], [8.3, 3.75], [8.6, 3.65], [10, 8.6]],
    "target.x": [[0, -2.35], [2, -2.25], [2.8, -2.05], [4, -0.85], [6, -0.78], [7, 0.3], [7.4, 0.3], [8.3, 0.48], [8.6, 0.48], [10, -0.1]],
    "target.y": [[0, 1.15], [2, 1.0], [2.8, 0.95], [4, 0.8], [6, 0.8], [7, 0.8], [7.4, 0.8], [8.3, 0.8], [10, 0.75]],
    "target.z": [[0, 0], [2, 0.2], [4, 0.58], [6, 0.58], [7, 0.58], [7.4, 0.58], [8.3, 0.58], [10, 0]],
    // portrait phones only: how far the subject is lifted above centre, and how much bigger it is drawn
    "portrait.lift": [[0, 0.5], [2, 0.42], [4, 0.55], [6, 0.55], [7, 0.5], [7.4, 0.5], [8.3, 0.5], [8.6, 0.5], [10, 0.08]],
    "portrait.zoom": [[0, 1.7], [2, 1.5], [4, 1.2], [6, 1.2], [7, 1.2], [7.4, 1.2], [8.3, 1.2], [8.6, 1.2], [10, 1.5]],
    fov: [[0, 32], [2, 34], [4, 30], [6, 30], [7, 30], [7.4, 30], [8.3, 30], [10, 34]],
  },
  Tv: {
    // power 1 → 0 at the end: the set switches off with the old line-then-dot
    power: [[0, 1], [9.3, 1], [10, 0]],
    glow: [[0, 1.2], [4, 1.45], [6, 1.45], [7, 1.1], [9.3, 1.3]],
    noise: [[0, 0.06], [4, 0.02], [6, 0.02], [7, 0.02], [7.4, 0.02], [8.3, 0.03], [9.3, 0.06], [10, 0.08]],
  },
  Lights: {
    key: [[0, 70], [2, 80], [4, 30], [6, 30], [7, 34], [7.4, 34], [8.3, 36], [8.6, 36], [10, 55]],
    rim: [[0, 40], [4, 20], [7, 60], [10, 45]],
    env: [[0, 0.35], [4, 0.2], [6, 0.2], [7, 0.4], [10, 0.3]],
  },
};

const trackId = (obj, path) => `${obj}:${path}`.replace(/[^\w]/g, "_");

function buildState() {
  const tracksByObject = {};
  for (const [obj, props] of Object.entries(KEYFRAMES)) {
    const trackData = {};
    const trackIdByPropPath = {};
    for (const [path, frames] of Object.entries(props)) {
      const id = trackId(obj, path);
      const pathKey = JSON.stringify(path.split("."));
      trackIdByPropPath[pathKey] = id;
      trackData[id] = {
        type: "BasicKeyframedTrack",
        __debugName: `${obj}:${pathKey}`,
        keyframes: frames.map(([position, value], i) => ({
          id: `${id}_${i}`,
          position,
          connectedRight: true,
          handles: HANDLES,
          type: "bezier",
          value,
        })),
      };
    }
    tracksByObject[obj] = { trackData, trackIdByPropPath };
  }
  return {
    sheetsById: {
      Scene: {
        staticOverrides: { byObject: {} },
        sequence: { subUnitsPerUnit: 30, length: SEQUENCE_LENGTH, type: "PositionalSequence", tracksByObject },
      },
    },
    definitionVersion: "0.4.0",
    revisionHistory: [],
  };
}

// To ship a Studio export instead of the table above:
//   import exported from "./theatre-state.json";  …and return `exported` here.
const loadState = () => buildState();

let theatre = null;

/** Creates the project once (it survives navigating away and back). Studio only in dev with ?studio. */
export function initTheatre() {
  if (theatre) return theatre;
  theatre = (async () => {
    let studio = false;
    if (process.env.NODE_ENV !== "production" && new URLSearchParams(location.search).has("studio")) {
      const mod = await import("@theatre/studio");
      mod.default.initialize();
      studio = true;
    }
    const project = getProject("Rahul Sourv Portfolio", { state: loadState() });
    await project.ready;
    const sheet = project.sheet("Scene");
    const objects = {
      camera: sheet.object("Camera", {
        position: t.compound({ x: -1.3, y: 1.9, z: 8.4 }),
        target: t.compound({ x: -2.0, y: 1.2, z: 0 }),
        fov: t.number(32, { range: [12, 80] }),
        portrait: t.compound({
          lift: t.number(0.3, { range: [-1, 1] }),
          zoom: t.number(1.15, { range: [0.5, 3] }),
        }),
      }),
      tv: sheet.object("Tv", {
        power: t.number(1, { range: [0, 1] }),
        glow: t.number(1.2, { range: [0, 4] }),
        noise: t.number(0.06, { range: [0, 1] }),
      }),
      lights: sheet.object("Lights", {
        key: t.number(70, { range: [0, 200] }),
        rim: t.number(40, { range: [0, 200] }),
        env: t.number(0.35, { range: [0, 3] }),
      }),
    };
    return { project, sheet, objects, studio };
  })();
  return theatre;
}
