/**
 * The HelioHistory mark: a sun rising over strata, the layers of the archive.
 * Single source for the nav-bar logo and the generated favicons
 * (scripts/build-icons.mts). Drawn on a 40x40 viewBox.
 *
 * Strata darken with depth so the mark keeps its contrast on light and dark
 * backgrounds.
 */
export const BRAND_MARK_VIEWBOX = "0 0 40 40";

export const BRAND_MARK_SVG = `<path d="M7 21 A13 13 0 0 1 33 21 Z" fill="#f59e0b"/>
<line x1="5" y1="26" x2="35" y2="26" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round"/>
<line x1="10" y1="31" x2="30" y2="31" stroke="#d97706" stroke-width="2.6" stroke-linecap="round"/>
<line x1="15" y1="36" x2="25" y2="36" stroke="#b45309" stroke-width="2.6" stroke-linecap="round"/>`;
