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
    label: "resurrected",
    accent: "text-[#b3e378]",
    border: "border-[#b3e378]",
  },
  buried: {
    label: "dead",
    accent: "text-[#e9a55b]",
    border: "border-[#363c36]",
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
const ROSE_PILE_HEIGHT = 26;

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
 * Greedy farthest-point sampling: each new spot is the one whose distance to
 * the closest spot already chosen is the largest, but spots that would be
 * closer than MIN_SEPARATION to an existing flower are skipped first.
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
    const distance = positionDistance(
      candidate,
      { left: 50, bottom: ROSE_PILE_HEIGHT / 2 },
    );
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
 * Every flower is the same size at full opacity; only the position and
 * rotation change. The pile is generated once per mount, so it stays the same
 * while React re-renders the card.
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
      className="pointer-events-none relative h-14 w-full shrink-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
    >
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
          <span className="block" style={{ rotate: `${rose.rotate}deg` }}>
            <Rose
              size={ROSE_SIZE}
              strokeWidth={1.5}
              className={`block ${resurrected && index % 2 === 1 ? "text-[#E9A55B]" : "text-[#B85C55]"}`}
            />
          </span>
        </span>
      ))}
    </div>
  );
}

function MetadataItem({ item }) {
  const Icon = item.icon ?? METADATA_ICONS[item.type] ?? FALLBACK_METADATA_ICON;

  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 relative flex-[0_0_auto] bg-[#1d211d] rounded-md overflow-hidden border border-solid border-[#232823]">
      {item.type === "language" ? (
        <span
          aria-hidden="true"
          className="relative w-2 h-2 rounded"
          style={{ backgroundColor: item.color ?? "#3077c6" }}
        />
      ) : (
        <Icon size={12} className="relative text-[#a5a89f]" />
      )}
      <span className="relative w-fit font-mono text-xs text-[#a5a89f] whitespace-nowrap">
        {item.label}
      </span>
    </div>
  );
}

/**
 * Tombstone card for one abandoned project.
 *
 * Everything shown on the card comes from props, so it can be reused for real
 * data; the demo content in DEFAULT_PROJECT / DEFAULT_METADATA is only a fallback.
 *
 * @param {Object} props
 * @param {TombstoneProject} [props.project]
 * @param {ProjectMetadata[]} [props.metadata]
 * @param {string} [props.className]
 */
export function TombstoneComponent({
  project,
  metadata,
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
  } = project;
  const status = resurrected ? STATUS.resurrected : STATUS.buried;

  return (
    <article
      {...props}
      aria-labelledby={titleId}
      className={`${status.border} group transition-all flex flex-col w-80 h-[28rem] items-center relative rounded-[160px_160px_16px_16px] overflow-hidden border border-solid bg-[linear-gradient(180deg,rgba(32,36,32,1)_0%,rgba(19,22,19,1)_100%)] ${className}`}
    >
      <header className="flex flex-1 min-h-0 flex-col items-center justify-center gap-2.5 pt-11 pb-5 px-7 relative self-stretch w-full">
        {resurrected ? (
          <HandHeart size={20} className="relative text-[#B3E378]" />
        ) : (
          <Ghost size={20} className="relative text-[#6E726A]" />
        )}
        <div
          className={`relative w-fit font-mono text-[11px] leading-4 font-medium tracking-[0.08em] ${status.accent} text-center whitespace-nowrap uppercase`}
        >
          {status.label}
        </div>
        <h1
          id={titleId}
          className="relative self-stretch line-clamp-2 break-words font-serif font-normal text-[34px] text-center tracking-[-1.00px] leading-9.5"
        >
          {title}
        </h1>
        <div className="relative w-fit font-mono text-xs text-[#6e726a] text-center whitespace-nowrap">
          {period}
        </div>
        <p className="relative self-stretch line-clamp-2 font-serif font-normal italic text-[#a5a89f] text-lg text-center tracking-normal leading-6.25">
          {epitaph}
        </p>
        {metadata.length > 0 && (
          <div
            aria-label="Project metadata"
            className="flex max-w-full flex-wrap items-center justify-center gap-1.5 pt-1.5 relative"
          >
            {metadata.map((item) => (
              <MetadataItem key={`${item.type}-${item.label}`} item={item} />
            ))}
          </div>
        )}
      </header>
      <RosePile count={flowers} resurrected={resurrected} />
      <footer className="flex items-center justify-between px-5 py-3.5 relative self-stretch w-full flex-[0_0_auto] border-t [border-top-style:solid] border-[#232823]">
        <div className="inline-flex min-w-0 items-center gap-2 relative flex-[0_0_auto]">
          <div
            aria-hidden="true"
            className="flex w-6 h-6 items-center justify-center relative bg-[#1d211d] rounded-xl border border-solid border-[#363c36]"
          >
            <span className="relative w-fit font-mono font-normal text-[#a5a89f] text-[10px] tracking-normal leading-4 whitespace-nowrap">
              {author.initials}
            </span>
          </div>
          <span className="relative max-w-[9rem] truncate font-sans text-sm text-[#a5a89f] whitespace-nowrap">
            {author.handle}
          </span>
        </div>
        <div
          aria-label={`${flowers} flowers given`}
          className={`inline-flex items-center gap-2 pl-3 pr-3.5 py-1.75 relative flex-[0_0_auto] rounded-[999px] border border-solid ${resurrected ? "bg-[#2A1D10] border-[#E9A55B] text-[#E9A55B]" : "bg-[#1d211d] border-[#363c36] text-[#a5a89f]"}`}
        >
          <Flower size={16} className={`relative`} />
          <span className="relative w-fit font-mono text-xs whitespace-nowrap">
            {flowers}
          </span>
        </div>
      </footer>
    </article>
  );
}
