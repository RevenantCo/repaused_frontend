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
const SCENE_TILTS = [-1.4, 1.2, -0.8, 1.6, -1.1, 0.9];

const NIGHT_STARS = Array.from({ length: 46 }, (_, index) => ({
  left: `${(index * 37 + 11) % 100}%`,
  top: `${(index * 53 + 7) % 52}%`,
  size: index % 9 === 0 ? "3px" : index % 4 === 0 ? "2px" : "1.5px",
  opacity: 0.14 + ((index * 13) % 5) * 0.12,
  twinkle: index % 5 === 0,
}));

const GRASS_TUFTS = Array.from({ length: 30 }, (_, index) => ({
  left: `${(index * 3.4 + (index % 3) * 1.1).toFixed(2)}%`,
  height: `${5 + ((index * 7) % 9)}px`,
  delay: `${(index % 6) * 0.6}s`,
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
      aria-label={`Visit ${project.name ?? project.title ?? "project"}`}
      className="group block shrink-0 cursor-pointer rounded-t-[999px] rounded-b-2xl transition-transform duration-300 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
    >
      <div
        className="transition-transform duration-300 group-hover:rotate-0"
        style={{ transform: `rotate(${tilt}deg)` }}
      >
        <TombstoneComponent
          project={toTombstoneProject(project)}
          metadata={toTombstoneMetadata(project)}
          className="group-hover:border-[#B3E378]/70 group-hover:shadow-[0_32px_70px_-30px_rgba(179,227,120,0.28)]"
        />
      </div>
      <span
        aria-hidden="true"
        className="mt-1 block h-4 w-full rounded-full bg-black/40 blur-md"
      />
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
 * @param {string} [props.emptyMessage]
 * @param {string} [props.className]
 */
export function GraveyardVisualization({
  projects = [],
  emptyMessage = "No graves have been dug here yet.",
  className = "",
}) {
  return (
    <section
      aria-label="Graveyard scene"
      className={`relative overflow-hidden rounded-3xl border border-[#232823] bg-[#0D0F0D] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] ${className}`}
    >
      <div className="relative flex min-h-[34rem] flex-col overflow-hidden bg-[linear-gradient(180deg,#070b0a_0%,#0d1310_38%,#141b15_66%,#0a0d0a_100%)]">
        {/* Night sky */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {NIGHT_STARS.map((star, index) => (
            <span
              key={index}
              className={`absolute rounded-full bg-[#ece8df] ${
                star.twinkle ? "animate-pulse" : ""
              }`}
              style={{
                left: star.left,
                top: star.top,
                width: star.size,
                height: star.size,
                opacity: star.opacity,
              }}
            />
          ))}

          {/* Moon with halo and craters */}
          <div className="absolute right-10 top-10">
            <div className="absolute inset-0 -m-16 rounded-full bg-[#ece8df]/[0.06] blur-2xl" />
            <div className="relative size-16 rounded-full bg-linear-to-br from-[#f2eee3] to-[#c9c5bb] shadow-[0_0_60px_rgba(236,232,223,0.28)]">
              <span className="absolute left-4 top-5 size-3 rounded-full bg-[#b9b5ab]/50" />
              <span className="absolute right-4 top-9 size-2 rounded-full bg-[#b9b5ab]/45" />
              <span className="absolute left-8 bottom-3 size-1.5 rounded-full bg-[#b9b5ab]/40" />
            </div>
          </div>

          {/* Thin cloud bands */}
          <div className="absolute left-[8%] top-[22%] h-5 w-56 rounded-full bg-[#d8d4ca]/[0.035] blur-xl" />
          <div className="absolute right-[22%] top-[34%] h-4 w-72 rounded-full bg-[#d8d4ca]/[0.03] blur-xl" />

          {/* Distant hills */}
          <div className="absolute -left-24 bottom-20 h-44 w-[65%] rounded-[100%] bg-[#0b100c]" />
          <div className="absolute -right-24 bottom-16 h-52 w-[70%] rounded-[100%] bg-[#0a0e0b]" />
          <div className="absolute left-[18%] bottom-10 h-32 w-[70%] rounded-[100%] bg-[#0d120e]" />
        </div>

        {/* Tombstones */}
        <div className="relative z-10 mt-auto flex flex-wrap items-end justify-center gap-x-6 gap-y-10 px-5 pb-20 pt-28 sm:px-8">
          {projects.length > 0 ? (
            projects.map((project, index) => (
              <ProjectGrave
                key={project.id ?? project._id ?? project.name ?? index}
                project={project}
                index={index}
              />
            ))
          ) : (
            <div className="mb-8 flex flex-col items-center gap-3 text-center">
              <span className="flex size-12 items-center justify-center rounded-full border border-[#2a2e28] bg-[#12140f]/80 text-[#6E726A]">
                <Logo size={20} />
              </span>
              <p className="max-w-sm font-serif text-lg italic text-[#8a9087]">
                {emptyMessage}
              </p>
            </div>
          )}
        </div>

        {/* Ground, grass and fog */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-[#070907] via-[#080b08]/85 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-14 h-24 bg-linear-to-t from-[#0a0d0a]/70 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-12 h-4"
        >
          {GRASS_TUFTS.map((tuft, index) => (
            <span
              key={index}
              className="absolute bottom-0 w-px rounded-full bg-[#2c3a2a]/80"
              style={{
                left: tuft.left,
                height: tuft.height,
                animationDelay: tuft.delay,
              }}
            />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 bottom-12 h-px bg-linear-to-r from-transparent via-[#2a3328] to-transparent"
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
    <Link
      to={`/graveyard/${id}`}
      aria-label={`Open graveyard ${title}`}
      className="relative flex w-100 h-[22rem] flex-col overflow-hidden rounded-xl border border-solid border-[#232823] bg-[#161916] transition-transform duration-300 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3E378]/60"
    >
      <GraveyardImage graveNum={count} />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/45 via-transparent to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/55 via-transparent to-transparent"
      />
      <div className="relative flex flex-1 min-h-0 flex-col p-6">
        <h1 className="line-clamp-2 break-words text-3xl font-bold text-[#ece8df]">
          {title}
        </h1>
        <p className="mt-1 line-clamp-2 text-sm text-[#A3A89F]">
          {description}
        </p>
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
