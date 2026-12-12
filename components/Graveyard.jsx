import { useState } from "react";
import { Logo } from "./icons";
import { Link } from "react-router-dom";
import { TombstoneComponent } from "./Tombstone";

const GRAVE_COUNT = 6;
const MIN_WIDTH = 40;
const MAX_WIDTH = 70;
const MIN_HEIGHT = 30;
const MAX_HEIGHT = 60;

// Card/image geometry, used to aim the moonlight at the moon.
const IMAGE_WIDTH = 400; // w-100
const IMAGE_HEIGHT = 132; // h-33
const IMAGE_PADDING_X = 12; // px-3
const MOON = {
  x: IMAGE_WIDTH - 20 - 18, // right-5 + half of size-9
  y: 12 + 18, // top-3 + half of size-9
};

const GRAVE_TONES = [
  {
    grave: "bg-[#0A0B0A] border-[#363C36]",
    cross: "bg-[#0A0B0A]",
  },
  {
    grave: "bg-[#0C0E0C] border-[#2C312C]",
    cross: "bg-[#0C0E0C]",
  },
  {
    grave: "bg-[#080908] border-[#3D433D]",
    cross: "bg-[#080908]",
  },
];

const GRAVE_SHAPES = [
  { name: "arch", className: "rounded-t-full" },
  { name: "soft", className: "rounded-t-[14px]" },
  {
    name: "gothic",
    className: "",
    style: { borderRadius: "50% 50% 0 0 / 25% 25% 0 0" },
  },
  { name: "cross", className: "rounded-t-2xl" },
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(items) {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

function assignShapeAndTone(graves) {
  const shapes = shuffle(GRAVE_SHAPES);
  const tones = shuffle(GRAVE_TONES);

  return graves.map((grave, index) => ({
    ...grave,
    shape: shapes[index % shapes.length],
    tone: tones[index % tones.length],
    depth: randInt(0, 2),
    gap: index === 0 ? 0 : randInt(6, 14),
  }));
}

// Every possible grave size on the width/height grid.
const GRAVE_SIZES = Array.from(
  { length: (MAX_WIDTH - MIN_WIDTH + 1) * (MAX_HEIGHT - MIN_HEIGHT + 1) },
  (_, index) => ({
    width: MIN_WIDTH + (index % (MAX_WIDTH - MIN_WIDTH + 1)),
    height: MIN_HEIGHT + Math.floor(index / (MAX_WIDTH - MIN_WIDTH + 1)),
  }),
);

// Compare sizes on a 0–1 scale so width and height count equally.
function sizeDistance(a, b) {
  const dx = (a.width - b.width) / (MAX_WIDTH - MIN_WIDTH);
  const dy = (a.height - b.height) / (MAX_HEIGHT - MIN_HEIGHT);
  return Math.hypot(dx, dy);
}

function rejectionGraves() {
  // Start from a random size, then repeatedly pick whichever remaining size is
  // farthest from all the ones already chosen (farthest-point sampling).
  const chosen = [GRAVE_SIZES[randInt(0, GRAVE_SIZES.length - 1)]];

  while (chosen.length < GRAVE_COUNT) {
    let best = null;
    let bestDistance = -1;

    for (const candidate of GRAVE_SIZES) {
      const nearest = chosen.reduce(
        (min, grave) => Math.min(min, sizeDistance(candidate, grave)),
        Infinity,
      );

      if (nearest > bestDistance) {
        best = candidate;
        bestDistance = nearest;
      }
    }

    chosen.push(best);
  }

  return shuffle(chosen);
}

function createGraves() {
  return assignShapeAndTone(rejectionGraves());
}

function Grave({ grave, children, className = "" }) {
  const isCross = grave.shape.name === "cross";
  const { nx, ny, angle } = grave.light;

  return (
    <div
      className={`relative border border-b-transparent ${grave.tone.grave} ${grave.shape.className} ${className}`}
      style={{
        width: `${grave.width}px`,
        height: `${grave.height}px`,
        marginLeft: `${grave.gap}px`,
        transform: `translateY(-${grave.depth}px)`,
        filter:
          `drop-shadow(${nx * 1.5}px ${ny * 1.5}px 1px rgba(255, 255, 255, 0.55)) ` +
          `drop-shadow(${nx * 6}px ${ny * 6}px 10px rgba(255, 255, 255, 0.22))`,
        ...grave.shape.style,
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius: "inherit",
          background: `linear-gradient(${angle}deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0) 55%)`,
        }}
      />
      {children}
      {isCross && (
        <span
          aria-hidden="true"
          className="absolute bottom-full left-1/2 -translate-x-1/2"
        >
          <span
            className={`ml-1.25 -mb-3 block h-6 w-1.5 rounded-sm ${grave.tone.cross}`}
          />
          <span
            className={`-mt-4.5 mb-1 block h-1.5 w-4 rounded-sm ${grave.tone.cross}`}
          />
        </span>
      )}
    </div>
  );
}

function GraveyardImage({graveNum}) {
  const [graves] = useState(createGraves);

  const litGraves = graves.map((grave, index) => {
    const left =
      IMAGE_PADDING_X +
      graves
        .slice(0, index)
        .reduce((sum, previous) => sum + previous.width + previous.gap, 0);
    const centerX = left + grave.width / 2;
    const centerY = IMAGE_HEIGHT - grave.height / 2;

    const dx = MOON.x - centerX;
    const dy = MOON.y - centerY;
    const length = Math.hypot(dx, dy) || 1;

    return {
      ...grave,
      light: {
        nx: dx / length,
        ny: dy / length,
        // CSS angle: 0deg = up, 90deg = right. +180 points away from the moon.
        angle: (Math.atan2(dx, -dy) * 180) / Math.PI + 180,
      },
    };
  });

  return (
    <div className="relative overflow-hidden">
      <div className="h-33 bg-linear-to-b from-[#0F120F] to-[#1C211C] w-full flex px-3 items-end">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-5 top-3 size-9"
        >
          <div className="absolute inset-0 rounded-full bg-white shadow-[0_0_30px_12px_rgba(255,255,255,0.35)]" />
        </div>
        {litGraves.filter((_, index) => index < graveNum).map((grave, index) => (
          <Grave key={index} grave={grave} />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 z-40 bg-linear-to-t from-[#161916] to-transparent to-35%" />
    </div>
  );
}

// Small tilts so the row of tombstones does not look perfectly machine-made.
// Kept at module scope so the scene does not reshuffle on every render.
const SCENE_TILTS = [-1.6, 1.2, -0.8, 1.8, -1.1, 0.9];

const NIGHT_STARS = Array.from({ length: 34 }, (_, index) => ({
  left: `${(index * 37 + 11) % 100}%`,
  top: `${(index * 53 + 7) % 56}%`,
  size: index % 7 === 0 ? "3px" : "2px",
  opacity: 0.18 + ((index * 13) % 5) * 0.12,
}));

/** Turns an API project into the shape TombstoneComponent expects. */
function toTombstoneProject(project) {
  const title = project.name ?? project.title ?? "Untitled";

  return {
    title,
    period: project.period ?? "",
    resurrected: Boolean(project.resurrected),
    epitaph: project.epitaph ?? "",
    author: project.author ?? {
      initials: title.slice(0, 2).toUpperCase(),
      handle: project.owner ?? "",
    },
    flowers: project.flowers ?? "0",
  };
}

/** GitHub details become metadata chips when the project has them. */
function toTombstoneMetadata(project) {
  const github = project.github;
  if (!github) return [];

  const metadata = [];

  if (github.main_language) {
    metadata.push({ type: "language", label: github.main_language });
  }
  if (github.stars !== undefined && github.stars !== null) {
    metadata.push({ type: "stars", label: String(github.stars) });
  }
  if (github.commits !== undefined && github.commits !== null) {
    metadata.push({ type: "commits", label: String(github.commits) });
  }

  return metadata;
}

function ProjectGrave({ project, index }) {
  const tilt = SCENE_TILTS[index % SCENE_TILTS.length];

  return (
    <Link
      to={`/projects/${project.id ?? project._id}`}
      className="group block shrink-0 rounded-[160px_160px_16px_16px] transition-transform duration-300 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
    >
      <div style={{ transform: `rotate(${tilt}deg)` }}>
        <TombstoneComponent
          project={toTombstoneProject(project)}
          metadata={toTombstoneMetadata(project)}
          className="transition-[filter,border-color] duration-300 group-hover:border-[#B3E378]/70 group-hover:drop-shadow-[0_0_24px_rgba(179,227,120,0.2)]"
        />
      </div>
    </Link>
  );
}

/**
 * Full graveyard scene for one graveyard, sharing the same night sky as the
 * card illustration.
 *
 * Each project is rendered with TombstoneComponent and links to its page.
 *
 * @param {Object} props
 * @param {Array<{ id?: string, _id?: string, name?: string, title?: string, epitaph?: string, github?: object }>} [props.projects]
 * @param {string} [props.className]
 */
export function GraveyardVisualization({ projects = [], className = "" }) {
  return (
    <section
      className={`relative overflow-hidden rounded-3xl border border-[#232823] bg-[#0D0F0D] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] ${className}`}
    >
      <div className="relative flex min-h-[30rem] flex-col overflow-hidden bg-linear-to-b from-[#0F120F] to-[#1C211C]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {NIGHT_STARS.map((star, index) => (
            <span
              key={index}
              className="absolute rounded-full bg-[#ece8df]"
              style={{
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                opacity: star.opacity,
              }}
            />
          ))}
          <div className="absolute right-8 top-8 size-14 rounded-full bg-[#ece8df] shadow-[0_0_70px_24px_rgba(236,232,223,0.18)]" />
          <div className="absolute right-6 top-7 size-5 rounded-full bg-[#d8d4ca]/60" />
          <div className="absolute right-15 top-14 size-3 rounded-full bg-[#d8d4ca]/50" />
        </div>

        <div className="relative z-10 mt-auto flex flex-wrap items-end justify-center gap-x-5 gap-y-8 px-5 pb-14 pt-24 sm:px-8">
          {projects.length > 0 ? (
            projects.map((project, index) => (
              <ProjectGrave
                key={project.id ?? project._id ?? project.name ?? index}
                project={project}
                index={index}
              />
            ))
          ) : (
            <p className="mb-16 max-w-sm text-center font-serif text-lg italic text-[#6E726A]">
              No graves have been dug here yet.
            </p>
          )}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-linear-to-t from-[#0A0B0A] via-[#0A0B0A]/65 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 bottom-16 h-px bg-[#232823]"
        />
      </div>
    </section>
  );
}

// owner has initials and handle
export default function GraveyardComponent({
  id,
  title,
  description,
  owner,
  count,
}) {
  return (
    <Link to={`/graveyard/${id}`} className="flex flex-col rounded-lg w-100 h-[22rem] bg-[#161916] border border-solid border-[#232823] overflow-hidden">
      <GraveyardImage graveNum={count} />
      <div className="flex flex-1 min-h-0 flex-col p-6">
        <h1 className="line-clamp-2 break-words text-3xl font-bold">{title}</h1>
        <p className="mt-1 line-clamp-2 text-sm text-[#A3A89F]">{description}</p>
        <div className="mt-auto flex justify-between gap-3 pt-3">
          <div className="inline-flex min-w-0 items-center gap-2 relative flex-[0_0_auto]">
            <div
              aria-hidden="true"
              className="flex w-6 h-6 shrink-0 items-center justify-center relative bg-[#1d211d] rounded-xl border border-solid border-[#363c36]"
            >
              <span className="relative w-fit font-mono font-normal text-[#a5a89f] text-[10px] tracking-normal leading-4 whitespace-nowrap">
                {owner.initials}
              </span>
            </div>
            <span className="relative max-w-[12rem] truncate font-sans text-sm text-[#a5a89f] whitespace-nowrap">
              @{owner.handle}
            </span>
          </div>{" "}
          <div className="flex shrink-0 gap-1.5 items-center text-[#6E726A] text-sm">
            <Logo size={16} className="relative" />
            <p>
              {count} {count === 1 ? "grave" : "graves"}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
