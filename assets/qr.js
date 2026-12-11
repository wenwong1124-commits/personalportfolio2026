// Minimal QR encoder (byte mode, EC level L, versions 1-10, mask 0).
// window.makeQRSvg(text, {dark, light, quiet}) -> SVG string.
(function () {
  var EXP = [], LOG = [];
  (function () { var x = 1; for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; } })();
  function mul(a, b) { return (a && b) ? EXP[(LOG[a] + LOG[b]) % 255] : 0; }
  function genPoly(d) {
    var p = [1];
    for (var i = 0; i < d; i++) {
      var np = new Array(p.length + 1).fill(0);
      for (var j = 0; j < p.length; j++) { np[j] ^= p[j]; np[j + 1] ^= mul(p[j], EXP[i]); }
      p = np;
    }
    return p;
  }
  function ecc(data, d) {
    var gen = genPoly(d), res = new Array(d).fill(0);
    for (var i = 0; i < data.length; i++) {
      var f = data[i] ^ res[0];
      res.shift(); res.push(0);
      if (f) for (var k = 0; k < d; k++) res[k] ^= mul(gen[k + 1], f);
    }
    return res;
  }

  // version: [total codewords, ec codewords per block, blocks]  (level L)
  var CAP = { 1: [26, 7, 1], 2: [44, 10, 1], 3: [70, 15, 1], 4: [100, 20, 1], 5: [134, 26, 1],
              6: [172, 18, 2], 7: [196, 20, 2], 8: [242, 24, 2], 9: [292, 30, 2], 10: [346, 18, 4] };
  var ALIGN = { 1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34],
                7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50] };
  var VER = { 7: 0x07C94, 8: 0x085BC, 9: 0x09A99, 10: 0x0A4D3 };

  function bitLen(n) { var c = 0; while (n) { c++; n >>>= 1; } return c; }

  function matrix(text) {
    var bytes = new TextEncoder().encode(text);
    var v = 0, dataCw = 0;
    for (var k = 1; k <= 10; k++) {
      var c = CAP[k], total = c[0] - c[1] * c[2];
      var need = bytes.length + (k < 10 ? 2 : 3);
      if (total >= need) { v = k; dataCw = total; break; }
    }
    if (!v) throw new Error('QR payload too long');
    var lenBits = v < 10 ? 8 : 16;

    var bits = [];
    function push(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); }
    push(4, 4); push(bytes.length, lenBits);
    for (var i = 0; i < bytes.length; i++) push(bytes[i], 8);
    var rem = dataCw * 8 - bits.length;
    push(0, Math.min(4, rem));
    while (bits.length % 8) bits.push(0);
    var cw = [];
    for (var b = 0; b < bits.length; b += 8) {
      var byte = 0; for (var j = 0; j < 8; j++) byte = (byte << 1) | bits[b + j];
      cw.push(byte);
    }
    var pads = [0xEC, 0x11], pi = 0;
    while (cw.length < dataCw) cw.push(pads[pi++ % 2]);

    // split into blocks
    var nb = CAP[v][2], ecLen = CAP[v][1];
    var shortLen = Math.floor(dataCw / nb), nShort = nb - (dataCw % nb);
    var blocks = [], ecs = [], pos = 0;
    for (var i2 = 0; i2 < nb; i2++) {
      var len = shortLen + (i2 < nShort ? 0 : 1);
      var blk = cw.slice(pos, pos + len); pos += len;
      blocks.push(blk); ecs.push(ecc(blk, ecLen));
    }
    var out = [];
    for (var c2 = 0; c2 < shortLen + 1; c2++)
      for (var i3 = 0; i3 < nb; i3++) if (c2 < blocks[i3].length) out.push(blocks[i3][c2]);
    for (var c3 = 0; c3 < ecLen; c3++)
      for (var i4 = 0; i4 < nb; i4++) out.push(ecs[i4][c3]);

    var final = [];
    for (var i5 = 0; i5 < out.length; i5++) for (var j5 = 7; j5 >= 0; j5--) final.push((out[i5] >> j5) & 1);

    // ---- module placement
    var size = 4 * v + 17;
    var m = [], fn = [];
    for (var r = 0; r < size; r++) { m.push(new Array(size).fill(0)); fn.push(new Array(size).fill(false)); }
    function set(r, c, val) { if (r < 0 || c < 0 || r >= size || c >= size) return; m[r][c] = val; fn[r][c] = true; }

    function finder(r0, c0) {
      for (var r = -1; r <= 7; r++) for (var c = -1; c <= 7; c++) {
        var ring = (r >= 0 && r <= 6 && (c === 0 || c === 6)) || (c >= 0 && c <= 6 && (r === 0 || r === 6));
        var core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        set(r0 + r, c0 + c, (ring || core) ? 1 : 0);
      }
    }
    finder(0, 0); finder(0, size - 7); finder(size - 7, 0);

    for (var i6 = 8; i6 < size - 8; i6++) { var t = i6 % 2 === 0 ? 1 : 0; set(6, i6, t); set(i6, 6, t); }

    var ac = ALIGN[v], last = ac[ac.length - 1];
    for (var a1 = 0; a1 < ac.length; a1++) for (var a2 = 0; a2 < ac.length; a2++) {
      var ar = ac[a1], acc = ac[a2];
      if ((ar === 6 && acc === 6) || (ar === 6 && acc === last) || (ar === last && acc === 6)) continue;
      for (var dr = -2; dr <= 2; dr++) for (var dc = -2; dc <= 2; dc++) {
        var on = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
        set(ar + dr, acc + dc, on ? 1 : 0);
      }
    }

    set(size - 8, 8, 1); // dark module
    for (var f1 = 0; f1 <= 8; f1++) { set(8, f1, 0); set(f1, 8, 0); }
    for (var f2 = 0; f2 < 8; f2++) { set(size - 1 - f2, 8, 0); set(8, size - 1 - f2, 0); }

    if (v >= 7) {
      var vb = VER[v];
      for (var i7 = 0; i7 < 18; i7++) {
        var bit = (vb >> i7) & 1, aa = Math.floor(i7 / 3), bb = i7 % 3;
        set(size - 11 + bb, aa, bit);
        set(aa, size - 11 + bb, bit);
      }
    }

    var mask = function (r, c) { return (r + c) % 2 === 0; };
    var idx = 0, up = true;
    for (var col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var i8 = 0; i8 < size; i8++) {
        var row = up ? size - 1 - i8 : i8;
        for (var k8 = 0; k8 < 2; k8++) {
          var cc = col - k8;
          if (fn[row][cc]) continue;
          var bit2 = idx < final.length ? final[idx++] : 0;
          if (mask(row, cc)) bit2 ^= 1;
          m[row][cc] = bit2;
        }
      }
      up = !up;
    }

    // format info (L = 01, mask 0)
    var fmt = (1 << 3) | 0, d2 = fmt << 10;
    while (bitLen(d2) >= 11) d2 ^= 0x537 << (bitLen(d2) - 11);
    var fbits = ((fmt << 10) | d2) ^ 0x5412;
    for (var i9 = 0; i9 < 15; i9++) {
      var bv = (fbits >> i9) & 1;
      if (i9 < 6) set(8, i9, bv);
      else if (i9 < 8) set(8, i9 + 1, bv);
      else if (i9 === 8) set(7, 8, bv);
      else set(14 - i9, 8, bv);
      if (i9 < 8) set(size - 1 - i9, 8, bv);
      else set(8, size - 15 + i9, bv);
    }
    return m;
  }

  window.makeQRSvg = function (text, opts) {
    opts = opts || {};
    var dark = opts.dark || '#17181A', light = opts.light || 'transparent', q = opts.quiet == null ? 3 : opts.quiet;
    var m = matrix(text), n = m.length, dim = n + q * 2, path = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++)
      if (m[r][c]) path += 'M' + (c + q) + ' ' + (r + q) + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + dim + ' ' + dim +
      '" shape-rendering="crispEdges" width="100%" height="100%" role="img" aria-label="QR code with Wendy Wong\'s contact card">' +
      '<rect width="' + dim + '" height="' + dim + '" fill="' + light + '"></rect>' +
      '<path d="' + path + '" fill="' + dark + '"></path></svg>';
  };
})();
