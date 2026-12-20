(function () {
  'use strict';
  const cfg = window.JISSHITSU_CONFIG || {};
  const yen = (v) => {
    if (v === null || v === undefined || !Number.isFinite(v)) return '計算できません';
    return new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY', maximumFractionDigits: 0 }).format(Math.round(v));
  };
  const num = (v, digits = 1) => {
    if (v === null || v === undefined || !Number.isFinite(v)) return '—';
    return new Intl.NumberFormat('ja-JP', { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(v);
  };
  const pct = (v) => `${num(v, 1)}%`;
  const months = (v) => {
    if (v === null || !Number.isFinite(v)) return '回収できません';
    if (v <= 0) return '初期費用なし';
    if (v < 1) return '1か月以内';
    const years = Math.floor(v / 12);
    const rest = Math.ceil(v % 12);
    return years ? `約${years}年${rest ? `${rest}か月` : ''}` : `約${Math.ceil(v)}か月`;
  };

  function loadAnalytics() {
    if (!cfg.gaMeasurementId) return;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.gaMeasurementId)}`;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', cfg.gaMeasurementId, { anonymize_ip: true });
  }

  function loadAdsense() {
    if (!cfg.adsenseClientId) return;
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cfg.adsenseClientId)}`;
    document.head.appendChild(script);
  }

  function values(form) {
    const out = {};
    new FormData(form).forEach((value, key) => { out[key] = value; });
    return out;
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function render(tool, result) {
    if (tool === 'flea') {
      setText('result-main', yen(result.profit));
      setText('result-note', result.profit >= 0 ? '手数料・送料・原価などを引いた利益です。' : 'この条件では赤字です。出品価格か送料を見直してください。');
      setText('r-fee', yen(result.fee)); setText('r-received', yen(result.received));
      setText('r-margin', pct(result.margin)); setText('r-roi', pct(result.roi));
      setText('r-breakeven', yen(result.breakEven)); setText('r-target-price', yen(result.targetProfitPrice));
      setText('r-margin-price', yen(result.targetMarginPrice)); setText('r-transfer', yen(result.transferAlloc));
      return `フリマ利益は${yen(result.profit)}、利益率は${pct(result.margin)}、損益分岐価格は${yen(result.breakEven)}です。`;
    }
    if (tool === 'hourly') {
      setText('result-main', `${yen(result.hourlyAfter)} / 時間`);
      setText('result-note', '税金などの積立後、手数料・経費・連絡や修正の時間まで含めた実効時給です。');
      setText('r-hours', `${num(result.hours, 1)}時間`); setText('r-before', yen(result.beforeReserve));
      setText('r-reserve', yen(result.reserve)); setText('r-after', yen(result.afterReserve));
      setText('r-hourly-before', `${yen(result.hourlyBefore)} / 時間`);
      setText('r-required', yen(result.requiredRevenue));
      setText('r-gap', result.gap === null ? '計算できません' : (result.gap > 0 ? `あと${yen(result.gap)}必要` : `${yen(Math.abs(result.gap))}上回っています`));
      setText('r-fee', yen(result.platformFee));
      return `実効時給は積立後で${yen(result.hourlyAfter)}、総作業時間は${num(result.hours, 1)}時間です。`;
    }
    if (tool === 'fixed') {
      setText('result-main', `${yen(result.monthlySaving)} / 月`);
      setText('result-note', result.monthlySaving > 0 ? '見直し前後の差額です。初期費用の回収期間も確認してください。' : '見直し後の方が高くなっています。条件を確認してください。');
      setText('r-current', yen(result.current)); setText('r-revised', yen(result.revised));
      setText('r-annual', yen(result.annualSaving)); setText('r-rate', pct(result.reductionRate));
      setText('r-initial', yen(result.initial)); setText('r-payback', months(result.paybackMonths));
      setText('r-net1', yen(result.net1Year)); setText('r-net5', yen(result.net5Years));
      return `固定費は月${yen(result.monthlySaving)}、年${yen(result.annualSaving)}削減でき、初期費用の回収は${months(result.paybackMonths)}です。`;
    }
    if (tool === 'electricity') {
      setText('result-main', `${yen(result.monthlySaving)} / 月`);
      setText('result-note', result.monthlySaving > 0 ? '電気代の差額です。購入価格を回収できるかも確認してください。' : '新しい機器の方が電気代が高くなる条件です。');
      setText('r-old-kwh', `${num(result.oldKwh, 1)} kWh`); setText('r-new-kwh', `${num(result.newKwh, 1)} kWh`);
      setText('r-old-cost', yen(result.oldCost)); setText('r-new-cost', yen(result.newCost));
      setText('r-annual', yen(result.annualSaving)); setText('r-upfront', yen(result.upfront));
      setText('r-payback', months(result.paybackMonths)); setText('r-net10', yen(result.net10Years));
      return `電気代は月${yen(result.monthlySaving)}、年${yen(result.annualSaving)}安くなり、購入費用の回収は${months(result.paybackMonths)}です。`;
    }
    if (tool === 'price') {
      const winner = result.winner === 'tie' ? '同額です' : `${result.winner.toUpperCase()}の方が${yen(result.diff)}安い`;
      setText('result-main', winner);
      setText('result-note', '割引・クーポン・送料・ポイント・年会費の割り当てまで含めた実質価格です。');
      setText('r-a-effective', yen(result.a.effective)); setText('r-b-effective', yen(result.b.effective));
      setText('r-a-unit', yen(result.a.perUnit)); setText('r-b-unit', yen(result.b.perUnit));
      setText('r-a-points', yen(result.a.points)); setText('r-b-points', yen(result.b.points));
      setText('r-a-fee', yen(result.a.feeAlloc)); setText('r-b-fee', yen(result.b.feeAlloc));
      return `${winner}。実質価格はAが${yen(result.a.effective)}、Bが${yen(result.b.effective)}です。`;
    }
    return '';
  }

  function calculate(form) {
    const tool = form.dataset.tool;
    const v = values(form);
    let result;
    if (tool === 'flea') result = window.JisshitsuCalc.fleaMarket(v);
    else if (tool === 'hourly') result = window.JisshitsuCalc.effectiveHourly(v);
    else if (tool === 'fixed') {
      const rows = [];
      for (let i = 1; i <= 6; i += 1) rows.push({ current: v[`current${i}`], revised: v[`revised${i}`], initial: v[`initial${i}`] });
      result = window.JisshitsuCalc.fixedCosts(rows);
    } else if (tool === 'electricity') result = window.JisshitsuCalc.electricity(v);
    else if (tool === 'price') {
      const pick = (prefix) => ({
        price: v[`${prefix}Price`], discountRate: v[`${prefix}DiscountRate`], coupon: v[`${prefix}Coupon`],
        shipping: v[`${prefix}Shipping`], pointRate: v[`${prefix}PointRate`], annualFee: v[`${prefix}AnnualFee`],
        uses: v[`${prefix}Uses`], quantity: v[`${prefix}Quantity`]
      });
      result = window.JisshitsuCalc.effectivePrice(pick('a'), pick('b'));
    }
    form.dataset.summary = render(tool, result);
  }

  function applyQuery(form) {
    const params = new URLSearchParams(location.search);
    params.forEach((value, key) => {
      const field = form.elements.namedItem(key);
      if (field && /^[0-9.,-]+$/.test(value)) field.value = value;
    });
  }

  function initTool() {
    const form = document.querySelector('form[data-tool]');
    if (!form) return;
    applyQuery(form);
    calculate(form);
    form.addEventListener('input', () => calculate(form));
    form.addEventListener('change', () => calculate(form));
    form.addEventListener('submit', (event) => event.preventDefault());

    const copy = document.getElementById('copy-result');
    if (copy) copy.addEventListener('click', async () => {
      const text = `${document.title}\n${form.dataset.summary || ''}\n${location.href.split('?')[0]}`;
      try { await navigator.clipboard.writeText(text); copy.textContent = 'コピーしました'; }
      catch (_) { copy.textContent = 'コピーできませんでした'; }
      setTimeout(() => { copy.textContent = '結果をコピー'; }, 2000);
    });

    const share = document.getElementById('share-url');
    if (share) share.addEventListener('click', async () => {
      const params = new URLSearchParams();
      new FormData(form).forEach((value, key) => { if (String(value).trim() !== '') params.set(key, value); });
      const url = `${location.origin}${location.pathname}?${params.toString()}`;
      history.replaceState(null, '', url);
      try { await navigator.clipboard.writeText(url); share.textContent = 'URLをコピーしました'; }
      catch (_) { share.textContent = 'URLをアドレスバーに反映しました'; }
      setTimeout(() => { share.textContent = '入力条件のURLをコピー'; }, 2200);
    });

    const sample = document.getElementById('sample');
    if (sample) sample.addEventListener('click', () => {
      Object.entries(JSON.parse(sample.dataset.values || '{}')).forEach(([key, value]) => {
        const field = form.elements.namedItem(key);
        if (field) field.value = value;
      });
      calculate(form);
    });
  }

  loadAnalytics();
  loadAdsense();
  initTool();
})();
