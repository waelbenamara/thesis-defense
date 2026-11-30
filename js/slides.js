/* The animations, one entry per slide (the section's data-anim).
   Each entry returns a list of steps. A step is a function that adds tweens to its own timeline:
   step 0 plays when the slide opens, and each later step plays on one key press.
   Elements that appear later are hidden by their own fromTo() when the deck loads. */
(function () {
  const S = (window.SLIDES = {});
  const IN = 'expo.out';

  // small vocabulary of moves, shared by every slide
  const fade = (tl, t, at = 0, d = 0.45) => tl.fromTo(t, { opacity: 0 }, { opacity: 1, duration: d, ease: 'power2.out' }, at);
  const rise = (tl, t, at = 0, y = 24, more = {}) => tl.fromTo(t, { opacity: 0, y }, { opacity: 1, y: 0, duration: 0.6, ease: IN, ...more }, at);
  const slide = (tl, t, at = 0, x = 32, more = {}) => tl.fromTo(t, { opacity: 0, x }, { opacity: 1, x: 0, duration: 0.6, ease: IN, ...more }, at);
  const blur = (tl, t, at = 0, d = 0.5) => tl.fromTo(t, { opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)', duration: d, ease: 'power3.out' }, at);
  const pop = (tl, t, at = 0, more = {}) => tl.fromTo(t, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.7)', ...more }, at);
  const drop = (tl, t, at = 0, more = {}, y = -70) => tl.fromTo(t, { opacity: 0, y }, { opacity: 1, y: 0, duration: 0.5, ease: 'power4.out', ...more }, at);
  const out = (tl, t, at = 0, d = 0.25) => tl.to(t, { opacity: 0, duration: d, ease: 'power2.in' }, at);
  const swap = (tl, a, b, at = 0) => { out(tl, a, at); slide(tl, b, at + 0.15, 28); };   // one explanation panel replaces another
  const title = (tl, t) => blur(tl, t, 0.05, 0.45);
  const row = (tl, t, at = 0) => tl.fromTo(t, { display: 'none', opacity: 0 }, { display: 'block', opacity: 1, duration: 0.4, ease: 'power2.out' }, at);   // a formula row: the card grows by one line

  /* 1. Title */
  S.title = () => [
    (tl) => {
      fade(tl, '#t-logo', 0, 0.6);
      fade(tl, '#t-kicker', 0.25);
      tl.fromTo('#t-title .w', { opacity: 0, y: 18, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.55, ease: 'power3.out', stagger: 0.12 }, 0.4);
      blur(tl, '#t-sub', 1.05);
      tl.fromTo('#t-rule', { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: IN }, 1.35);
      rise(tl, '#t-who', 1.55, 14);
      fade(tl, '#t-meta', 1.75);
      fade(tl, '#t-committee', 1.95);
    },
  ];

  /* 2. The coffee shop: we only hear statements */
  S.hook = () => [
    (tl) => {                                                    // the shop
      title(tl, '#h-title');
      fade(tl, '#h-sub', 0.35);
      tl.fromTo('#h-counter', { opacity: 0, scaleX: 0.2 }, { opacity: 1, scaleX: 1, duration: 0.7, ease: IN }, 0.2);
      slide(tl, '#h-ada', 0.45, -90, { duration: 0.8 });
      slide(tl, '#h-bob', 0.6, 90, { duration: 0.8 });
      rise(tl, '#h-board', 0.9, -18);
    },
    (tl) => {                                                    // the orders go face down
      tl.fromTo('#h-card-a', { opacity: 0, y: -80, rotation: -10 }, { opacity: 1, y: 0, rotation: 0, duration: 0.6, ease: 'power4.out' }, 0);
      tl.fromTo('#h-card-b', { opacity: 0, y: -80, rotation: 10 }, { opacity: 1, y: 0, rotation: 0, duration: 0.6, ease: 'power4.out' }, 0.15);
      blur(tl, '#h-l1', 0.6);
    },
    (tl) => {                                                    // the only thing we hear
      fade(tl, '#h-heard', 0, 0.3);
      pop(tl, '#h-bubble', 0.1);
      blur(tl, '#h-l2', 0.7);
    },
    (tl) => {                                                    // what we want to learn
      slide(tl, '#h-bel-a', 0, -32);
      slide(tl, '#h-bel-b', 0.15, 32);
      tl.fromTo('.belief .q', { scale: 0.85 }, { scale: 1, duration: 0.5, ease: 'back.out(3)', stagger: 0.05 }, 0.35);
    },
    (tl) => {                                                    // the question
      tl.to('#h-lines', { opacity: 0, filter: 'blur(6px)', duration: 0.3, ease: 'power2.in' }, 0);
      blur(tl, '#h-q', 0.35, 0.6);
    },
  ];

  /* shared moves for the simplex slides */
  const draw = (tl, t, at = 0, d = 1.0) => tl.fromTo(t, { strokeDashoffset: 1, fillOpacity: 0 }, { strokeDashoffset: 0, fillOpacity: 1, duration: d, ease: 'power2.inOut' }, at);   // paths with pathLength 1
  const dots = (tl, t, at = 0, amount = 1.2) => tl.fromTo(t, { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: { amount, from: 'random' } }, at);
  const morph = (tl, t, key, at = 0, d = 1.3) => tl.to(t, { attr: { cx: (i, el) => el.dataset['x' + key], cy: (i, el) => el.dataset['y' + key] }, duration: d, ease: 'power3.inOut', stagger: { amount: 0.5, from: 'random' } }, at);
  const fly = (tl, t, at = 0, more = {}) => tl.fromTo(t, { x: (i, el) => +el.dataset.dx, y: (i, el) => +el.dataset.dy, opacity: 0, scale: 0.4 }, { x: 0, y: 0, opacity: 1, scale: 1, duration: 0.75, ease: 'power3.inOut', ...more }, at);
  const spot = (tl, t, at = 0, more = {}) => pop(tl, t, at, { transformOrigin: '50% 50%', ...more });           // an SVG dot or ring appears

  /* 3. What we know (alpha, Monday's statement) and what we want (theta after Monday): Bayes' rule */
  S.know = () => [
    (tl) => { title(tl, '#q-title'); fade(tl, '#q-sub', 0.3); },
    (tl) => {                                                    // prior knowledge
      rise(tl, '#q-a', 0, 24);
      drop(tl, '#q-a .fb', 0.35, { stagger: 0.03, duration: 0.35 }, -30);
    },
    (tl) => {                                                    // Monday's statement
      rise(tl, '#q-p', 0, 24);
      pop(tl, '#q-bub', 0.4);
    },
    (tl) => {                                                    // how they connect: theta and X in between
      rise(tl, '#q-t', 0, 24);
      rise(tl, '#q-x', 0.3, 24);
      tl.fromTo('.arr path:first-child', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out', stagger: 0.45 }, 0.8);
      tl.fromTo('.arr .hd2', { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.45 }, 1.1);
      tl.fromTo('.ql', { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.45, ease: IN, stagger: 0.45 }, 1.0);
    },
    (tl) => { fade(tl, '#q-want', 0); fade(tl, '#q-defs > div', 0.4, { stagger: 0.25 }); },
    (tl) => { blur(tl, '#q-line', 0, 0.55); },
  ];

  /* 4. A habit is a point on the simplex; each order is drawn from it */
  S.simplex = ({ bind }) => {
    const K = ['e', 'l', 't'];
    const v = K.map((k) => bind(`#sx-v-${k}`, { v: 1 / 3 }));
    const go = (tl, x, y, vals, at) => {
      tl.to('#sx-pt', { attr: { cx: x, cy: y }, duration: 1.1, ease: 'power3.inOut' }, at);
      tl.to('#sx-ptl', { attr: { x: x + 20, y: y - 18 }, duration: 1.1, ease: 'power3.inOut' }, at);
      K.forEach((k, j) => {
        tl.to(`#sx-b-${k}`, { scaleX: vals[j], duration: 1.1, ease: 'power3.inOut' }, at);
        tl.to(v[j], { v: vals[j], duration: 1.1, ease: 'power3.inOut' }, at);
      });
    };
    return [
      (tl) => {                                                  // the triangle and its corners
        title(tl, '#sx-title');
        draw(tl, '#sx-tri', 0.3, 1.2);
        pop(tl, '.sx-ck', 1.0, { stagger: 0.15 });
        fade(tl, '.sx-cl:not(#sx-ul)', 1.3);
        slide(tl, '#sx-p0', 1.5);
      },
      (tl) => {                                                  // a habit is a point: centre, a corner, then (0.5, 0.3, 0.2)
        swap(tl, '#sx-p0', '#sx-p1', 0);
        rise(tl, '#sx-card', 0.1, 18);
        tl.fromTo('.sx-b', { scaleX: 0 }, { scaleX: 1 / 3, duration: 0.5, ease: IN }, 0.4);
        spot(tl, '#sx-u', 0.5);
        spot(tl, '#sx-pt', 0.6);
        fade(tl, '#sx-ptl, #sx-ul', 0.8);
        go(tl, 150, 770, [1, 0, 0], 1.6);
        go(tl, 374, 673, [0.5, 0.3, 0.2], 3.1);
        rise(tl, '#sx-fx', 0.6, 14);
        row(tl, '#sx-f1', 0.8);
      },
      (tl) => {                                                  // each order is drawn from the habit
        swap(tl, '#sx-p1', '#sx-p2', 0);
        fade(tl, '#sx-ol', 0.2);
        fly(tl, '.sxo', 0.4, { stagger: 0.16 });
        fade(tl, '#sx-oc', 2.2);
        row(tl, '#sx-f2', 2.4);
      },
      (tl) => {                                                  // but we never see the point, nor the orders
        swap(tl, '#sx-p2', '#sx-p3', 0);
        tl.to('#sx-pt, #sx-ptl', { opacity: 0, duration: 0.4 }, 0.3);
        spot(tl, '#sx-q', 0.5); fade(tl, '#sx-qt', 0.7);
        tl.to('#sx-card .val', { opacity: 0, duration: 0.3 }, 0.6);
        fade(tl, '.sx-qv', 0.8);
        tl.to('.sx-b', { opacity: 0.25, duration: 0.4 }, 0.6);
        tl.to('.sxo', { opacity: 0.15, duration: 0.4 }, 0.9);
        fade(tl, '#sx-never', 1.1);
        row(tl, '#sx-f3', 1.3);
      },
      (tl) => { blur(tl, '#sx-line', 0, 0.55); },
    ];
  };

  /* 5. Our idea of where theta is: a cloud of possible habits; Monday's statement shifts the cloud, never theta */
  S.dirichlet = () => [
    (tl) => {                                                    // theta is the ground truth: one point, never seen
      title(tl, '#dr-title');
      draw(tl, '#dr-tri-a', 0.3, 1.0);
      pop(tl, '.dr-ka', 0.9, { stagger: 0.12 });
      fade(tl, '#dr-la', 1.0);
      spot(tl, '#dr-q', 1.3); fade(tl, '#dr-qt', 1.4); fade(tl, '#dr-ql', 1.6);
      slide(tl, '#dr-p0', 1.1);
    },
    (tl) => {                                                    // our idea of where it is: the cloud, from alpha
      swap(tl, '#dr-p0', '#dr-p1', 0);
      dots(tl, '#dr-ca circle', 0.3, 1.8);
      rise(tl, '#dr-fx', 0.8, 14);
      row(tl, '#dr-f1', 1.0);
    },
    (tl) => {                                                    // its average
      swap(tl, '#dr-p1', '#dr-p2', 0);
      spot(tl, '#dr-ma', 0.4);
      fade(tl, '#dr-ml', 0.7);
      row(tl, '#dr-f2', 0.9);
    },
    (tl) => {                                                    // Monday's statement is heard: theta does not move
      swap(tl, '#dr-p2', '#dr-p3', 0);
      pop(tl, '#dr-bub', 0.3);
      tl.fromTo('#dr-q', { scale: 1 }, { scale: 1.25, duration: 0.35, yoyo: true, repeat: 3, transformOrigin: '50% 50%', ease: 'power1.inOut' }, 1.0);
    },
    (tl) => {                                                    // what should we expect? Bob rarely orders espresso: 0.90 / 0.50 / 0.60
      swap(tl, '#dr-p3', '#dr-pi', 0);
      draw(tl, '#dr-tri-b', 0.2, 0.7);                           // our idea of Bob, small: far from the espresso corner
      pop(tl, '.dr-kb', 0.6, { stagger: 0.1 });
      dots(tl, '#dr-cb circle', 0.7, 1.0);
      spot(tl, '#dr-mb', 1.5);
      fade(tl, '#dr-lb', 1.0);
      tl.fromTo('#dr-pi tr', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.3, immediateRender: false }, 1.6);
      fade(tl, '#dr-pi .wf', 3.0);
      row(tl, '#dr-f2b', 3.2);
    },
    (tl) => {                                                    // the belief shifts: the dots drift toward espresso, 0.40 -> 0.42
      swap(tl, '#dr-pi', '#dr-p4', 0);
      fade(tl, '#dr-m0', 0.2, 0.3);
      morph(tl, '#dr-ca circle', '2', 0.4, 1.8);
      tl.to('#dr-ma', { attr: { cx: 369.8, cy: 651.7 }, duration: 1.8, ease: 'power3.inOut' }, 0.6);
      tl.to('#dr-ml .a', { opacity: 0, duration: 0.2 }, 1.6);
      tl.set('#dr-ml .a', { display: 'none' }, 1.8);
      tl.set('#dr-ml .b', { display: 'inline' }, 1.8);
      tl.fromTo('#dr-ml .b', { opacity: 0 }, { opacity: 1, duration: 0.35, immediateRender: false }, 1.8);
      row(tl, '#dr-f3', 2.2);
    },
    (tl) => { blur(tl, '#dr-line', 0, 0.55); },
  ];


  /* 6. Monday, step by step (1): the nine possible worlds; "different" rules out three, 0.68 remains */
  S.mworlds = () => [
    (tl) => { title(tl, '#mw-title'); pop(tl, '#mw-bub', 0.4); },
    (tl) => {                                                    // 1: the nine worlds
      rise(tl, '#mw-s1', 0, 14);
      tl.fromTo('.mw-corner, .mw-h', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.2);
      tl.fromTo('.mw-c', { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.35, ease: IN, stagger: 0.07 }, 0.4);
    },
    (tl) => { rise(tl, '#mw-s2', 0, 14); tl.fromTo('.mw-ch', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.7)', stagger: 0.1 }, 0.3); },   // 2: the chances
    (tl) => {                                                    // 3: each world's probability, the example first
      rise(tl, '#mw-s3', 0, 14);
      fade(tl, '#mw-c01 .mw-p, #mw-c01 .mw-ex', 0.4);
      tl.fromTo('.mw-c:not(#mw-c01) .mw-p', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.08 }, 1.2);
      fade(tl, '#mw-tot', 2.0);
    },
    (tl) => {                                                    // 4: the statement rules out the diagonal
      rise(tl, '#mw-s4', 0, 14);
      tl.fromTo('.mw-c.dg .mw-x', { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.25 }, 0.5);
      out(tl, '#mw-tot', 0.5);
      fade(tl, '#mw-out', 1.3);
    },
    (tl) => {                                                    // 5: six worlds remain, 0.68
      rise(tl, '#mw-s5', 0, 14);
      tl.to('.mw-c:not(.dg)', { boxShadow: '0 0 0 3px #FFCB05', duration: 0.4, stagger: 0.06 }, 0.3);
      fade(tl, '#mw-in', 0.8);
    },
  ];

  /* 7. Question 1, the past: what was Ada's Monday order? Row totals over 0.68: 0.53, 0.29, 0.18 */
  S.mbelief = () => [
    (tl) => { title(tl, '#mb-title'); rise(tl, '#mb-goal', 0.3, 10); fade(tl, '#mb-was', 0.6); tl.fromTo('#mb-g .b0', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.04 }, 0.6); },
    (tl) => { rise(tl, '#mb-s1', 0, 14); },
    (tl) => { rise(tl, '#mb-s2', 0, 14); fade(tl, '#mb-g .gh.c1, #mb-g .c1.r0', 0.3); fade(tl, '#mb-g .gh.c2, #mb-g .c2.r0', 1.0); },
    (tl) => { rise(tl, '#mb-s3', 0, 14); fade(tl, '#mb-g .c1.r1, #mb-g .c2.r1', 0.3); fade(tl, '#mb-g .c1.r2, #mb-g .c2.r2', 0.8); },
    (tl) => { rise(tl, '#mb-s4', 0, 14); },
    (tl) => { rise(tl, '#mb-warn', 0, 16); },
    (tl) => { blur(tl, '#mb-line', 0, 0.55); },
  ];

  /* 8. Question 2, the future: three cases, their counts, the next-order chance in each, weighed: 0.42 */
  S.mnext = () => [
    (tl) => { title(tl, '#mn-title'); rise(tl, '#mn-goal', 0.3, 10); fade(tl, '#mn-was', 0.6); },
    (tl) => { rise(tl, '#mn-s1', 0, 14); tl.fromTo('#mn-t tr > :nth-child(-n+2)', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.06 }, 0.3); },
    (tl) => { rise(tl, '#mn-s2', 0, 14); tl.fromTo('#mn-t .d1', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.2 }, 0.3); },
    (tl) => { rise(tl, '#mn-s3', 0, 14); tl.fromTo('#mn-t .d2', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.2 }, 0.3); },
    (tl) => {                                                    // three ways to an espresso next: one path per case, then added
      rise(tl, '#mn-s4', 0, 14); blur(tl, '#mn-paths', 0.4, 0.5); fade(tl, '#mn-paths .ph0', 0.7, 0.3); pop(tl, '#mn-paths .pt', 0.9);
      [0, 1, 2].forEach((i) => {
        const t = 1.2 + 0.9 * i;
        slide(tl, `#mn-paths .pm${i}`, t, -14);
        tl.to(`#mn-paths .pa${i} .ln`, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' }, t + 0.25); fade(tl, `#mn-paths .pa${i} .hd`, t + 0.6, 0.2);
        fade(tl, `#mn-paths .pc${i}`, t + 0.3, 0.3); fade(tl, `#mn-paths .pp${i}`, t + 0.6, 0.3);
      });
      fade(tl, '#mn-paths .ps', 4.1, 0.5);
    },
    (tl) => { rise(tl, '#mn-s5', 0, 14); out(tl, '#mn-paths', 0); blur(tl, '#mn-sum', 0.3, 0.5); fade(tl, '#mn-t .d3', 0.3); tl.fromTo('#mn-sum .r5', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.08 }, 0.9); },
    (tl) => { rise(tl, '#mn-warn', 0, 16); },
    (tl) => { blur(tl, '#mn-line', 0, 0.55); },
  ];

  /* 8b. 0.53 and 0.42: the statement speaks about Monday's order (big jump); the next order is reached only through the habit (small step) */
  S.twonums = () => [
    (tl) => { title(tl, '#tn-title'); rise(tl, '#tn-c1', 0.4, 16); rise(tl, '#tn-c2', 0.7, 16); fade(tl, '.tn-num u, .tn-num .a', 1.1); slide(tl, '#tn-p0', 0.6); },
    (tl) => {                                                    // the statement speaks about Monday's order
      swap(tl, '#tn-p0', '#tn-p1', 0); rise(tl, '#tn-st', 0.3, 14);
      tl.to('#tn-con', { strokeDashoffset: 0, duration: 0.6, ease: 'power2.out' }, 0.8); fade(tl, '#tn-conh', 1.3, 0.2);
      tl.fromTo('#tn-c1', { boxShadow: '0 0 0 0px rgba(255,203,5,0)' }, { boxShadow: '0 0 0 8px rgba(255,203,5,0.9)', duration: 0.4 }, 1.4);
      fade(tl, '#tn-n1 .ar', 1.8, 0.3); pop(tl, '#tn-n1 .b', 2.0); fade(tl, '#tn-n1 .tg', 2.4, 0.3);
    },
    (tl) => {                                                    // the next order: only through the habit
      swap(tl, '#tn-p1', '#tn-p2', 0); blur(tl, '#tn-habit', 0.3, 0.5); fade(tl, '.tn-ar', 0.8, 0.4);
      tl.to('#tn-band', { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 1.3); fade(tl, '#tn-bl1', 1.5, 0.4); fade(tl, '#tn-bl2', 2.3, 0.4);
      fade(tl, '#tn-n2 .ar', 3.0, 0.3); pop(tl, '#tn-n2 .b', 3.2); fade(tl, '#tn-n2 .tg', 3.6, 0.3);
    },
    (tl) => { swap(tl, '#tn-p2', '#tn-p3', 0); rise(tl, '#tn-lad', 0.4, 14); },
    (tl) => { blur(tl, '#tn-line', 0, 0.55); },
  ];

  /* 9. Formally: the belief after Monday is a mixture (Gamma PDB paper, Eq. 24); one part of the formula per click */
  S.mixture = () => {
    const part = (i) => (tl) => {
      tl.fromTo(`#mx-c${i} .mxf`, { opacity: 0.3 }, { opacity: 1, duration: 0.3 }, 0);
      tl.fromTo(`#mx-c${i} .mxa`, { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.35, transformOrigin: '50% 0%', ease: 'power2.out' }, 0.2);
      rise(tl, `#mx-c${i} .mxb`, 0.45, 12);
    };
    return [
      (tl) => { title(tl, '#mx-title'); fade(tl, '#mx-sub', 0.3); fade(tl, '#mx-src', 0.6); tl.fromTo('.mxf', { opacity: 0 }, { opacity: 0.3, duration: 0.5, stagger: 0.12 }, 0.6); },
      part(1), part(2), part(3), part(4),
      (tl) => { rise(tl, '#mx-ex', 0, 14); },
      (tl) => { blur(tl, '#mx-line', 0, 0.55); },
    ];
  };

  /* 10. Day after day: each statement "different" updates both beliefs (exact, tools/days); the worlds multiply */
  S.days = () => {
    const to = (key) => ({ cx: (i, el) => el.dataset['x' + key], cy: (i, el) => el.dataset['y' + key] });
    const stage = (s) => (tl) => {
      swap(tl, `#dy-p${s - 1}`, `#dy-p${s}`, 0);
      pop(tl, `#dy-ch${s}`, 0.1);
      tl.to(`.dy-tr${s - 1}`, { opacity: 0.9, duration: 0.3 }, 0.4);
      tl.to('#dy-ca circle, #dy-cb circle', { attr: to(s), duration: 1.5, ease: 'power3.inOut', stagger: { amount: 0.4, from: 'random' } }, 0.4);
      tl.to('#dy-ma, #dy-mb', { attr: to(s), duration: 1.5, ease: 'power3.inOut' }, 0.6);
      tl.set(`.dy-read .v${s - 1}`, { display: 'none' }, 1.3);
      tl.set(`.dy-read .v${s}`, { display: 'inline' }, 1.3);
      tl.fromTo(`.dy-read .v${s}`, { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, 1.3);
      tl.fromTo(`.dy-r${s}`, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.5);
    };
    return [
      (tl) => {
        title(tl, '#dy-title');
        draw(tl, '#dy-ta', 0.3, 0.9); draw(tl, '#dy-tb', 0.4, 0.9);
        pop(tl, '.dy-k', 0.9, { stagger: 0.06 });
        fade(tl, '.dy-lab', 1.0);
        dots(tl, '#dy-ca circle, #dy-cb circle', 1.1, 1.2);
        spot(tl, '#dy-ma', 2.2); spot(tl, '#dy-mb', 2.3);
        fade(tl, '.dy-read', 2.3);
        tl.fromTo('#dy-log tr:first-child, .dy-r0', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 2.4);
        slide(tl, '#dy-p0', 1.4);
      },
      stage(1), stage(2), stage(3), stage(4), stage(5), stage(6),
      (tl) => { blur(tl, '#dy-line', 0, 0.55); },
    ];
  };

  /* COINS START: slides 14-13, the coin analogy for independence and exchangeability */
  const flipCoin = (tl, coin, at) => {                           // a coin jumps, spins and lands
    tl.to(coin, { y: -86, duration: 0.3, ease: 'power2.out' }, at);
    tl.to(coin, { y: 0, duration: 0.36, ease: 'bounce.out' }, at + 0.3);
    tl.fromTo(coin, { rotationX: 0 }, { rotationX: 1080, duration: 0.66, ease: 'none', transformPerspective: 500, immediateRender: false }, at);
  };
  const land = (tl, tok, at, dy = -120) => tl.fromTo(tok, { opacity: 0, y: dy, scale: 0.3 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.6)' }, at);
  const gaugeTo = (tl, sel, proxy, v, at) => { tl.to(`${sel} .gf`, { scaleX: v, duration: 0.5, ease: 'power2.out' }, at); tl.to(proxy, { v, duration: 0.5, ease: 'power2.out' }, at); };

  /* 11. A coin we have never seen */
  S.coin = ({ bind }) => {
    const ga = bind('#cn-ga .gv', { v: 0.5 }), gb = bind('#cn-gb .gv', { v: 0.5 });
    const A = gsap.utils.toArray('#coin .cn-ta'), B = gsap.utils.toArray('#coin .cn-tb'), CB = gsap.utils.toArray('#coin .cn-cb');
    const EXPECT = [2 / 3, 0.75, 0.8, 5 / 6, 6 / 7];
    return [
      (tl) => { title(tl, '#cn-title'); fade(tl, '#cn-ha', 0.3); pop(tl, '#cn-coin', 0.5); slide(tl, '#cn-p0', 0.9); rise(tl, '#cn-ga', 1.1, 14); rise(tl, '#cn-fx', 1.3, 14); row(tl, '#cn-fx-0', 1.5); },
      (tl) => { swap(tl, '#cn-p0', '#cn-p1', 0); flipCoin(tl, '#cn-coin', 0.3); land(tl, A[0], 0.95); gaugeTo(tl, '#cn-ga', ga, EXPECT[0], 1.2); row(tl, '#cn-fx-1', 1.5); },
      (tl) => {
        swap(tl, '#cn-p1', '#cn-p2', 0);
        [1, 2, 3, 4].forEach((i, k) => { const t = 0.3 + 1.15 * k; flipCoin(tl, '#cn-coin', t); land(tl, A[i], t + 0.65); gaugeTo(tl, '#cn-ga', ga, EXPECT[i], t + 0.85); });
        row(tl, '#cn-fx-2', 4.9);
      },
      (tl) => {
        swap(tl, '#cn-p2', '#cn-p3', 0);
        tl.to('.cn-arc', { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out', stagger: 0.12 }, 0.3);
        fade(tl, '#cn-same', 1.0);
        tl.fromTo('#cn-coin', { scale: 1 }, { scale: 1.12, duration: 0.3, yoyo: true, repeat: 1, ease: 'power1.inOut' }, 1.0);
      },
      (tl) => {
        swap(tl, '#cn-p3', '#cn-p4', 0);
        fade(tl, '#cn-hb', 0.2);
        tl.fromTo(CB, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.7)', stagger: 0.08 }, 0.4);
        CB.forEach((c, i) => { const t = 1.1 + 0.55 * i; flipCoin(tl, c, t); land(tl, B[i], t + 0.62, -110); });
        rise(tl, '#cn-gb', 4.0, 14); pop(tl, '#cn-c6', 4.2);
        tl.fromTo('#cn-gb .gv', { scale: 1 }, { scale: 1.2, duration: 0.3, yoyo: true, repeat: 1 }, 4.8);
        row(tl, '#cn-fx-3', 4.6);
      },
      (tl) => { blur(tl, '#cn-line', 0, 0.55); },
    ];
  };

  /* 12. Do past flips change what we expect next? Known coin: flat line. Unknown coin: moving line; any order ends the same */
  S.twowords = () => {
    const TL = gsap.utils.toArray('#two-words .tw-tl'), TR = gsap.utils.toArray('#two-words .tw-tr');
    const run = (tl, coin, toks, key, t0) => {
      fade(tl, gsap.utils.toArray(`#two-words .${key}-pt`)[0], t0 - 0.2, 0.3); fade(tl, gsap.utils.toArray(`#two-words .${key}-v`)[0], t0 - 0.2, 0.3);
      toks.forEach((tk, i) => {
        const t = t0 + 0.95 * i;
        flipCoin(tl, coin, t); land(tl, tk, t + 0.62, -100);
        tl.to(gsap.utils.toArray(`#two-words .${key}-sg`)[i], { strokeDashoffset: 0, duration: 0.35, ease: 'power2.out' }, t + 0.7);
        fade(tl, gsap.utils.toArray(`#two-words .${key}-pt`)[i + 1], t + 0.95, 0.25); fade(tl, gsap.utils.toArray(`#two-words .${key}-v`)[i + 1], t + 0.95, 0.25);
      });
    };
    return [
      (tl) => { title(tl, '#tw-title'); fade(tl, '#tw-hl, #tw-hr', 0.3); pop(tl, '#tw-cl', 0.5); pop(tl, '#tw-cr', 0.65); slide(tl, '#tw-p0', 0.9); },
      (tl) => { swap(tl, '#tw-p0', '#tw-p1', 0); fade(tl, '#tw-chl .tw-ax, #tw-ctl', 0.2); run(tl, '#tw-cl', TL, 'twl', 0.7); rise(tl, '#tw-fx', 4.9, 14); row(tl, '#tw-fx-0', 5.1); },
      (tl) => { swap(tl, '#tw-p1', '#tw-p2', 0); fade(tl, '#tw-chr .tw-ax, #tw-ctr', 0.2); run(tl, '#tw-cr', TR, 'twr', 0.7); row(tl, '#tw-fx-1', 5.1); },
      (tl) => {                                                  // any order: the tails moves first, then last; the end is the same
        swap(tl, '#tw-p2', '#tw-p3', 0);
        out(tl, '#tw-ctr', 0.2); fade(tl, '#tw-any', 0.45); row(tl, '#tw-fx-2', 0.5);
        const mv = (x, at) => x.forEach((dx, i) => tl.to(TR[i], { x: dx, duration: 0.6, ease: 'power3.inOut' }, at));
        tl.to(TR[2], { y: -34, duration: 0.25, ease: 'power2.out' }, 0.8); mv([58, 58, -116, 0, 0], 1.0); tl.to(TR[2], { y: 0, duration: 0.25, ease: 'power2.in' }, 1.5);
        tl.fromTo('#tw-any b', { scale: 1 }, { scale: 1.3, duration: 0.25, yoyo: true, repeat: 1 }, 1.8); row(tl, '#tw-fx-3', 1.8);
        tl.to(TR[2], { y: -34, duration: 0.25, ease: 'power2.out' }, 2.5); mv([0, 0, 116, -58, -58], 2.7); tl.to(TR[2], { y: 0, duration: 0.25, ease: 'power2.in' }, 3.2);
        tl.fromTo('#tw-any b', { scale: 1 }, { scale: 1.3, duration: 0.25, yoyo: true, repeat: 1, immediateRender: false }, 3.5);
        row(tl, '#tw-fx-4', 3.6);
      },
      (tl) => { swap(tl, '#tw-p3', '#tw-p4', 0); pop(tl, '#tw-nl', 0.3); pop(tl, '#tw-nr', 0.9); },
      (tl) => { blur(tl, '#tw-line', 0, 0.55); },
    ];
  };

  /* 13. Back to the coffee shop: coin = habits, flip = a day's orders; in the shop independent, for us exchangeable */
  S.shopex = () => {
    const SG = gsap.utils.toArray('#shop-exchangeable .se-sg'), PT = gsap.utils.toArray('#shop-exchangeable .se-pt'), VV = gsap.utils.toArray('#shop-exchangeable .se-v');
    return [
      (tl) => { title(tl, '#se-title'); slide(tl, '#se-p0', 0.5); },
      (tl) => {
        swap(tl, '#se-p0', '#se-p1', 0);
        [0, 1, 2].forEach((r) => {
          const t = 0.3 + 0.9 * r;
          slide(tl, `.se-l${r}`, t, -28);
          tl.to(`.se-a${r} line`, { strokeDashoffset: 0, duration: 0.3, ease: 'power2.out' }, t + 0.3);
          tl.fromTo(`.se-a${r} path`, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t + 0.5);
          slide(tl, `.se-r${r}`, t + 0.5, 28);
          if (r === 0) fade(tl, '.se-ic0', t + 0.5);
        });
      },
      (tl) => { swap(tl, '#se-p1', '#se-p2', 0); fade(tl, '#se-ln1', 0.3); tl.fromTo('.se-shop', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.5); fade(tl, '#se-c1', 0.9); rise(tl, '#se-fx', 1.1, 14); row(tl, '#se-fx-0', 1.3); },
      (tl) => {
        swap(tl, '#se-p2', '#se-p3', 0);
        fade(tl, '#se-ln2, .se-base, .se-day', 0.3);
        fade(tl, PT[0], 0.7, 0.25); fade(tl, VV[0], 0.7, 0.25);
        SG.forEach((sg, i) => { const t = 1.1 + 0.55 * i; tl.to(sg, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, t); fade(tl, PT[i + 1], t + 0.35, 0.25); fade(tl, VV[i + 1], t + 0.35, 0.25); });
        row(tl, '#se-fx-1', 4.2);
      },
      (tl) => { swap(tl, '#se-p3', '#se-p4', 0); row(tl, '#se-fx-2', 0.5); },
      (tl) => { blur(tl, '#se-line', 0, 0.55); },
    ];
  };

  /* 11. The bridge: why does each day add to the one before? Statements and beliefs, then the hidden orders, then the one theta behind every day */
  S.bridge = () => {
    const q = (c) => gsap.utils.toArray('#why-days ' + c);
    const ST = q('.wq-st'), VV = q('.wq-val'), CD = q('.wq-cards'), A1 = q('.wq-a1'), A2 = q('.wq-a2'), LN = q('.wq-ln');
    return [
      (tl) => {                                                  // what we did: one statement a day, the belief moves each time
        title(tl, '#wq-title'); fade(tl, '#wq-l2, #wq-l3, .wq-axis, #why-days .wq-day', 0.3); slide(tl, '#wq-p0', 0.5);
        ST.forEach((s, i) => { const t = 0.7 + 0.45 * i; pop(tl, s, t); fade(tl, A2[i], t + 0.2, 0.25); pop(tl, VV[i], t + 0.3); });
      },
      (tl) => {                                                  // the question: each day has its own hidden orders
        swap(tl, '#wq-p0', '#wq-p1', 0); fade(tl, '#wq-l1', 0.2);
        CD.forEach((c, i) => { drop(tl, c, 0.35 + 0.22 * i, {}, -40); fade(tl, A1[i], 0.6 + 0.22 * i, 0.25); });
        tl.fromTo(CD[0], { scale: 1 }, { scale: 1.18, duration: 0.3, yoyo: true, repeat: 1, immediateRender: false }, 2.1);
        tl.fromTo(CD[1], { scale: 1 }, { scale: 1.18, duration: 0.3, yoyo: true, repeat: 1, immediateRender: false }, 2.8);
      },
      (tl) => {                                                  // the assumption: one theta behind every day
        swap(tl, '#wq-p1', '#wq-p2', 0); blur(tl, '#wq-th', 0.3, 0.6);
        LN.forEach((l, i) => { tl.to(l.querySelector('line'), { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, 1.0 + 0.15 * i); fade(tl, l.querySelector('path'), 1.3 + 0.15 * i, 0.2); });
      },
      (tl) => { swap(tl, '#wq-p2', '#wq-p3', 0); rise(tl, '#wq-q1', 0.5); rise(tl, '#wq-q2', 1.2); },
      (tl) => { blur(tl, '#wq-line', 0, 0.55); },
    ];
  };

  /* 15. The whole model in one picture: counts and habits, then the orders, then the statements; then read exchangeability off the paths */
  S.gmodel = () => {
    const q = (...cs) => cs.flatMap((c) => gsap.utils.toArray('#graphical-model ' + c));
    const layer = (tl, k, at) => {
      fade(tl, q('.gm-n' + k, '.gm-lb' + k, '.gm-rl' + k), at, 0.45);
      q('.gm-e' + k).forEach((e, i) => { tl.to(e.querySelector('line'), { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, at + 0.35 + 0.12 * i); fade(tl, e.querySelector('path'), at + 0.65 + 0.12 * i, 0.2); });
    };
    return [
      (tl) => { title(tl, '#gm-title'); layer(tl, 0, 0.4); slide(tl, '#gm-p0', 0.5); },
      (tl) => { swap(tl, '#gm-p0', '#gm-p1', 0); layer(tl, 1, 0.3); rise(tl, '#gm-fx', 1.7, 14); row(tl, '#gm-fx-0', 1.9); },
      (tl) => { swap(tl, '#gm-p1', '#gm-p2', 0); layer(tl, 2, 0.3); fade(tl, '#gm-leg', 1.3); },
      (tl) => {                                                  // every path between the two statements goes through a habit
        swap(tl, '#gm-p2', '#gm-p3', 0);
        q('.gm-hl').forEach((h, i) => tl.to(h, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 0.6 + 1.3 * i));
        row(tl, '#gm-fx-1', 3.2);
      },
      (tl) => {                                                  // a statement ties its two orders together
        swap(tl, '#gm-p3', '#gm-p4', 0); tl.to(q('.gm-hl'), { opacity: 0, duration: 0.3 }, 0.1);
        tl.fromTo(q('.gm-ring'), { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.15 }, 0.5);
      },
      (tl) => { blur(tl, '#gm-line', 0, 0.55); },
    ];
  };

  /* 14. Exchangeable, the definition: the statement, its reading on the coin, what it does not say, how it relates to independent */
  S.exdef = () => [
    (tl) => { title(tl, '#xd-title'); rise(tl, '#xd-def', 0.4); slide(tl, '#xd-p0', 0.6); },
    (tl) => {
      swap(tl, '#xd-p0', '#xd-p1', 0); fade(tl, '#xd-in .xd-lab', 0.2);
      [['#xd-g0', null], ['#xd-g1', '#xd-e1'], ['#xd-g2', '#xd-e2']].forEach(([g, e], i) => { const t = 0.4 + 0.8 * i; if (e) fade(tl, e, t - 0.15, 0.25); pop(tl, g, t); });
      fade(tl, '#xd-e3', 2.6, 0.4);
    },
    (tl) => { swap(tl, '#xd-p1', '#xd-p2', 0); rise(tl, '#xd-no', 0.4); tl.fromTo('#xd-no .xd-ne', { scale: 1 }, { scale: 1.25, duration: 0.3, yoyo: true, repeat: 1, immediateRender: false }, 1.3); },
    (tl) => { swap(tl, '#xd-p2', '#xd-p3', 0); rise(tl, '#xd-nest', 0.4); pop(tl, '#xd-inner', 1.1); },
    (tl) => { blur(tl, '#xd-line', 0, 0.55); },
  ];

  /* 15. The coin as a graphical model: counts and bias, the tosses, the one path between two tosses; closed if the coin is known, open if it is not */
  S.cmodel = () => {
    const q = (...cs) => cs.flatMap((c) => gsap.utils.toArray('#coin-model ' + c));
    const layer = (tl, k, at) => {
      fade(tl, q('.gm-n' + k, '.gm-lb' + k, '.gm-rl' + k), at, 0.45);
      q('.gm-e' + k).forEach((e, i) => { tl.to(e.querySelector('line'), { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, at + 0.35 + 0.1 * i); fade(tl, e.querySelector('path'), at + 0.65 + 0.1 * i, 0.2); });
    };
    return [
      (tl) => { title(tl, '#cg-title'); layer(tl, 0, 0.4); slide(tl, '#cg-p0', 0.5); },
      (tl) => { swap(tl, '#cg-p0', '#cg-p1', 0); layer(tl, 1, 0.3); q('.cg-tk').forEach((t, i) => pop(tl, t, 1.3 + 0.15 * i)); fade(tl, '#cg-leg', 2.2); },
      (tl) => { swap(tl, '#cg-p1', '#cg-p2', 0); tl.to(q('.gm-hl'), { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 0.5); },
      (tl) => {                                                  // suppose we knew the coin: theta is shaded, the path closes
        swap(tl, '#cg-p2', '#cg-p3', 0);
        tl.to(q('.gm-hl'), { strokeDashoffset: 1, duration: 0.6, ease: 'power2.in' }, 0.4);
        tl.to(q('.cg-th'), { fill: '#ffe7a0', duration: 0.4 }, 0.5); out(tl, '#cg-ru', 0.4); fade(tl, '#cg-rk', 0.7);
        pop(tl, '#cg-ind', 1.2); rise(tl, '#cg-fx', 1.5, 14); row(tl, '#cg-fx-0', 1.7);
      },
      (tl) => {                                                  // we do not: theta is clear again, the path opens
        swap(tl, '#cg-p3', '#cg-p4', 0);
        tl.to(q('.cg-th'), { fill: '#ffffff', duration: 0.4 }, 0.3); out(tl, '#cg-rk', 0.3); tl.to('#cg-ru', { opacity: 1, duration: 0.4 }, 0.6); out(tl, '#cg-ind', 0.3);
        tl.to(q('.gm-hl'), { strokeDashoffset: 0, duration: 1.0, ease: 'power2.inOut' }, 0.7);
        pop(tl, '#cg-exc', 1.6); row(tl, '#cg-fx-1', 2.0);
      },
      (tl) => { blur(tl, '#cg-line', 0, 0.55); },
    ];
  };

  /* 18. The same work for more days: slide 11's converging ways to an espresso next, 3 for one day, 9 for two days, 27 for three days */
  S.moredays = () => {
    const q = (n, c) => gsap.utils.toArray(`#cp-c${n} ${c}`);
    const ways = (tl, n, at, st) => {                            // the paths run into the next order, one per case; then the sum
      pop(tl, q(n, '.cp-tk .tok'), at); fade(tl, q(n, '.cp-tk i'), at, 0.3);
      q(n, '.cp-ln').forEach((l, i) => tl.to(l, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' }, at + 0.3 + st * i));
      tl.fromTo(q(n, '.cp-hd'), { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: st }, at + 0.7);
      tl.fromTo(q(n, '.cp-pr'), { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: st }, at + 0.75);
      const end = at + 0.9 + st * q(n, '.cp-ln').length;
      pop(tl, q(n, '.cp-tk b'), end); fade(tl, q(n, '.cp-tk u'), end + 0.2, 0.3);
    };
    const col = (tl, n, at, st) => {
      fade(tl, q(n, '.cp-h'), at, 0.4);
      tl.fromTo(q(n, '.cp-cs'), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.3, stagger: st }, at + 0.3);
      tl.fromTo(q(n, '.cp-ct'), { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: st }, at + 0.45);
      tl.fromTo(q(n, '.cp-ch'), { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: st }, at + 0.6);
      ways(tl, n, at + 0.8 + st * q(n, '.cp-cs').length, st);
    };
    return [
      (tl) => {                                                  // Monday, recalled: what we want, and the three cases with their chances
        title(tl, '#cw-title'); rise(tl, '#cp-goal', 0.3, 10); slide(tl, '#cw-p0', 0.6); fade(tl, q(1, '.cp-h'), 0.8, 0.4); fade(tl, q(1, '.cp-mh0'), 0.9, 0.3);
        tl.fromTo(q(1, '.cp-cs'), { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.35 }, 1.0);
      },
      (tl) => {                                                  // in each case: the counts become ..., so the chance of an espresso next is ...
        swap(tl, '#cw-p0', '#cw-p1', 0); fade(tl, q(1, '.cp-mh1'), 0.3, 0.3); tl.fromTo(q(1, '.cp-ct'), { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.4 }, 0.5);
        fade(tl, q(1, '.cp-mh2'), 1.8, 0.3); tl.fromTo(q(1, '.cp-ch'), { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.4 }, 2.0);
      },
      (tl) => { swap(tl, '#cw-p1', '#cw-p2', 0); fade(tl, q(1, '.cp-mh3'), 0.9, 0.3); ways(tl, 1, 0.4, 0.8); },
      (tl) => { swap(tl, '#cw-p2', '#cw-p3', 0); fade(tl, '.cp-sep', 0.2, 0.4); col(tl, 2, 0.3, 0.12); },
      (tl) => { swap(tl, '#cw-p3', '#cw-p4', 0); col(tl, 3, 0.3, 0.045); },
      (tl) => { blur(tl, '#cw-line', 0, 0.55); },
    ];
  };

  /* 19. The average of our belief as a point of the triangle: it moves with each statement (0.40, 0.42, 0.44, 0.46); theta does not */
  S.smean = () => {
    const to = (key) => ({ cx: (i, el) => el.dataset['x' + key], cy: (i, el) => el.dataset['y' + key] });
    const stage = (s) => (tl) => {
      swap(tl, `#sm-p${s - 1}`, `#sm-p${s}`, 0);
      tl.to(`.sm-tr${s - 1}`, { opacity: 0.9, duration: 0.3 }, 0.4);
      tl.to('#sm-cl circle', { attr: to(s), duration: 1.4, ease: 'power3.inOut', stagger: { amount: 0.4, from: 'random' } }, 0.4);
      tl.to('#sm-m', { attr: to(s), duration: 1.4, ease: 'power3.inOut' }, 0.6);
      if (s === 1) { fade(tl, '#sm-zoom', 1.2, 0.5); fade(tl, '#sm-zh', 1.4); fade(tl, '.sm-zd.sm-z0, .sm-zt.sm-z0', 1.5, 0.3); }
      fade(tl, `.sm-za.sm-z${s}`, 1.8, 0.3); spot(tl, `.sm-zd.sm-z${s}`, 2.0); fade(tl, `.sm-zt.sm-z${s}`, 2.1, 0.3);
      tl.fromTo(`.sm-r${s}`, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.6);
    };
    return [
      (tl) => {
        title(tl, '#sm-title'); rise(tl, '#sm-goal', 0.3, 10); draw(tl, '#sm-tri', 0.4, 0.9); pop(tl, '.sm-k', 1.0, { stagger: 0.06 });
        dots(tl, '#sm-cl circle', 1.2, 1.2); spot(tl, '#sm-m', 2.3); spot(tl, '#sm-q', 2.6); fade(tl, '#sm-qt, #sm-ql, #sm-qa', 2.7);
        tl.fromTo('#sm-tab tr:first-child, .sm-r0', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 2.4); slide(tl, '#sm-p0', 0.7);
      },
      stage(1), stage(2), stage(3),
      (tl) => { swap(tl, '#sm-p3', '#sm-p4', 0); tl.fromTo('#sm-q', { scale: 1 }, { scale: 1.35, duration: 0.35, yoyo: true, repeat: 3, transformOrigin: '50% 50%', immediateRender: false }, 0.5); },
      (tl) => { blur(tl, '#sm-line', 0, 0.55); },
    ];
  };

  /* 18b. The Bayesian die: the definition, its reading on Ada, then the same die as a Polya urn (draw a ball, put it back with one more) */
  S.bdie = () => {
    const cnt = (tl, s, at) => { tl.set(`#bd-cnt .v${s - 1}`, { display: 'none' }, at); tl.set(`#bd-cnt .v${s}`, { display: 'inline' }, at); tl.fromTo(`#bd-cnt .v${s}`, { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, at); };
    const roll = (tl, ball, add, row, s, at) => {                 // the drawn ball rises out of the urn and comes back; one more of its colour drops in
      tl.to(ball, { y: (i, el) => 440 - el.offsetTop, duration: 0.5, ease: 'power2.out' }, at); slide(tl, row, at + 0.5, 20);
      tl.to(ball, { y: 0, duration: 0.45, ease: 'power2.in' }, at + 1.5); drop(tl, add, at + 2.0, {}, -260); cnt(tl, s, at + 2.4);
    };
    return [
      (tl) => { title(tl, '#bd-title'); rise(tl, '#bd-def', 0.4); slide(tl, '#bd-p0', 0.6); },
      (tl) => { swap(tl, '#bd-p0', '#bd-p1', 0); rise(tl, '#bd-map', 0.3, 14); tl.fromTo('#bd-map .bd-mr', { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: 0.35, stagger: 0.35 }, 0.6); },
      (tl) => { swap(tl, '#bd-p1', '#bd-p2', 0); fade(tl, '#bd-urn, #bd-ul', 0.3, 0.5); tl.fromTo('#bd-b0, #bd-b1, #bd-b2, #bd-b3, #bd-b4', { opacity: 0, y: -200 }, { opacity: 1, y: 0, duration: 0.5, ease: 'bounce.out', stagger: 0.12 }, 0.7); fade(tl, '#bd-cnt', 1.6); },
      (tl) => { swap(tl, '#bd-p2', '#bd-p3', 0); roll(tl, '#bd-b1', '#bd-n1', '#bd-r1', 1, 0.4); },
      (tl) => { swap(tl, '#bd-p3', '#bd-p4', 0); roll(tl, '#bd-b2', '#bd-n2', '#bd-r2', 2, 0.4); slide(tl, '#bd-r3', 3.4, 20); },
      (tl) => { swap(tl, '#bd-p4', '#bd-p5', 0); out(tl, '#bd-map', 0.1); rise(tl, '#bd-prop', 0.5, 14); tl.fromTo('#bd-prop .bd-pr', { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.9 }, 0.9); },
      (tl) => { blur(tl, '#bd-line', 0, 0.55); },
    ];
  };
  /* 22. One day, exactly: the six worlds that fit, their probabilities, weights, beliefs, and the average 0.42 */
  S.oneday = () => [
    (tl) => { title(tl, '#od-title'); rise(tl, '#od-goal', 0.3, 10); slide(tl, '#od-p0', 0.6); tl.fromTo('#od-tab .od-c1', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.06 }, 0.9); },
    (tl) => { swap(tl, '#od-p0', '#od-p1', 0); tl.fromTo('#od-tab .od-c2', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.1 }, 0.4); },
    (tl) => { swap(tl, '#od-p1', '#od-p2', 0); tl.fromTo('#od-tab .od-c3', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.08 }, 0.4); },
    (tl) => { swap(tl, '#od-p2', '#od-p3', 0); rise(tl, '#od-res', 0.4, 14); tl.fromTo('#od-res .n, #od-res .g', { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.9 }, 1.0); },
    (tl) => { blur(tl, '#od-line', 0, 0.55); },
  ];

  /* slides 25-27 share the layout of slide 24: a table revealed column by column (or row by row), a card under it, the panel on the right */
  const cols = (tl, sel, at, st = 0.08) => tl.fromTo(sel, { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: st }, at);
  const lines = (tl, sel, at, st = 0.9) => tl.fromTo(sel, { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: 0.4, stagger: st }, at);

  /* 23. Two days: the six worlds that start with Monday (E, L); Tuesday depends on Monday; the table six times; weights; the average. On the right, the grid of the 36 worlds */
  S.exact = () => [
    (tl) => {
      title(tl, '#ex-title'); rise(tl, '#ex-goal', 0.3, 10); slide(tl, '#ex-p0', 0.6); cols(tl, '#ex-tab .tc0', 0.9, 0.1);
      fade(tl, '#ex-g36', 1.2, 0.5); tl.fromTo('#ex-row0', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.9); fade(tl, '#ex-gc0', 2.0);
    },
    (tl) => { swap(tl, '#ex-p0', '#ex-p1', 0); cols(tl, '#ex-tab .tc1', 0.4); rise(tl, '#ex-res', 1.4, 14); lines(tl, '#ex-b1 .n', 1.7); },
    (tl) => {                                                    // the table is filled six times: the five other rows of the grid, then every cell shaded by its weight
      swap(tl, '#ex-p1', '#ex-p2', 0); cols(tl, '#ex-tab .tc2', 0.4, 0.12);
      tl.fromTo('#ex-row1, #ex-row2, #ex-row3, #ex-row4, #ex-row5', { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.3 }, 0.6);
      tl.to('.g36-row', { fillOpacity: 0, duration: 0.4 }, 2.6); tl.fromTo('#ex-g36 .g36-s', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.012 }, 2.6); out(tl, '#ex-gc0', 2.4); fade(tl, '#ex-gc1', 2.8);
    },
    (tl) => { swap(tl, '#ex-p2', '#ex-p3', 0); cols(tl, '#ex-tab .tc3', 0.4); },
    (tl) => { swap(tl, '#ex-p3', '#ex-p4', 0); tl.to('#ex-b1', { opacity: 0, duration: 0.25 }, 0.2); tl.set('#ex-b1', { display: 'none' }, 0.45); row(tl, '#ex-b2', 0.5); },
    (tl) => { blur(tl, '#ex-line', 0, 0.55); },
  ];

  /* 24. Each new day multiplies the worlds by six: 6, 36, 216 squares appear with their rows; twenty days cannot be drawn */
  S.wall = () => {
    const mosIn = (tl, n, at) => { tl.fromTo(`#wl-m${n} rect`, { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: { amount: 0.5 } }, at); fade(tl, `#wl-n${n}`, at + 0.2, 0.3); };
    return [
      (tl) => {
        title(tl, '#wl-title'); rise(tl, '#wl-goal', 0.3, 10); slide(tl, '#wl-p0', 0.6); fade(tl, '#wl-tab th', 0.8, 0.4); tl.fromTo('#wl-tab tr:not(.wl-more) td', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.12 }, 1.0);
        mosIn(tl, 1, 1.0); pop(tl, '#wl-x1', 1.4); mosIn(tl, 2, 1.5); pop(tl, '#wl-x2', 1.9); mosIn(tl, 3, 2.0);
      },
      (tl) => { swap(tl, '#wl-p0', '#wl-p1', 0); tl.fromTo('#wl-tab .wl-more td', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.15 }, 0.4); fade(tl, '#wl-gc', 1.4); },
      (tl) => { swap(tl, '#wl-p1', '#wl-p2', 0); rise(tl, '#wl-res', 0.4, 14); lines(tl, '#wl-b1 .n', 0.8, 1.2); },
      (tl) => { swap(tl, '#wl-p2', '#wl-p3', 0); fade(tl, '#wl-b2', 0.4); lines(tl, '#wl-b2 .n', 0.6, 1.2); },
      (tl) => { blur(tl, '#wl-line', 0, 0.55); },
    ];
  };

  /* 25. The way out: a wheel with one slice per world (as wide as its weight); each spin is a draw and adds a row; the plain average; the catch */
  S.draw = () => {
    const W = document.querySelector('#dw-wheel'), RO = W.dataset.r.split(',').map(Number);
    const spin = (tl, k, at, d) => tl.to('#dw-wheel', { rotation: RO[k], svgOrigin: '1567 700', duration: d, ease: 'power3.out' }, at);
    return [
      (tl) => {
        title(tl, '#dw-title'); rise(tl, '#dw-goal', 0.3, 10); slide(tl, '#dw-p0', 0.6); fade(tl, '#dw-tab th', 0.9, 0.4);
        tl.fromTo('#dw-wheel path', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: { amount: 0.9 } }, 1.0); pop(tl, '#dw-hub', 1.9, { transformOrigin: '50% 50%' }); fade(tl, '#dw-ptr', 2.0, 0.3); fade(tl, '#dw-c0', 2.1);
      },
      (tl) => { swap(tl, '#dw-p0', '#dw-p1', 0); spin(tl, 0, 0.4, 2.0); cols(tl, '#dw-tab .dw-d1 td', 2.5, 0.25); },
      (tl) => { swap(tl, '#dw-p1', '#dw-p2', 0); spin(tl, 1, 0.3, 1.8); cols(tl, '#dw-tab .dw-d2 td', 2.2, 0.15); spin(tl, 2, 3.2, 1.8); cols(tl, '#dw-tab .dw-d3 td', 5.1, 0.15); rise(tl, '#dw-res', 6.0, 14); },
      (tl) => { swap(tl, '#dw-p2', '#dw-p3', 0); fade(tl, '#dw-wn1', 0.3, 0.3); spin(tl, 3, 0.4, 3.0); cols(tl, '#dw-tab .dw-d4 td', 3.4, 0.1); },
      (tl) => {
        swap(tl, '#dw-p3', '#dw-p4', 0); out(tl, '#dw-wn1', 0.2); fade(tl, '#dw-wn2', 0.4, 0.3); spin(tl, 4, 0.4, 3.4); cols(tl, '#dw-tab .dw-d5 td', 3.8, 0.1); cols(tl, '#dw-tab .tc3', 4.4, 0.1);
        out(tl, '#dw-c0', 4.0); fade(tl, '#dw-c1', 4.3);
      },
      (tl) => { swap(tl, '#dw-p4', '#dw-p5', 0); fade(tl, '#dw-b2', 0.4); out(tl, '#dw-c1', 0.3); fade(tl, '#dw-c2', 0.6); },
      (tl) => { blur(tl, '#dw-line', 0, 0.55); },
    ];
  };

  /* 25. The idea: Monday by itself (wrong); given Tuesday, Tuesday's two orders drop into the counts and Monday is a table of six; exchangeability; we guess, and loop */
  S.given = () => [
    (tl) => { title(tl, '#gv-title'); rise(tl, '#gv-goal', 0.3, 10); slide(tl, '#gv-p0', 0.6); cols(tl, '#gv-tab .tc0', 0.9, 0.07); fade(tl, '#gv-bars .gv-ti, #gv-bars circle, #gv-bars .gv-tt', 1.2, 0.4); tl.fromTo('.gv-bk:not(.gv-new)', { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power4.out', stagger: 0.04 }, 1.3); fade(tl, '.gv-c0', 2.0, 0.3); },
    (tl) => {                                                    // Tuesday's espresso and latte drop into the counts
      swap(tl, '#gv-p0', '#gv-p1', 0); tl.fromTo('.gv-new', { opacity: 0, y: -90 }, { opacity: 1, y: 0, duration: 0.6, ease: 'bounce.out', stagger: 0.35 }, 0.4);
      out(tl, '.gv-c0', 1.1); fade(tl, '.gv-c1', 1.3, 0.3); cols(tl, '#gv-tab .tc1', 1.6, 0.14); rise(tl, '#gv-res', 2.8, 14); fade(tl, '#gv-n1', 3.1);
    },
    (tl) => { swap(tl, '#gv-p1', '#gv-p2', 0); lines(tl, '#gv-n2', 0.4); },
    (tl) => { swap(tl, '#gv-p2', '#gv-p3', 0); lines(tl, '#gv-n3', 0.4); fade(tl, '#gv-loop', 0.9, 0.6); },
    (tl) => { blur(tl, '#gv-line', 0, 0.55); },
  ];

  /* 27. A piece of the big wheel that we can build: six worlds sharing a Tuesday; widths unknown, proportions from counts; the small wheel is that piece, enlarged */
  S.piece = () => [
    (tl) => {
      title(tl, '#pc-title'); rise(tl, '#pc-goal', 0.3, 10); slide(tl, '#pc-p0', 0.6); cols(tl, '#pc-tab .tc0', 0.9, 0.06);
      tl.fromTo('#pc-big path', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: { amount: 0.8 } }, 1.0); fade(tl, '#pc-c1', 1.9);
    },
    (tl) => { swap(tl, '#pc-p0', '#pc-p1', 0); cols(tl, '#pc-tab .tc1', 0.4, 0.12); },
    (tl) => { swap(tl, '#pc-p1', '#pc-p2', 0); cols(tl, '#pc-tab .tc2', 0.4, 0.12); },
    (tl) => { swap(tl, '#pc-p2', '#pc-p3', 0); cols(tl, '#pc-tab .tc3', 0.4, 0.12); },
    (tl) => {                                                    // the six slices, enlarged into a wheel of their own
      swap(tl, '#pc-p3', '#pc-p4', 0); tl.fromTo('#pc-big path.hi', { scale: 1 }, { scale: 1.12, duration: 0.35, yoyo: true, repeat: 1, svgOrigin: '1428 700', immediateRender: false }, 0.4);
      fade(tl, '#pc-arr', 1.0, 0.3); tl.fromTo('#pc-small path', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.12 }, 1.2); fade(tl, '#pc-small .sw-lab', 2.0, 0.3); fade(tl, '#pc-c2', 2.1); rise(tl, '#pc-res', 2.5, 14);
    },
    (tl) => { blur(tl, '#pc-line', 0, 0.55); },
  ];

  /* 26. One round (thesis Example 2.21): keep Tuesday, spin for a new Monday; keep that Monday, spin for a new Tuesday */
  S.gibbs = () => {
    const spin = (tl, id, at) => {                               // the wheel turns and stops on the drawn pair; its labels stay upright
      const r = +document.querySelector(id).dataset.r;
      tl.to(id, { rotation: r, svgOrigin: '1567 700', duration: 2.4, ease: 'power3.out' }, at);
      gsap.utils.toArray(`${id} .sw-lab`).forEach((g) => tl.to(g, { rotation: -r, svgOrigin: g.dataset.o, duration: 2.4, ease: 'power3.out' }, at));
    };
    const wheelIn = (tl, id, cap, at) => { tl.fromTo(`${id} path`, { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.12 }, at); fade(tl, `${id} .sw-lab`, at + 0.8, 0.3); fade(tl, cap, at + 0.9); };
    return [
      (tl) => { title(tl, '#gb-title'); rise(tl, '#gb-goal', 0.3, 10); slide(tl, '#gb-p0', 0.6); rise(tl, '#gb-res', 0.9, 14); fade(tl, '#gb-n1', 1.2); },
      (tl) => { swap(tl, '#gb-p0', '#gb-p1', 0); rise(tl, '#gb-cnt', 0.3, 10); tl.fromTo('#gb-cnt > *', { opacity: 0 }, { opacity: 1, duration: 0.45, stagger: 0.7 }, 0.4); },
      (tl) => {
        swap(tl, '#gb-p1', '#gb-p2', 0); fade(tl, '#gs-tab th', 0.4, 0.4); tl.fromTo('#gs-tab td', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.04 }, 0.6);
        tl.fromTo('#gs-tab .mv-bar', { scaleX: 0 }, { scaleX: 1, transformOrigin: '0% 50%', duration: 0.5, stagger: 0.08 }, 1.0); wheelIn(tl, '#gb-wheel', '#gb-wc', 1.8); pop(tl, '#gb-hub', 2.6, { transformOrigin: '50% 50%' }); fade(tl, '#gb-ptr', 2.7, 0.3);
      },
      (tl) => { swap(tl, '#gb-p2', '#gb-p3', 0); spin(tl, '#gb-wheel', 0.4); tl.to('#gs-tab .mv-pick td', { backgroundColor: '#FFF6D1', duration: 0.4 }, 2.9); fade(tl, '#gb-n2', 3.2); },
      (tl) => {                                                  // Tuesday's move: the table and the wheel of Tuesday take the place of Monday's
        swap(tl, '#gb-p3', '#gb-p4', 0); out(tl, '#gs-tab, #gb-wheel, #gb-wc, #gb-cnt', 0.2, 0.3); fade(tl, '#gb-cnt2', 0.5, 0.5); fade(tl, '#gs-tab2', 0.9, 0.5); wheelIn(tl, '#gb-wheel2', '#gb-wc2', 0.9);
      },
      (tl) => { swap(tl, '#gb-p4', '#gb-p5', 0); spin(tl, '#gb-wheel2', 0.4); tl.to('#gs-tab2 .mv-pick td', { backgroundColor: '#FFF6D1', duration: 0.4 }, 2.9); fade(tl, '#gb-n3', 3.2); fade(tl, '#gb-cite', 3.6); },
      (tl) => { swap(tl, '#gb-p5', '#gb-p6', 0); tl.fromTo('#gs-tab2 tr:not(.mv-pick) td:nth-child(2), #gs-tab2 th:nth-child(2)', { backgroundColor: 'rgba(255,246,209,0)' }, { backgroundColor: 'rgba(255,246,209,1)', duration: 0.5 }, 0.4); },
      (tl) => { swap(tl, '#gb-p6', '#gb-p7', 0); },
      (tl) => { blur(tl, '#gb-line', 0, 0.55); },
    ];
  };

  /* 27. Many rounds: the guess hops over the grid of the 36 worlds, one cell per round; the plain average; in the long run the time spent on a world is its weight */
  S.run = () => {
    const P = document.querySelector('#rn-mk').dataset.p.split(';').map((s) => s.split(',').map(Number));
    const hop = (tl, n, at, d = 0.5) => { tl.to('#rn-mk', { x: P[n - 1][1] * 42, y: P[n - 1][0] * 42, duration: d, ease: 'power2.inOut' }, at); tl.fromTo(`#rn-v${n}`, { opacity: 0 }, { opacity: 1, duration: 0.25 }, at + d); };
    return [
      (tl) => {
        title(tl, '#rn-title'); rise(tl, '#rn-goal', 0.3, 10); slide(tl, '#rn-p0', 0.6); fade(tl, '#rn-tab th', 0.9, 0.4); cols(tl, '#rn-tab .rn-s0 td', 1.2, 0.2);
        fade(tl, '#rn-g36', 1.0, 0.5); fade(tl, '#rn-gc0', 1.4); fade(tl, '#rn-st', 1.5, 0.3); fade(tl, '#rn-mk', 1.8, 0.3); hop(tl, 1, 2.4, 0.7);
      },
      (tl) => { swap(tl, '#rn-p0', '#rn-p1', 0); cols(tl, '#rn-tab .rn-s1 td', 0.4, 0.2); hop(tl, 2, 0.5, 0.6); hop(tl, 3, 1.8, 0.6); },
      (tl) => { swap(tl, '#rn-p1', '#rn-p2', 0); [4, 5, 6, 7, 8, 9, 10].forEach((n, i) => hop(tl, n, 0.3 + i * 0.5, 0.35)); cols(tl, '#rn-tab .rn-s2 td', 3.9, 0.2); },
      (tl) => { swap(tl, '#rn-p2', '#rn-p3', 0); cols(tl, '#rn-tab .rn-s3 td', 0.4, 0.2); cols(tl, '#rn-tab .tc2', 1.6, 0.15); },
      (tl) => {                                                  // why it works: in the long run, the time spent on each world is its weight
        swap(tl, '#rn-p3', '#rn-p4', 0); rise(tl, '#rn-res', 0.4, 14); out(tl, '#rn-mk, #rn-st, .g36-n', 0.6, 0.4);
        tl.fromTo('#rn-g36 .g36-s', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.015 }, 1.0); out(tl, '#rn-gc0', 0.8); fade(tl, '#rn-gc1', 1.2);
      },
      (tl) => { blur(tl, '#rn-line', 0, 0.55); },
    ];
  };

  /* 28. The sampler in action: the thesis's run replayed. Three rounds move by move, ten rounds, a thousand, four thousand; the cells darken, the average is drawn */
  S.action = () => {
    const el = (s) => document.querySelector(s), C = 76, mk = el('#ac-mk');
    const pts = (k) => mk.dataset[k].split(';').map((s) => s.split(',').map(Number));
    const M = pts('m'), AV = el('#ac-run').dataset.a.split(',').map(Number), W = el('#ac-clipr').dataset.w.split(',').map(Number);
    const show = (n) => { const r = Math.max(0, Math.min(4000, Math.round(n))); el('#ac-rd').textContent = r.toLocaleString('en-US'); el('#ac-av').textContent = r < 1 ? ' ' : AV[r - 1].toFixed(r === 4000 ? 4 : 3); };
    const count = (tl, a, b, at, d, ease, f = (v) => v) => { const px = { v: a }; tl.fromTo(px, { v: a }, { v: b, duration: d, ease, immediateRender: false, onUpdate: () => show(f(px.v)) }, at); };
    const seen = {};
    const move = (tl, i, at, d) => {                             // move i: even = a new Monday (inside the column of the Tuesday we keep), odd = a new Tuesday (inside the row of the Monday we keep)
      const prev = i === 0 ? [0, 0] : M[i - 1], cur = M[i];
      if (i % 2 === 0) { tl.set('#ac-row', { opacity: 0 }, at); tl.set('#ac-col', { x: prev[1] * C, opacity: 1 }, at); } else { tl.set('#ac-col', { opacity: 0 }, at); tl.set('#ac-row', { y: cur[0] * C, opacity: 1 }, at); }
      tl.to('#ac-mk', { x: cur[1] * C, y: cur[0] * C, duration: d * 0.6, ease: 'power2.inOut' }, at + d * 0.3);
      if (i % 2 === 1) {                                         // the round ends: the cell darkens, the curve reaches this round
        const k = (i + 1) / 2, id = `#ac-h${cur[0]}${cur[1]}`; seen[id] = (seen[id] || 0) + 1;
        tl.to(id, { opacity: Math.min(0.9, 0.28 * seen[id]), duration: 0.3 }, at + d * 0.9); tl.to('#ac-clipr', { attr: { width: W[k] }, duration: 0.3, ease: 'none' }, at + d * 0.9);
      }
    };
    const fast = (tl, key, hk, n0, n1, at, d) => {               // from n0 to n1 rounds: the square flickers over the worlds visited, the cells darken, the curve is drawn
      const Q = pts(key); Q.forEach((p, j) => tl.to('#ac-mk', { x: p[1] * C, y: p[0] * C, duration: 0.03, ease: 'none' }, at + (j * d) / Q.length));
      tl.to('.ac-h', { opacity: (i, e) => +e.dataset[hk], duration: d, ease: 'none' }, at); tl.to('#ac-clipr', { attr: { width: W[n1 === 100 ? 11 : n1 === 1000 ? 12 : 13] }, duration: d, ease: 'none' }, at);
      count(tl, Math.log10(n0), Math.log10(n1), at, d, 'none', (v) => Math.pow(10, v));
    };
    return [
      (tl) => {
        title(tl, '#ac-title'); rise(tl, '#ac-goal', 0.3, 10); fade(tl, '#ac-grid .g36-a, #ac-grid circle, #ac-grid .ac-tk', 0.6, 0.4); tl.fromTo('#ac-grid .g36-c', { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: 0.012 }, 0.7);
        fade(tl, '#ac-ch', 1.0, 0.5); fade(tl, '#ac-stats', 1.2); fade(tl, '#ac-gc0', 1.3); fade(tl, '#ac-st', 1.4, 0.3); pop(tl, '#ac-mk', 1.6, { transformOrigin: '50% 50%' }); slide(tl, '#ac-p0', 1.0);
      },
      (tl) => { swap(tl, '#ac-p0', '#ac-p1', 0); [0, 1, 2, 3, 4, 5].forEach((i) => move(tl, i, 0.5 + i * 0.95, 0.95)); count(tl, 0, 3, 0.5, 5.7, 'steps(3)'); tl.to('#ac-col, #ac-row', { opacity: 0, duration: 0.3 }, 6.3); },
      (tl) => { swap(tl, '#ac-p1', '#ac-p2', 0); for (let i = 6; i < 20; i++) move(tl, i, 0.4 + (i - 6) * 0.3, 0.3); count(tl, 3, 10, 0.4, 4.2, 'steps(7)'); tl.to('#ac-col, #ac-row', { opacity: 0, duration: 0.3 }, 4.7); },
      (tl) => { swap(tl, '#ac-p2', '#ac-p3', 0); fast(tl, 'f1', 'o2', 10, 100, 0.4, 2.2); fast(tl, 'f2', 'o3', 100, 1000, 2.6, 2.4); },
      (tl) => {
        swap(tl, '#ac-p3', '#ac-p4', 0); fast(tl, 'f3', 'o4', 1000, 4000, 0.4, 2.6); out(tl, '#ac-mk, #ac-st', 3.1, 0.4);
        tl.fromTo('.ac-sh, .ac-wt', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.008 }, 3.4); out(tl, '#ac-gc0', 3.2); fade(tl, '#ac-gc1', 3.6);
      },
      (tl) => { blur(tl, '#ac-line', 0, 0.55); },
    ];
  };

  /* 29. The recap: two days, side by side. One step per click: the exact cell, then the sampler's cell */
  S.avoid = () => [
    (tl) => { title(tl, '#av-title'); rise(tl, '#av-goal', 0.3, 10); tl.fromTo('#av-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.2); tl.fromTo('#svx-a', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 1.0); tl.fromTo('#svx-a > div', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 2.0); },
    (tl) => { tl.fromTo('#svx-b', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2); tl.fromTo('#svx-b > div', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.2); },
    (tl) => { tl.fromTo('#svx-t .hd2', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.2); tl.fromTo('#svx-r0, #svx-r1, #svx-r2', { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.9 }, 0.4); },
    (tl) => { tl.fromTo('#svx-g', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2); },
    (tl) => { blur(tl, '#av-line', 0, 0.55); },
  ];

  /* 30. Many days are solved, one large statement is not: the list inside a move comes back; the open question */
  S.bigstmt = () => {
    const rowIn = (tl, k, at) => tl.fromTo(`#lg-tab .lg-r${k} td`, { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.2 }, at);
    const stack = (tl, k, at, d) => { fade(tl, `#lg-c${k} b, #lg-c${k} i`, at, 0.3); tl.fromTo(`#lg-c${k} .lg-s`, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: d, ease: 'power1.in' }, at + 0.2); };
    return [
      (tl) => { title(tl, '#lg-title'); rise(tl, '#lg-goal', 0.3, 10); tl.fromTo('#lg-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.8); slide(tl, '#lg-p0', 0.6); rise(tl, '#lg-def', 2.4, 10); fade(tl, '#lg-tab th', 3.0, 0.4); rowIn(tl, 0, 3.3); stack(tl, 0, 3.9, 0.4); },
      (tl) => { swap(tl, '#lg-p0', '#lg-p1', 0); rowIn(tl, 1, 0.3); stack(tl, 1, 0.6, 0.8); rowIn(tl, 2, 1.6); stack(tl, 2, 1.9, 1.4); fade(tl, '#lg-cap', 3.4); },
      (tl) => { swap(tl, '#lg-p1', '#lg-p2', 0); rowIn(tl, 3, 0.3); rowIn(tl, 4, 1.0); tl.to('#lg-tab .lg-r4 td', { backgroundColor: '#FFF6D1', duration: 0.4 }, 1.7); },
      (tl) => { swap(tl, '#lg-p2', '#lg-p3', 0); rise(tl, '#lg-res', 0.3, 14); },
      (tl) => { blur(tl, '#lg-line', 0, 0.55); },
    ];
  };

  /* 31. The six possibilities and the d-tree, side by side: the list, the tree, one possibility = one path, then the total both ways */
  S.listtree = () => {
    const ring = (tl, sel, at) => tl.to(sel, { boxShadow: '0 0 0 4px #C0392B', duration: 0.35 }, at);
    return [
      (tl) => {
        title(tl, '#ltx-title'); rise(tl, '#ltx-goal', 0.3, 10); tl.fromTo('#ltx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); slide(tl, '#ltx-p0', 0.6);
        tl.fromTo('#ltx-l, #ltx-r', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.15 }, 0.9); tl.to('#ltx-gl .ok, #ltx-gr .ok', { backgroundColor: '#FFCB05', duration: 0.3, stagger: 0.05 }, 1.6);
      },
      (tl) => { swap(tl, '#ltx-p0', '#ltx-p1', 0); tl.fromTo('#ltx-gl .ok', { color: 'rgba(0,39,76,0)' }, { color: 'rgba(0,39,76,1)', duration: 0.3, stagger: 0.25 }, 0.3); tl.fromTo('.ltx-t > .n, .ltx-t > em, .ltx-t > .x', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.083 }, 0.3); },
      (tl) => { swap(tl, '#ltx-p1', '#ltx-p2', 0); tl.fromTo('#ltx-gr .sbx-band', { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.4 }, 0.3); fade(tl, '#ltx-root', 0.3, 0.4); fade(tl, '.ltx-tree line', 0.6, 0.4); tl.fromTo('.ltx-br', { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.4 }, 0.7); },
      (tl) => {
        swap(tl, '#ltx-p2', '#ltx-p3', 0); tl.to('#ltx-t1', { backgroundColor: '#FFF6D1', duration: 0.3 }, 0.3); ring(tl, '#ltx-gl .c[data-k="2"]', 0.3);
        ring(tl, '#ltx-gr .c[data-k="2"]', 1.2); tl.to('#ltx-br0', { backgroundColor: '#FFF6D1', duration: 0.3 }, 1.2); ring(tl, '#ltx-k01', 1.6);
      },
      (tl) => { swap(tl, '#ltx-p3', '#ltx-p4', 0); tl.to('#ltx-goal .cp-gl:nth-child(2)', { opacity: 1, duration: 0.5 }, 0.2); tl.fromTo('.ltx-t .v', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.25 }, 0.8); fade(tl, '#ltx-fl', 2.5); },
      (tl) => { swap(tl, '#ltx-p4', '#ltx-p5', 0); tl.fromTo('.ltx-br .p2 .v, .ltx-br em.v', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.1 }, 0.3); tl.fromTo('.ltx-br .pr', { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.3 }, 1.4); fade(tl, '#ltx-root .v', 2.4, 0.4); fade(tl, '#ltx-fr', 2.8); },
      (tl) => { rise(tl, '#ltx-res', 0, 14); blur(tl, '#ltx-line', 0.6, 0.55); },
    ];
  };

  /* 32. The draw, two ways: the list's strip of six, one point; the tree's three branches aligned under it, then the choice inside the branch */
  S.drawtwo = () => [
    (tl) => { title(tl, '#ddx-title'); rise(tl, '#ddx-goal', 0.3, 10); slide(tl, '#ddx-p0', 0.6); fade(tl, '#ddx-ra .ddx-lab', 0.9, 0.4); tl.fromTo('#ddx-ra .ddx-s', { opacity: 0, scaleX: 0.6 }, { opacity: 1, scaleX: 1, transformOrigin: '0% 50%', duration: 0.35, stagger: 0.12 }, 1.0); },
    (tl) => { swap(tl, '#ddx-p0', '#ddx-p1', 0); tl.fromTo('#ddx-pt', { opacity: 0, height: 0 }, { opacity: 1, height: 90, duration: 0.5 }, 0.3); tl.to('#ddx-a1', { backgroundColor: '#FFCB05', duration: 0.3 }, 0.8); },
    (tl) => { swap(tl, '#ddx-p1', '#ddx-p2', 0); fade(tl, '#ddx-rb .ddx-lab', 0.3, 0.4); tl.fromTo('.ddx-gd', { opacity: 0, height: 0 }, { opacity: 1, height: 112, duration: 0.4 }, 0.4); tl.fromTo('#ddx-rb .ddx-s', { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.25 }, 0.6); tl.to('#ddx-pt', { height: 202, duration: 0.4 }, 1.6); tl.to('#ddx-b0', { backgroundColor: '#FFCB05', duration: 0.3 }, 1.9); },
    (tl) => { swap(tl, '#ddx-p2', '#ddx-p3', 0); fade(tl, '#ddx-rc .ddx-lab', 0.3, 0.4); tl.to('.ddx-gd', { height: 224, duration: 0.3 }, 0.4); tl.fromTo('#ddx-rc .ddx-s', { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.08 }, 0.5); tl.to('#ddx-c0, #ddx-c1', { borderStyle: 'solid', borderColor: '#00274C', color: '#00274C', duration: 0.3 }, 1.2); tl.to('#ddx-pt', { height: 312, duration: 0.4 }, 1.4); tl.to('#ddx-c1', { backgroundColor: '#FFCB05', duration: 0.3 }, 1.7); },
    (tl) => { swap(tl, '#ddx-p3', '#ddx-p4', 0); rise(tl, '#ddx-res', 0.3, 14); fade(tl, '#ddx-n1', 0.5); lines(tl, '#ddx-n2', 1.6); },
    (tl) => { blur(tl, '#ddx-line', 0, 0.55); },
  ];

  /* 33. A larger statement: two customers checked both ways (36/66), then the rows of the list against the numbers of the tree as customers are added */
  S.grows = () => [
    (tl) => { title(tl, '#ggx-title'); rise(tl, '#ggx-goal', 0.3, 10); tl.fromTo('#ggx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); slide(tl, '#ggx-p0', 0.6); tl.fromTo('#ggx-l, #ggx-r', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.15 }, 0.9); },
    (tl) => { swap(tl, '#ggx-p0', '#ggx-p1', 0); tl.to('#ggx-gl .ok', { backgroundColor: '#FFCB05', duration: 0.3, stagger: 0.2 }, 0.3); tl.fromTo('.ggx-t', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.3, stagger: 0.2 }, 0.3); fade(tl, '#ggx-fl', 1.6); },
    (tl) => { swap(tl, '#ggx-p1', '#ggx-p2', 0); tl.to('#ggx-goal .cp-gl:nth-child(2)', { opacity: 1, duration: 0.5 }, 0.2); tl.fromTo('.ggx-root, .ggx-lf', { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.15 }, 0.5); tl.to('#ggx-gr .ok', { backgroundColor: '#FFCB05', duration: 0.3 }, 0.6); fade(tl, '.ggx-fail', 1.2, 0.4); fade(tl, '#ggx-c1', 1.4); fade(tl, '#ggx-c2', 2.3); fade(tl, '#ggx-fr', 2.8); },
    (tl) => { swap(tl, '#ggx-p2', '#ggx-p3', 0); fade(tl, '#ggx-tab tr > :first-child', 0.3, 0.4); [2, 3, 4, 5].forEach((c, i) => tl.fromTo(`#ggx-tab tr > :nth-child(${c})`, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 }, 0.5 + i * 0.5)); },
    (tl) => { swap(tl, '#ggx-p3', '#ggx-p4', 0); tl.fromTo('#ggx-tab tr > :nth-child(6)', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4 }, 0.3); },
    (tl) => { blur(tl, '#ggx-line', 0, 0.55); },
  ];

  /* 32. The gain: the two formulas, Monday's instance of each, the operation counts and the table, then the plot */
  S.gain = () => [
    (tl) => { title(tl, '#gnx-title'); rise(tl, '#gnx-goal', 0.3, 10); slide(tl, '#gnx-p0', 0.6); tl.fromTo('#gnx-l, #gnx-r', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.5 }, 0.9); },
    (tl) => { swap(tl, '#gnx-p0', '#gnx-p1', 0); fade(tl, '#gnx-ml', 0.3); fade(tl, '#gnx-mr', 1.4); },
    (tl) => {
      swap(tl, '#gnx-p1', '#gnx-p2', 0); tl.fromTo('#gnx-ol > span', { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.3 }, 0.3); tl.fromTo('#gnx-or > span', { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.3 }, 1.3);
      fade(tl, '#gnx-tab tr > :first-child', 2.3, 0.4); [2, 3, 4, 5, 6].forEach((c, i) => tl.fromTo(`#gnx-tab tr > :nth-child(${c})`, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3 }, 2.6 + i * 0.35));
    },
    (tl) => {
      swap(tl, '#gnx-p2', '#gnx-p3', 0); fade(tl, '#gnx-plot .gr, #gnx-plot .ax, #gnx-plot .yt, #gnx-plot .xt, #gnx-plot .xl, #gnx-plot .yl, #gnx-lg', 0.3, 0.5); fade(tl, '.gnx-src', 0.3, 0.5);
      tl.fromTo('#gnx-ll', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power1.inOut' }, 0.9); tl.fromTo('#gnx-plot .ml', { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.3 }, 1.0); fade(tl, '#gnx-el', 2.5, 0.4);
      tl.fromTo('#gnx-lt', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power1.inOut' }, 3.0); tl.fromTo('#gnx-plot .mt', { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.2 }, 3.1); fade(tl, '#gnx-et', 4.2, 0.4); fade(tl, '#gnx-off', 5.0, 0.5);
    },
    (tl) => { blur(tl, '#gnx-line', 0, 0.55); },
  ];

  /* 33. The draw: a marker walks down the d-tree. Choose at the "or", both parts at the "and", choose at Bob's leaf; the pair and its chance */
  S.treewalk = () => {
    const hot = (tl, sel, at) => tl.to(sel, { stroke: '#FFCB05', strokeWidth: 7, duration: 0.35 }, at);
    const lit = (tl, sel, at) => tl.to(sel, { backgroundColor: '#FFF6D1', borderColor: '#FFCB05', duration: 0.35 }, at);
    return [
      (tl) => {
        title(tl, '#dwx-title'); rise(tl, '#dwx-goal', 0.3, 10); slide(tl, '#dwx-p0', 0.6); tl.fromTo('#dwx-tree .dwx-n', { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.06 }, 0.9);
        tl.fromTo('#dwx-tree line:not(#dwx-ec0):not(#dwx-ec1)', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.5); fade(tl, '.dwx-src', 1.5, 0.4);
        tl.fromTo('#dwx-d1', { opacity: 0, scale: 0.3, x: 864, y: 64 }, { opacity: 1, scale: 1, x: 864, y: 64, duration: 0.4, ease: 'back.out(2)' }, 2.1);
      },
      (tl) => {
        swap(tl, '#dwx-p0', '#dwx-p1', 0); tl.fromTo('.dwx-sh', { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.25 }, 0.3);
        tl.to('#dwx-d1', { x: 300, y: 150, duration: 1.1, ease: 'power2.inOut' }, 1.3); hot(tl, '#dwx-e0', 1.6); lit(tl, '#dwx-b0', 2.3); tl.to('#dwx-sh0', { color: '#00274C', duration: 0.3 }, 2.3);
        tl.to('#dwx-b1, #dwx-b2, #dwx-la1, #dwx-lb1, #dwx-la2, #dwx-lb2, #dwx-sh1, #dwx-sh2, #dwx-tree line.e1, #dwx-tree line.e2', { opacity: 0.3, duration: 0.5 }, 2.5);
      },
      (tl) => {
        swap(tl, '#dwx-p1', '#dwx-p2', 0); tl.to('#dwx-d1', { y: 214, duration: 0.3 }, 0.3); tl.fromTo('#dwx-d2', { opacity: 0, x: 300, y: 214 }, { opacity: 1, x: 300, y: 214, duration: 0.01 }, 0.6);
        tl.to('#dwx-d1', { x: 150, y: 290, duration: 0.8, ease: 'power2.inOut' }, 0.7); tl.to('#dwx-d2', { x: 405, y: 290, duration: 0.8, ease: 'power2.inOut' }, 0.7); hot(tl, '#dwx-ea0, #dwx-eb0', 0.9); lit(tl, '#dwx-la0', 1.5);
      },
      (tl) => {
        swap(tl, '#dwx-p2', '#dwx-p3', 0); lit(tl, '#dwx-lb0', 0.3); fade(tl, '#dwx-ec0, #dwx-ec1', 0.4, 0.3); tl.fromTo('.dwx-c', { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.2 }, 0.5);
        tl.to('#dwx-d2', { y: 372, duration: 0.3 }, 1.2); tl.to('#dwx-d2', { x: 540, y: 408, duration: 0.7, ease: 'power2.inOut' }, 1.5); hot(tl, '#dwx-ec1', 1.7); lit(tl, '#dwx-c1', 2.2); tl.to('#dwx-c0', { opacity: 0.35, duration: 0.4 }, 2.2);
      },
      (tl) => { swap(tl, '#dwx-p3', '#dwx-p4', 0); tl.fromTo('#dwx-out', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, 0.3); tl.fromTo('#dwx-out > *', { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.6 }, 0.5); },
      (tl) => { blur(tl, '#dwx-line', 0, 0.55); },
    ];
  };

  /* 31. Step 1: the tree is built. The root question, the espresso branch (Ada's literal, then what is left for Bob), the two other branches, then the two operators */
  S.dtbuild = () => {
    const branch = (tl, a, at) => {
      fade(tl, `#bt-e${a}`, at, 0.3); tl.fromTo(`#bt-a${a}`, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.4 }, at + 0.2); tl.fromTo(`#bt-g .sbx-band:nth-of-type(${a + 1})`, { opacity: 0 }, { opacity: 1, duration: 0.4 }, at + 0.4);
      fade(tl, `#bt-c${a}`, at + 0.9, 0.3); tl.fromTo(`#bt-b${a}`, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.4 }, at + 1.1);
    };
    return [
      (tl) => {
        title(tl, '#bt-title'); rise(tl, '#bt-goal', 0.3, 10); tl.fromTo('#bt-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); slide(tl, '#bt-p0', 0.6);
        fade(tl, '#bt-grid', 0.9, 0.5); tl.to('#bt-g .ok', { backgroundColor: '#FFCB05', duration: 0.3, stagger: 0.08 }, 1.2); fade(tl, '#bt-cap', 1.6); tl.fromTo('#bt-root', { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.45 }, 2.0); fade(tl, '#bt-tree .dt-src', 2.0, 0.4);
      },
      (tl) => { swap(tl, '#bt-p0', '#bt-p1', 0); branch(tl, 0, 0.3); },
      (tl) => { swap(tl, '#bt-p1', '#bt-p2', 0); branch(tl, 1, 0.3); branch(tl, 2, 1.7); },
      (tl) => { swap(tl, '#bt-p2', '#bt-p3', 0); tl.fromTo('#bt-or', { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0.3); tl.fromTo('#bt-tree .dt-and', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, stagger: 0.15 }, 0.7); tl.fromTo('#bt-leg span', { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.5 }, 0.5); tl.to('#bt-goal .cp-gl:nth-child(2)', { opacity: 1, duration: 0.5 }, 1.6); },
      (tl) => { blur(tl, '#bt-line', 0, 0.55); },
    ];
  };

  /* 32. Step 2: the same tree is annotated bottom-up: Bob's leaves, then the branches, then the top */
  S.dtannot = () => [
    (tl) => { title(tl, '#an-title'); rise(tl, '#an-goal', 0.3, 10); slide(tl, '#an-p0', 0.6); tl.fromTo('#an-tree .dt-n, #an-tree .dt-and, #an-tree line', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.9); fade(tl, '#an-tree .dt-src', 0.9, 0.4); rise(tl, '#an-card', 1.3, 12); tl.fromTo('#an-card .r', { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.5 }, 1.6); },
    (tl) => { swap(tl, '#an-p0', '#an-p1', 0); tl.fromTo('#an-dir', { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, transformOrigin: '50% 100%', duration: 0.6 }, 0.2); tl.fromTo('#an-tree .wb', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.4 }, 0.5); tl.to('#an-tree .dt-n.b', { borderColor: '#FFCB05', backgroundColor: '#FFF6D1', duration: 0.3 }, 0.5); },
    (tl) => { swap(tl, '#an-p1', '#an-p2', 0); tl.to('#an-tree .dt-n.b', { borderColor: '#b9c5d3', backgroundColor: '#f6f8fb', duration: 0.3 }, 0.2); tl.to('#an-tree .dt-n.a', { borderColor: '#FFCB05', backgroundColor: '#FFF6D1', duration: 0.3 }, 0.3); tl.fromTo('#an-tree .wa', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.4 }, 0.5); },
    (tl) => { swap(tl, '#an-p2', '#an-p3', 0); tl.to('#an-tree .dt-n.a', { borderColor: '#00274C', backgroundColor: '#fff', duration: 0.3 }, 0.2); tl.to('#an-root', { borderColor: '#FFCB05', backgroundColor: '#FFF6D1', duration: 0.3 }, 0.3); tl.fromTo('#an-wr', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.5 }, 0.5); fade(tl, '#an-chk', 1.5); },
    (tl) => { blur(tl, '#an-line', 0, 0.55); },
  ];

  /* 33. Step 3: a marker walks the annotated tree top-down: one branch at the top, on to Bob, one drink at his leaf; the pair and its chance */
  S.dtdraw = () => {
    const hot = (tl, sel, at) => tl.to(sel, { stroke: '#FFCB05', strokeWidth: 7, duration: 0.35 }, at);
    const lit = (tl, sel, at) => tl.to(sel, { backgroundColor: '#FFF6D1', borderColor: '#FFCB05', duration: 0.35 }, at);
    return [
      (tl) => {
        title(tl, '#dq-title'); rise(tl, '#dq-goal', 0.3, 10); slide(tl, '#dq-p0', 0.6); tl.fromTo('#dq-tree .dt-n, #dq-tree .dt-and, #dq-tree line, #dq-tree .dt-w', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.9); fade(tl, '#dq-tree .dt-src', 0.9, 0.4);
        tl.fromTo('#dq-dir', { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, transformOrigin: '50% 0%', duration: 0.6 }, 1.4); tl.fromTo('#dq-mk', { opacity: 0, scale: 0.3, x: 590, y: 60 }, { opacity: 1, scale: 1, x: 590, y: 60, duration: 0.4, ease: 'back.out(2)' }, 1.9);
      },
      (tl) => {
        swap(tl, '#dq-p0', '#dq-p1', 0); tl.fromTo('.dt-sh', { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.25 }, 0.3); rise(tl, '#dq-card', 0.4, 12); fade(tl, '#dq-r1', 1.0);
        tl.to('#dq-mk', { x: 197, y: 150, duration: 1.1, ease: 'power2.inOut' }, 1.4); hot(tl, '#dq-e0', 1.7); lit(tl, '#dq-a0', 2.4); tl.to('#dq-sh0', { color: '#00274C', duration: 0.3 }, 2.4);
        tl.to('#dq-tree .g1, #dq-tree .g2, #dq-tree line.e1, #dq-tree line.e2, #dq-sh1, #dq-sh2', { opacity: 0.25, duration: 0.5 }, 2.6);
      },
      (tl) => { swap(tl, '#dq-p1', '#dq-p2', 0); tl.to('#dq-mk', { y: 306, duration: 1.0, ease: 'power2.inOut' }, 0.4); hot(tl, '#dq-c0', 0.5); lit(tl, '#dq-b0', 1.3); },
      (tl) => { swap(tl, '#dq-p2', '#dq-p3', 0); tl.to('#dq-mk', { x: 284, y: 336, duration: 0.7, ease: 'power2.inOut' }, 0.4); tl.to('#dq-k01', { boxShadow: '0 0 0 5px #C0392B', duration: 0.35 }, 1.0); tl.to('#dq-k00', { opacity: 0.35, duration: 0.35 }, 1.0); tl.to('#dq-mk', { opacity: 0, duration: 0.3 }, 1.2); fade(tl, '#dq-r2', 1.2); },
      (tl) => { swap(tl, '#dq-p3', '#dq-p4', 0); fade(tl, '#dq-chk', 0.4, 0.6); },
      (tl) => { blur(tl, '#dq-line', 0, 0.55); },
    ];
  };

  /* 34. Three customers, step by step: the twelve products of the list and their sum; then the tree bottom-up: the leaves, each "or" (a sum), each "and" (a product), the root */
  S.threecust = () => [
    (tl) => {
      title(tl, '#c3-title'); rise(tl, '#c3-goal', 0.3, 10); slide(tl, '#c3-p0', 0.6); tl.fromTo('#c3-l, #c3-r', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.2 }, 0.9);
      tl.fromTo('.c3-row .tk', { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: 0.04 }, 1.3); tl.fromTo('#c3-tree .dt-n, #c3-tree .dt-and, #c3-tree line, #c3-tree .c3-ch', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.5);
    },
    (tl) => { swap(tl, '#c3-p0', '#c3-p1', 0); tl.fromTo('.c3-row .pr', { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.3, stagger: 0.16 }, 0.3); fade(tl, '#c3-fl', 2.5); },
    (tl) => { swap(tl, '#c3-p1', '#c3-p2', 0); tl.to('#c3-tree .c3-ch', { borderColor: '#FFCB05', backgroundColor: '#FFF6D1', duration: 0.3 }, 0.3); tl.fromTo('#c3-tree .c3-v', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.1 }, 0.5); },
    (tl) => { swap(tl, '#c3-p2', '#c3-p3', 0); tl.to('#c3-tree .c3-ch', { borderColor: '#c9d3df', backgroundColor: '#fff', duration: 0.3 }, 0.2); tl.to('#c3-tree .dt-n.o', { borderColor: '#FFCB05', backgroundColor: '#FFF6D1', duration: 0.3 }, 0.3); tl.fromTo('#c3-tree .c3-os', { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.25 }, 0.5); },
    (tl) => { swap(tl, '#c3-p3', '#c3-p4', 0); tl.to('#c3-tree .dt-n.o', { borderColor: '#b9c5d3', backgroundColor: '#f6f8fb', duration: 0.3 }, 0.2); tl.to('#c3-tree .dt-n.a', { borderColor: '#FFCB05', backgroundColor: '#FFF6D1', duration: 0.3 }, 0.3); tl.fromTo('#c3-tree .w1', { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.5 }, 0.5); },
    (tl) => { swap(tl, '#c3-p4', '#c3-p5', 0); tl.to('#c3-tree .dt-n.a', { borderColor: '#00274C', backgroundColor: '#fff', duration: 0.3 }, 0.2); tl.to('#c3-root', { borderColor: '#FFCB05', backgroundColor: '#FFF6D1', duration: 0.3 }, 0.3); tl.fromTo('#c3-wr', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.5 }, 0.5); fade(tl, '#c3-fr', 1.3); },
    (tl) => { blur(tl, '#c3-line', 0, 0.55); },
  ];

  /* 34. Why the tree is cheaper: one branch next to its list; a customer is added at each click: the rows double, the chain gains one box; then twenty; then the algebra */
  S.effic = () => {
    const rows = (tl, k, at) => tl.fromTo(`#ef-set${k} .ef-row`, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.3, stagger: 0.07 }, at);
    const box = (tl, k, at) => { tl.fromTo(`#ef-a${k}`, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3 }, at); tl.fromTo(`#ef-b${k}, #ef-n${k}`, { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'back.out(1.6)' }, at + 0.2); };
    const cnt = (tl, side, to, at) => { tl.to(`#ef-${side}${to - 1}`, { opacity: 0, duration: 0.25 }, at); tl.fromTo(`#ef-${side}${to}`, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, transformOrigin: '100% 100%', duration: 0.4, ease: 'back.out(2)' }, at + 0.2); };
    return [
      (tl) => {
        title(tl, '#ef-title'); rise(tl, '#ef-goal', 0.3, 10); slide(tl, '#ef-p0', 0.6); tl.fromTo('#ef-l, #ef-r', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.2 }, 0.9);
        fade(tl, '#ef-h0, #ef-h1', 1.4, 0.4); rows(tl, 0, 1.5); tl.fromTo('#ef-b0, #ef-n0', { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.4 }, 1.7); box(tl, 1, 2.1); fade(tl, '#ef-l0, #ef-r0, .ef-cnt span', 2.6);
      },
      (tl) => { swap(tl, '#ef-p0', '#ef-p1', 0); out(tl, '#ef-set0', 0.3, 0.25); fade(tl, '#ef-h2', 0.5, 0.3); rows(tl, 1, 0.6); cnt(tl, 'l', 1, 1.0); box(tl, 2, 1.6); cnt(tl, 'r', 1, 2.0); },
      (tl) => { swap(tl, '#ef-p1', '#ef-p2', 0); out(tl, '#ef-set1', 0.3, 0.25); fade(tl, '#ef-h3', 0.5, 0.3); rows(tl, 2, 0.6); cnt(tl, 'l', 2, 1.3); box(tl, 3, 1.9); cnt(tl, 'r', 2, 2.3); },
      (tl) => {
        swap(tl, '#ef-p2', '#ef-p3', 0); tl.fromTo('#ef-big .lg-s', { opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }, { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.0, ease: 'power1.in' }, 0.3); fade(tl, '#ef-big b, #ef-big span', 1.1, 0.5); cnt(tl, 'l', 3, 1.3);
        fade(tl, '#ef-more', 2.0, 0.5); cnt(tl, 'r', 3, 2.3);
      },
      (tl) => { swap(tl, '#ef-p3', '#ef-p4', 0); tl.fromTo('#ef-why', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, 0.3); tl.fromTo('#ef-why > *', { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.35 }, 0.5); },
      (tl) => { blur(tl, '#ef-line', 0, 0.55); },
    ];
  };

  /* 36. The complete sampler: the algorithm's lines light up while one tree is annotated and walked for Monday, annotated again and walked for Tuesday, and the state is updated; then the world is emitted */
  S.sampler = () => {
    const line = (tl, ids, at) => { tl.to('.wsx-ln', { backgroundColor: 'rgba(255,246,209,0)', borderLeftColor: 'rgba(255,203,5,0)', duration: 0.2 }, at); tl.to(ids, { backgroundColor: 'rgba(255,246,209,1)', borderLeftColor: 'rgba(255,203,5,1)', duration: 0.3 }, at + 0.15); };
    const hot = (tl, sel, at) => tl.to(sel, { stroke: '#FFCB05', strokeWidth: 6, duration: 0.3 }, at);
    const lit = (tl, sel, at) => tl.to(sel, { backgroundColor: '#FFF6D1', borderColor: '#FFCB05', duration: 0.3 }, at);
    const row = (tl, on, off, at) => { tl.to(off, { borderColor: '#d5dde7', backgroundColor: '#fff', duration: 0.3 }, at); if (on) tl.to(on, { borderColor: '#FFCB05', backgroundColor: '#FFF6D1', duration: 0.3 }, at); };
    const up = (tl, cls, at) => {                                        // the annotations of one move appear bottom-up: leaves, sums, branches, root
      tl.fromTo(`#wsx-tree .wsx-cv .${cls}`, { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.06 }, at); tl.fromTo(`#wsx-tree .wsx-os .${cls}`, { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.2 }, at + 0.7);
      tl.fromTo(`#wsx-tree .wp .${cls}`, { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.2 }, at + 1.5); tl.fromTo(`#wsx-wr .${cls}`, { opacity: 0 }, { opacity: 1, duration: 0.4 }, at + 2.3);
    };
    return [
      (tl) => {
        title(tl, '#wsx-title'); rise(tl, '#wsx-goal', 0.3, 10); slide(tl, '#wsx-p0', 0.6); tl.fromTo('.wsx-card', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.2 }, 0.9);
        tl.fromTo('#wsx-tree .dt-n, #wsx-tree .dt-and, #wsx-tree line, #wsx-tree .wsx-ch', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.5); tl.fromTo('.wsx-row', { opacity: 0, x: 10 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.2 }, 1.7); line(tl, '#wsx-l0, #wsx-l1', 2.2);
      },
      (tl) => { swap(tl, '#wsx-p0', '#wsx-p1', 0); line(tl, '#wsx-l5, #wsx-l6', 0.2); row(tl, '#wsx-row0', '#wsx-row1', 0.4); fade(tl, '#wsx-k1', 0.6); tl.fromTo('#wsx-strip', { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.5 }, 1.0); tl.fromTo('#wsx-strip .lm', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.0); },
      (tl) => { swap(tl, '#wsx-p1', '#wsx-p2', 0); line(tl, '#wsx-l7', 0.2); up(tl, 'lm', 0.5); },
      (tl) => {
        swap(tl, '#wsx-p2', '#wsx-p3', 0); line(tl, '#wsx-l8', 0.2); tl.fromTo('#wsx-mk', { opacity: 0, scale: 0.3, x: 360, y: 50 }, { opacity: 1, scale: 1, x: 360, y: 50, duration: 0.35 }, 0.4);
        tl.to('#wsx-mk', { x: 120, y: 86, duration: 0.8, ease: 'power2.inOut' }, 0.9); hot(tl, '#wsx-e0', 1.0); lit(tl, '#wsx-a0', 1.6); tl.to('#wsx-mk', { y: 198, duration: 0.6, ease: 'power2.inOut' }, 1.9); hot(tl, '#wsx-c0', 1.9); lit(tl, '#wsx-o0', 2.4);
        tl.to('#wsx-mk', { x: 174, y: 286, duration: 0.6, ease: 'power2.inOut' }, 2.7); hot(tl, '#wsx-x01', 2.7); lit(tl, '#wsx-ch01', 3.2);
        tl.to('#wsx-row0 .s0', { opacity: 0, duration: 0.3 }, 3.6); tl.fromTo('#wsx-row0 .s1', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 3.8);
      },
      (tl) => {
        swap(tl, '#wsx-p3', '#wsx-p4', 0); line(tl, '#wsx-l5, #wsx-l6, #wsx-l7', 0.2); tl.to('#wsx-mk', { opacity: 0, duration: 0.3 }, 0.2);
        tl.to('#wsx-e0, #wsx-c0, #wsx-x01', { stroke: '#9aa9bb', strokeWidth: 3, duration: 0.3 }, 0.3); tl.to('#wsx-a0', { backgroundColor: '#fff', borderColor: '#00274C', duration: 0.3 }, 0.3); tl.to('#wsx-o0', { backgroundColor: '#f6f8fb', borderColor: '#b9c5d3', duration: 0.3 }, 0.3); tl.to('#wsx-ch01', { backgroundColor: '#fff', borderColor: '#c9d3df', duration: 0.3 }, 0.3);
        row(tl, '#wsx-row1', '#wsx-row0', 0.5); tl.to('#wsx-k1', { opacity: 0, duration: 0.3 }, 0.5); fade(tl, '#wsx-k0', 0.8);
        tl.to('#wsx-strip .lm, #wsx-tree .lm', { opacity: 0, duration: 0.35 }, 1.0); tl.fromTo('#wsx-strip .lt', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.3); up(tl, 'lt', 1.7);
      },
      (tl) => {
        swap(tl, '#wsx-p4', '#wsx-p5', 0); line(tl, '#wsx-l8', 0.2); tl.fromTo('#wsx-mk', { x: 360, y: 50 }, { opacity: 1, x: 360, y: 50, duration: 0.35 }, 0.4);
        tl.to('#wsx-mk', { x: 600, y: 86, duration: 0.8, ease: 'power2.inOut' }, 0.9); hot(tl, '#wsx-e2', 1.0); lit(tl, '#wsx-a2', 1.6); tl.to('#wsx-mk', { y: 198, duration: 0.6, ease: 'power2.inOut' }, 1.9); hot(tl, '#wsx-c2', 1.9); lit(tl, '#wsx-o2', 2.4);
        tl.to('#wsx-mk', { x: 654, y: 286, duration: 0.6, ease: 'power2.inOut' }, 2.7); hot(tl, '#wsx-x21', 2.7); lit(tl, '#wsx-ch21', 3.2);
        tl.to('#wsx-row1 .s0', { opacity: 0, duration: 0.3 }, 3.6); tl.fromTo('#wsx-row1 .s1', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 3.8);
      },
      (tl) => { swap(tl, '#wsx-p5', '#wsx-p6', 0); line(tl, '#wsx-l10', 0.2); row(tl, null, '#wsx-row1', 0.3); tl.to('#wsx-k0', { opacity: 0, duration: 0.3 }, 0.3); tl.to('#wsx-mk', { opacity: 0, duration: 0.3 }, 0.3); fade(tl, '.wsx-h2', 0.5, 0.4); tl.fromTo('#wsx-em1', { opacity: 0, y: -24 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 0.8); fade(tl, '#wsx-em2', 1.8); },
      (tl) => { blur(tl, '#wsx-line', 0, 0.55); },
    ];
  };

  /* 37. Datalog: the stored facts, the rule and its reading, then deduction for Monday and for Tuesday */
  S.datalog = () => {
    const bind = (tl, d, at) => {
      tl.to(`#dlx-f${2 * d}, #dlx-f${2 * d + 1}`, { borderColor: '#FFCB05', backgroundColor: '#FFF6D1', duration: 0.3, stagger: 0.25 }, at); tl.fromTo(`#dlx-b${d}`, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4 }, at + 0.7);
      tl.fromTo(`#dlx-b${d} > *`, { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.12 }, at + 0.8); tl.fromTo(`#dlx-d${d}`, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.5 }, at + 2.2);
    };
    return [
      (tl) => { title(tl, '#dlx-title'); rise(tl, '#dlx-goal', 0.3, 10); tl.fromTo('#dlx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); slide(tl, '#dlx-p0', 0.6); tl.fromTo('#dlx-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9); tl.fromTo('#dlx-c1 .dlx-f', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.35, stagger: 0.25 }, 1.2); fade(tl, '#dlx-c1 .cdx-n', 2.3); },
      (tl) => { swap(tl, '#dlx-p0', '#dlx-p1', 0); tl.to('#dlx-goal .cp-gl:nth-child(2)', { opacity: 1, duration: 0.5 }, 0.2); tl.fromTo('#dlx-c2', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.4); tl.fromTo('#dlx-th, #dlx-r0, #dlx-tb, #dlx-r1, #dlx-r2, #dlx-r3', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.5 }, 0.8); },
      (tl) => { swap(tl, '#dlx-p1', '#dlx-p2', 0); tl.fromTo('#dlx-c3', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2); bind(tl, 0, 0.5); },
      (tl) => { swap(tl, '#dlx-p2', '#dlx-p3', 0); tl.to('#dlx-f0, #dlx-f1', { borderColor: '#d5dde7', backgroundColor: '#fff', duration: 0.3 }, 0.2); bind(tl, 1, 0.4); },
      (tl) => { blur(tl, '#dlx-line', 0, 0.55); },
    ];
  };

  /* 38. Our language: three cards, one predicate per click, each argument named; the picture grows with them: the die, a throw, its outcome; then the habit */
  S.syntax = () => {
    const card = (tl, k, at) => { tl.fromTo(`#lgx-k${k} .lgx-code > code`, { opacity: 0 }, { opacity: 1, duration: 0.3 }, at); tl.fromTo(`#lgx-k${k} .lgx-a`, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.7 }, at + 0.2); tl.to(`#lgx-k${k}`, { borderColor: '#00274C', duration: 0.3 }, at); };
    return [
      (tl) => { title(tl, '#syx-title'); rise(tl, '#syx-goal', 0.3, 10); tl.fromTo('#syx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.4); slide(tl, '#syx-p0', 0.6); tl.fromTo('.lgx-card', { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.25 }, 2.0); tl.fromTo('#lgx-pic', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 2.6); },
      (tl) => { swap(tl, '#syx-p0', '#syx-p1', 0); card(tl, 1, 0.3); tl.fromTo('#lgx-die', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4 }, 0.5); tl.fromTo('#lgx-die > b', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.6); tl.fromTo('#lgx-die .r1, #lgx-die .f', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.3); tl.fromTo('#lgx-die .r2, #lgx-die .c', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 2.0); },
      (tl) => { swap(tl, '#syx-p1', '#syx-p2', 0); tl.to('#lgx-k1', { borderColor: '#d5dde7', duration: 0.3 }, 0.2); card(tl, 2, 0.3); fade(tl, '#lgx-e0, #lgx-e1', 1.0, 0.4); tl.fromTo('#lgx-t1', { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, 1.3); fade(tl, '#lgx-c1', 1.6); fade(tl, '#lgx-e2', 2.4, 0.4); fade(tl, '#lgx-t2, #lgx-c2', 2.6, 0.5); },
      (tl) => { swap(tl, '#syx-p2', '#syx-p3', 0); tl.to('#lgx-k2', { borderColor: '#d5dde7', duration: 0.3 }, 0.2); card(tl, 3, 0.3); tl.to('#lgx-t1', { backgroundColor: '#FFF6D1', borderColor: '#FFCB05', duration: 0.4 }, 1.6); fade(tl, '#lgx-x1', 1.8); },
      (tl) => { swap(tl, '#syx-p3', '#syx-p4', 0); tl.to('#lgx-k3', { borderColor: '#d5dde7', duration: 0.3 }, 0.2); card(tl, 4, 0.3); fade(tl, '#lgx-lp', 1.2, 0.5); fade(tl, '#lgx-lpn', 2.4, 0.5); fade(tl, '#lgx-pic .cdx-src', 0.9, 0.4); },
      (tl) => { blur(tl, '#syx-line', 0, 0.55); },
    ];
  };

  /* 39. The program: its four lines one at a time, then the two observed facts that line 4 gives */
  S.program = () => {
    const ln = (tl, k, at) => { tl.fromTo(`#prx-l${k} > u, #prx-l${k} .c code`, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.35, stagger: 0.2 }, at); fade(tl, `#prx-l${k} > span`, at + 0.8); };
    return [
      (tl) => { title(tl, '#prx-title'); rise(tl, '#prx-goal', 0.3, 10); tl.fromTo('#prx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); slide(tl, '#prx-p0', 0.6); tl.fromTo('#prx-box', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9); },
      (tl) => { swap(tl, '#prx-p0', '#prx-p1', 0); fade(tl, '#prx-g0', 0.2, 0.4); ln(tl, 1, 0.5); },
      (tl) => { swap(tl, '#prx-p1', '#prx-p2', 0); ln(tl, 2, 0.3); },
      (tl) => { swap(tl, '#prx-p2', '#prx-p3', 0); ln(tl, 3, 0.3); },
      (tl) => { swap(tl, '#prx-p3', '#prx-p4', 0); fade(tl, '#prx-g1', 0.2, 0.4); ln(tl, 4, 0.5); },
      (tl) => { swap(tl, '#prx-p4', '#prx-p5', 0); tl.to('#prx-goal .cp-gl:nth-child(2)', { opacity: 1, duration: 0.5 }, 0.2); tl.fromTo('#prx-out', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, 0.3); fade(tl, '#prx-od', 0.5); tl.fromTo('#prx-o0 > code, #prx-o0 > i', { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.4 }, 1.3); tl.fromTo('#prx-o0 .ps > *', { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: 0.12 }, 2.1); fade(tl, '#prx-o0 > b', 3.6); fade(tl, '#prx-out .cdx-src', 3.6, 0.4); },
      (tl) => { swap(tl, '#prx-p5', '#prx-p6', 0); tl.fromTo('#prx-o1 > *', { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.5 }, 0.3); },
      (tl) => { blur(tl, '#prx-line', 0, 0.55); },
    ];
  };

  /* 37. From the d-tree to a DAG: the tree with each literal of Bob twice; the copies slide together into one vertex with two parents; then the two passes, unchanged */
  S.share = () => {
    const mv = [['b0', 162, 550], ['b1', 278, 385], ['b2', 492, 715], ['b3', 608, 385], ['b4', 822, 715], ['b5', 938, 550]];
    return [
      (tl) => { title(tl, '#shx-title'); rise(tl, '#shx-goal', 0.3, 10); tl.fromTo('#shx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); slide(tl, '#shx-p0', 0.6); tl.fromTo('#shx-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9);
        tl.fromTo('#shx-root, #shx-a0, #shx-a1, #shx-a2', { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.12 }, 1.3); tl.fromTo('#shx-x0, #shx-o0, #shx-x1, #shx-o1, #shx-x2, #shx-o2', { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.1 }, 1.9);
        tl.fromTo('.shx-d line.t', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 2.3); tl.fromTo('#shx-b0, #shx-b1, #shx-b2, #shx-b3, #shx-b4, #shx-b5', { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.12 }, 2.8);
        tl.fromTo('.shx-d line:not(.t)', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 3.3); tl.fromTo('#shx-cap0', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 3.9); tl.fromTo('#shx-cap1', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
      (tl) => { swap(tl, '#shx-p0', '#shx-p1', 0); tl.to('#shx-goal .cp-gl:nth-child(2)', { opacity: 1, duration: 0.5 }, 0.2);
        mv.forEach(([id, from, to]) => { tl.to(`#shx-${id}`, { x: to - from, duration: 1.3, ease: 'power2.inOut' }, 0.5); tl.to(`#shx-e-${id}`, { attr: { x2: to }, duration: 1.3, ease: 'power2.inOut' }, 0.5); });
        tl.to('#shx-b3, #shx-b4, #shx-b5', { opacity: 0, duration: 0.01 }, 1.85); tl.to('#shx-cap0', { opacity: 0, duration: 0.3 }, 1.9); tl.to('#shx-cap1', { opacity: 1, duration: 0.5 }, 2.2); },
      (tl) => { swap(tl, '#shx-p1', '#shx-p2', 0); tl.fromTo('#shx-c2', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2); tl.fromTo('#shx-r0', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.45 }, 0.6); tl.fromTo('#shx-r0 > em', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.6); },
      (tl) => { swap(tl, '#shx-p2', '#shx-p3', 0); tl.fromTo('#shx-r1', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.45 }, 0.3); tl.fromTo('#shx-r1 > em', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.3); tl.fromTo('#shx-r2', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.45 }, 2.0); tl.fromTo('#shx-r2 > em', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 2.8); fade(tl, '#shx-c2 .cdx-src', 3.0, 0.4); },
      (tl) => { blur(tl, '#shx-line', 0, 0.55); },
    ];
  };

  /* 41. The coffee shop as a Gamma probabilistic database: the two delta-tuples; the delta-table and the ordinary relation; the query and its lineage; the sampling-join and the observed statements; the same in our language */
  S.gpdb = () => [
    (tl) => { title(tl, '#gpx-title'); rise(tl, '#gpx-goal', 0.3, 10); tl.fromTo('#gpx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); slide(tl, '#gpx-p0', 0.6); tl.fromTo('#gpy-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9); fade(tl, '#gpy-d0', 1.3); fade(tl, '#gpy-t1', 2.2); tl.fromTo('#gpy-ba, #gpy-bb', { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.9 }, 2.5); tl.fromTo('#gpy-d1, #gpy-d2, #gpy-t2', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
    (tl) => { swap(tl, '#gpx-p0', '#gpx-p1', 0); tl.to('#gpy-d1, #gpy-d2', { opacity: 1, duration: 0.5, stagger: 0.9 }, 0.3); tl.to('#gpy-t2', { opacity: 1, duration: 0.5 }, 1.6); },
    (tl) => { swap(tl, '#gpx-p1', '#gpx-p2', 0); tl.to('#gpx-goal .cp-gl:nth-child(2)', { opacity: 1, duration: 0.5 }, 0.2); tl.fromTo('#gpy-c2', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.3); fade(tl, '#gpy-s0', 0.6); tl.fromTo('#gpy-s1, #gpy-s2, #gpy-c2 .cdx-src', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
    (tl) => { swap(tl, '#gpx-p2', '#gpx-p3', 0); tl.to('#gpy-s1', { opacity: 1, duration: 0.5 }, 0.3); },
    (tl) => { swap(tl, '#gpx-p3', '#gpx-p4', 0); tl.to('#gpy-s2', { opacity: 1, duration: 0.5 }, 0.3); tl.to('#gpy-c2 .cdx-src', { opacity: 1, duration: 0.4 }, 1.0); },
    (tl) => { blur(tl, '#gpx-line', 0, 0.55); },
  ];

  /* 41. The topic model on the coffee shop: the mood die; the two dice of the moods; the chance of a latte; the same model on text */
  S.ldamodel = () => [
    (tl) => { title(tl, '#lmx-title'); fade(tl, '#lmx-nav', 0.3, 0.5); rise(tl, '#lmx-goal', 0.3, 10); tl.fromTo('#lmx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.4); slide(tl, '#lmx-p0', 0.6); tl.fromTo('#lmx-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9); fade(tl, '#lmx-st0', 1.3, 0.4); tl.fromTo('#lmx-d1, #lmx-d2', { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.5 }, 1.6); },
    (tl) => { swap(tl, '#lmx-p0', '#lmx-p1', 0); fade(tl, '#lmx-st1', 0.2, 0.4); tl.fromTo('#lmx-d0', { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.4 }, 0.6); tl.fromTo('#lmx-gen', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
    (tl) => { swap(tl, '#lmx-p1', '#lmx-p2', 0); tl.to('#lmx-gen', { opacity: 1, duration: 0.5 }, 0.3); },
    (tl) => { swap(tl, '#lmx-p2', '#lmx-p3', 0); tl.fromTo('#lmx-calc', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 }, 0.3); },
    (tl) => { swap(tl, '#lmx-p3', '#lmx-p4', 0); tl.fromTo('#lmx-c2', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2); tl.fromTo('.lmx-m', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.7 }, 0.5); fade(tl, '#lmx-seen', 3.4); fade(tl, '#lmx-tr', 4.2); fade(tl, '#lmx-c2 .cdx-src', 4.4, 0.4); },
    (tl) => { blur(tl, '#lmx-line', 0, 0.55); },
  ];

  /* 42. The topic model as a program: the five clauses, then the lineage of one word */
  S.ldaprog = () => {
    const ln = (tl, k, at) => { tl.fromTo(`#lpx-l${k} > u, #lpx-l${k} > code`, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.35, stagger: 0.15 }, at); fade(tl, `#lpx-l${k} > span`, at + 0.7); };
    return [
      (tl) => { title(tl, '#lpx-title'); fade(tl, '#lpx-nav', 0.3, 0.5); rise(tl, '#lpx-goal', 0.3, 10); tl.fromTo('#lpx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.2); slide(tl, '#lpx-p0', 0.6); tl.fromTo('#lpx-box', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9); },
      (tl) => { swap(tl, '#lpx-p0', '#lpx-p1', 0); ln(tl, 1, 0.3); ln(tl, 2, 1.5); },
      (tl) => { swap(tl, '#lpx-p1', '#lpx-p2', 0); ln(tl, 3, 0.3); },
      (tl) => { swap(tl, '#lpx-p2', '#lpx-p3', 0); ln(tl, 4, 0.3); },
      (tl) => { swap(tl, '#lpx-p3', '#lpx-p4', 0); ln(tl, 5, 0.3); },
      (tl) => { swap(tl, '#lpx-p4', '#lpx-p5', 0); tl.fromTo('#lpx-out', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, 0.3); tl.fromTo('#lpx-out .r > *', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.25 }, 0.8); fade(tl, '#lpx-out .cdx-src', 3.0, 0.4); },
      (tl) => { blur(tl, '#lpx-line', 0, 0.55); },
    ];
  };

  /* 43. One step on one word: the tree; the four ratios at the leaves; the products and the sum; the draw; the remark that this is the known sampler */
  S.ldastep = () => [
    (tl) => { title(tl, '#lsx-title'); fade(tl, '#lsx-nav', 0.3, 0.5); rise(tl, '#lsx-goal', 0.3, 10); tl.fromTo('#lsx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.4); slide(tl, '#lsx-p0', 0.6); tl.fromTo('#lsx-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9);
      tl.fromTo('.lsx-op', { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.15 }, 1.3); tl.fromTo('#lsx-g line', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.8); tl.fromTo('.lsx-lf', { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.15 }, 2.0); },
    (tl) => { swap(tl, '#lsx-p0', '#lsx-p1', 0); tl.fromTo('.lsx-rt', { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.9 }, 0.3); },
    (tl) => { swap(tl, '#lsx-p1', '#lsx-p2', 0); tl.fromTo('#lsx-pb, #lsx-pr', { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.9 }, 0.3); tl.fromTo('#lsx-z', { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4 }, 2.2); },
    (tl) => { swap(tl, '#lsx-p2', '#lsx-p3', 0); tl.fromTo('#lsx-draw', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2); tl.fromTo('#lsx-draw > u, #lsx-sb, #lsx-sr', { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.7 }, 0.4); tl.fromTo('#lsx-eq', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
    (tl) => { swap(tl, '#lsx-p3', '#lsx-p4', 0); tl.to('#lsx-eq', { opacity: 1, duration: 0.5 }, 0.3); fade(tl, '#lsx-c1 .cdx-src', 0.6, 0.4); },
    (tl) => { blur(tl, '#lsx-line', 0, 0.55); },
  ];

  /* 44. The topic model at scale: the two NYTIMES panels, the two PUBMED panels, then what the papers report */
  S.ldares = () => {
    const tab = (tl, k, at) => { tl.to('#lrx-key .tab', { backgroundColor: '#ffffff', color: '#4A6785', borderColor: '#d5dde7', duration: 0.3 }, at); tl.to(`#lrx-tab${k}`, { backgroundColor: '#00274C', color: '#ffffff', borderColor: '#00274C', duration: 0.3 }, at + 0.05); };
    return [
      (tl) => { title(tl, '#lrx-title'); fade(tl, '#lrx-nav', 0.3, 0.5); rise(tl, '#lrx-goal', 0.3, 10); tl.fromTo('#lrx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.4); slide(tl, '#lrx-p0', 0.6); tl.fromTo('#lrx-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9); tab(tl, 0, 1.2); tl.fromTo('#lrx-s0 .lrx-p', { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.3 }, 1.4); tl.fromTo('#lrx-s1, #lrx-s2', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
      (tl) => { swap(tl, '#lrx-p0', '#lrx-p1', 0); tl.fromTo('#lrx-c2', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2); tl.fromTo('#lrx-i0', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.45 }, 0.5); tl.fromTo('#lrx-i1, #lrx-i2, #lrx-c2 .cdx-src', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
      (tl) => { swap(tl, '#lrx-p1', '#lrx-p2', 0); tab(tl, 1, 0.2); tl.to('#lrx-s0', { opacity: 0, duration: 0.4 }, 0.2); tl.to('#lrx-s1', { opacity: 1, duration: 0.6 }, 0.5); tl.to('#lrx-i1', { opacity: 1, duration: 0.5 }, 1.4); },
      (tl) => { swap(tl, '#lrx-p2', '#lrx-p3', 0); tab(tl, 2, 0.2); tl.to('#lrx-s1', { opacity: 0, duration: 0.4 }, 0.2); tl.to('#lrx-s2', { opacity: 1, duration: 0.6 }, 0.5); },
      (tl) => { swap(tl, '#lrx-p3', '#lrx-p4', 0); tl.to('#lrx-i2', { opacity: 1, duration: 0.5 }, 0.3); tl.to('#lrx-c2 .cdx-src', { opacity: 1, duration: 0.4 }, 0.6); },
      (tl) => { blur(tl, '#lrx-line', 0, 0.55); },
    ];
  };

  /* 45. The Ising model at the counter: the three sites; the two forces; three of the eight weights; the total; then the picture */
  S.ising = () => [
    (tl) => { title(tl, '#isx-title'); fade(tl, '#isx-nav', 0.3, 0.5); rise(tl, '#isx-goal', 0.3, 10); tl.fromTo('#isx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.6); slide(tl, '#isx-p0', 0.6); tl.fromTo('#isx-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9); tl.fromTo('#isx-lat line', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.3); tl.fromTo('#isx-lat circle, #isx-lat text', { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: 0.02 }, 1.5); fade(tl, '#isx-st0', 2.4); tl.fromTo('#isx-lat p', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
    (tl) => { swap(tl, '#isx-p0', '#isx-p1', 0); tl.fromTo('#isx-st1, #isx-st2', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.45, stagger: 1.2 }, 0.3); tl.to('#isx-lat circle.me', { stroke: '#FFCB05', strokeWidth: 6, duration: 0.4 }, 1.9); tl.to('#isx-lat circle.nb', { stroke: '#1F6FB2', strokeWidth: 6, duration: 0.4, stagger: 0.12 }, 2.2); tl.to('#isx-lat p', { opacity: 1, duration: 0.4 }, 2.8); },
    (tl) => { swap(tl, '#isx-p1', '#isx-p2', 0); tl.fromTo('#isx-f', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 }, 0.3); tl.fromTo('#isx-def #isx-z', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.6); },
    (tl) => { swap(tl, '#isx-p2', '#isx-p3', 0); tl.fromTo('#isx-c2', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2); tl.fromTo('#isx-m0, #isx-m1, #isx-m2', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.45, stagger: 1.0 }, 0.5); fade(tl, '#isx-more', 3.4); fade(tl, '#isx-c2 .cdx-src', 3.6, 0.4); },
    (tl) => { blur(tl, '#isx-line', 0, 0.55); },
  ];

  /* 46. The encoding: a pixel is a die (the field is its prior); a pair of neighbours is observed to agree K times (the coupling); one statement and its tree; statements share dice */
  S.isingenc = () => [
    (tl) => { title(tl, '#iex-title'); fade(tl, '#iex-nav', 0.3, 0.5); rise(tl, '#iex-goal', 0.3, 10); tl.fromTo('#iex-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.6); slide(tl, '#iex-p0', 0.6); },
    (tl) => { swap(tl, '#iex-p0', '#iex-p1', 0); tl.fromTo('#iex-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2); tl.fromTo('#iex-da, #iex-db', { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.4 }, 0.5); tl.fromTo('#iex-m0, #iex-m1', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.9 }, 1.4); tl.fromTo('#iex-st, #iex-m2', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
    (tl) => { swap(tl, '#iex-p1', '#iex-p2', 0); tl.to('#iex-st', { opacity: 1, duration: 0.01 }, 0.2); tl.fromTo('#iex-st > *', { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.35 }, 0.3); tl.to('#iex-m2', { opacity: 1, duration: 0.5 }, 1.9); },
    (tl) => { swap(tl, '#iex-p2', '#iex-p3', 0); tl.fromTo('#iex-c2', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2); tl.fromTo('#iex-t .iex-op', { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.15 }, 0.5); tl.fromTo('#iex-t line', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.0); tl.fromTo('.iex-lf', { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.15 }, 1.2); fade(tl, '#iex-same', 2.2); tl.fromTo('#iex-ex', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
    (tl) => { swap(tl, '#iex-p3', '#iex-p4', 0); tl.to('#iex-ex', { opacity: 1, duration: 0.5 }, 0.3); fade(tl, '#iex-c2 .cdx-src', 0.6, 0.4); },
    (tl) => { blur(tl, '#iex-line', 0, 0.55); },
  ];

  /* 47. Denoising, live: the collapsed Gibbs sampler on agreement statements runs in the page. Each pixel is a die with prior counts [HI, LO] on the colour seen; each pair of neighbours has K statements "the two throws agree"; the term of a statement is the common value of its two throws */
  S.isingsim = (api) => {
    const N = 112, HI = 5, LO = 1, FLIP = 0.2, card = api.section.querySelector('#imx-c1'), raw = atob(card.dataset.bits), clean = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) clean[i] = (raw.charCodeAt(i >> 3) >> (i & 7)) & 1;
    const mb = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const r0 = mb(7), u = new Float32Array(N * N).map(() => r0()), noisy = clean.map((c, i) => (u[i] < FLIP ? 1 - c : c));
    const sim = (K, seed) => {
      let rnd = mb(seed), done = 0; const P = [];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (x < N - 1) P.push(i, i + 1); if (y < N - 1) P.push(i, i + N); }
      const np = P.length / 2, per = np * K, ans = new Uint8Array(per), cb = new Int32Array(N * N), cw = new Int32Array(N * N);
      const draw = (i, j, first) => {                            // first: the starting term is chosen from the two priors alone (the algorithm allows any starting term)
        const wb = ((noisy[i] ? HI : LO) + (first ? 0 : cb[i])) * ((noisy[j] ? HI : LO) + (first ? 0 : cb[j])), ww = ((noisy[i] ? LO : HI) + (first ? 0 : cw[i])) * ((noisy[j] ? LO : HI) + (first ? 0 : cw[j]));
        const v = rnd() * (wb + ww) < wb ? 1 : 0; if (v) { cb[i]++; cb[j]++; } else { cw[i]++; cw[j]++; } return v;
      };
      const reset = () => { rnd = mb(seed); cb.fill(0); cw.fill(0); done = 0; for (let p = 0; p < np; p++) for (let k = 0; k < K; k++) ans[p * K + k] = draw(P[2 * p], P[2 * p + 1], true); };
      reset();
      return {
        goto(t) { const target = Math.round(t * per); if (target < done) reset(); for (; done < target; done++) { const s = done % per, p = (s / K) | 0, i = P[2 * p], j = P[2 * p + 1]; if (ans[s]) { cb[i]--; cb[j]--; } else { cw[i]--; cw[j]--; } ans[s] = draw(i, j, false); } },
        black: (i) => ((noisy[i] ? HI : LO) + cb[i]) * 2 > HI + LO + cb[i] + cw[i],     // the die puts more than one half on black
      };
    };
    const ctx = [0, 1, 2, 3].map((k) => api.section.querySelector(`#imx-v${k}`).getContext('2d')), txt = [1, 2, 3].map((k) => api.section.querySelector(`#imx-t${k}`));
    const paint = (k, f) => { const im = ctx[k].createImageData(N, N); let wrong = 0; for (let i = 0; i < N * N; i++) { const b = f(i) ? 1 : 0, v = b ? 27 : 255; if (b !== clean[i]) wrong++; im.data[4 * i] = im.data[4 * i + 1] = im.data[4 * i + 2] = v; im.data[4 * i + 3] = 255; } ctx[k].putImageData(im, 0, 0); return wrong; };
    const fmt = (w) => `pixels wrong: <b>${w.toLocaleString('en-US')}</b> (${((100 * w) / (N * N)).toFixed(1)}%)`;
    const st = { n: 0, a: 0, b: 0 }, last = { n: -1, a: -1, b: -1 }; let s1 = null, s8 = null;
    paint(0, (i) => clean[i]);
    api.watch(() => {
      if (st.n !== last.n) { last.n = st.n; txt[0].innerHTML = fmt(paint(1, (i) => (u[i] < FLIP * st.n ? 1 - clean[i] : clean[i]))); }
      if (st.a !== last.a) { last.a = st.a; s1 = s1 || sim(1, 12); s1.goto(st.a); txt[1].innerHTML = `sweep ${Math.min(8, Math.floor(st.a + 1e-9))} of 8 &nbsp; ` + fmt(paint(2, s1.black)); }
      if (st.b !== last.b) { last.b = st.b; s8 = s8 || sim(8, 19); s8.goto(st.b); txt[2].innerHTML = `sweep ${Math.min(8, Math.floor(st.b + 1e-9))} of 8 &nbsp; ` + fmt(paint(3, s8.black)); }
    });
    return [
      (tl) => { title(tl, '#imx-title'); fade(tl, '#imx-nav', 0.3, 0.5); rise(tl, '#imx-goal', 0.3, 10); tl.fromTo('#imx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); slide(tl, '#imx-p0', 0.6); tl.fromTo('#imx-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9); tl.fromTo('#imx-f0', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 1.3); tl.fromTo('#imx-f1, #imx-f2, #imx-f3, #imx-c1 .cdx-src', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
      (tl) => { swap(tl, '#imx-p0', '#imx-p1', 0); tl.to('#imx-f1', { opacity: 1, duration: 0.5 }, 0.2); tl.fromTo(st, { n: 0 }, { n: 1, duration: 2.2, ease: 'power1.inOut' }, 0.6); },
      (tl) => { swap(tl, '#imx-p1', '#imx-p2', 0); tl.to('#imx-goal .cp-gl:nth-child(2)', { opacity: 1, duration: 0.5 }, 0.2); tl.to('#imx-f2', { opacity: 1, duration: 0.5 }, 0.3); tl.fromTo(st, { a: 0 }, { a: 8, duration: 6, ease: 'none' }, 1.0); },
      (tl) => { swap(tl, '#imx-p2', '#imx-p3', 0); tl.to('#imx-f3', { opacity: 1, duration: 0.5 }, 0.3); tl.fromTo(st, { b: 0 }, { b: 8, duration: 7, ease: 'none' }, 1.0); tl.to('#imx-c1 .cdx-src', { opacity: 1, duration: 0.4 }, 8.0); },
      (tl) => { blur(tl, '#imx-line', 0, 0.55); },
    ];
  };

  /* 47. A lie at the counter, live. Each customer is a die with two faces (believes, doubts); K statements "these two neighbours agree" per pair; the term of a statement is the common value of its two throws. The collapsed Gibbs sampler runs in the page; the bars are the probability of "believes" on each die, averaged over the sweeps */
  S.isinglie = (api) => {
    const N = 24, TOT = 20000, KS = [1, 2, 4], pri = Array.from({ length: N }, () => [1, 1]); pri[0] = [12, 1]; pri[18] = [1, 12];
    const sim = (K, seed) => {
      let a = seed >>> 0, done = 0, sweeps = 0;
      const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const np = N - 1, per = np * K, ans = new Uint8Array(per), cb = new Int32Array(N), cd = new Int32Array(N), acc = new Float64Array(N);
      const mean = (i) => (pri[i][0] + cb[i]) / (pri[i][0] + pri[i][1] + cb[i] + cd[i]);
      const reset = () => { a = seed >>> 0; cb.fill(0); cd.fill(0); acc.fill(0); ans.fill(0); done = 0; sweeps = 0; for (let p = 0; p < np; p++) { cd[p] += K; cd[p + 1] += K; } };   // the starting world: every statement holds "both doubt"
      reset();
      return {
        K, mean, term: (p, k) => ans[p * K + k], sweeps: () => sweeps, avg: (i) => (sweeps ? acc[i] / sweeps : mean(i)),
        goto(n) { const target = n * per; if (target < done) reset();
          for (; done < target; done++) { const s = done % per, p = (s / K) | 0, i = p, j = p + 1; if (ans[s]) { cb[i]--; cb[j]--; } else { cd[i]--; cd[j]--; }
            const wb = (pri[i][0] + cb[i]) * (pri[j][0] + cb[j]), wd = (pri[i][1] + cd[i]) * (pri[j][1] + cd[j]), v = rnd() * (wb + wd) < wb ? 1 : 0; ans[s] = v; if (v) { cb[i]++; cb[j]++; } else { cd[i]++; cd[j]++; }
            if (s === per - 1) { sweeps++; for (let q = 0; q < N; q++) acc[q] += mean(q); } } },
      };
    };
    const q = (s2) => api.section.querySelector(s2), cv = q('#ilx-v').getContext('2d'), cs = [0, 1, 2].map((r) => q(`#ilx-s${r}`).getContext('2d')), sw = q('#ilx-sw');
    [cv, ...cs].forEach((c) => c.scale(2, 2));
    const X = (i) => 120 + (i * 1520) / (N - 1), INK = '#00274C', SOFT = '#4A6785';
    const mix = (c0, c1, t) => `rgb(${c0.map((v, k) => Math.round(v + (c1[k] - v) * t)).join(',')})`, MID = [238, 241, 244], RED = [178, 58, 46], BLUE = [31, 111, 178];
    const col = (m) => (m >= 0.5 ? mix(MID, RED, Math.min(1, (m - 0.5) * 2)) : mix(MID, BLUE, Math.min(1, (0.5 - m) * 2)));
    const counter = (S0) => {
      const c = cv; c.clearRect(0, 0, 1680, 150); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '700 26px Lato, sans-serif'; c.fillStyle = INK; c.textAlign = 'left'; c.fillText(`K = ${S0.K}`, 4, 70); c.textAlign = 'center';
      c.font = '700 15px Lato, sans-serif'; c.fillStyle = '#B23A2E'; c.fillText('tells the lie', X(0), 18); c.fillStyle = '#1F6FB2'; c.fillText('firm sceptic', X(18), 18);
      for (let p = 0; p < N - 1; p++) { const xm = (X(p) + X(p + 1)) / 2, h = 5, g = 3, top = 70 - (S0.K * h + (S0.K - 1) * g) / 2; for (let k = 0; k < S0.K; k++) { c.fillStyle = S0.term(p, k) ? '#B23A2E' : '#1F6FB2'; c.fillRect(xm - 8, top + k * (h + g), 16, h); } }
      for (let i = 0; i < N; i++) { c.beginPath(); c.arc(X(i), 70, 21, 0, 2 * Math.PI); c.fillStyle = col(S0.mean(i)); c.fill(); c.lineWidth = i === 0 || i === 18 ? 4 : 2; c.strokeStyle = INK; c.stroke(); c.font = '13px Lato, sans-serif'; c.fillStyle = SOFT; c.fillText(String(i + 1), X(i), 112); }
    };
    const strip = (r, S0, on) => {
      const c = cs[r]; c.clearRect(0, 0, 1680, 80); c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '700 20px Lato, sans-serif'; c.fillStyle = on ? INK : '#b9c5d3'; c.fillText(`K = ${KS[r]}`, 4, 46);
      c.strokeStyle = '#c8d2de'; c.lineWidth = 1; c.beginPath(); c.moveTo(96, 70); c.lineTo(1664, 70); c.stroke(); if (!on) return;
      c.setLineDash([4, 4]); c.beginPath(); c.moveTo(96, 45); c.lineTo(1664, 45); c.stroke(); c.setLineDash([]); c.font = '12px Lato, sans-serif'; c.fillStyle = SOFT; c.fillText('½', 80, 45);
      c.textAlign = 'center';
      for (let i = 0; i < N; i++) { const v = S0.avg(i), hh = 50 * v; c.fillStyle = col(v); c.fillRect(X(i) - 15, 70 - hh, 30, hh); c.strokeStyle = SOFT; c.lineWidth = 0.8; c.strokeRect(X(i) - 15, 70 - hh, 30, hh); c.fillStyle = INK; c.font = '12px Lato, sans-serif'; c.fillText(v.toFixed(2).replace(/^0/, ''), X(i), 70 - hh - 9); }
    };
    const st = { a: 0, b: 0, c: 0 }, keys = ['a', 'b', 'c'], last = [-1, -1, -1], sims = [null, null, null];
    const sweepsOf = (v) => (v <= 0 ? 0 : Math.max(1, Math.round(Math.pow(TOT, v))));
    api.watch(() => {
      let dirty = false;
      keys.forEach((k, r) => { const n = sweepsOf(st[k]); if (n === last[r]) return; last[r] = n; dirty = true; sims[r] = sims[r] || sim(KS[r], 31 + r); sims[r].goto(n); strip(r, sims[r], n > 0); });
      if (!dirty) return;
      let act = 0; keys.forEach((k, r) => { if (st[k] > 0) act = r; });
      counter(sims[act]); sw.textContent = last[act] > 0 ? `K = ${KS[act]}:  sweep ${last[act].toLocaleString('en-US')} of ${TOT.toLocaleString('en-US')}` : 'before the first sweep';
    });
    const run = (tl, k, at) => tl.fromTo(st, { [k]: 0 }, { [k]: 1, duration: 7, ease: 'none' }, at);
    return [
      (tl) => { title(tl, '#ilx-title'); fade(tl, '#ilx-nav', 0.3, 0.5); rise(tl, '#ilx-goal', 0.3, 10); tl.fromTo('#ilx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.6); slide(tl, '#ilx-p0', 0.6); tl.fromTo('#ilx-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9); tl.fromTo('#ilx-cap, #ilx-s0, #ilx-s1, #ilx-s2, #ilx-c1 .cdx-src', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
      (tl) => { swap(tl, '#ilx-p0', '#ilx-p1', 0); tl.to('#ilx-cap, #ilx-s0, #ilx-s1, #ilx-s2', { opacity: 1, duration: 0.5 }, 0.2); run(tl, 'a', 0.6); },
      (tl) => { swap(tl, '#ilx-p1', '#ilx-p2', 0); run(tl, 'b', 0.4); },
      (tl) => { swap(tl, '#ilx-p2', '#ilx-p3', 0); run(tl, 'c', 0.4); tl.to('#ilx-c1 .cdx-src', { opacity: 1, duration: 0.4 }, 7.5); },
      (tl) => { blur(tl, '#ilx-line', 0, 0.55); },
    ];
  };

  /* 48. The reported runs: the four photos, the sentence on K, the table on the small grids, then the two large grids */
  S.isingres = () => [
    (tl) => { title(tl, '#irx-title'); fade(tl, '#irx-nav', 0.3, 0.5); rise(tl, '#irx-goal', 0.3, 10); tl.fromTo('#irx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); slide(tl, '#irx-p0', 0.6); tl.fromTo('#irx-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9); tl.fromTo('#irx-im figure', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.6 }, 1.3); },
    (tl) => { swap(tl, '#irx-p0', '#irx-p1', 0); tl.fromTo('#irx-s', { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.5 }, 0.3); fade(tl, '#irx-c1 .cdx-src', 0.6, 0.4); },
    (tl) => { swap(tl, '#irx-p1', '#irx-p2', 0); tl.to('#irx-goal .cp-gl:nth-child(2)', { opacity: 1, duration: 0.5 }, 0.2); tl.fromTo('#irx-c2', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.3); tl.fromTo('#irx-r0, #irx-r1, #irx-r2, #irx-r3', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.5 }, 0.7); tl.fromTo('#irx-r4, #irx-r5, #irx-f', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
    (tl) => { swap(tl, '#irx-p2', '#irx-p3', 0); tl.to('#irx-r4, #irx-r5', { opacity: 1, duration: 0.45, stagger: 0.6 }, 0.3); tl.to('#irx-f', { opacity: 1, duration: 0.5 }, 1.6); fade(tl, '#irx-c2 .cdx-src', 1.9, 0.4); },
    (tl) => { blur(tl, '#irx-line', 0, 0.55); },
  ];

  /* 41. Recursion on Ada's moods, gradually: the two days; Tuesday's mood needs Monday's; the rule in words (the recursive condition first, then the two throws); then the same rule in our language */
  S.recursion = () => [
    (tl) => { title(tl, '#rcx-title'); fade(tl, '#rcx-nav', 0.3, 0.5); rise(tl, '#rcx-goal', 0.3, 10); tl.fromTo('#rcx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 1.2); slide(tl, '#rcx-p0', 0.6); tl.fromTo('#rcx-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9);
      tl.fromTo('#rcx-g .dy, #rcx-g .rl', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.3); tl.fromTo('#rcx-g .md', { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.4 }, 1.6);
      tl.fromTo('#rcx-g line.v', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.3 }, 2.4); tl.fromTo('#rcx-g .dk', { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.3 }, 2.6); },
    (tl) => { swap(tl, '#rcx-p0', '#rcx-p1', 0); tl.fromTo('#rcx-g line.h', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.3); tl.to('#rcx-m0, #rcx-m1', { borderColor: '#D9A800', backgroundColor: '#FFF6D1', duration: 0.4, stagger: 0.5 }, 0.5); tl.fromTo('#rcx-dep', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 }, 1.4); },
    (tl) => { swap(tl, '#rcx-p1', '#rcx-p2', 0); tl.fromTo('#rcx-c2', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2); tl.fromTo('#rcx-row0, #rcx-row1', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.45, stagger: 1.0 }, 0.5); },
    (tl) => { swap(tl, '#rcx-p2', '#rcx-p3', 0); tl.fromTo('#rcx-row2, #rcx-row3', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.45, stagger: 1.0 }, 0.3); tl.fromTo('#rcx-lg > div', { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 1.0 }, 0.5); },
    (tl) => { swap(tl, '#rcx-p3', '#rcx-p4', 0); tl.fromTo('.rcx-row code', { opacity: 0 }, { opacity: 1, duration: 0.4, stagger: 0.5 }, 0.3); tl.fromTo('#rcx-map', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 2.4); tl.fromTo('#rcx-res', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
    (tl) => { swap(tl, '#rcx-p4', '#rcx-p5', 0); tl.to('#rcx-res', { opacity: 1, duration: 0.5 }, 0.3); fade(tl, '#rcx-c2 .cdx-src', 0.6, 0.4); },
    (tl) => { blur(tl, '#rcx-line', 0, 0.55); },
  ];

  /* 41. The lineage of the two days, one box per fact: as a tree (each Monday box twice), then as a DAG (each once, two parents), then the counts for ten days */
  S.dag = () => {
    const show = (tl, sel, at) => tl.fromTo(sel, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.16 }, at);
    return [
      (tl) => { title(tl, '#dgx-title'); rise(tl, '#dgx-goal', 0.3, 10); tl.fromTo('#dgx-goal .cp-gl:nth-child(2)', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); tl.set('.dgx-wk', { opacity: 0 }, 0); slide(tl, '#dgx-p0', 0.6); tl.fromTo('#dgx-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.9);
        show(tl, '#dgt-root, #dgt-tb, #dgt-tr', 1.3); tl.fromTo('#dgt-e-root-tb, #dgt-e-root-tr', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.8);
        show(tl, '#dgt-b1, #dgt-r1', 2.4); tl.fromTo('#dgt-e-tb-b1, #dgt-e-tb-r1', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 2.6); show(tl, '#dgt-b2, #dgt-r2', 3.3); tl.fromTo('#dgt-e-tr-b2, #dgt-e-tr-r2', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 3.5); fade(tl, '#dgx-cap1', 4.1); },
      (tl) => { swap(tl, '#dgx-p0', '#dgx-p1', 0); tl.to('#dgx-goal .cp-gl:nth-child(2)', { opacity: 1, duration: 0.5 }, 0.2); tl.fromTo('#dgx-c2', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.3);
        show(tl, '#dgd-root, #dgd-tb, #dgd-tr', 0.7); tl.fromTo('#dgd-e-root-tb, #dgd-e-root-tr', { opacity: 0 }, { opacity: 1, duration: 0.4 }, 1.2); show(tl, '#dgd-b, #dgd-r', 1.8);
        tl.fromTo('#dgd-e-tb-b, #dgd-e-tb-r', { opacity: 0 }, { opacity: 1, duration: 0.45 }, 2.3); tl.fromTo('#dgd-e-tr-b, #dgd-e-tr-r', { opacity: 0 }, { opacity: 1, duration: 0.45 }, 3.0); tl.to('#dgd-e-tb-b, #dgd-e-tr-b', { stroke: '#D9A800', strokeWidth: 4.5, duration: 0.4 }, 3.7); tl.to('#dgd-e-tb-r, #dgd-e-tr-r', { stroke: '#1F6FB2', strokeWidth: 4.5, duration: 0.4 }, 3.7); fade(tl, '#dgx-cap2', 4.0); fade(tl, '#dgx-c2 .cdx-src', 4.0, 0.4); },
      (tl) => { swap(tl, '#dgx-p1', '#dgx-p2', 0); tl.to('.dgx-wk', { opacity: 1, duration: 0.5, stagger: 0.8 }, 0.4); },
      (tl) => { blur(tl, '#dgx-line', 0, 0.55); },
    ];
  };

  /* 2. Motivation: four cards, one per click */
  S.motivation = () => [
    (tl) => { title(tl, '#mtv-title'); tl.fromTo('#mtv-c0', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.5); tl.fromTo('#mtv-c1, #mtv-c2, #mtv-c3', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
    (tl) => { tl.fromTo('#mtv-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0); },
    (tl) => { tl.fromTo('#mtv-c2', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0); },
    (tl) => { tl.fromTo('#mtv-c3', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0); },
  ];

  /* 3. Objectives: the problem, then the three objectives, then the line */
  S.objectives = () => [
    (tl) => { title(tl, '#obj-title'); tl.fromTo('#obj-band', { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.5 }, 0.5); tl.fromTo('#obj-c0, #obj-c1, #obj-c2', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
    (tl) => { tl.fromTo('#obj-c0', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0); },
    (tl) => { tl.fromTo('#obj-c1', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0); },
    (tl) => { tl.fromTo('#obj-c2', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0); },
    (tl) => { blur(tl, '#obj-line', 0, 0.55); },
  ];

  /* 4. Outline of the talk: one step, the rows come in order */
  S.outline = () => [
    (tl) => { title(tl, '#olx-title'); tl.fromTo('.olx-r', { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.12 }, 0.5); },
  ];

  /* 47. Open-source work: StarfishDB, then RelML, then PQL */
  S.opensrc = () => [
    (tl) => { title(tl, '#osx-title'); slide(tl, '#osx-p0', 0.6); tl.fromTo('#osx-k0', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, 0.8); tl.fromTo('#osx-k1, #osx-k2', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
    (tl) => { swap(tl, '#osx-p0', '#osx-p1', 0); tl.to('#osx-k1', { opacity: 1, duration: 0.5 }, 0.3); tl.fromTo('#osx-k1', { y: 14 }, { y: 0, duration: 0.5 }, 0.3); },
    (tl) => { swap(tl, '#osx-p1', '#osx-p2', 0); tl.to('#osx-k2', { opacity: 1, duration: 0.5 }, 0.3); tl.fromTo('#osx-k2', { y: 14 }, { y: 0, duration: 0.5 }, 0.3); tl.fromTo('#osx-k2 .osx-big b', { scale: 0.8 }, { scale: 1, duration: 0.5, ease: 'back.out(2)' }, 0.9); },
    (tl) => { blur(tl, '#osx-line', 0, 0.55); },
  ];

  /* 48. Future directions, one per click */
  S.future = () => [
    (tl) => { title(tl, '#ftx-title'); slide(tl, '#ftx-p0', 0.6); tl.fromTo('#ftx-r0', { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.5 }, 0.8); tl.fromTo('#ftx-r1, #ftx-r2', { opacity: 0 }, { opacity: 0, duration: 0.01 }, 0); },
    (tl) => { swap(tl, '#ftx-p0', '#ftx-p1', 0); tl.to('#ftx-r1', { opacity: 1, duration: 0.5 }, 0.3); },
    (tl) => { swap(tl, '#ftx-p1', '#ftx-p2', 0); tl.to('#ftx-r2', { opacity: 1, duration: 0.5 }, 0.3); },
    (tl) => { tl.fromTo('#ftx-pub', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 }, 0); blur(tl, '#ftx-line', 0, 0.55); },
  ];

  /* A1. Why we can collapse: the proof. Static: everything is shown at once */
  S.apxproof = () => [
    (tl) => { title(tl, '#ap-title'); fade(tl, '#ap-tag', 0, 0.4); fade(tl, '#ap-proof', 0.3, 0.5); },
  ];

  /* A2. Plain against collapsed: one round of the plain sampler, one round of ours, what differs, the measured errors, the result */
  S.plain = () => {
    const flow = (tl, id, at) => { fade(tl, `${id} .xd-h`, at, 0.4); tl.fromTo(`${id} .pl-f > *`, { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.28 }, at + 0.2); };
    return [
      (tl) => { title(tl, '#pl-title'); fade(tl, '#pl-tag', 0, 0.4); rise(tl, '#pl-goal', 0.3, 10); slide(tl, '#pl-p0', 0.6); flow(tl, '#pl-r0', 0.9); },
      (tl) => { swap(tl, '#pl-p0', '#pl-p1', 0); flow(tl, '#pl-r1', 0.3); },
      (tl) => { swap(tl, '#pl-p1', '#pl-p2', 0); tl.fromTo('.pl-s u', { scale: 1 }, { scale: 1.25, duration: 0.3, yoyo: true, repeat: 1, transformOrigin: '50% 60%', display: 'inline-block' }, 0.3); rise(tl, '#pl-res', 0.7, 14); fade(tl, '#pl-n1', 1.0); },
      (tl) => { swap(tl, '#pl-p2', '#pl-p3', 0); fade(tl, '#pl-tab th', 0.3, 0.4); tl.fromTo('#pl-tab td', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.08 }, 0.5); },
      (tl) => { swap(tl, '#pl-p3', '#pl-p4', 0); lines(tl, '#pl-n2', 0.4); },
      (tl) => { swap(tl, '#pl-p4', '#pl-p5', 0); },
      (tl) => { blur(tl, '#pl-line', 0, 0.55); },
    ];
  };
  /* COINS END */

  /* 6. What our belief predicts: average every habit's tea chance, weighted by volume (4, 16, 64 pieces, then all): the centre */
  S.weights = ({ watch, section }) => {
    const q = (sel) => section.querySelector(sel);
    const view = window.makeSimplex3D(q('#wt-3d'), {
      w: 1020, h: 750, left: 40, top: 150, px: 520, cx: 380, cy: 589.9, unit: 0.17, n: 96,
      f: (t) => 24 * t[0] * t[1], fmax: 6, centre: [0.4, 0.4, 0.2], tiles: [2, 4, 8],
      tokens: [...section.querySelectorAll('.wt-k')],
      ticks: [...section.querySelectorAll('.wt3t')], axisTitle: q('#wt-at'),
      anchors: [                                                  // the 4 pieces: espresso, latte, middle, tea (column heights 2.5, 2.5, 2.5, 0.5)
        { th: [2 / 3, 1 / 6, 1 / 6], y: 2.5, up: 0.05, side: 'c', el: q('#wt-c0') },
        { th: [1 / 6, 2 / 3, 1 / 6], y: 2.5, up: 0.05, side: 'c', el: q('#wt-c1') },
        { th: [1 / 3, 1 / 3, 1 / 3], y: 2.5, up: 0.05, side: 'c', el: q('#wt-c2') },
        { th: [1 / 6, 1 / 6, 2 / 3], y: 0.5, up: 0.05, side: 'c', el: q('#wt-c3') },
        { th: [0.4, 0.4, 0.2], up: 0.47, side: 'l', el: q('#wt-cl') },
        { th: [0.22, 0.22, 0.56], up: 0.04, side: 'c', el: q('#wt-tl') },
      ],
      pins: [{ th: [0.5, 0.5, 0], lead: 0.3, side: 'r', el: q('#wt-pk') }],   // the peak, for comparison
      band: { w: [0, 0, -1], c: -0.1, from: [0.9, 0, 0.1], to: [0, 0.9, 0.1] },   // habits with tea above 0.1
    });
    const V = { pitch: 30, yaw: 220, dist: 5.0, tx: 0, ty: 0.28, tz: 0.15, g: 1, contour: 1, axis: 1, box: 1, cen: 0, p0: 0, band: 0, surf: 1, t2: 0, t4: 0, t8: 0 };
    watch(() => view.draw(V));
    (window.__3d = window.__3d || {})[section.id] = { V, view };                 // for checking camera angles
    const cam = (tl, to, at, d = 1.8) => tl.to(V, { ...to, duration: d, ease: 'power2.inOut' }, at);
    const cv = (i) => `#wt-conv > span:nth-of-type(${i}), #wt-conv > i:nth-of-type(${i - 1})`;
    return [
      (tl) => {                                                  // the question: the chance of a tea, when theta is unknown
        title(tl, '#wt-title');
        fade(tl, '#wt-3d', 0.2, 0.6);
        fade(tl, '.wt-k, .wt3t, #wt-at', 0.5);
        cam(tl, { yaw: 204 }, 0.2, 2.4);
        slide(tl, '#wt-p0', 1.0);
        rise(tl, '#wt-fx', 1.4, 14);
        row(tl, '#wt-f1', 1.6);
      },
      (tl) => {                                                  // 4 pieces: each column's volume is its chance; weighted tea = 0.25
        swap(tl, '#wt-p0', '#wt-p1', 0);
        tl.to(V, { contour: 0, duration: 0.3 }, 0.2);
        tl.to(V, { t2: 1, duration: 0.9 }, 0.4);
        tl.to(V, { surf: 0, duration: 0.9 }, 0.5);
        cam(tl, { yaw: 210, pitch: 40 }, 0.3, 1.8);
        fade(tl, '.wt-pc', 1.3);
        tl.fromTo('#wt-p1 tr', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.25, immediateRender: false }, 0.5);
        fade(tl, '#wt-p1 .wf.wm', 1.8);
        fade(tl, '#wt-p1 .wf:not(.wm)', 2.4);
      },
      (tl) => {                                                  // finer, click 1: 16 pieces, 0.214
        swap(tl, '#wt-p1', '#wt-p2', 0);
        out(tl, '.wt-pc', 0, 0.3);
        fade(tl, cv(1), 0.4);
        tl.to(V, { t2: 0, duration: 0.6 }, 0.5);
        tl.to(V, { t4: 1, duration: 0.6 }, 0.5);
        fade(tl, cv(2), 0.9);
      },
      (tl) => {                                                  // finer, click 2: 64 pieces, 0.203
        tl.to(V, { t4: 0, duration: 0.6 }, 0);
        tl.to(V, { t8: 1, duration: 0.6 }, 0);
        fade(tl, cv(3), 0.4);
      },
      (tl) => {                                                  // finer, click 3: every habit, the surface itself, 0.200
        tl.to(V, { t8: 0, duration: 0.8 }, 0);
        tl.to(V, { surf: 1, duration: 0.8 }, 0);
        tl.to(V, { contour: 1, duration: 0.5 }, 0.6);
        fade(tl, cv(4), 0.4);
        fade(tl, '#wt-p2b', 0.5);
        row(tl, '#wt-f2', 0.8);
      },
      (tl) => {                                                  // the same for every drink: the centre (0.4, 0.4, 0.2)
        swap(tl, '#wt-p2', '#wt-p3', 0);
        tl.to(V, { cen: 1, duration: 0.6 }, 0.4);
        fade(tl, '#wt-cl', 0.8);
        cam(tl, { yaw: 222 }, 0.2, 2.4);
        row(tl, '#wt-f3', 1.2);
      },
      (tl) => {                                                  // the mean is not the peak
        swap(tl, '#wt-p3', '#wt-pm', 0);
        tl.to(V, { p0: 1, duration: 0.4 }, 0.4);
        fade(tl, '#wt-pk', 0.7);
      },
      (tl) => {                                                  // why: the height ignores tea, yet 66% of the volume has tea above 0.1
        swap(tl, '#wt-pm', '#wt-pw', 0);
        tl.to(V, { contour: 0, duration: 0.3 }, 0.2);
        tl.to(V, { band: 1, duration: 0.8 }, 0.5);
        fade(tl, '#wt-tl', 1.1);
      },
      (tl) => {                                                  // Bob
        swap(tl, '#wt-pw', '#wt-p4', 0);
        out(tl, '#wt-tl', 0);
        tl.to(V, { band: 0, contour: 1, duration: 0.5 }, 0);
        row(tl, '#wt-f4', 0.5);
      },
      (tl) => { blur(tl, '#wt-line', 0, 0.55); },
    ];
  };

  /* 6. Seeing orders is counting: each latte adds a block, and every candidate habit moves toward latte */
  S.conjugacy = () => {
    const mean = (tl, key, at) => tl.to('#cj-m', { attr: { cx: (i, el) => el.dataset['x' + key], cy: (i, el) => el.dataset['y' + key] }, duration: 1.4, ease: 'power3.inOut' }, at);
    const vswap = (tl, a, b, at) => { out(tl, `.cj-v${a}`, at, 0.25); fade(tl, `.cj-v${b}`, at + 0.25, 0.35); };
    const dswap = (tl, a, b, at) => { out(tl, `#cj-d${a}`, at, 0.25); fade(tl, `#cj-d${b}`, at + 0.25, 0.35); };
    const flip = (tl, at, toLatte) => {
      tl.to('#cj-card', { scaleX: 0, duration: 0.16, ease: 'power2.in' }, at);
      tl.set('#cj-cq', { opacity: toLatte ? 0 : 1 }, at + 0.16);
      tl.set('#cj-ct', { opacity: toLatte ? 1 : 0 }, at + 0.16);
      tl.to('#cj-card', { scaleX: 1, duration: 0.16, ease: 'power2.out' }, at + 0.16);
    };
    return [
      (tl) => {                                                  // the counts alpha, and the cloud they define
        title(tl, '#cj-title');
        drop(tl, '#cj-blocks .blk:not(.x)', 0.3, { stagger: 0.07 }, -50);
        fade(tl, '#cj-blocks .chip', 0.8);
        fade(tl, '.cj-v0', 1.0);
        draw(tl, '#cj-tri', 0.4, 1.0);
        pop(tl, '.cj-k', 1.0, { stagger: 0.1 });
        dots(tl, '#cj-c circle', 1.1, 1.0);
        spot(tl, '#cj-m', 2.1);
        fade(tl, '#cj-d0', 2.2);
        fade(tl, '#cj-cl', 0.6);
        drop(tl, '#cj-card', 0.7);
        slide(tl, '#cj-p0', 1.6);
      },
      (tl) => {                                                  // one latte
        swap(tl, '#cj-p0', '#cj-p1', 0);
        flip(tl, 0.2, true);
        fly(tl, '#cj-f1', 0.7);
        out(tl, '#cj-f1', 1.45, 0.15);
        drop(tl, '#cj-x1', 1.45, { duration: 0.4 }, -40);
        vswap(tl, 0, 1, 1.6);
        morph(tl, '#cj-c circle', '2', 1.6, 1.4);
        mean(tl, '2', 1.6);
        dswap(tl, 0, 1, 1.8);
        rise(tl, '#cj-fx', 2.4, 14);
        row(tl, '#cj-f1x', 2.6);
      },
      (tl) => {                                                  // two more lattes: Dir(2, 5, 1)
        swap(tl, '#cj-p1', '#cj-p2', 0);
        tl.fromTo('#cj-card', { scale: 1 }, { scale: 1.08, duration: 0.15, yoyo: true, repeat: 3, immediateRender: false }, 0.2);
        fly(tl, '#cj-f2', 0.4);
        fly(tl, '#cj-f3', 0.8);
        out(tl, '#cj-f2', 1.15, 0.15); drop(tl, '#cj-x2', 1.15, { duration: 0.4 }, -40);
        out(tl, '#cj-f3', 1.55, 0.15); drop(tl, '#cj-x3', 1.55, { duration: 0.4 }, -40);
        vswap(tl, 1, 2, 1.8);
        morph(tl, '#cj-c circle', '3', 1.8, 1.5);
        mean(tl, '3', 1.8);
        dswap(tl, 1, 2, 2.0);
        row(tl, '#cj-f2x', 2.8);
      },
      (tl) => {                                                  // but we never see the order: undo, and hear Monday's statement
        swap(tl, '#cj-p2', '#cj-p3', 0);
        tl.to('#cj-x1, #cj-x2, #cj-x3', { y: -40, opacity: 0, duration: 0.45, stagger: 0.08, ease: 'power2.in' }, 0.3);
        vswap(tl, 2, 0, 0.6);
        morph(tl, '#cj-c circle', '1', 0.6, 1.3);
        mean(tl, '1', 0.6);
        dswap(tl, 2, 0, 0.8);
        flip(tl, 1.0, false);
        pop(tl, '#cj-bub', 1.6);
      },
      (tl) => { blur(tl, '#cj-line', 0, 0.55); },
    ];
  };

  /* 7. Monday's statement, in possible worlds */
  S.pworlds = () => {
    const others = ['00', '02', '10', '11', '12', '20', '21', '22'].map((c) => `#pw-c${c} .p`).join(', ');
    const yes = ['01', '02', '10', '12', '20', '21'].map((c) => `#pw-c${c} .ring`).join(', ');
    return [
      (tl) => {
        title(tl, '#pw-title');
        slide(tl, '#pw-who-a, #pw-rh0, #pw-rh1, #pw-rh2', 0.4, -20, { stagger: 0.08, duration: 0.5 });
        rise(tl, '#pw-who-b, #pw-ch0, #pw-ch1, #pw-ch2', 0.7, -20, { stagger: 0.08, duration: 0.5 });
        slide(tl, '#pw-p0', 1.0);
      },
      (tl) => {                                                  // nine worlds
        swap(tl, '#pw-p0', '#pw-p1', 0);
        pop(tl, '#pw-grid .cell', 0.15, { stagger: 0.07 });
        rise(tl, '#pw-fx', 0.7, 14);
        row(tl, '#pw-f1', 0.9);
      },
      (tl) => {                                                  // one world: average over the clouds
        swap(tl, '#pw-p1', '#pw-p2', 0);
        tl.to('#pw-c01 .ring', { opacity: 1, duration: 0.3 }, 0.2);
        tl.to('#pw-rh0 .n, #pw-ch1 .n', { color: '#B07D0A', scale: 1.15, duration: 0.3 }, 0.2);
        pop(tl, '#pw-c01 .p', 0.8);
        row(tl, '#pw-f2', 1.1);
      },
      (tl) => {                                                  // every world
        swap(tl, '#pw-p2', '#pw-p3', 0);
        tl.to('#pw-c01 .ring', { opacity: 0, duration: 0.3 }, 0);
        tl.to('#pw-rh0 .n, #pw-ch1 .n', { color: '#00274C', scale: 1, duration: 0.3 }, 0);
        tl.fromTo(others, { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.09 }, 0.15);
        fade(tl, '#pw-sum1', 1.0);
      },
      (tl) => {                                                  // the statement: true in six worlds, false in three
        pop(tl, '#pw-bub', 0);
        swap(tl, '#pw-p3', '#pw-p4', 0.3);
        out(tl, '#pw-sum1', 0.3, 0.2);
        tl.to('#pw-c00, #pw-c11, #pw-c22', { backgroundColor: '#F8E1DD', borderColor: '#E3A79F', duration: 0.4 }, 0.8);
        tl.to(yes, { opacity: 1, duration: 0.3, stagger: 0.08 }, 1.2);
        row(tl, '#pw-f3', 1.8);
      },
      (tl) => {                                                  // its probability: the six weights fly down and add up
        swap(tl, '#pw-p4', '#pw-p5', 0);
        fade(tl, '#pw-sl', 0.2);
        fly(tl, '.pw-n', 0.3, { stagger: 0.2, duration: 0.85 });
        fade(tl, '.pw-plus', 1.3, 0.3);
        pop(tl, '#pw-tot', 1.8);
        row(tl, '#pw-f4', 2.1);
      },
      (tl) => { blur(tl, '#pw-line', 0, 0.55); },
    ];
  };

  /* 8. Conditioning on Monday: likelihood 0 or 1 (cross out), then rescale by the evidence 0.68 */
  S.condition = ({ bind }) => {
    const cells = [['01', 0.20], ['02', 0.16], ['10', 0.04], ['12', 0.16], ['20', 0.02], ['21', 0.10]];
    const px = cells.map(([c, v]) => [bind(`#cd-c${c} .p`, { v }), v]);
    const meter = bind('#cd-mv', { v: 1 });
    return [
      (tl) => {
        title(tl, '#cd-title');
        blur(tl, '#cd-bayes', 0.3, 0.5);
        slide(tl, '#cd-p0', 0.7);
        fade(tl, '#cd-meter > :not(#cd-mn)', 0.9);
      },
      (tl) => {                                                  // cross out: only 0.68 of the weight is left
        swap(tl, '#cd-p0', '#cd-p1', 0);
        tl.fromTo('#cd-x .xl', { strokeDasharray: 170, strokeDashoffset: 170 }, { strokeDashoffset: 0, duration: 0.3, ease: 'power2.out', stagger: 0.12 }, 0.4);
        tl.to('#cd-c00, #cd-c11, #cd-c22', { opacity: 0.4, duration: 0.4 }, 1.0);
        tl.to('#cd-mf', { scaleX: 0.68, duration: 0.9, ease: 'power2.inOut' }, 1.1);
        tl.to(meter, { v: 0.68, duration: 0.9, ease: 'power2.inOut' }, 1.1);
        rise(tl, '#cd-fx', 0.9, 14);
        row(tl, '#cd-f1', 1.3);
      },
      (tl) => {                                                  // rescale: divide by 0.68
        swap(tl, '#cd-p1', '#cd-p2', 0);
        fade(tl, '#cd-mn', 0.2);
        px.forEach(([p, v]) => tl.to(p, { v: v / 0.68, duration: 1.0, ease: 'power2.out' }, 0.5));
        tl.fromTo('#cd-grid .cell.yes .p', { scale: 1 }, { scale: 1.14, duration: 0.25, yoyo: true, repeat: 1, ease: 'sine.inOut', immediateRender: false }, 0.5);
        tl.to('#cd-mf', { scaleX: 1, duration: 1.0, ease: 'power2.out' }, 0.5);
        tl.to(meter, { v: 1, duration: 1.0, ease: 'power2.out' }, 0.5);
        row(tl, '#cd-f2', 1.4);
      },
      (tl) => {                                                  // read off Monday's orders
        swap(tl, '#cd-p2', '#cd-p3', 0);
        fade(tl, '#cd-rt .tl', 0.2);
        rise(tl, '#cd-rt .t', 0.3, 12, { stagger: 0.15 });
        fade(tl, '#cd-ct .tl', 0.9);
        rise(tl, '#cd-ct .t', 1.0, 12, { stagger: 0.15 });
        row(tl, '#cd-f3', 1.6);
      },
      (tl) => { blur(tl, '#cd-line', 0, 0.55); },
    ];
  };

  /* 10. Our belief after Monday: Bayes' rule on the surface, point by point (new height = old height x likelihood / 0.68) */
  S.posterior = ({ watch, section }) => {
    const prior = (t) => 24 * t[0] * t[1];
    const lik = (t) => 1 - (0.1 * t[0] + 0.5 * t[1] + 0.4 * t[2]);      // Bob averaged over our belief: his centre
    const view = window.makeSimplex3D(section.querySelector('#po-3d'), {
      w: 1020, h: 750, left: 40, top: 150, px: 520, cx: 380, cy: 589.9, unit: 0.17, n: 96,
      f: prior, f2: (t) => (prior(t) * lik(t)) / 0.68, lik, fmax: 6.3,
      centre: [0.4, 0.4, 0.2], centre2: [43 / 102, 13 / 34, 10 / 51],
      tokens: [...section.querySelectorAll('.po-k')],
      ticks: [...section.querySelectorAll('.po3t')], axisTitle: section.querySelector('#po-at'),
      anchors: [{ th: [43 / 102, 13 / 34, 10 / 51], up: 0.42, side: 'l', el: section.querySelector('#po-cl') }],
      pins: [
        { th: [0.6, 0.2, 0.2], lead: 0.3, side: 'r', el: section.querySelector('#po-l0') },
        { th: [0.4, 0.4, 0.2], lead: 0.46, side: 'c', el: section.querySelector('#po-l1') },
        { th: [0.2, 0.6, 0.2], lead: 0.3, side: 'l', el: section.querySelector('#po-l2') },
      ],
    });
    const V = { pitch: 30, yaw: 222, dist: 5.0, tx: 0, ty: 0.28, tz: 0.15, g: 1, contour: 1, axis: 1, lik: 0, post: 0, p0: 0, p1: 0, p2: 0, cen: 0, cmove: 0, ghost: 0 };
    watch(() => view.draw(V));
    (window.__3d = window.__3d || {})[section.id] = { V, view };                 // for checking camera angles
    const cam = (tl, to, at, d = 1.8) => tl.to(V, { ...to, duration: d, ease: 'power2.inOut' }, at);
    const relabel = (tl, sel, at) => {
      tl.to(`${sel} .a`, { opacity: 0, duration: 0.2 }, at);
      tl.set(`${sel} .a`, { display: 'none' }, at + 0.2);
      tl.set(`${sel} .b`, { display: 'inline' }, at + 0.2);
      tl.fromTo(`${sel} .b`, { opacity: 0 }, { opacity: 1, duration: 0.35, immediateRender: false }, at + 0.2);
    };
    return [
      (tl) => {                                                  // the prior surface, and Monday's statement
        title(tl, '#po-title');
        fade(tl, '#po-3d', 0.2, 0.6);
        fade(tl, '.po-k, .po3t, #po-at', 0.5);
        pop(tl, '#po-bub', 1.0);
        cam(tl, { yaw: 208 }, 0.2, 2.6);
        slide(tl, '#po-p0', 1.3);
      },
      (tl) => {                                                  // the likelihood of each candidate: warm where 'different' is likely
        swap(tl, '#po-p0', '#po-p1', 0);
        tl.to(V, { contour: 0, lik: 1, duration: 0.9 }, 0.3);
        [0, 1, 2].forEach((i) => { tl.to(V, { ['p' + i]: 1, duration: 0.35 }, 1.0 + 0.4 * i); rise(tl, `#po-l${i}`, 1.1 + 0.4 * i, 8, { duration: 0.35 }); });
        rise(tl, '#po-fx', 0.8, 14);
        row(tl, '#po-f1', 1.0);
        row(tl, '#po-f1b', 1.6);
      },
      (tl) => {                                                  // three candidates by hand: new = old x likelihood / 0.68
        swap(tl, '#po-p1', '#po-p2', 0);
        [0, 1, 2].forEach((i) => relabel(tl, `#po-l${i}`, 0.3 + 0.3 * i));
        tl.fromTo('#po-p2 tr', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.25, immediateRender: false }, 0.4);
        row(tl, '#po-f2', 1.4);
      },
      (tl) => {                                                  // every point at once: the surface becomes the posterior
        swap(tl, '#po-p2', '#po-p3', 0);
        tl.to(V, { post: 1, duration: 2.8, ease: 'power2.inOut' }, 0.4);
        cam(tl, { yaw: 214 }, 0.3, 3.2);
        tl.to(V, { lik: 0, contour: 1, duration: 0.8 }, 3.0);
        relabel(tl, '#po-at', 2.6);
      },
      (tl) => {                                                  // the centre moves: espresso 0.40 to 0.42
        swap(tl, '#po-p3', '#po-p4', 0);
        tl.to(V, { p0: 0, p1: 0, p2: 0, duration: 0.3 }, 0.1);
        out(tl, '#po-l0, #po-l1, #po-l2', 0.1, 0.3);
        tl.to(V, { cen: 1, ghost: 1, duration: 0.5 }, 0.5);
        tl.to(V, { cmove: 1, duration: 1.4, ease: 'power2.inOut' }, 1.1);
        fade(tl, '#po-cl', 2.4);
        row(tl, '#po-f3', 2.6);
      },
      (tl) => {                                                  // the same surface, from the worlds of slide 9
        swap(tl, '#po-p4', '#po-p5', 0);
        tl.fromTo('#po-p5 tr', { opacity: 0 }, { opacity: 1, duration: 0.3, stagger: 0.3, immediateRender: false }, 0.4);
        row(tl, '#po-f4', 1.6);
        row(tl, '#po-f5', 2.1);
      },
      (tl) => { blur(tl, '#po-line', 0, 0.55); },
    ];
  };
})();
