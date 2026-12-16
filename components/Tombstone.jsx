import { useId, useState } from "react";
import {
  Archive,
  Calendar,
  Commit,
  Download,
  Flower,
  Ghost,
  Github,
  Shield,
  Star,
  Users,
} from "./icons";
import { Rose, HandHeart } from "lucide-react";

/**
 * @typedef {Object} TombstoneAuthor
 * @property {string} initials
 * @property {string} handle
 * @property {string} [name]
 */

/**
 * @typedef {Object} TombstoneProject
 * @property {string} title
 * @property {string} period
 * @property {boolean} resurrected
 * @property {string} epitaph
 * @property {TombstoneAuthor} author
 * @property {number|string} flowers
 */

/**
 * One metadata chip (language, stars, commits, ...).
 *
 * @typedef {Object} ProjectMetadata
 * @property {string} type       Key into METADATA_ICONS; "language" renders a dot.
 * @property {string} label      Text shown inside the chip.
 * @property {string} [color]    Dot colour for type "language".
 * @property {React.ComponentType<{ size?: number, className?: string }>} [icon]
 *                               Explicit icon override for this chip.
 */

/** Any metadata type can reuse one of these icons by name. */
const METADATA_ICONS = {
  stars: Star,
  commits: Commit,
  commit: Commit,
  updated: Calendar,
  calendar: Calendar,
  license: Shield,
  downloads: Download,
  watchers: Users,
  comments: Github,
};

const FALLBACK_METADATA_ICON = Archive;

/**
 * Visual treatment for the two tombstone states.
 *
 * The class names have to be written out in full: Tailwind scans source text,
 * so a computed class such as `border-[${color}]` would never be generated.
 */
const STATUS = {
  resurrected: {
    label: "Resurrected",
    accent: "text-[#b3e378]",
    border: "border-[#4b6a35]",
    pill: "border-[#b3e378]/30 bg-[#b3e378]/10 text-[#b3e378]",
    glow: "bg-[#b3e378]/10",
    shelf: "from-[#2a3a1e]/70",
    icon: HandHeart,
  },
  buried: {
    label: "Buried",
    accent: "text-[#9aa096]",
    border: "border-[#363c36]",
    pill: "border-[#363c36] bg-[#12140f]/80 text-[#a5a89f]",
    glow: "bg-[#6E726A]/10",
    shelf: "from-[#2a2e28]/70",
    icon: Ghost,
  },
};

const DEFAULT_PROJECT = {
  title: "Tamagotchi.js",
  period: "2021 — 2023",
  resurrected: true,
  epitaph: '"It was going to be the next Notion. For pets."',
  author: {
    initials: "GW",
    handle: "@ghostwriter",
  },
  flowers: "248",
};

const DEFAULT_METADATA = [
  { type: "language", label: "JavaScript", color: "#3077c6" },
  { type: "stars", label: "42" },
  { type: "commits", label: "1.2k" },
];

/** Every flower in the pile is the same size. */
const ROSE_SIZE = 22;

/** Never render more than this, no matter how many flowers a card has. */
const MAX_VISIBLE_FLOWERS = 25;

/** Minimum distance between two flower positions, in px. */
const MIN_SEPARATION = ROSE_SIZE;

/** Horizontal range of the candidate positions, in percent. */
const ROSE_PILE_LEFT = 24;
const ROSE_PILE_RIGHT = 76;

/** Vertical range of the candidate positions, in px. */
const ROSE_PILE_HEIGHT = 22;

/** Steps between candidate positions. */
const ROSE_PILE_STEP_X = 4;
const ROSE_PILE_STEP_Y = 5;

/** Every distinct spot the pile can hold. */
const ROSE_CANDIDATES = (() => {
  const positions = [];

  for (let bottom = 0; bottom <= ROSE_PILE_HEIGHT; bottom += ROSE_PILE_STEP_Y) {
    for (let left = ROSE_PILE_LEFT; left <= ROSE_PILE_RIGHT; left += ROSE_PILE_STEP_X) {
      positions.push({ left, bottom });
    }
  }

  return positions;
})();

/** Card width, in px, so positions can be compared in pixels. */
const CARD_WIDTH = 320;

/**
 * Distance between two candidate positions, in px.
 */
function positionDistance(a, b) {
  const ax = (a.left / 100) * CARD_WIDTH;
  const bx = (b.left / 100) * CARD_WIDTH;

  return Math.hypot(ax - bx, a.bottom - b.bottom);
}

/**
 * Distance from a candidate to its closest chosen position.
 */
function nearestDistanceToChosen(candidate, chosen) {
  return chosen.reduce(
    (min, placed) => Math.min(min, positionDistance(candidate, placed)),
    Infinity,
  );
}

/**
 * Picks the spot that is at least MIN_SEPARATION away from every chosen
 * flower, preferring the one with the largest distance. When no such spot
 * exists, falls back to the farthest one (overlap).
 */
function pickSpot(chosen) {
  let best = null;
  let bestDistance = -1;

  for (const candidate of ROSE_CANDIDATES) {
    if (chosen.includes(candidate)) continue;

    const nearest = nearestDistanceToChosen(candidate, chosen);
    if (nearest < MIN_SEPARATION) continue;

    if (nearest > bestDistance) {
      best = candidate;
      bestDistance = nearest;
    }
  }

  if (best !== null) return best;

  // Every remaining spot would overlap; take the farthest one anyway.
  let fallback = null;
  let fallbackDistance = -1;

  for (const candidate of ROSE_CANDIDATES) {
    if (chosen.includes(candidate)) continue;

    const nearest = nearestDistanceToChosen(candidate, chosen);
    if (nearest > fallbackDistance) {
      fallback = candidate;
      fallbackDistance = nearest;
    }
  }

  return fallback;
}

/**
 * Picks the flowers that are as far apart as possible without forcing
 * overlaps whenever other spots are still available.
 *
 * @param {number} count
 */
function createRosePile(count) {
  const total = Math.min(count, MAX_VISIBLE_FLOWERS, ROSE_CANDIDATES.length);
  if (total <= 0) return [];

  // Start with the spot closest to the centre of the pile.
  let first = ROSE_CANDIDATES[0];
  let firstDistance = Infinity;
  for (const candidate of ROSE_CANDIDATES) {
    const distance = positionDistance(candidate, {
      left: 50,
      bottom: ROSE_PILE_HEIGHT / 2,
    });
    if (distance < firstDistance) {
      first = candidate;
      firstDistance = distance;
    }
  }

  const chosen = [first];

  while (chosen.length < total) {
    const spot = pickSpot(chosen);
    if (spot === null) break;
    chosen.push(spot);
  }

  return chosen.map((rose) => ({
    left: rose.left,
    bottom: rose.bottom,
    rotate: -28 + Math.random() * 56,
    // Lower flowers sit in front of higher ones.
    layer: 2 - Math.min(Math.floor(rose.bottom / (ROSE_PILE_HEIGHT / 3)), 2),
  }));
}

/**
 * Flowers laid on top of each other at the base of the tombstone.
 *
 * Every flower is the same size; only the position and rotation change. The
 * pile is generated once per mount, so it stays the same while React
 * re-renders the card.
 *
 * @param {Object} props
 * @param {number|string} props.count
 * @param {boolean} props.resurrected
 */
function RosePile({ count, resurrected }) {
  const total = Math.max(0, Number.parseInt(count, 10) || 0);
  const [roses] = useState(() => createRosePile(total));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative h-12 w-full shrink-0"
    >
      <span
        className={`absolute inset-x-6 bottom-0 h-6 rounded-[100%] bg-linear-to-t to-transparent blur-md ${
          resurrected ? "from-[#b3e378]/10" : "from-black/50"
        }`}
      />
      {roses.length > 0 ? (
        <div className="absolute inset-x-0 bottom-1.5 h-full opacity-85 transition-opacity duration-300 group-hover:opacity-100">
          {roses.map((rose, index) => (
            <span
              key={index}
              className="pointer-events-none absolute -translate-x-1/2"
              style={{
                left: `${rose.left}%`,
                bottom: `${rose.bottom}px`,
                zIndex: rose.layer + 1,
              }}
            >
              <span
                className="block drop-shadow-[0_2px_3px_rgba(0,0,0,0.55)]"
                style={{ rotate: `${rose.rotate}deg` }}
              >
                <Rose
                  size={ROSE_SIZE}
                  strokeWidth={1.6}
                  className={`block ${
                    resurrected && index % 2 === 1
                      ? "text-[#E9A55B]"
                      : "text-[#B85C55]"
                  }`}
                />
              </span>
            </span>
          ))}
        </div>
      ) : (
        <span className="absolute inset-x-12 bottom-2 h-px bg-linear-to-r from-transparent via-[#2a2e28] to-transparent" />
      )}
    </div>
  );
}

function MetadataItem({ item }) {
  const Icon = item.icon ?? METADATA_ICONS[item.type] ?? FALLBACK_METADATA_ICON;

  return (
    <div className="relative inline-flex flex-[0_0_auto] items-center gap-1.5 overflow-hidden rounded-md border border-[#262b25] bg-[#151814]/80 px-2.5 py-1.5">
      {item.type === "language" ? (
        <span
          aria-hidden="true"
          className="relative size-2 rounded-full"
          style={{ backgroundColor: item.color ?? "#3077c6" }}
        />
      ) : (
        <Icon size={12} className="relative text-[#a5a89f]" />
      )}
      <span className="relative w-fit whitespace-nowrap font-mono text-[11px] text-[#a5a89f]">
        {item.label}
      </span>
    </div>
  );
}

/**
 * Tombstone card for one abandoned project.
 *
 * Everything shown on the card comes from props, so it can be reused for real
 * data; the demo content in DEFAULT_PROJECT / DEFAULT_METADATA is only a
 * fallback.
 *
 * @param {Object} props
 * @param {TombstoneProject} [props.project]
 * @param {ProjectMetadata[]} [props.metadata]
 * @param {string} [props.className]
 */
export function TombstoneComponent({
  project = DEFAULT_PROJECT,
  metadata = DEFAULT_METADATA,
  className = "",
  ...props
}) {
  const titleId = useId();
  const {
    title,
    period,
    resurrected = false,
    epitaph,
    author = { initials: "", handle: "" },
    flowers = "0",
  } = project ?? DEFAULT_PROJECT;
  const status = resurrected ? STATUS.resurrected : STATUS.buried;
  const StatusIcon = status.icon;
  const chips = Array.isArray(metadata) ? metadata : [];

  return (
    <article
      {...props}
      aria-labelledby={titleId}
      className={`${status.border} group relative flex h-[28rem] w-80 max-w-full flex-col items-center overflow-hidden rounded-t-[999px] rounded-b-2xl border bg-linear-to-b from-[#20241f] via-[#171a16] to-[#0e100d] shadow-[0_28px_60px_-34px_rgba(0,0,0,0.95)] transition-all duration-300 ${className}`}
    >
      {/* Vignette */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_58%,rgba(0,0,0,0.55)_100%)]"
      />

      {/* Engraved inner arch + ambient light */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-t-[999px] rounded-b-xl border border-white/[0.05]"
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-10 left-1/2 h-52 w-64 -translate-x-1/2 rounded-full blur-3xl transition-opacity duration-500 group-hover:opacity-100 ${status.glow} opacity-70`}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-12 top-5 h-px bg-linear-to-r from-transparent via-white/15 to-transparent"
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-14 h-16 bg-linear-to-t to-transparent ${status.shelf}`}
      />

      <header className="relative flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-2 px-7 pb-3 pt-11 self-stretch">
        <span
          className={`flex size-9 items-center justify-center rounded-full border ${
            resurrected
              ? "border-[#b3e378]/25 bg-[#b3e378]/10"
              : "border-[#2d332d] bg-[#151815]"
          }`}
        >
          <StatusIcon
            size={18}
            className={resurrected ? "text-[#B3E378]" : "text-[#8E938A]"}
          />
        </span>

        <div
          className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] ${status.pill}`}
        >
          {status.label}
        </div>

        <h1
          id={titleId}
          className="relative line-clamp-2 self-stretch break-words text-center font-serif text-[32px] font-normal leading-[1.1] tracking-[-0.02em] text-[#f0ece2]"
        >
          {title}
        </h1>

        {period && (
          <div className="relative inline-flex w-fit items-center gap-1.5 font-mono text-[10px] tracking-[0.04em] text-[#8e938a]">
            <Calendar size={10} className="text-[#6e726a]" />
            {period}
          </div>
        )}

        <p className="relative line-clamp-2 self-stretch text-center font-serif text-[17px] italic leading-[1.45] tracking-normal text-[#a5a89f]">
          {epitaph ? `“${String(epitaph).replace(/^["“]|["”]$/g, "")}”` : ""}
        </p>

        {chips.length > 0 && (
          <div
            aria-label="Project metadata"
            className="relative flex max-w-full flex-wrap items-center justify-center gap-1.5 pt-1"
          >
            {chips.map((item) => (
              <MetadataItem key={`${item.type}-${item.label}`} item={item} />
            ))}
          </div>
        )}
      </header>

      <RosePile count={flowers} resurrected={resurrected} />

      <footer className="relative flex w-full flex-[0_0_auto] items-center justify-between gap-3 border-t border-[#232823] bg-[#0b0d0a]/45 px-5 py-3.5 self-stretch">
        <div className="relative inline-flex min-w-0 flex-[0_0_auto] items-center gap-2">
          <div
            aria-hidden="true"
            className="relative flex size-7 shrink-0 items-center justify-center rounded-full border border-[#363c36] bg-[#1d211d]"
          >
            <span className="relative w-fit whitespace-nowrap font-mono text-[10px] leading-4 tracking-normal text-[#a5a89f]">
              {author.initials}
            </span>
          </div>
          <div className="min-w-0">
            {author.name && (
              <p className="max-w-[8.5rem] truncate text-xs font-medium leading-4 text-[#d3d6ce]">
                {author.name}
              </p>
            )}
            <p className="max-w-[8.5rem] truncate font-mono text-[10px] leading-4 text-[#8e938a]">
              {author.handle}
            </p>
          </div>
        </div>

        <div
          aria-label={`${flowers} flower${String(flowers) === "1" ? "" : "s"} given`}
          className={`relative inline-flex flex-[0_0_auto] items-center gap-1.5 rounded-full border py-1 pl-2.5 pr-3 ${
            resurrected
              ? "border-[#E9A55B]/50 bg-[#2A1D10] text-[#E9A55B]"
              : "border-[#363c36] bg-[#1d211d] text-[#a5a89f]"
          }`}
        >
          <Flower size={14} className="relative" />
          <span className="relative w-fit whitespace-nowrap font-mono text-xs">
            {flowers}
          </span>
        </div>
      </footer>
    </article>
  );
}
