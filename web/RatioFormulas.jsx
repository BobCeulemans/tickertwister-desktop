// SPDX-License-Identifier: AGPL-3.0-only
import {financialRatios} from './financialRatios.mjs';

export default function RatioFormulas({t}) {
 return <details className="ratio-formulas"><summary>{t('Ratio formulas')}</summary>
  <dl>{financialRatios.map(ratio=><div key={ratio.key}>
   <dt>{t.term(ratio.label)}</dt><dd>{ratio.describe(t.term)}</dd>
  </div>)}</dl>
 </details>;
}
