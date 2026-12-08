// NadaPesan — klasifikasi intent pesan Bahasa Indonesia.
// Metode: Naive Bayes multinomial + Laplace smoothing, ditulis dari nol.
// Tanpa dependensi, tanpa server, tanpa API key. Jalan di browser dan Node.
// UMD: di Node diekspor via module.exports, di browser menempel di window.NadaPesan.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NadaPesan = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Kata fungsi Bahasa Indonesia yang muncul di semua intent — dibuang
  // sebelum training/prediksi supaya bobot jatuh ke kata yang membedakan.
  var STOPWORDS = new Set([
    'yang', 'dan', 'di', 'ke', 'dari', 'dengan', 'untuk', 'pada', 'adalah',
    'atau', 'juga', 'agar', 'supaya', 'akan', 'saya', 'ini', 'itu', 'kamu',
    'kami', 'kita', 'mereka', 'dia', 'nya', 'sih', 'dong', 'kok', 'kan',
    'lah', 'pun', 'ke', 'oleh', 'saat', 'ketika', 'jika', 'kalau', 'agar'
  ]);

  function tokenize(text) {
    if (!text) return [];
    return String(text)
      .toLowerCase()
      .replace(/[^a-zà-öø-ÿ0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(function (t) { return t.length >= 2 && !STOPWORDS.has(t); });
  }

  // Latih model dari [{label, text}]. alpha = Laplace smoothing.
  function train(examples, alpha) {
    alpha = alpha == null ? 1 : alpha;
    var classes = {};
    var vocab = new Set();
    var totalDocs = examples.length;
    examples.forEach(function (ex) {
      var c = classes[ex.label] || (classes[ex.label] = { docs: 0, tokens: 0, counts: {} });
      c.docs++;
      tokenize(ex.text).forEach(function (t) {
        vocab.add(t);
        c.counts[t] = (c.counts[t] || 0) + 1;
        c.tokens++;
      });
    });
    var labels = Object.keys(classes).sort();
    return { classes: classes, labels: labels, vocabSize: vocab.size, totalDocs: totalDocs, alpha: alpha };
  }

  function logProb(model, label, tokens) {
    var c = model.classes[label];
    var lp = Math.log(c.docs / model.totalDocs);
    var denom = c.tokens + model.alpha * model.vocabSize;
    tokens.forEach(function (t) {
      lp += Math.log(((c.counts[t] || 0) + model.alpha) / denom);
    });
    return lp;
  }

  // Prediksi: {label, confidence, probs: {label: 0..1}, topWords: [{word, weight}]}
  // confidence = softmax atas log-posterior. topWords = kata yang paling
  // mendorong ke kelas pemenang dibanding runner-up (selisih log-likelihood).
  function predict(model, text) {
    var tokens = tokenize(text);
    if (tokens.length === 0) return null;
    var scores = {};
    var best = null, second = null;
    model.labels.forEach(function (label) {
      var s = logProb(model, label, tokens);
      scores[label] = s;
      if (best === null || s > scores[best]) { second = best; best = label; }
      else if (second === null || s > scores[second]) { second = label; }
    });
    // Softmax (stabil: kurangi max dulu).
    var max = scores[best];
    var exps = {}, sum = 0;
    model.labels.forEach(function (label) { exps[label] = Math.exp(scores[label] - max); sum += exps[label]; });
    var probs = {};
    model.labels.forEach(function (label) { probs[label] = exps[label] / sum; });

    var topWords = [];
    if (second) {
      var cb = model.classes[best], cs = model.classes[second];
      var db = cb.tokens + model.alpha * model.vocabSize;
      var ds = cs.tokens + model.alpha * model.vocabSize;
      var seen = {};
      tokens.forEach(function (t) {
        if (seen[t]) return; seen[t] = true;
        var w = Math.log(((cb.counts[t] || 0) + model.alpha) / db)
              - Math.log(((cs.counts[t] || 0) + model.alpha) / ds);
        topWords.push({ word: t, weight: w });
      });
      topWords.sort(function (a, b) { return b.weight - a.weight; });
      topWords = topWords.slice(0, 3);
    }
    return { label: best, confidence: probs[best], probs: probs, topWords: topWords, tokens: tokens };
  }

  // Evaluasi hold-out deterministik: tiap contoh ke-(k) dari tiap kelas jadi test.
  // Mengembalikan {accuracy, total, correct, perClass: {label: {precision, recall, support}}}.
  function evaluate(examples, fold) {
    fold = fold || 5;
    var trainSet = [], testSet = [];
    var perClassIdx = {};
    examples.forEach(function (ex) {
      var i = (perClassIdx[ex.label] = (perClassIdx[ex.label] || 0) + 1);
      if (i % fold === 0) testSet.push(ex); else trainSet.push(ex);
    });
    var model = train(trainSet);
    var tp = {}, fp = {}, fn = {}, support = {};
    var correct = 0;
    testSet.forEach(function (ex) {
      support[ex.label] = (support[ex.label] || 0) + 1;
      var p = predict(model, ex.text);
      var pred = p ? p.label : null;
      if (pred === ex.label) { correct++; tp[ex.label] = (tp[ex.label] || 0) + 1; }
      else {
        fn[ex.label] = (fn[ex.label] || 0) + 1;
        if (pred) fp[pred] = (fp[pred] || 0) + 1;
      }
    });
    var perClass = {};
    Object.keys(support).sort().forEach(function (label) {
      var precDen = (tp[label] || 0) + (fp[label] || 0);
      var recDen = (tp[label] || 0) + (fn[label] || 0);
      perClass[label] = {
        precision: precDen ? (tp[label] || 0) / precDen : 0,
        recall: recDen ? (tp[label] || 0) / recDen : 0,
        support: support[label]
      };
    });
    return {
      accuracy: testSet.length ? correct / testSet.length : 0,
      total: testSet.length, correct: correct,
      trainSize: trainSet.length, testSize: testSet.length,
      perClass: perClass
    };
  }

  return { tokenize: tokenize, train: train, predict: predict, evaluate: evaluate, STOPWORDS: STOPWORDS };
});
