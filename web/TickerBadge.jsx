// SPDX-License-Identifier: AGPL-3.0-only
// Copyright ©2026 Bob Ceulemans
export default function TickerBadge({ report }) {
  return <span className="ticker-badge" aria-hidden="true"><bdi>{report.symbol}</bdi></span>;
}
