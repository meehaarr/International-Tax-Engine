const ENGINE_VERSION = '1.0.0';

function money(value) { return Math.round((value + Number.EPSILON) * 100) / 100; }
function requireNumber(value, name, min = 0) {
  if (!Number.isFinite(value) || value < min) throw new TypeError(`${name} must be a number of at least ${min}`);
}

/** Backend-authoritative calculation. Client totals and permissions are deliberately ignored. */
export function calculateTrade(input, now = new Date()) {
  const fields = ['productCost','freight','insurance','otherCharges','quantity','sellingPrice','dutyRate','taxRate'];
  fields.forEach(key => requireNumber(input[key], key, key === 'quantity' ? 1 : 0));
  if (input.dutyRate > 1 || input.taxRate > 1) throw new RangeError('Rates must be decimal fractions between 0 and 1');
  const customsValue = money(input.productCost + input.freight + input.insurance);
  const duty = money(customsValue * input.dutyRate);
  const taxableImportValue = money(customsValue + duty + input.otherCharges);
  const importTax = money(taxableImportValue * input.taxRate);
  const totalTax = money(duty + importTax);
  const landedCost = money(taxableImportValue + importTax);
  const revenue = money(input.quantity * input.sellingPrice);
  const profit = money(revenue - landedCost);
  const margin = revenue ? profit / revenue : 0;
  const breakEvenPrice = money(landedCost / input.quantity);
  const check = money(input.productCost + input.freight + input.insurance + input.otherCharges + totalTax);
  if (check !== landedCost) throw new Error('CALCULATION_INVARIANT_FAILED');
  const calculatedAt = now.toISOString();
  const suppliedSource = input.source ?? {authority:'Demonstration dataset', title:'Synthetic portfolio scenario', url:null, effectiveFrom:'2026-01-01'};
  const source = {...suppliedSource, retrievedAt:suppliedSource.retrievedAt ?? calculatedAt};
  return Object.freeze({
    currency: input.currency ?? 'GBP', customsValue, duty, taxableImportValue, importTax, totalTax,
    landedCost, revenue, profit, margin, breakEvenPrice,
    confidence: source.url ? 'HIGH CONFIDENCE' : 'ESTIMATED', complexity: input.hsCode ? 'MODERATE COMPLEXITY' : 'HIGH COMPLEXITY',
    audit: {calculatedAt, engineVersion:ENGINE_VERSION, dataVersion:input.dataVersion ?? 'demo-2026.08', source,
      steps:[
        {label:'Customs value', formula:'Product + freight + insurance', result:customsValue},
        {label:'Customs duty', formula:`Customs value × ${(input.dutyRate*100).toFixed(2)}%`, result:duty},
        {label:'Import tax', formula:`(Customs value + duty + charges) × ${(input.taxRate*100).toFixed(2)}%`, result:importTax},
        {label:'Total landed cost', formula:'Customs value + duty + charges + import tax', result:landedCost}
      ]}
  });
}

export const DEMO_INPUT = Object.freeze({productCost:50000,freight:4200,insurance:500,otherCharges:850,quantity:100,sellingPrice:830,dutyRate:.08,taxRate:.20,currency:'GBP',hsCode:'8471.30',dataVersion:'demo-2026.08'});
