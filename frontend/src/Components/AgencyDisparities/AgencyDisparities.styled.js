import styled, { css } from 'styled-components';
import { Link } from 'react-router-dom';

import { H1, H2 } from '../../styles/StyledComponents/Typography';
import {
  smallerThanDesktop,
  smallerThanTabletLandscape,
  phoneOnly,
} from '../../styles/breakpoints';
import { TableModal } from '../Elements/Table/TableModal.styled';

// The disparities page uses its own page/inner wrappers (rather than the shared
// FullWidthPage) so that the filter bar can use position: sticky. FullWidthPage's
// inner wrapper sets overflow-y: hidden, which would trap the sticky element.
export const Page = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

// Shared reading-width constraint used for page text (title, intro, filters,
// and each section's heading/copy).
const constrainedWidth = css`
  margin: 0 auto;
  width: 100%;
  max-width: 1200px;

  @media (${smallerThanDesktop}) {
    max-width: 900px;
  }
  @media (${smallerThanTabletLandscape}) {
    max-width: 550px;
  }
`;

// Wider constraint used for charts/maps so they read as larger than the page
// text, without spanning the full viewport edge-to-edge.
const wideWidth = css`
  margin: 0 auto;
  width: 100%;
  max-width: 1600px;

  @media (${smallerThanDesktop}) {
    max-width: 1100px;
  }
  @media (${smallerThanTabletLandscape}) {
    max-width: 550px;
  }
`;

export const Inner = styled.div`
  ${constrainedWidth}
  display: flex;
  flex: 1;
  flex-direction: column;

  @media (${phoneOnly}) {
    max-width: 100%;
    padding: 0 1em;
  }
`;

export const PageTitle = styled(H1)`
  margin-top: 1em;
`;

export const Intro = styled.div`
  max-width: 60em;
  line-height: 1.6;
  margin: 1em 0 2em 0;
`;

export const Note = styled.p`
  font-style: italic;
  color: ${(p) => p.theme.colors.textLight};
  margin-top: 1em;
`;

// Wraps Filters so its sticky containing block spans the whole page (not just
// the Inner block above it), letting the bar stay stuck while scrolling
// through the full-width chart sections below.
export const FiltersBar = styled.div`
  position: sticky;
  top: 0;
  z-index: 9;
  background: ${(p) => p.theme.colors.background};
  border-bottom: ${(p) => p.theme.borders.standard} ${(p) => p.theme.colors.greySemi};
`;

export const Filters = styled.div`
  ${constrainedWidth}
  display: flex;
  flex-direction: row;
  gap: 2em;
  align-items: flex-end;
  flex-wrap: wrap;
  padding: 1em 1.5em;

  @media (${smallerThanTabletLandscape}) {
    flex-direction: column;
    align-items: stretch;
  }
`;

export const Section = styled.section`
  margin: 4.5em 0;
  padding: 0 1.5em;

  @media (${phoneOnly}) {
    padding: 0 1em;
  }
`;

// Wraps a section's heading(s) and copy so text stays at reading width even
// though the section itself (and its chart) spans the full page width.
export const SectionHeader = styled.div`
  ${constrainedWidth}
`;

// Hash link revealed to the right of a heading on hover, matching the anchor
// pattern used by most documentation sites.
export const SectionAnchor = styled.a`
  display: inline-block;
  margin-left: 0.5em;
  font-weight: 400;
  text-decoration: none;
  color: ${(p) => p.theme.colors.primary};
  opacity: 0;
  transition: opacity 0.15s ease;

  &:hover {
    text-decoration: underline;
  }
`;

export const SectionTitle = styled(H2)`
  font-size: 34px;
  margin-bottom: 0.35em;
  scroll-margin-top: 5em;

  &:hover ${SectionAnchor}, &:focus-within ${SectionAnchor} {
    opacity: 1;
  }
`;

// Sub-heading used under a section's main title (e.g. "Sheriff's Offices" and
// "Police Departments" under "Where are stop disparities occurring...").
export const SectionSubTitle = styled(H2)`
  font-size: 22px;
  font-weight: 600;
  text-transform: none;
  color: ${(p) => p.theme.colors.textLight};
  margin-bottom: 0.35em;
  scroll-margin-top: 5em;

  &:hover ${SectionAnchor}, &:focus-within ${SectionAnchor} {
    opacity: 1;
  }
`;

export const SectionCopy = styled.p`
  max-width: 60em;
  line-height: 1.6;
  margin-bottom: 1.5em;
`;

export const ChartWrapper = styled.div`
  ${wideWidth}
  position: relative;
  height: ${(p) => p.height || '500px'};
`;

export const MapWrapper = styled.div`
  ${wideWidth}
  position: relative;
`;

export const Legend = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1em;
  margin-bottom: 0.75em;
  font-size: 13px;
`;

export const LegendItem = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.4em;
`;

export const VolumeFilter = styled.div`
  width: min(48rem, calc(100% - 2rem));
  margin: 0 auto 0.75em;
  padding: 0.25em 0;
`;

export const VolumeFilterHeader = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1em;
  font-size: 13px;
`;

export const VolumeFilterLabel = styled.span`
  font-weight: 600;
`;

export const VolumeFilterValue = styled.span`
  color: ${(p) => p.theme.colors.textLight};
  text-align: right;
`;

export const VolumeSlider = styled.input`
  display: block;
  width: 100%;
  margin: 0.75em 0 0.35em;
  accent-color: ${(p) => p.theme.colors.primary};
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${(p) => p.theme.colors.primaryDark};
    outline-offset: 4px;
  }
`;

export const VolumeSteps = styled.div`
  position: relative;
  width: calc(100% - 16px);
  height: 1.4em;
  margin: 0 8px;
  color: ${(p) => p.theme.colors.textLight};
  font-size: 11px;
  line-height: 1.2;
`;

export const VolumeStep = styled.span`
  position: absolute;
  left: ${(p) => p.$position}%;
  transform: translateX(-50%);
  white-space: nowrap;
  color: ${(p) => (p.$active ? p.theme.colors.primaryDark : 'inherit')};
  font-weight: ${(p) => (p.$active ? 700 : 400)};

  @media (${phoneOnly}) {
    font-size: 9px;
  }
`;

export const FilterStatus = styled.p`
  margin: 0.75em auto;
  text-align: center;
  color: ${(p) => p.theme.colors.textLight};
`;

// Legend entry that toggles visibility of a map layer; `off` marks it as hidden.
export const LegendToggle = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.4em;
  padding: 2px 6px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: transparent;
  font: inherit;
  cursor: pointer;
  opacity: ${(p) => (p.off ? 0.5 : 1)};
  text-decoration: ${(p) => (p.off ? 'line-through' : 'none')};

  &:hover {
    border-color: #999999;
  }

  &:focus-visible {
    outline: 2px solid #1a73e8;
    outline-offset: 2px;
  }
`;

export const Swatch = styled.span`
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: ${(p) => (p.round ? '50%' : '2px')};
  background: ${(p) => p.color || (p.faded ? '#999999' : 'transparent')};
  opacity: ${(p) => (p.faded && !p.dotted ? 0.4 : 1)};
  border: ${(p) => {
    if (p.dotted) return '2px dotted #111111';
    if (p.dashed) return '1.5px dashed #333333';
    if (p.hollow) return '2px solid #777777';
    return 'none';
  }};
`;

// Matches the map's width (see wideWidth) so swatches can scale with its SVG viewBox.
export const BubbleLegend = styled(Legend)`
  ${wideWidth}
  container-type: inline-size;
`;

// Legend entry for bubble sizes; `size` is the diameter in map viewBox units out of `mapWidth`.
export const BubbleSwatch = styled.span`
  display: inline-block;
  width: calc(${(p) => p.size / p.mapWidth} * 100cqw);
  aspect-ratio: 1;
  border-radius: 50%;
  background: #999999;
  opacity: 0.6;
`;

// Dashed-line swatch for legend items describing a reference line (e.g. the
// equity baseline on the likelihood bar chart) rather than a fill color.
export const LineSwatch = styled.span`
  display: inline-block;
  width: 18px;
  border-top: 2px ${(p) => p.dash || 'dashed'} ${(p) => p.color || '#ff8c00'};
`;

export const Tooltip = styled.div`
  position: fixed;
  pointer-events: none;
  z-index: 20;
  background: #333;
  color: #fff;
  padding: 6px 10px;
  border-radius: 4px;
  font-size: 12px;
  line-height: 1.4;
  max-width: 220px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
`;

// Sized to roughly match the chart/map that will replace it, so the page
// doesn't jump when data finishes loading.
export const Loading = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: ${(p) => p.height || '500px'};
  color: ${(p) => p.theme.colors.textLight};
  text-align: center;
`;

export const FetchError = styled.p`
  color: ${(p) => p.theme.colors.cautionDark};
`;

export const BottomLink = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 3em;
  margin-bottom: 3em;
`;

export const TableButtonRow = styled.div`
  ${wideWidth}
  display: flex;
  justify-content: flex-end;
  margin-bottom: 0.75em;
`;

// Wider variant of the shared table modal so the extra disparity columns fit.
export const WideModal = styled(TableModal)`
  max-width: 1400px;
`;

export const TableLink = styled(Link)`
  color: ${(p) => p.theme.colors.primary};

  &:hover {
    text-decoration: underline;
  }
`;
