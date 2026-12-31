'use strict';
(() => {
  const root = document.querySelector('.journey-feature');
  if (!root) return;
  const t = window.SiteLocale?.t || ((key, fallback) => fallback || key);
  const styles = {watercolor:'journeyWatercolor', antique:'journeyAntique', treasure:'journeyTreasure'};
  const group = root.querySelector('.journey-switch');
  const image = root.querySelector('img');
  const source = root.querySelector('picture source');
  const description = root.querySelector('.journey-style-description');
  const buttons = [...root.querySelectorAll('[data-journey-style]')];
  group.setAttribute('aria-label', t('journeyStyles','Map styles'));
  const change = (value) => {
    const k = styles[value]; if (!k) return;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.journeyStyle === value));
    source.srcset = '/assets/album-journey/' + value + '-detail.webp';
    image.src = '/assets/album-journey/' + value + '.webp';
    image.alt = t('journeyAlt','Journey Map with photo locations in Taiwan') + ' · ' + t(k);
    description.textContent = t(k + 'Desc');
  };
  for (const button of buttons) button.addEventListener('click', () => change(button.dataset.journeyStyle));
  change('watercolor');
})();
