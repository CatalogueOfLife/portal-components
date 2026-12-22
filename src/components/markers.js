// The small markers shown next to names. They share height, corners and colour,
// which defaults to the link teal of the COL portal. Hosts with other links
// pass their own `color`, like the ChecklistBank UI, which also uses them.
// Keep this module free of antd, so hosts can render it on the server too.
const SIZE = 14;
const VIEW_BOX = 24;
const CORNER = 4.5;
const LINK_TEAL = "#1d7ea9";
const OFF_GREY = "#8c8c8c";

// One line joining another, white on a filled box or, when off, grey in an
// outlined one.
const MergedGlyph = ({ color, off, style, children, ...props }) => (
  <svg
    width={SIZE}
    height={SIZE}
    viewBox={`0 0 ${VIEW_BOX} ${VIEW_BOX}`}
    style={{ verticalAlign: "-2px", ...style }}
    {...props}
  >
    {children}
    {off ? (
      <rect
        x="1"
        y="1"
        width={VIEW_BOX - 2}
        height={VIEW_BOX - 2}
        rx={CORNER - 1}
        fill="#fff"
        stroke={OFF_GREY}
        strokeWidth="2"
      />
    ) : (
      <rect width={VIEW_BOX} height={VIEW_BOX} rx={CORNER} fill={color} />
    )}
    <path
      d="M1.75 16H22.25M17.25 11l5 5-5 5M2.5 4C7.5 4 9.5 15.5 14.25 16"
      transform="translate(12 12) scale(.7) translate(-12 -12.4)"
      fill="none"
      stroke={off ? OFF_GREY : "#fff"}
      strokeWidth="3.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Marks data merged into a release from an additional source.
export const MergedIcon = ({
  color = LINK_TEAL,
  title = "Merged from an additional source",
  style,
}) => (
  <MergedGlyph color={color} style={style} role="img" aria-label={title}>
    <title>{title}</title>
  </MergedGlyph>
);

// Switches merged sources on and off. The icon shows the state, so there is no
// tick box next to it, and the text is part of the switch.
export const MergedToggle = ({
  checked,
  onChange,
  color = LINK_TEAL,
  children = "Include merged sources",
  style,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={!!checked}
    className="col-merged-toggle"
    title={checked ? "Click to hide merged sources" : "Click to show merged sources"}
    onClick={() => onChange(!checked)}
    style={{
      margin: 0,
      padding: 0,
      border: 0,
      background: "none",
      font: "inherit",
      color: "inherit",
      cursor: "pointer",
      ...style,
    }}
  >
    {children} <MergedGlyph color={color} off={!checked} aria-hidden="true" />
  </button>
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
