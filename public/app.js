const form = document.querySelector('#trade-form');
const results = document.querySelector('.results');
const errorBox = document.querySelector('#form-error');
let formatter = currencyFormatter('GBP');

function currencyFormatter(currency) {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function inputFromForm() {
  const data = new FormData(form);
  const number = (name) => Number(data.get(name));
  return {
    currency: data.get('currency'), hsCode: data.get('hsCode').trim(),
    productCost: number('productCost'), quantity: number('quantity'), freight: number('freight'),
    insurance: number('insurance'), otherCharges: number('otherCharges'), sellingPrice: number('sellingPrice'),
    dutyRate: number('dutyRate') / 100, taxRate: number('taxRate') / 100,
    dataVersion: 'user-input', source: { authority: 'User provided', title: 'User-provided rates (not independently verified)', url: null, effectiveFrom: null }
  };
}

function setText(key, value) {
  document.querySelectorAll(`[data-key="${key}"]`).forEach((element) => { element.textContent = value; });
}

function render(input, result) {
  formatter = currencyFormatter(result.currency);
  ['landedCost', 'totalTax', 'profit', 'breakEvenPrice'].forEach((key) => setText(key, formatter.format(result[key])));
  setText('perUnit', `${formatter.format(result.landedCost / input.quantity)} per unit`);
  setText('taxShare', `${(result.totalTax / result.landedCost * 100).toFixed(1)}% of landed cost`);
  setText('margin', `${(result.margin * 100).toFixed(1)}% margin`);
  setText('complexity', result.complexity.toLowerCase().replace(/^./, (letter) => letter.toUpperCase()));

  const parts = [
    ['product', 'Product', input.productCost], ['freight', 'Logistics', input.freight + input.insurance],
    ['duty', 'Duty', result.duty], ['tax', 'VAT / GST', result.importTax], ['fees', 'Fees', input.otherCharges]
  ];
  const total = parts.reduce((sum, part) => sum + part[2], 0) || 1;
  document.querySelector('#cost-bar').innerHTML = parts.map(([type, label, value]) => `<i class="${type}" style="width:${value / total * 100}%" title="${label}: ${formatter.format(value)}"></i>`).join('');
  document.querySelector('#legend').innerHTML = parts.map(([type, label, value]) => `<span><i class="${type}"></i>${label}<b>${formatter.format(value)}</b></span>`).join('');
  document.querySelector('#risk-list').innerHTML = `
    <li><i class="${input.hsCode ? 'green' : 'amber'}"></i><span><b>Classification ${input.hsCode ? 'provided' : 'missing'}</b><small>${input.hsCode ? `HS ${input.hsCode} must still be confirmed for the exact product.` : 'Add an HS code to reduce classification uncertainty.'}</small></span></li>
    <li><i class="amber"></i><span><b>Rate provenance</b><small>Duty and tax rates were supplied by the user and are not independently verified.</small></span></li>
    <li><i class="${result.margin >= 0.1 ? 'green' : 'amber'}"></i><span><b>Margin sensitivity</b><small>Modelled margin is ${(result.margin * 100).toFixed(1)}%; test price and logistics assumptions.</small></span></li>`;

  document.querySelector('#steps').innerHTML = result.audit.steps.map((step, index) => `<div class="step"><span>${String(index + 1).padStart(2, '0')}</span><div><b>${step.label}</b><small>${step.formula}</small></div><strong>${formatter.format(step.result)}</strong></div>`).join('');
  document.querySelector('#confidence').textContent = result.confidence;
  document.querySelector('#data-version').textContent = result.audit.dataVersion;
  document.querySelector('#engine-version').textContent = `v${result.audit.engineVersion}`;
  document.querySelector('#source-title').textContent = result.audit.source.title;
  document.querySelector('#time').textContent = `${new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(result.audit.calculatedAt))} UTC`;
  document.querySelector('#audit').hidden = false;
}

async function calculate(input) {
  results.setAttribute('aria-busy', 'true');
  errorBox.hidden = true;
  const button = document.querySelector('#calculate');
  button.disabled = true;
  button.firstElementChild.textContent = 'Validating calculation…';
  try {
    const response = await fetch('/api/calculate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Calculation unavailable');
    render(input, payload.result);
  } catch (error) {
    errorBox.textContent = `${error.message}. Check the inputs and try again.`;
    errorBox.hidden = false;
    errorBox.focus();
  } finally {
    results.setAttribute('aria-busy', 'false');
    button.disabled = false;
    button.firstElementChild.textContent = 'Calculate trade';
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  calculate(inputFromForm());
});

document.querySelector('#load-demo').addEventListener('click', async () => {
  const response = await fetch('/api/demo-analysis');
  if (!response.ok) return;
  const { input, result } = await response.json();
  Object.entries(input).forEach(([key, value]) => {
    const field = form.elements.namedItem(key);
    if (field && typeof value !== 'object') field.value = key.endsWith('Rate') ? value * 100 : value;
  });
  render(input, result);
  form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});

document.querySelector('#toggle').addEventListener('click', (event) => {
  const steps = document.querySelector('#steps');
  steps.hidden = !steps.hidden;
  event.currentTarget.textContent = steps.hidden ? 'Show detail' : 'Hide detail';
  event.currentTarget.setAttribute('aria-expanded', String(!steps.hidden));
});

fetch('/api/health').catch(() => {
  document.querySelector('#system-status').innerHTML = '<i class="down"></i> Service unavailable';
});

calculate(inputFromForm());
