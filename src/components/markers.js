// The small markers shown next to names. They share height, corners and colour,
// which defaults to the link teal of the COL portal. Hosts with other links
// pass their own `color`, like the ChecklistBank UI, which also uses them.
// Keep this module free of antd, so hosts can render it on the server too.
const SIZE = 14;
const VIEW_BOX = 24;
const CORNER = 4.5;
const LINK_TEAL = "#1d7ea9";

// Data merged into a release from an additional source: one line joining another.
export const MergedIcon = ({
  color = LINK_TEAL,
  title = "Merged from an additional source",
  style,
}) => (
  <svg
    role="img"
    aria-label={title}
    width={SIZE}
    height={SIZE}
    viewBox={`0 0 ${VIEW_BOX} ${VIEW_BOX}`}
    style={{ verticalAlign: "-2px", ...style }}
  >
    <title>{title}</title>
    <rect width={VIEW_BOX} height={VIEW_BOX} rx={CORNER} fill={color} />
    <path
      d="M1.75 16H22.25M17.25 11l5 5-5 5M2.5 4C7.5 4 9.5 15.5 14.25 16"
      transform="translate(12 12) scale(.7) translate(-12 -12.4)"
      fill="none"
      stroke="#fff"
      strokeWidth="3.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const ProvisionalPill = ({ color = LINK_TEAL, style }) => (
  <span
    title="Provisionally accepted"
    style={{
      display: "inline-block",
      boxSizing: "border-box",
      height: `${SIZE}px`,
      padding: "0 3px",
      borderRadius: `${(CORNER / VIEW_BOX) * SIZE}px`,
      backgroundColor: color,
      color: "#fff",
      fontSize: "10px",
      fontWeight: 500,
      lineHeight: `${SIZE - 1}px`,
      // hidden overflow aligns the pill by its bottom edge, like the icon
      overflow: "hidden",
      verticalAlign: "-2px",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    prov.
  </span>
);
