// Use the same rule order, formulas and translations as the company analysis.
import {scoreMethods} from '../../web/original-methods.mjs';
import {criterionDescription} from '../../web/criterionEvidence.mjs';
import {translator} from '../../web/i18n.mjs';
import labelData from '../../engine/labels.json' with {type:'json'};

const translate = translator(process.argv[2]);
const rules = scoreMethods.map(key => {
  const label = labelData.labels[key];
  return {label: translate(label), formula: criterionDescription({key, label}, translate)};
});
process.stdout.write(JSON.stringify(rules));
