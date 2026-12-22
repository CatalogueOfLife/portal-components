// Hand-written type declarations for col-browser's public API.
// These cover the props of the exported components; the implementation is
// plain JS (see src/), so keep this file in sync by hand when props change.

import * as React from "react";
import type { ThemeConfig } from "antd";

/**
 * Navigation callbacks. Every routed component (all except <BibTex>) accepts
 * these. For each target you can wire an `onNavigateTo*` (SPA navigation) and/or
 * an `hrefFor*` (to render real anchors that support cmd/middle-click).
 * `args` is usually an id string; the tree and search targets may pass an object.
 */
export interface NavigationProps {
  onNavigateToTaxon?: (taxonKey: string) => void;
  hrefForTaxon?: (taxonKey: string) => string;
  onNavigateToTree?: (args: string | Record<string, unknown>) => void;
  hrefForTree?: (args: string | Record<string, unknown>) => string;
  onNavigateToSearch?: (filters: Record<string, unknown>) => void;
  hrefForSearch?: (filters: Record<string, unknown>) => string;
  onNavigateToSource?: (sourceDatasetKey: string) => void;
  hrefForSource?: (sourceDatasetKey: string) => string;
}

/** Optional Ant Design theming, applied via a ConfigProvider when present. */
export interface ThemeProps {
  /** A full antd ThemeConfig, forwarded straight to ConfigProvider. */
  theme?: ThemeConfig;
  /** Convenience flag; applies antd's darkAlgorithm unless `theme.algorithm` is set. */
  darkMode?: boolean;
}

/** The dataset (catalogue) the component reads from. */
export interface DatasetKeyProps {
  datasetKey?: string | number;
  /** @deprecated renamed to `datasetKey`. */
  catalogueKey?: string | number;
}

export interface TreeProps
  extends DatasetKeyProps,
    ThemeProps,
    NavigationProps {
  /**
   * Uncontrolled fallback: the taxon to expand to on load when
   * `expandedTaxonKey` is not set. Nothing is expanded unless one of these is
   * provided — pass a root id to open it, e.g. `"CS5HF"` opens Eukaryota in
   * current Catalogue of Life releases. The page does not scroll to it, unlike
   * to an `expandedTaxonKey`.
   */
  defaultTaxonKey?: string;
  expandedTaxonKey?: string;
  onExpandedTaxonKeyChange?: (taxonKey: string | null) => void;
  showTreeOptions?: boolean;
  linkToSpeciesPage?: boolean;
  citation?: "top" | "bottom";
  type?: string;
  /** Render a placeholder row for incomplete branches. Defaults to true. */
  insertPlaceholder?: boolean;
  /** Focus the search box when the tree loads. Defaults to true. */
  autoFocus?: boolean;
  /** HTTP Basic Auth credentials in `user:password` form. */
  auth?: string;
}

export interface SearchProps
  extends DatasetKeyProps,
    ThemeProps,
    NavigationProps {
  filters?: Record<string, unknown>;
  onFiltersChange?: (filters: Record<string, unknown>) => void;
  defaultTaxonKey?: string;
  citation?: string;
  /** HTTP Basic Auth credentials in `user:password` form. */
  auth?: string;
}

export interface TaxonProps
  extends DatasetKeyProps,
    ThemeProps,
    NavigationProps {
  taxonKey?: string;
  /** Document title template; `__taxon__` is replaced with the taxon label. */
  pageTitleTemplate?: string;
  identifierLabel?: string;
  showDistributionMap?: boolean;
  gbifChecklistKey?: string | number;
  /**
   * MapLibre basemap for the distribution map: a style URL (with your
   * provider's API key baked in) or an inline style object. Overrides the
   * global `configure({ basemapStyle })` default for this instance.
   */
  basemapStyle?: string | Record<string, unknown>;
  /** HTTP Basic Auth credentials in `user:password` form. */
  auth?: string;
}

export interface SourceDatasetProps
  extends DatasetKeyProps,
    ThemeProps,
    NavigationProps {
  sourceDatasetKey?: string | number;
  pageTitleTemplate?: string;
  /** HTTP Basic Auth credentials in `user:password` form. */
  auth?: string;
}

export interface SourceDatasetListProps
  extends DatasetKeyProps,
    ThemeProps,
    NavigationProps {
  /** HTTP Basic Auth credentials in `user:password` form. */
  auth?: string;
}

export interface BibTexProps extends ThemeProps {
  datasetKey?: string | number;
  sourceDatasetKey?: string | number;
  /** @deprecated pass the catalogue as `datasetKey` and the source as `sourceDatasetKey`. */
  catalogueKey?: string | number;
  style?: React.CSSProperties;
}

export interface TaxonBreakdownProps extends ThemeProps, NavigationProps {
  taxonId?: string;
  datasetKey?: string | number;
  /** The most rings to draw, 1 or 2. Defaults to 1. */
  level?: number;
  showLevelSwitch?: boolean;
  /** HTTP Basic Auth credentials in `user:password` form. */
  auth?: string;
}

export interface TaxonDistributionProps extends ThemeProps, NavigationProps {
  taxonId?: string;
  datasetKey?: string | number;
  gbifChecklistKey?: string | number;
  /**
   * MapLibre basemap for the distribution map: a style URL (with your
   * provider's API key baked in) or an inline style object. Overrides the
   * global `configure({ basemapStyle })` default for this instance.
   */
  basemapStyle?: string | Record<string, unknown>;
  style?: React.CSSProperties;
  /** HTTP Basic Auth credentials in `user:password` form. */
  auth?: string;
}

/** Base URLs the components talk to. Override them with `configure`. */
export interface ColBrowserConfig {
  /** ChecklistBank API base. Defaults to "https://api.checklistbank.org/". */
  dataApi: string;
  /** Human-facing ChecklistBank portal, for outbound dataset/publisher links. */
  clbPortal: string;
  /** GBIF API base, for the occurrence count and map tiles. */
  gbifApi: string;
  /** GBIF portal the occurrence attribution link points at. */
  gbifPortal: string;
  /**
   * MapLibre basemap for the distribution map: a style URL (with your
   * provider's API key baked in) or an inline style object. Defaults to the
   * bundled COL Positron style on GBIF's keyless vector tiles
   * (`https://cdn.jsdelivr.net/npm/col-browser@<version>/basemap/style.json`).
   * Stored verbatim — not URL-normalised.
   */
  basemapStyle: string | Record<string, unknown>;
  /**
   * CARTO Basemaps API key. When set, every cartocdn.com request the
   * distribution map makes — style, vector tiles, glyphs, sprites — carries
   * `?key=`. Defaults to "". Only needed if `basemapStyle` points at CARTO's
   * hosted basemaps; the default basemap makes no CARTO requests.
   */
  cartoKey: string;
}

/**
 * Override the base URLs the components talk to, e.g. to point them at the
 * ChecklistBank dev API. Merges into the shared config — keys left out keep
 * their current value. Call once before rendering.
 */
export function configure(
  overrides: Partial<ColBrowserConfig>
): ColBrowserConfig;

export interface MergedIconProps {
  /** Fill of the box. Defaults to the link teal of the COL portal. */
  color?: string;
  /** Tooltip and accessible name. */
  title?: string;
  style?: React.CSSProperties;
}

export interface MergedToggleProps {
  checked: boolean;
  /** Called with the new state. */
  onChange: (checked: boolean) => void;
  /** Fill of the box when on. Defaults to the link teal of the COL portal. */
  color?: string;
  /** The text of the switch, "Include merged sources" by default. */
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

export interface ProvisionalPillProps {
  /** Fill of the pill. Defaults to the link teal of the COL portal. */
  color?: string;
  style?: React.CSSProperties;
}

/** Marks data merged into a release from an additional source. */
export const MergedIcon: React.FC<MergedIconProps>;
/** Switches merged sources on and off with the merged icon. */
export const MergedToggle: React.FC<MergedToggleProps>;
/** Marks a provisionally accepted name, in the style of MergedIcon. */
export const ProvisionalPill: React.FC<ProvisionalPillProps>;

export const Tree: React.FC<TreeProps>;
export const Search: React.FC<SearchProps>;
export const Taxon: React.FC<TaxonProps>;
export const SourceDataset: React.FC<SourceDatasetProps>;
export const SourceDatasetList: React.FC<SourceDatasetListProps>;
export const BibTex: React.FC<BibTexProps>;
export const TaxonBreakdown: React.FC<TaxonBreakdownProps>;
export const TaxonDistribution: React.FC<TaxonDistributionProps>;

export interface WithRoutingOptions {
  kind:
    | "taxon"
    | "source"
    | "sourceList"
    | "tree"
    | "search"
    | "taxonBreakdown"
    | "taxonDistribution"
    | "bibtex";
  /** "path" (recommended for the COL portal) or "hash". Defaults to "path". */
  mode?: "path" | "hash";
  /** "spa" (history.pushState, default) or "reload". */
  navigation?: "spa" | "reload";
  /** Per-kind URL prefixes used to read/write the controlled identifier. */
  paths?: Partial<Record<WithRoutingOptions["kind"], string>>;
  /**
   * Reserved query string (e.g. "?v=br") appended to every generated link and
   * preserved across the component's own state writes, but excluded from its
   * parsed state — so a release/variant marker never leaks into Search filters
   * or Tree state.
   */
  query?: string;
}

/**
 * Wraps a component so its controlled identifier (taxonKey, filters, …) is
 * derived from and written back to the URL.
 */
export function withRouting<P extends object>(
  Component: React.ComponentType<P>,
  options: WithRoutingOptions
): React.FC<P>;
