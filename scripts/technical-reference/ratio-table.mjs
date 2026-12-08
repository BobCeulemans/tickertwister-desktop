// The technical reference and both company views use the same ratio definitions.
import {financialRatios} from '../../web/financialRatios.mjs';
import {translator} from '../../web/i18n.mjs';

const translate = translator(process.argv[2]);
const rows = financialRatios.map(ratio => [
  translate.term(ratio.label),
  ratio.describe(label => translate.term(label)),
  ratio.chapter ?? '—',
]);
process.stdout.write(JSON.stringify(rows));
