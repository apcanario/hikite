// ag-psd 34.4.2 (MIT), its reader only, with base64-js 1.5.1 (MIT) and fflate 0.8.4 (MIT). Made by build.mjs; not changed by hand. README.md.
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/base64-js/index.js
var require_base64_js = __commonJS({
  "node_modules/base64-js/index.js"(exports) {
    "use strict";
    exports.byteLength = byteLength;
    exports.toByteArray = toByteArray3;
    exports.fromByteArray = fromByteArray2;
    var lookup = [];
    var revLookup = [];
    var Arr = typeof Uint8Array !== "undefined" ? Uint8Array : Array;
    var code = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    for (i2 = 0, len = code.length; i2 < len; ++i2) {
      lookup[i2] = code[i2];
      revLookup[code.charCodeAt(i2)] = i2;
    }
    var i2;
    var len;
    revLookup["-".charCodeAt(0)] = 62;
    revLookup["_".charCodeAt(0)] = 63;
    function getLens(b64) {
      var len2 = b64.length;
      if (len2 % 4 > 0) {
        throw new Error("Invalid string. Length must be a multiple of 4");
      }
      var validLen = b64.indexOf("=");
      if (validLen === -1) validLen = len2;
      var placeHoldersLen = validLen === len2 ? 0 : 4 - validLen % 4;
      return [validLen, placeHoldersLen];
    }
    function byteLength(b64) {
      var lens = getLens(b64);
      var validLen = lens[0];
      var placeHoldersLen = lens[1];
      return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
    }
    function _byteLength(b64, validLen, placeHoldersLen) {
      return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
    }
    function toByteArray3(b64) {
      var tmp;
      var lens = getLens(b64);
      var validLen = lens[0];
      var placeHoldersLen = lens[1];
      var arr = new Arr(_byteLength(b64, validLen, placeHoldersLen));
      var curByte = 0;
      var len2 = placeHoldersLen > 0 ? validLen - 4 : validLen;
      var i3;
      for (i3 = 0; i3 < len2; i3 += 4) {
        tmp = revLookup[b64.charCodeAt(i3)] << 18 | revLookup[b64.charCodeAt(i3 + 1)] << 12 | revLookup[b64.charCodeAt(i3 + 2)] << 6 | revLookup[b64.charCodeAt(i3 + 3)];
        arr[curByte++] = tmp >> 16 & 255;
        arr[curByte++] = tmp >> 8 & 255;
        arr[curByte++] = tmp & 255;
      }
      if (placeHoldersLen === 2) {
        tmp = revLookup[b64.charCodeAt(i3)] << 2 | revLookup[b64.charCodeAt(i3 + 1)] >> 4;
        arr[curByte++] = tmp & 255;
      }
      if (placeHoldersLen === 1) {
        tmp = revLookup[b64.charCodeAt(i3)] << 10 | revLookup[b64.charCodeAt(i3 + 1)] << 4 | revLookup[b64.charCodeAt(i3 + 2)] >> 2;
        arr[curByte++] = tmp >> 8 & 255;
        arr[curByte++] = tmp & 255;
      }
      return arr;
    }
    function tripletToBase64(num) {
      return lookup[num >> 18 & 63] + lookup[num >> 12 & 63] + lookup[num >> 6 & 63] + lookup[num & 63];
    }
    function encodeChunk(uint8, start, end) {
      var tmp;
      var output = [];
      for (var i3 = start; i3 < end; i3 += 3) {
        tmp = (uint8[i3] << 16 & 16711680) + (uint8[i3 + 1] << 8 & 65280) + (uint8[i3 + 2] & 255);
        output.push(tripletToBase64(tmp));
      }
      return output.join("");
    }
    function fromByteArray2(uint8) {
      var tmp;
      var len2 = uint8.length;
      var extraBytes = len2 % 3;
      var parts = [];
      var maxChunkLength = 16383;
      for (var i3 = 0, len22 = len2 - extraBytes; i3 < len22; i3 += maxChunkLength) {
        parts.push(encodeChunk(uint8, i3, i3 + maxChunkLength > len22 ? len22 : i3 + maxChunkLength));
      }
      if (extraBytes === 1) {
        tmp = uint8[len2 - 1];
        parts.push(
          lookup[tmp >> 2] + lookup[tmp << 4 & 63] + "=="
        );
      } else if (extraBytes === 2) {
        tmp = (uint8[len2 - 2] << 8) + uint8[len2 - 1];
        parts.push(
          lookup[tmp >> 10] + lookup[tmp >> 4 & 63] + lookup[tmp << 2 & 63] + "="
        );
      }
      return parts.join("");
    }
  }
});

// node_modules/fflate/esm/browser.js
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]);
var fdeb = new u8([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]);
var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var freb = function(eb, start) {
  var b = new u16(31);
  for (var i2 = 0; i2 < 31; ++i2) {
    b[i2] = start += 1 << eb[i2 - 1];
  }
  var r = new i32(b[30]);
  for (var i2 = 1; i2 < 30; ++i2) {
    for (var j = b[i2]; j < b[i2 + 1]; ++j) {
      r[j] = j - b[i2] << 5 | i2;
    }
  }
  return { b, r };
};
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
var fd = _b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (i = 0; i < 32768; ++i) {
  x = (i & 43690) >> 1 | (i & 21845) << 1;
  x = (x & 52428) >> 2 | (x & 13107) << 2;
  x = (x & 61680) >> 4 | (x & 3855) << 4;
  rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var x;
var i;
var hMap = (function(cd, mb, r) {
  var s = cd.length;
  var i2 = 0;
  var l = new u16(mb);
  for (; i2 < s; ++i2) {
    if (cd[i2])
      ++l[cd[i2] - 1];
  }
  var le = new u16(mb);
  for (i2 = 1; i2 < mb; ++i2) {
    le[i2] = le[i2 - 1] + l[i2 - 1] << 1;
  }
  var co;
  if (r) {
    co = new u16(1 << mb);
    var rvb = 15 - mb;
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        var sv = i2 << 4 | cd[i2];
        var r_1 = mb - cd[i2];
        var v = le[cd[i2] - 1]++ << r_1;
        for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
          co[rev[v] >> rvb] = sv;
        }
      }
    }
  } else {
    co = new u16(s);
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        co[i2] = rev[le[cd[i2] - 1]++] >> 15 - cd[i2];
      }
    }
  }
  return co;
});
var flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i;
var fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i;
var flrm = /* @__PURE__ */ hMap(flt, 9, 1);
var fdrm = /* @__PURE__ */ hMap(fdt, 5, 1);
var max = function(a) {
  var m = a[0];
  for (var i2 = 1; i2 < a.length; ++i2) {
    if (a[i2] > m)
      m = a[i2];
  }
  return m;
};
var bits = function(d, p, m) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8) >> (p & 7) & m;
};
var bits16 = function(d, p) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);
};
var shft = function(p) {
  return (p + 7) / 8 | 0;
};
var slc = function(v, s, e) {
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  return new u8(v.subarray(s, e));
};
var ec = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "invalid extra field",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data",
  // determined by unknown compression method
  "comment too long"
];
var err = function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  e.code = ind;
  if (Error.captureStackTrace)
    Error.captureStackTrace(e, err);
  if (!nt)
    throw e;
  return e;
};
var inflt = function(dat, st, buf, dict) {
  var sl = dat.length, dl = dict ? dict.length : 0, tbts = sl * 8;
  var noBuf = !buf, fst = st.i;
  var resize = noBuf || fst != 2;
  var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
  if (!sl || final && !lm)
    return noBuf ? new u8(0) : buf.subarray(0, st.b || 0);
  if (noBuf)
    buf = new u8(sl * 3);
  var cbuf = function(l2) {
    var bl = buf.length;
    if (l2 > bl) {
      var nbuf = new u8(Math.max(bl * 2, l2));
      nbuf.set(buf);
      buf = nbuf;
    }
  };
  do {
    if (!lm) {
      final = bits(dat, pos, 1);
      var type = bits(dat, pos + 1, 3);
      pos += 3;
      if (!type) {
        var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;
        if (t > sl) {
          if (fst)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + l);
        buf.set(dat.subarray(s, Math.min(t, s + buf.length - bt)), bt);
        st.b = bt += l, st.p = pos = t * 8, st.f = final;
        continue;
      } else if (type == 1)
        lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
      else if (type == 2) {
        var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
        var tl = hLit + bits(dat, pos + 5, 31) + 1;
        pos += 14;
        var ldt = new u8(tl);
        var clt = new u8(19);
        for (var i2 = 0; i2 < hcLen; ++i2) {
          clt[clim[i2]] = bits(dat, pos + i2 * 3, 7);
        }
        pos += hcLen * 3;
        var clb = max(clt), clbmsk = (1 << clb) - 1;
        var clm = hMap(clt, clb, 1);
        for (var i2 = 0; i2 < tl; ) {
          var r = clm[bits(dat, pos, clbmsk)];
          pos += r & 15;
          var s = r >> 4;
          if (s < 16) {
            ldt[i2++] = s;
          } else {
            var c = 0, n = 0;
            if (s == 16)
              n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i2 - 1];
            else if (s == 17)
              n = 3 + bits(dat, pos, 7), pos += 3;
            else if (s == 18)
              n = 11 + bits(dat, pos, 127), pos += 7;
            while (n--)
              ldt[i2++] = c;
          }
        }
        var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
        lbt = max(lt);
        dbt = max(dt);
        lm = hMap(lt, lbt, 1);
        dm = hMap(dt, dbt, 1);
      } else
        err(1);
      if (pos > tbts) {
        if (fst)
          err(0);
        break;
      }
    }
    if (resize)
      cbuf(bt + 131072);
    var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
    var lpos = pos;
    for (; ; lpos = pos) {
      var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
      pos += c & 15;
      if (pos > tbts) {
        if (fst)
          err(0);
        break;
      }
      if (!c)
        err(2);
      if (sym < 256)
        buf[bt++] = sym;
      else if (sym == 256) {
        lpos = pos, lm = null;
        break;
      } else {
        var add = sym - 254;
        if (sym > 264) {
          var i2 = sym - 257, b = fleb[i2];
          add = bits(dat, pos, (1 << b) - 1) + fl[i2];
          pos += b;
        }
        var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
        if (!d)
          err(3);
        pos += d & 15;
        var dt = fd[dsym];
        if (dsym > 3) {
          var b = fdeb[dsym];
          dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
        }
        if (pos > tbts) {
          if (fst)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + 131072);
        var end = bt + add;
        if (bt < dt) {
          var shift = dl - dt, dend = Math.min(dt, end);
          if (shift + bt < 0)
            err(3);
          for (; bt < dend; ++bt)
            buf[bt] = dict[shift + bt];
        }
        for (; bt < end; ++bt)
          buf[bt] = buf[bt - dt];
      }
    }
    st.l = lm, st.p = lpos, st.b = bt, st.f = final;
    if (lm)
      final = 1, st.m = lbt, st.d = dm, st.n = dbt;
  } while (!final && (resize || bt < buf.length));
  return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
};
var et = /* @__PURE__ */ new u8(0);
var zls = function(d, dict) {
  if ((d[0] & 15) != 8 || d[0] >> 4 > 7 || (d[0] << 8 | d[1]) % 31)
    err(6, "invalid zlib data");
  if ((d[1] >> 5 & 1) == +!dict)
    err(6, "invalid zlib data: " + (d[1] & 32 ? "need" : "unexpected") + " dictionary");
  return (d[1] >> 3 & 4) + 2;
};
var Inflate = /* @__PURE__ */ (function() {
  function Inflate3(opts, cb) {
    if (typeof opts == "function")
      cb = opts, opts = {};
    this.ondata = cb;
    var dict = opts && opts.dictionary && opts.dictionary.subarray(-32768);
    this.s = { i: 0, b: dict ? dict.length : 0 };
    this.o = new u8(32768);
    this.p = new u8(0);
    if (dict)
      this.o.set(dict);
  }
  Inflate3.prototype.e = function(c) {
    if (!this.ondata)
      err(5);
    if (this.d)
      err(4);
    if (!this.p.length)
      this.p = c;
    else if (c.length) {
      var n = new u8(this.p.length + c.length);
      n.set(this.p), n.set(c, this.p.length), this.p = n;
    }
  };
  Inflate3.prototype.c = function(final) {
    this.s.i = +(this.d = final || false);
    var bts = this.s.b;
    var dt = inflt(this.p, this.s, this.o);
    this.ondata(slc(dt, bts, this.s.b), this.d);
    this.o = new u8(dt.buffer, dt.byteOffset);
    if (this.s.b > 262144) {
      var w = this.o.subarray(this.s.b - 32768, this.s.b);
      if (this.o.length > 1048575)
        this.o = new u8(524288);
      this.o.set(w), this.s.b = 32768;
    }
    this.p = slc(this.p, this.s.p / 8 | 0), this.s.p &= 7;
  };
  Inflate3.prototype.push = function(chunk, final) {
    this.e(chunk), this.c(final);
  };
  return Inflate3;
})();
var Unzlib = /* @__PURE__ */ (function() {
  function Unzlib2(opts, cb) {
    Inflate.call(this, opts, cb);
    this.v = opts && opts.dictionary ? 2 : 1;
  }
  Unzlib2.prototype.push = function(chunk, final) {
    Inflate.prototype.e.call(this, chunk);
    if (this.v) {
      if (this.p.length < 6 && !final)
        return;
      this.p = this.p.subarray(zls(this.p, this.v - 1)), this.v = 0;
    }
    if (final) {
      if (this.p.length < 4)
        err(6, "invalid zlib data");
      this.p = this.p.subarray(0, -4);
    }
    Inflate.prototype.c.call(this, final);
  };
  return Unzlib2;
})();
var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
var tds = 0;
try {
  td.decode(et, { stream: true });
  tds = 1;
} catch (e) {
}

// pako.js
var STEP = 16384;
var Inflate2 = class {
  err = 0;
  msg = "";
  onData = () => {
  };
  onEnd = () => {
  };
  constructor({ raw } = {}) {
    this.raw = raw;
  }
  push(data) {
    let thrown = null;
    const take = (chunk) => {
      try {
        if (chunk.length) this.onData(chunk);
      } catch (e) {
        thrown = e;
        throw e;
      }
    };
    try {
      const stream = new (this.raw ? Inflate : Unzlib)(take);
      for (let at = 0; at < data.length || !at; at += STEP) stream.push(data.subarray(at, at + STEP), at + STEP >= data.length);
    } catch (e) {
      if (thrown) throw thrown;
      this.err = -3;
      this.msg = String(e.message);
    }
    this.onEnd(this.err);
  }
};

// jpeg.js
var decodeJpeg = () => {
  throw new Error("this build reads no JPEG");
};

// node_modules/ag-psd/src/helpers.ts
var MOCK_HANDLERS = false;
var fromBlendMode = {};
var toBlendMode = {
  "pass": "pass through",
  "norm": "normal",
  "diss": "dissolve",
  "dark": "darken",
  "mul ": "multiply",
  "idiv": "color burn",
  "lbrn": "linear burn",
  "dkCl": "darker color",
  "lite": "lighten",
  "scrn": "screen",
  "div ": "color dodge",
  "lddg": "linear dodge",
  "lgCl": "lighter color",
  "over": "overlay",
  "sLit": "soft light",
  "hLit": "hard light",
  "vLit": "vivid light",
  "lLit": "linear light",
  "pLit": "pin light",
  "hMix": "hard mix",
  "diff": "difference",
  "smud": "exclusion",
  "fsub": "subtract",
  "fdiv": "divide",
  "hue ": "hue",
  "sat ": "saturation",
  "colr": "color",
  "lum ": "luminosity"
};
Object.keys(toBlendMode).forEach((key) => fromBlendMode[toBlendMode[key]] = key);
var layerColors = [
  "none",
  "red",
  "orange",
  "yellow",
  "green",
  "blue",
  "violet",
  "gray",
  "seafoam",
  "indigo",
  "magenta",
  "fuchsia"
];
var largeAdditionalInfoKeysObserved = ["lnk3", "lnkE", "pths", "extd", "extn", "FELS", "artd"];
var largeAdditionalInfoKeys = [
  // from documentation
  "LMsk",
  "Lr16",
  "Lr32",
  "Layr",
  "Mt16",
  "Mt32",
  "Mtrn",
  "Alph",
  "FMsk",
  "lnk2",
  "FEid",
  "FXid",
  "PxSD",
  // from guessing
  "cinf",
  ...largeAdditionalInfoKeysObserved
];
function createEnum(prefix, def, map) {
  const rev2 = /* @__PURE__ */ new Map();
  for (const key of Object.keys(map)) rev2.set(map[key], key);
  const decode = (val) => {
    const value = val.split(".")[1];
    const mapped = value ? rev2.get(value) : void 0;
    if (value && !mapped) {
      if (Object.prototype.hasOwnProperty.call(map, value)) return value;
      const spaced = value.replace(/([A-Z])/g, " $1").toLowerCase();
      if (Object.prototype.hasOwnProperty.call(map, spaced)) return spaced;
      console.log(`[ag-psd] Unrecognized value for enum: '${val}', using '${def}' instead`);
    }
    return mapped || def;
  };
  const encode = (val) => {
    if (val && !map[val]) throw new Error(`Invalid value for enum: '${val}'`);
    return `${prefix}.${val ? map[val] : map[def]}`;
  };
  return { decode, encode };
}
function offsetForChannel(channelId, cmyk) {
  switch (channelId) {
    case 0 /* Color0 */:
      return 0;
    case 1 /* Color1 */:
      return 1;
    case 2 /* Color2 */:
      return 2;
    case 3 /* Color3 */:
      return cmyk ? 3 : channelId + 1;
    case -1 /* Transparency */:
      return cmyk ? 4 : 3;
    default:
      return channelId + 1;
  }
}
function normalizeLabAB(value, scale = 1) {
  return value < 0 ? value / (128 * scale) : value / (127 * scale);
}
function denormalizeLabAB(value, scale = 1) {
  return value < 0 ? value * (128 * scale) : value * (127 * scale);
}
function clamp(value, min, max2) {
  return value < min ? min : value > max2 ? max2 : value;
}
function arrayItem(array, index) {
  return typeof index === "number" && Number.isInteger(index) && index >= 0 && index < array.length ? array[index] : void 0;
}
var filterGalleryClassID = "GEfc";
function ownValue(dict, key) {
  return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : void 0;
}
function cmykToRgbValues(c, m, y, k, out) {
  out[0] = 255 + c * (-4.387332384609988 * c + 54.48615194189176 * m + 18.82290502165302 * y + 212.25662451639585 * k - 285.2331026137004) + m * (1.7149763477362134 * m - 5.6096736904047315 * y - 17.873870861415444 * k - 5.497006427196366) + y * (-2.5217340131683033 * y - 21.248923337353073 * k + 17.5119270841813) + k * (-21.86122147463605 * k - 189.48180835922747);
  out[1] = 255 + c * (8.841041422036149 * c + 60.118027045597366 * m + 6.871425592049007 * y + 31.159100130055922 * k - 79.2970844816548) + m * (-15.310361306967817 * m + 17.575251261109482 * y + 131.35250912493976 * k - 190.9453302588951) + y * (4.444339102852739 * y + 9.8632861493405 * k - 24.86741582555878) + k * (-20.737325471181034 * k - 187.80453709719578);
  out[2] = 255 + c * (0.8842522430003296 * c + 8.078677503112928 * m + 30.89978309703729 * y - 0.23883238689178934 * k - 14.183576799673286) + m * (10.49593273432072 * m + 63.02378494754052 * y + 50.606957656360734 * k - 112.23884253719248) + y * (0.03296041114873217 * y + 115.60384449646641 * k - 193.58209356861505) + k * (-22.33816807309886 * k - 180.12613974708367);
}
function resetImageData({ data }) {
  const alpha = data instanceof Float32Array ? 1 : data instanceof Uint16Array ? 65535 : 255;
  for (let p = 0, size = data.length | 0; p < size; p = p + 4 | 0) {
    data[p + 0] = 0;
    data[p + 1] = 0;
    data[p + 2] = 0;
    data[p + 3] = alpha;
  }
}
function imageDataToCanvas(pixelData) {
  const canvas = createCanvas(pixelData.width, pixelData.height);
  let imageData;
  if (pixelData.data instanceof Uint8ClampedArray) {
    imageData = pixelData;
  } else {
    imageData = createImageData(pixelData.width, pixelData.height);
    const src = pixelData.data;
    const dst = imageData.data;
    if (src instanceof Float32Array) {
      for (let i2 = 0, size = src.length; i2 < size; i2 += 4) {
        dst[i2 + 0] = Math.round(Math.pow(src[i2 + 0], 1 / 2.2) * 255);
        dst[i2 + 1] = Math.round(Math.pow(src[i2 + 1], 1 / 2.2) * 255);
        dst[i2 + 2] = Math.round(Math.pow(src[i2 + 2], 1 / 2.2) * 255);
        dst[i2 + 3] = Math.round(src[i2 + 3] * 255);
      }
    } else {
      const shift = src instanceof Uint16Array ? 8 : 0;
      for (let i2 = 0, size = src.length; i2 < size; i2++) {
        dst[i2] = src[i2] >>> shift;
      }
    }
  }
  canvas.getContext("2d").putImageData(imageData, 0, 0);
  return canvas;
}
function decodeBitmap(input, output, width, height) {
  if (!(input instanceof Uint8Array || input instanceof Uint8ClampedArray)) throw new Error("Invalid bit depth");
  for (let y = 0, p = 0, o = 0; y < height; y++) {
    for (let x2 = 0; x2 < width; ) {
      let b = input[o++];
      for (let i2 = 0; i2 < 8 && x2 < width; i2++, x2++, p += 4) {
        const v = b & 128 ? 0 : 255;
        b = b << 1;
        output[p + 0] = v;
        output[p + 1] = v;
        output[p + 2] = v;
        output[p + 3] = 255;
      }
    }
  }
}
function writeDataRLE(buffer, { data, width, height }, offsets, large) {
  if (!width || !height) return buffer.subarray(0, 0);
  const stride = 4 * width | 0;
  let ol = 0;
  let o = offsets.length * (large ? 4 : 2) * height | 0;
  for (const offset of offsets) {
    for (let y = 0, p = offset | 0; y < height; y++) {
      const strideStart = y * stride | 0;
      const strideEnd = strideStart + stride | 0;
      const lastIndex = strideEnd + offset - 4 | 0;
      const lastIndex2 = lastIndex - 4 | 0;
      const startOffset = o;
      for (p = strideStart + offset | 0; p < strideEnd; p = p + 4 | 0) {
        if (p < lastIndex2) {
          let value1 = data[p];
          p = p + 4 | 0;
          let value2 = data[p];
          p = p + 4 | 0;
          let value3 = data[p];
          if (value1 === value2 && value1 === value3) {
            let count = 3;
            while (count < 128 && p < lastIndex && data[p + 4 | 0] === value1) {
              count = count + 1 | 0;
              p = p + 4 | 0;
            }
            buffer[o++] = 1 - count;
            buffer[o++] = value1;
          } else {
            const countIndex = o;
            let writeLast = true;
            let count = 1;
            buffer[o++] = 0;
            buffer[o++] = value1;
            while (p < lastIndex && count < 128) {
              p = p + 4 | 0;
              value1 = value2;
              value2 = value3;
              value3 = data[p];
              if (value1 === value2 && value1 === value3) {
                p = p - 12 | 0;
                writeLast = false;
                break;
              } else {
                count++;
                buffer[o++] = value1;
              }
            }
            if (writeLast) {
              if (count < 127) {
                buffer[o++] = value2;
                buffer[o++] = value3;
                count += 2;
              } else if (count < 128) {
                buffer[o++] = value2;
                count++;
                p = p - 4 | 0;
              } else {
                p = p - 8 | 0;
              }
            }
            buffer[countIndex] = count - 1;
          }
        } else if (p === lastIndex) {
          buffer[o++] = 0;
          buffer[o++] = data[p];
        } else {
          buffer[o++] = 1;
          buffer[o++] = data[p];
          p = p + 4 | 0;
          buffer[o++] = data[p];
        }
      }
      if (o > buffer.length) throw new Error(`RLE buffer too small (${buffer.length})`);
      const length = o - startOffset;
      if (large) {
        buffer[ol++] = length >> 24 & 255;
        buffer[ol++] = length >> 16 & 255;
      }
      buffer[ol++] = length >> 8 & 255;
      buffer[ol++] = length & 255;
    }
  }
  return buffer.subarray(0, o);
}
function createCanvasFromData(data, reader) {
  const canvas = createCanvas(100, 100);
  try {
    const context = canvas.getContext("2d");
    const imageData = decodeJpeg(data, (w, h) => context.createImageData(w, h), reader.totalMemoryLimit);
    canvas.width = imageData.width;
    canvas.height = imageData.height;
    context.putImageData(imageData, 0, 0);
    if (reader.totalMemoryLimit !== void 0) reader.totalMemoryLimit -= imageData.width * imageData.height * 4;
  } catch (e) {
    reader.log("JPEG decompression error", e.message);
  }
  return canvas;
}
var createCanvas = () => {
  throw new Error("Canvas not initialized, use initializeCanvas method to set up createCanvas method");
};
var tempCanvas = void 0;
var createImageData = (width, height) => {
  if (!tempCanvas) tempCanvas = createCanvas(1, 1);
  return tempCanvas.getContext("2d").createImageData(width, height);
};
if (typeof document !== "undefined") {
  createCanvas = (width, height) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  };
}
function initializeCanvas(createCanvasMethod, createImageDataMethod) {
  createCanvas = createCanvasMethod;
  createImageData = createImageDataMethod || createImageData;
}

// node_modules/ag-psd/src/additionalInfo.ts
var import_base64_js2 = __toESM(require_base64_js());

// node_modules/ag-psd/src/imageResources.ts
var import_base64_js = __toESM(require_base64_js());

// node_modules/ag-psd/src/utf8.ts
function charLengthInBytes(code) {
  if ((code & 4294967168) === 0) {
    return 1;
  } else if ((code & 4294965248) === 0) {
    return 2;
  } else if ((code & 4294901760) === 0) {
    return 3;
  } else {
    return 4;
  }
}
function codePointAt(value, i2) {
  const code = value.charCodeAt(i2);
  if (code < 55296 || code > 57343) return code;
  if (code <= 56319 && i2 + 1 < value.length) {
    const extra = value.charCodeAt(i2 + 1);
    if (extra >= 56320 && extra <= 57343) {
      return ((code & 1023) << 10) + (extra & 1023) + 65536;
    }
  }
  return 65533;
}
function stringLengthInBytes(value) {
  let result = 0;
  for (let i2 = 0; i2 < value.length; i2++) {
    const code = value.charCodeAt(i2);
    if (code < 128) {
      result += 1;
    } else if (code < 2048) {
      result += 2;
    } else {
      const scalar = codePointAt(value, i2);
      if (scalar > 65535) {
        result += 4;
        i2++;
      } else {
        result += 3;
      }
    }
  }
  return result;
}
function writeCharacter(buffer, offset, code) {
  const length = charLengthInBytes(code);
  switch (length) {
    case 1:
      buffer[offset] = code;
      break;
    case 2:
      buffer[offset] = code >> 6 & 31 | 192;
      buffer[offset + 1] = code & 63 | 128;
      break;
    case 3:
      buffer[offset] = code >> 12 & 15 | 224;
      buffer[offset + 1] = code >> 6 & 63 | 128;
      buffer[offset + 2] = code & 63 | 128;
      break;
    default:
      buffer[offset] = code >> 18 & 7 | 240;
      buffer[offset + 1] = code >> 12 & 63 | 128;
      buffer[offset + 2] = code >> 6 & 63 | 128;
      buffer[offset + 3] = code & 63 | 128;
      break;
  }
  return length;
}
function encodeStringTo(buffer, offset, value) {
  for (let i2 = 0; i2 < value.length; i2++) {
    const code = value.charCodeAt(i2);
    if (code < 128) {
      buffer[offset++] = code;
    } else {
      const scalar = codePointAt(value, i2);
      if (scalar > 65535) i2++;
      offset += writeCharacter(buffer, offset, scalar);
    }
  }
  return offset;
}
function encodeString(value) {
  if (value.length > 1e3 && typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(value);
  }
  const buffer = new Uint8Array(stringLengthInBytes(value));
  encodeStringTo(buffer, 0, value);
  return buffer;
}
function decodeString(value) {
  const result = [];
  function pushCodePoint(code) {
    if (code > 65535) {
      code -= 65536;
      result.push(String.fromCharCode(code >>> 10 & 1023 | 55296));
      code = 56320 | code & 1023;
    }
    result.push(String.fromCharCode(code));
  }
  let codePoint = 0;
  let bytesSeen = 0;
  let bytesNeeded = 0;
  let lowerBoundary = 128;
  let upperBoundary = 191;
  for (let i2 = 0; i2 < value.length; i2++) {
    const byte = value[i2];
    if (bytesNeeded === 0) {
      if (byte <= 127) {
        pushCodePoint(byte);
      } else if (byte >= 194 && byte <= 223) {
        bytesNeeded = 1;
        codePoint = byte & 31;
      } else if (byte >= 224 && byte <= 239) {
        if (byte === 224) lowerBoundary = 160;
        if (byte === 237) upperBoundary = 159;
        bytesNeeded = 2;
        codePoint = byte & 15;
      } else if (byte >= 240 && byte <= 244) {
        if (byte === 240) lowerBoundary = 144;
        if (byte === 244) upperBoundary = 143;
        bytesNeeded = 3;
        codePoint = byte & 7;
      } else {
        pushCodePoint(65533);
      }
      continue;
    }
    if (byte < lowerBoundary || byte > upperBoundary) {
      codePoint = 0;
      bytesNeeded = 0;
      bytesSeen = 0;
      lowerBoundary = 128;
      upperBoundary = 191;
      pushCodePoint(65533);
      i2--;
      continue;
    }
    lowerBoundary = 128;
    upperBoundary = 191;
    codePoint = codePoint << 6 | byte & 63;
    bytesSeen++;
    if (bytesSeen !== bytesNeeded) continue;
    pushCodePoint(codePoint);
    codePoint = 0;
    bytesNeeded = 0;
    bytesSeen = 0;
  }
  if (bytesNeeded !== 0) {
    pushCodePoint(65533);
  }
  return result.join("");
}

// node_modules/ag-psd/src/engineData.ts
function isWhitespace(char) {
  return char === 32 || char === 10 || char === 13 || char === 9;
}
function isNumber(char) {
  return char >= 48 && char <= 57 || char === 46 || char === 45;
}
function setProperty(target, key, value) {
  if (key === "__proto__") {
    Object.defineProperty(target, key, { value, enumerable: true, configurable: true, writable: true });
  } else {
    target[key] = value;
  }
}
function parseEngineData(data, reader) {
  let index = 0;
  function skipWhitespace() {
    while (index < data.length && isWhitespace(data[index])) {
      index++;
    }
  }
  function getTextByte() {
    let byte = data[index];
    index++;
    if (byte === 92) {
      byte = data[index];
      index++;
    }
    return byte;
  }
  function getText() {
    let result = "";
    if (data[index] === 41) {
      index++;
      return result;
    }
    if (data[index] !== 254 || data[index + 1] !== 255) {
      while (index < data.length && data[index] !== 41) {
        result += String.fromCharCode(getTextByte());
      }
      consumeMemory(reader, result.length * 2);
      index++;
      return result;
    }
    index += 2;
    while (index < data.length && data[index] !== 41) {
      const high = getTextByte();
      const low = getTextByte();
      const char = high << 8 | low;
      result += String.fromCharCode(char);
    }
    consumeMemory(reader, result.length * 2);
    index++;
    return result;
  }
  let root = null;
  const stack = [];
  function pushContainer(value) {
    if (!stack.length) {
      stack.push(value);
      root = value;
    } else {
      pushValue(value);
      stack.push(value);
    }
  }
  function pushValue(value) {
    if (!stack.length) throw new Error("Invalid data");
    consumeMemory(reader, NODE_COST);
    const top = stack[stack.length - 1];
    if (typeof top === "string") {
      const target = stack[stack.length - 2];
      setProperty(target, top, value);
      pop();
    } else if (Array.isArray(top)) {
      top.push(value);
    } else {
      throw new Error("Invalid data");
    }
  }
  function pushProperty(name) {
    if (!stack.length) pushContainer({});
    const top = stack[stack.length - 1];
    if (typeof top === "string" || Array.isArray(top)) {
      if (name === "nil") {
        pushValue(null);
      } else {
        pushValue(`/${name}`);
      }
    } else if (top && typeof top === "object") {
      consumeMemory(reader, NODE_COST + name.length * 2);
      stack.push(name);
    } else {
      throw new Error("Invalid data");
    }
  }
  function pop() {
    if (!stack.length) throw new Error("Invalid data");
    stack.pop();
  }
  skipWhitespace();
  let dataLength = data.length;
  let invalidTokens = 0;
  let firstInvalidToken = "";
  while (dataLength > 0 && data[dataLength - 1] === 0) dataLength--;
  while (index < dataLength) {
    const i2 = index;
    const char = data[i2];
    if (char === 60 && data[i2 + 1] === 60) {
      index += 2;
      pushContainer({});
    } else if (char === 62 && data[i2 + 1] === 62) {
      index += 2;
      pop();
    } else if (char === 47) {
      index += 1;
      const start = index;
      while (index < data.length && !isWhitespace(data[index])) {
        index++;
      }
      let name = "";
      for (let i3 = start; i3 < index; i3++) {
        name += String.fromCharCode(data[i3]);
      }
      pushProperty(name);
    } else if (char === 40) {
      index += 1;
      pushValue(getText());
    } else if (char === 91) {
      index += 1;
      pushContainer([]);
    } else if (char === 93) {
      index += 1;
      pop();
    } else if (char === 110 && data[i2 + 1] === 117 && data[i2 + 2] === 108 && data[i2 + 3] === 108) {
      index += 4;
      pushValue(null);
    } else if (char === 116 && data[i2 + 1] === 114 && data[i2 + 2] === 117 && data[i2 + 3] === 101) {
      index += 4;
      pushValue(true);
    } else if (char === 102 && data[i2 + 1] === 97 && data[i2 + 2] === 108 && data[i2 + 3] === 115 && data[i2 + 4] === 101) {
      index += 5;
      pushValue(false);
    } else if (isNumber(char)) {
      let value = "";
      while (index < data.length && isNumber(data[index])) {
        value += String.fromCharCode(data[index]);
        index++;
      }
      pushValue(parseFloat(value));
    } else {
      index += 1;
      if (!invalidTokens) firstInvalidToken = `'${String.fromCharCode(char)}' (${char}) at ${index}`;
      invalidTokens++;
    }
    skipWhitespace();
  }
  if (invalidTokens) {
    reader.log(`Invalid tokens in engine data (${invalidTokens} in total, first: ${firstInvalidToken})`);
  }
  return root;
}
var floatKeys = [
  "Axis",
  "XY",
  "Zone",
  "WordSpacing",
  "FirstLineIndent",
  "GlyphSpacing",
  "StartIndent",
  "EndIndent",
  "SpaceBefore",
  "SpaceAfter",
  "LetterSpacing",
  "Values",
  "GridSize",
  "GridLeading",
  "PointBase",
  "BoxBounds",
  "TransformPoint0",
  "TransformPoint1",
  "TransformPoint2",
  "FontSize",
  "Leading",
  "HorizontalScale",
  "VerticalScale",
  "BaselineShift",
  "Tsume",
  "OutlineWidth",
  "AutoLeading"
];
var intArrays = ["RunLengthArray"];
function serializeEngineData(data, condensed = false) {
  let buffer = new Uint8Array(1024);
  let offset = 0;
  let indent = 0;
  function write(value) {
    if (offset >= buffer.length) {
      const newBuffer = new Uint8Array(buffer.length * 2);
      newBuffer.set(buffer);
      buffer = newBuffer;
    }
    buffer[offset] = value;
    offset++;
  }
  function writeString(value) {
    for (let i2 = 0; i2 < value.length; i2++) {
      write(value.charCodeAt(i2));
    }
  }
  function writeIndent() {
    if (condensed) {
      writeString(" ");
    } else {
      for (let i2 = 0; i2 < indent; i2++) {
        writeString("	");
      }
    }
  }
  function writeProperty(key, value) {
    writeIndent();
    writeString(`/${key}`);
    writeValue(value, key, true);
    if (!condensed) writeString("\n");
  }
  function finite(value) {
    return Number.isFinite(value) ? value : 0;
  }
  function serializeInt(value) {
    return finite(value).toString();
  }
  function serializeFloat(value) {
    return finite(value).toFixed(5).replace(/(\d)0+$/g, "$1").replace(/^0+\.([1-9])/g, ".$1").replace(/^-0+\.0(\d)/g, "-.0$1");
  }
  function serializeNumber(value, key) {
    value = finite(value);
    const isFloat = key && floatKeys.indexOf(key) !== -1 || (value | 0) !== value;
    return isFloat ? serializeFloat(value) : serializeInt(value);
  }
  function getKeys(value) {
    const keys = Object.keys(value);
    if (keys.indexOf("98") !== -1)
      keys.unshift(...keys.splice(keys.indexOf("98"), 1));
    if (keys.indexOf("99") !== -1)
      keys.unshift(...keys.splice(keys.indexOf("99"), 1));
    return keys;
  }
  function writeStringByte(value) {
    if (value === 40 || value === 41 || value === 92) {
      write(92);
    }
    write(value);
  }
  function writeValue(value, key, inProperty = false) {
    function writePrefix() {
      if (inProperty) {
        writeString(" ");
      } else {
        writeIndent();
      }
    }
    if (value === null || value === void 0) {
      writePrefix();
      writeString(condensed ? "/nil" : "null");
    } else if (typeof value === "number") {
      writePrefix();
      writeString(serializeNumber(value, key));
    } else if (typeof value === "boolean") {
      writePrefix();
      writeString(value ? "true" : "false");
    } else if (typeof value === "string") {
      writePrefix();
      if ((key === "99" || key === "98") && value.charAt(0) === "/") {
        writeString(value);
      } else {
        writeString("(");
        write(254);
        write(255);
        for (let i2 = 0; i2 < value.length; i2++) {
          const code = value.charCodeAt(i2);
          writeStringByte(code >> 8 & 255);
          writeStringByte(code & 255);
        }
        writeString(")");
      }
    } else if (Array.isArray(value)) {
      writePrefix();
      if (value.every((x2) => typeof x2 === "number")) {
        writeString("[");
        const intArray = intArrays.indexOf(key) !== -1;
        for (const x2 of value) {
          writeString(" ");
          writeString(intArray ? serializeNumber(x2) : serializeFloat(x2));
        }
        writeString(" ]");
      } else {
        writeString("[");
        if (!condensed) writeString("\n");
        for (const x2 of value) {
          writeValue(x2, key);
          if (!condensed) writeString("\n");
        }
        writeIndent();
        writeString("]");
      }
    } else if (typeof value === "object") {
      if (inProperty && !condensed) writeString("\n");
      writeIndent();
      writeString("<<");
      if (!condensed) writeString("\n");
      indent++;
      for (const key2 of getKeys(value)) {
        if (value[key2] !== void 0) writeProperty(key2, value[key2]);
      }
      indent--;
      writeIndent();
      writeString(">>");
    }
    return void 0;
  }
  if (condensed) {
    if (typeof data === "object") {
      for (const key of getKeys(data)) {
        if (data[key] !== void 0) writeProperty(key, data[key]);
      }
    }
  } else {
    writeString("\n\n");
    writeValue(data);
  }
  return buffer.slice(0, offset);
}

// node_modules/ag-psd/src/descriptor.ts
var unitsMap = /* @__PURE__ */ new Map([
  ["#Ang", "Angle"],
  ["#Rsl", "Density"],
  ["#Rlt", "Distance"],
  ["#Nne", "None"],
  ["#Prc", "Percent"],
  ["#Pxl", "Pixels"],
  ["#Mlm", "Millimeters"],
  ["#Pnt", "Points"],
  ["RrPi", "Picas"],
  ["RrIn", "Inches"],
  ["RrCm", "Centimeters"]
]);
var unitsMapRev = /* @__PURE__ */ new Map();
unitsMap.forEach((value, key) => unitsMapRev.set(value, key));
function makeType(name, classID) {
  return { name, classID };
}
var nullType = makeType("", "null");
var USE_CHINESE = false;
var fieldToExtType = {
  strokeStyleContent: makeType("", "solidColorLayer"),
  printProofSetup: makeType(USE_CHINESE ? "校样设置" : "Proof Setup", "proofSetup"),
  Grad: makeType(USE_CHINESE ? "渐变" : "Gradient", "Grdn"),
  Trnf: makeType(USE_CHINESE ? "变换" : "Transform", "Trnf"),
  patternFill: makeType("", "patternFill"),
  ebbl: makeType("", "ebbl"),
  SoFi: makeType("", "SoFi"),
  GrFl: makeType("", "GrFl"),
  sdwC: makeType("", "RGBC"),
  hglC: makeType("", "RGBC"),
  "Clr ": makeType("", "RGBC"),
  "tintColor": makeType("", "RGBC"),
  Ofst: makeType("", "Pnt "),
  ChFX: makeType("", "ChFX"),
  MpgS: makeType("", "ShpC"),
  DrSh: makeType("", "DrSh"),
  IrSh: makeType("", "IrSh"),
  OrGl: makeType("", "OrGl"),
  IrGl: makeType("", "IrGl"),
  TrnS: makeType("", "ShpC"),
  Ptrn: makeType("", "Ptrn"),
  FrFX: makeType("", "FrFX"),
  phase: makeType("", "Pnt "),
  frameStep: nullType,
  duration: nullType,
  workInTime: nullType,
  workOutTime: nullType,
  audioClipGroupList: nullType,
  bounds: makeType("", "Rctn"),
  customEnvelopeWarp: makeType("", "customEnvelopeWarp"),
  warp: makeType("", "warp"),
  "Sz  ": makeType("", "Pnt "),
  origin: makeType("", "Pnt "),
  autoExpandOffset: makeType("", "Pnt "),
  keyOriginShapeBBox: makeType("", "unitRect"),
  Vrsn: nullType,
  psVersion: nullType,
  docDefaultNewArtboardBackgroundColor: makeType("", "RGBC"),
  artboardRect: makeType("", "classFloatRect"),
  framedGroupRect: makeType("", "classFloatRect"),
  keyOriginRRectRadii: makeType("", "radii"),
  keyOriginBoxCorners: nullType,
  rectangleCornerA: makeType("", "Pnt "),
  rectangleCornerB: makeType("", "Pnt "),
  rectangleCornerC: makeType("", "Pnt "),
  rectangleCornerD: makeType("", "Pnt "),
  keyOriginPolyPreviousTightBoxCorners: nullType,
  keyOriginPolyTrueRectCorners: nullType,
  keyOriginLineStart: makeType("", "Pnt "),
  keyOriginLineEnd: makeType("", "Pnt "),
  compInfo: nullType,
  quiltWarp: makeType("", "quiltWarp"),
  generatorSettings: nullType,
  crema: nullType,
  FrIn: nullType,
  blendOptions: nullType,
  FXRf: nullType,
  Lefx: nullType,
  time: nullType,
  animKey: nullType,
  timeScope: nullType,
  inTime: nullType,
  outTime: nullType,
  sheetStyle: nullType,
  translation: nullType,
  Skew: nullType,
  boundingBox: makeType("", "boundingBox"),
  "Lnk ": makeType("", "ExternalFileLink"),
  frameReader: makeType("", "FrameReader"),
  effectParams: makeType("", "motionTrackEffectParams"),
  Impr: makeType("None", "none"),
  Anch: makeType("", "Pnt "),
  "Fwd ": makeType("", "Pnt "),
  "Bwd ": makeType("", "Pnt "),
  FlrC: makeType("", "Pnt "),
  meshBoundaryPath: makeType("", "pathClass"),
  filterFX: makeType("", "filterFXStyle"),
  Fltr: makeType("", "rigidTransform"),
  FrgC: makeType("", "RGBC"),
  BckC: makeType("", "RGBC"),
  sdwM: makeType("Parameters", "adaptCorrectTones"),
  hglM: makeType("Parameters", "adaptCorrectTones"),
  customShape: makeType("", "customShape"),
  origFXRefPoint: nullType,
  FXRefPoint: nullType,
  vectorMask: nullType,
  layerSpecific: nullType,
  LSpc: nullType,
  textLayerSettings: makeType("", "warp"),
  placedLayerSettings: nullType,
  IMsk: nullType,
  VMsk: nullType,
  TxtC: nullType,
  ClMg: makeType("", "ClMg"),
  interpretation: makeType("", "footageInterpretation"),
  bgColor: makeType("", "NativeQuad")
};
var fieldToArrayExtType = {
  "Crv ": makeType("", "CrPt"),
  Clrs: makeType("", "Clrt"),
  Trns: makeType("", "TrnS"),
  keyDescriptorList: nullType,
  keyRootDescriptorList: nullType,
  solidFillMulti: makeType("", "SoFi"),
  gradientFillMulti: makeType("", "GrFl"),
  dropShadowMulti: makeType("", "DrSh"),
  innerShadowMulti: makeType("", "IrSh"),
  frameFXMulti: makeType("", "FrFX"),
  FrIn: nullType,
  FSts: nullType,
  LaSt: nullType,
  sheetTimelineOptions: nullType,
  trackList: makeType("", "animationTrack"),
  globalTrackList: makeType("", "animationTrack"),
  keyList: nullType,
  audioClipGroupList: nullType,
  audioClipList: nullType,
  countObjectList: makeType("", "countObject"),
  countGroupList: makeType("", "countGroup"),
  slices: makeType("", "slice"),
  "Pts ": makeType("", "Pthp"),
  SbpL: makeType("", "SbpL"),
  pathComponents: makeType("", "PaCm"),
  filterFXList: makeType("", "filterFX"),
  puppetShapeList: makeType("", "puppetShape"),
  channelDenoise: makeType("", "channelDenoiseParams"),
  ShrP: makeType("", "Pnt "),
  layerSettings: nullType,
  list: nullType,
  Adjs: makeType("", "CrvA"),
  vertices: makeType("", "Pnt "),
  warpedVertices: makeType("", "Pnt "),
  quads: makeType("", "quadIndices")
};
var typeToField = {
  "TEXT": [
    "Txt ",
    "printerName",
    "Nm  ",
    "Idnt",
    "blackAndWhitePresetFileName",
    "LUT3DFileName",
    "exportOption",
    "scaleSettings",
    "BackgroundImagePath",
    "ImageSubfolderName",
    "SavedIteratedName",
    "presetFileName",
    "curvesPresetFileName",
    "mixerPresetFileName",
    "placed",
    "description",
    "reason",
    "artboardPresetName",
    "json",
    "clipID",
    "relPath",
    "fullPath",
    "mediaDescriptor",
    "Msge",
    "altTag",
    "url",
    "cellText",
    "preset",
    "KnNm",
    "FPth",
    "comment",
    "originalPath",
    "Bk  ",
    "pathUnicodeName"
  ],
  "tdta": [
    "EngineData",
    "LUT3DFileData",
    "indexArray",
    "originalVertexArray",
    "deformedVertexArray",
    "LqMe",
    "bookKey"
  ],
  "long": [
    "TextIndex",
    "RndS",
    "Mdpn",
    "Smth",
    "Lctn",
    "strokeStyleVersion",
    "LaID",
    "Vrsn",
    "Cnt ",
    "bookID",
    "cropRectBottom",
    "cropRectLeft",
    "cropRectRight",
    "cropRectTop",
    // save for web output settings
    "Version",
    "BackgroundColorBlue",
    "BackgroundColorGreen",
    "BackgroundColorRed",
    "BackgroundColorState",
    "AttributeCase",
    "Encoding",
    "DuplicateFileNameBehavior",
    "ImageMapLocation",
    "ImageMapType",
    "Indent",
    "LineEndings",
    "SpacersEmptyCells",
    "SpacersHorizontal",
    "SpacersVertical",
    "StylesFormat",
    "TDWidthHeight",
    "TagCase",
    "ColorPolicy",
    "MetadataPolicy",
    "Brgh",
    "Cntr",
    "means",
    "vibrance",
    "Strt",
    "bwPresetKind",
    "comp",
    "compID",
    "originalCompID",
    "curvesPresetKind",
    "mixerPresetKind",
    "uOrder",
    "vOrder",
    "PgNm",
    "totalPages",
    "Crop",
    "numerator",
    "denominator",
    "frameCount",
    "Annt",
    "keyOriginType",
    "unitValueQuadVersion",
    "keyOriginIndex",
    "major",
    "minor",
    "fix",
    "docDefaultNewArtboardBackgroundType",
    "artboardBackgroundType",
    "numModifyingFX",
    "deformNumRows",
    "deformNumCols",
    "FrID",
    "FrDl",
    "FsID",
    "LCnt",
    "AFrm",
    "AFSt",
    "numBefore",
    "numAfter",
    "Spcn",
    "minOpacity",
    "maxOpacity",
    "BlnM",
    "sheetID",
    "gblA",
    "globalAltitude",
    "descVersion",
    "frameReaderType",
    "LyrI",
    "zoomOrigin",
    "fontSize",
    "Rds ",
    "sliceID",
    "topOutset",
    "leftOutset",
    "bottomOutset",
    "rightOutset",
    "filterID",
    "meshQuality",
    "meshExpansion",
    "meshRigidity",
    "VrsM",
    "VrsN",
    "NmbG",
    "WLMn",
    "WLMx",
    "AmMn",
    "AmMx",
    "SclH",
    "SclV",
    "Lvl ",
    "TlNm",
    "TlOf",
    "FlRs",
    "Thsh",
    "ShrS",
    "ShrE",
    "FlRs",
    "Vrnc",
    "Strg",
    "ExtS",
    "ExtD",
    "HrzS",
    "VrtS",
    "NmbR",
    "EdgF",
    "Ang1",
    "Ang2",
    "Ang3",
    "Ang4",
    "lastAppliedComp",
    "capturedInfo",
    "pixelSourceType",
    "framedGroupType",
    "keyOriginPolySides",
    "keyOriginLineArrConc",
    "noisePreSeed",
    "associatedLayer",
    "placedLayerCompID",
    "VAlign"
  ],
  "enum": [
    "textGridding",
    "Ornt",
    "warpStyle",
    "warpRotate",
    "Inte",
    "Bltn",
    "ClrS",
    "BlrQ",
    "bvlT",
    "bvlS",
    "bvlD",
    "Md  ",
    "glwS",
    "GrdF",
    "GlwT",
    "RplS",
    "BlrM",
    "SmBM",
    "strokeStyleLineCapType",
    "strokeStyleLineJoinType",
    "strokeStyleLineAlignment",
    "strokeStyleBlendMode",
    "PntT",
    "Styl",
    "lookupType",
    "LUTFormat",
    "dataOrder",
    "tableOrder",
    "enableCompCore",
    "enableCompCoreGPU",
    "compCoreSupport",
    "compCoreGPUSupport",
    "Engn",
    "enableCompCoreThreads",
    "gs99",
    "FrDs",
    "trackID",
    "animInterpStyle",
    "horzAlign",
    "vertAlign",
    "bgColorType",
    "shapeOperation",
    "UndA",
    "Wvtp",
    "Drct",
    "WndM",
    "Edg ",
    "FlCl",
    "IntE",
    "IntC",
    "Cnvr",
    "Fl  ",
    "Dstr",
    "MztT",
    "Lns ",
    "ExtT",
    "DspM",
    "ExtR",
    "ZZTy",
    "SphM",
    "SmBQ",
    "placedLayerOCIOConversion",
    "gradientsInterpolationMethod",
    "pathSymmetryMode",
    "interpretAlpha",
    "knockout",
    "TxPT",
    "TxPR"
  ],
  "bool": [
    "PstS",
    "printSixteenBit",
    "masterFXSwitch",
    "enab",
    "uglg",
    "antialiasGloss",
    "useShape",
    "useTexture",
    "uglg",
    "antialiasGloss",
    "useShape",
    "Vsbl",
    "useTexture",
    "Algn",
    "Rvrs",
    "Dthr",
    "Invr",
    "VctC",
    "ShTr",
    "layerConceals",
    "strokeEnabled",
    "fillEnabled",
    "strokeStyleScaleLock",
    "strokeStyleStrokeAdjust",
    "hardProof",
    "MpBl",
    "paperWhite",
    "useLegacy",
    "Auto",
    "Lab ",
    "useTint",
    "keyShapeInvalidated",
    "autoExpandEnabled",
    "autoNestEnabled",
    "autoPositionEnabled",
    "shrinkwrapOnSaveEnabled",
    "present",
    "showInDialog",
    "overprint",
    "sheetDisclosed",
    "lightsDisclosed",
    "meshesDisclosed",
    "materialsDisclosed",
    "hasMotion",
    "muted",
    "Effc",
    "selected",
    "autoScope",
    "fillCanvas",
    "cellTextIsHTML",
    "Smoo",
    "Clsp",
    "validAtPosition",
    "rigidType",
    "hasoptions",
    "filterMaskEnable",
    "filterMaskLinked",
    "filterMaskExtendWithWhite",
    "removeJPEGArtifact",
    "Mnch",
    "ExtF",
    "ExtM",
    "moreAccurate",
    "GpuY",
    "LIWy",
    "Cnty",
    "Lnkd",
    "showAlteredVideo",
    "lightingOn",
    "LockPPI",
    "keyOriginLineArrowSt",
    "keyOriginLineArrowEnd",
    "Expn",
    "substitutesUsed",
    "blendClipped",
    "blendInterior",
    "TxMP"
  ],
  "doub": [
    "warpValue",
    "warpPerspective",
    "warpPerspectiveOther",
    "Intr",
    "Wdth",
    "Hght",
    "Gmm ",
    "strokeStyleMiterLimit",
    "strokeStyleResolution",
    "layerTime",
    "keyOriginResolution",
    "xx",
    "xy",
    "yx",
    "yy",
    "tx",
    "ty",
    "FrGA",
    "frameRate",
    "audioLevel",
    "rotation",
    "X   ",
    "Y   ",
    "redFloat",
    "greenFloat",
    "blueFloat",
    "imageResolution",
    "PuX0",
    "PuX1",
    "PuX2",
    "PuX3",
    "PuY0",
    "PuY1",
    "PuY2",
    "PuY3",
    "stylization",
    "cleanliness",
    "brushScale",
    "microBrush",
    "specularity",
    "PreferredResolution",
    "FrGL",
    "keyOriginLineWeight",
    "keyOriginLineArrWdth",
    "keyOriginLineArrLngth",
    "keyOriginPolyPixelHSF",
    "keyOriginPolyCornerRadius",
    "gradientAspectRatio"
  ],
  "UntF": [
    "sdwO",
    "hglO",
    "lagl",
    "Lald",
    "srgR",
    "blur",
    "Sftn",
    "Opct",
    "Dstn",
    "Angl",
    "Ckmt",
    "Nose",
    "Inpr",
    "ShdN",
    "strokeStyleLineWidth",
    "strokeStyleLineDashOffset",
    "strokeStyleOpacity",
    "H   ",
    "Top ",
    "Left",
    "Btom",
    "Rght",
    "Rslt",
    "topRight",
    "topLeft",
    "bottomLeft",
    "bottomRight",
    "ClNs",
    "Shrp",
    "fillOpacity",
    "keyOriginPolyStarRatio"
  ],
  "VlLs": [
    "Crv ",
    "Clrs",
    "Mnm ",
    "Mxm ",
    "Trns",
    "pathList",
    "keyRootDescriptorList",
    "strokeStyleLineDashSet",
    "FrLs",
    "slices",
    "LaSt",
    "Trnf",
    "nonAffineTransform",
    "keyDescriptorList",
    "guideIndeces",
    "gradientFillMulti",
    "solidFillMulti",
    "frameFXMulti",
    "innerShadowMulti",
    "dropShadowMulti",
    "FrIn",
    "FSts",
    "FsFr",
    "sheetTimelineOptions",
    "audioClipList",
    "trackList",
    "globalTrackList",
    "keyList",
    "audioClipList",
    "warpValues",
    "selectedPin",
    "Pts ",
    "SbpL",
    "pathComponents",
    "pinOffsets",
    "posFinalPins",
    "pinVertexIndices",
    "PinP",
    "PnRt",
    "PnOv",
    "PnDp",
    "filterFXList",
    "puppetShapeList",
    "ShrP",
    "channelDenoise",
    "Mtrx",
    "layerSettings",
    "list",
    "compList",
    "Adjs",
    "vertices",
    "warpedVertices",
    "quads",
    "indices",
    "Mpng",
    "textLayerSettingsWarpRect"
  ],
  "ObAr": ["meshPoints", "quiltSliceX", "quiltSliceY"],
  "obj ": ["null", "Chnl"],
  "Pth ": ["DspF"],
  "alis": ["alis"]
};
var channels = [
  "Rd  ",
  "Grn ",
  "Bl  ",
  "Yllw",
  "Ylw ",
  "Cyn ",
  "Mgnt",
  "Blck",
  "Gry ",
  "Lmnc",
  "A   ",
  "B   "
];
var doubleColorClasses = ["Grsc", "LbCl", "GRYC", "LABC"];
var cameraRawFilterClassID = "Adobe Camera Raw Filter";
var cameraRawFilterKeyTypes = {
  CrVe: "TEXT",
  PrVN: "long",
  PrVe: "long",
  WBal: "enum",
  Ex12: "doub",
  ShpR: "doub",
  "Crv ": "VlLs",
  CrvR: "VlLs",
  CrvG: "VlLs",
  CrvB: "VlLs"
};
var smartFilterKeyTypes = {
  // hue/saturation
  HStr: { Clrz: "bool" },
  Hst2: { LclR: "long", BgnR: "long", BgnS: "long", EndS: "long", EndR: "long", "H   ": "long", Strt: "long", Lght: "long" },
  // exposure
  Exps: { Exps: "doub", Ofst: "doub", gammaCorrection: "doub" },
  // color balance
  ClrB: { ShdL: "VlLs", MdtL: "VlLs", HghL: "VlLs", PrsL: "bool" },
  // photo filter
  photoFilter: { Dnst: "long", PrsL: "bool" },
  // channel mixer
  ChnM: { "Rd  ": "Objc", "Grn ": "Objc", "Bl  ": "Objc", "Gry ": "Objc" },
  ChMx: { "Rd  ": "UntF", "Grn ": "UntF", "Bl  ": "UntF", Cnst: "UntF" },
  // selective color
  SlcC: { Mthd: "enum", ClrC: "VlLs" },
  ClrC: { Clrs: "enum", "Cyn ": "UntF", Mgnt: "UntF", "Ylw ": "UntF", Blck: "UntF" },
  // posterize
  Pstr: { Lvls: "long" },
  // shadows/highlights
  adaptCorrect: { BlcC: "doub", WhtC: "doub", Cntr: "long", ClrC: "long" },
  // lens correction
  LnCr: {
    LnAg: "bool",
    LnAc: "bool",
    LnAv: "bool",
    LnAs: "bool",
    LnIp: "bool",
    LnFo: "doub",
    LnPr: "TEXT",
    LnPp: "TEXT",
    LnIa: "doub",
    LnI0: "doub",
    LnI1: "doub",
    LnI2: "doub",
    LnI3: "doub",
    LnRa: "doub",
    LnVp: "doub",
    LnHp: "doub",
    LnSi: "doub",
    LnFt: "long",
    LnSb: "doub",
    LnSt: "long",
    LnRc: "doub",
    LnGm: "doub",
    LnBy: "doub",
    LnNa: "long",
    LnIh: "long",
    LnIv: "long",
    LnIs: "Objc",
    LnNm: "bool"
  },
  // variations
  Vrtn: {
    RdGm: "doub",
    GrnG: "doub",
    BlGm: "doub",
    RdWh: "long",
    GrnW: "long",
    BlWh: "long",
    RdBl: "long",
    GrnB: "long",
    BlBl: "long",
    Strt: "long"
  }
};
function getSmartFilterKeyType(classId, key, value) {
  if (classId === filterGalleryClassID) {
    if (key === "GEfs") return "VlLs";
    if (typeof value === "number") return "long";
    if (typeof value === "boolean") return "bool";
    if (typeof value === "string") return "enum";
    return "sig" in value ? "Pth " : "Objc";
  }
  const types = ownValue(smartFilterKeyTypes, classId);
  return types && ownValue(types, key);
}
function guessOSType(value) {
  if (typeof value === "boolean") return "bool";
  if (typeof value === "number" && !Number.isInteger(value)) return "doub";
  if (Array.isArray(value)) return "VlLs";
  if (value && typeof value === "object") {
    if (typeof value._classID === "string") return "Objc";
    if (typeof value.classID === "string") return "type";
    if (typeof value.low === "number" && typeof value.high === "number") return "comp";
    if (typeof value.units === "string" && typeof value.value === "number") return "UntF";
  }
  return void 0;
}
var fieldToArrayType = {
  "null": "obj ",
  // list of references (path selection state)
  "Mnm ": "long",
  "Mxm ": "long",
  HtmlFileNameComponents: "long",
  // save for web output settings
  SavingFileNameComponents: "long",
  SliceFileNameComponents: "long",
  Inpt: "long",
  // levels filter
  Otpt: "long",
  // levels filter
  ShdL: "long",
  // color balance filter
  MdtL: "long",
  // color balance filter
  HghL: "long",
  // color balance filter
  ClrC: "Objc",
  // selective color filter
  GEfs: "Objc",
  // filter gallery filter
  FrLs: "long",
  strokeStyleLineDashSet: "UntF",
  Trnf: "doub",
  nonAffineTransform: "doub",
  keyDescriptorList: "Objc",
  keyRootDescriptorList: "Objc",
  pathList: "Objc",
  gradientFillMulti: "Objc",
  solidFillMulti: "Objc",
  frameFXMulti: "Objc",
  innerShadowMulti: "Objc",
  dropShadowMulti: "Objc",
  LaSt: "Objc",
  FrIn: "Objc",
  FSts: "Objc",
  FsFr: "long",
  blendOptions: "Objc",
  sheetTimelineOptions: "Objc",
  keyList: "Objc",
  warpValues: "doub",
  selectedPin: "long",
  "Pts ": "Objc",
  SbpL: "Objc",
  pathComponents: "Objc",
  pinOffsets: "doub",
  posFinalPins: "doub",
  pinVertexIndices: "long",
  PinP: "doub",
  PnRt: "long",
  PnOv: "bool",
  PnDp: "doub",
  filterFXList: "Objc",
  puppetShapeList: "Objc",
  ShrP: "Objc",
  channelDenoise: "Objc",
  Mtrx: "long",
  compList: "long",
  textLayerSettingsWarpRect: "doub",
  Chnl: "enum",
  indices: "long",
  Mpng: "long"
};
var fieldToType = {};
for (const type of Object.keys(typeToField)) {
  for (const field of typeToField[type]) {
    fieldToType[field] = type;
  }
}
for (const field of Object.keys(fieldToExtType)) {
  if (!fieldToType[field]) fieldToType[field] = "Objc";
}
for (const field of Object.keys(fieldToArrayExtType)) {
  fieldToArrayType[field] = "Objc";
}
var pixelSourceOriginRoot = "PixelSource.origin";
var layerStateRoot = "layerState";
function getTypeByKey(key, value, root, parent) {
  if (key === "presetKind") {
    return typeof value === "string" ? "enum" : "long";
  }
  if (key === "null" && root === "slices") {
    return "TEXT";
  } else if (key === "groupID") {
    return root === "slices" ? "long" : "TEXT";
  } else if (key === "Sz  ") {
    return "Wdth" in value ? "Objc" : "units" in value ? "UntF" : "doub";
  } else if (key === "Type") {
    return typeof value === "string" ? "enum" : "long";
  } else if (key === "AntA") {
    return typeof value === "string" ? "enum" : "bool";
  } else if ((key === "Hrzn" || key === "Vrtc") && (parent.Type === "keyType.Pstn" || parent._classID === "Ofst" || root === pixelSourceOriginRoot)) {
    return "long";
  } else if (key === "Hrzn" || key === "Vrtc" || key === "Top " || key === "Left" || key === "Btom" || key === "Rght") {
    if (root === "slices") return "long";
    return typeof value === "number" ? "doub" : "UntF";
  } else if (key === "Vrsn") {
    return typeof value === "number" ? "long" : "Objc";
  } else if (key === "Rd  " || key === "Grn " || key === "Bl  ") {
    return root === "artd" ? "long" : "doub";
  } else if (key === "Trnf") {
    return Array.isArray(value) ? "VlLs" : "Objc";
  } else if (key === "alpha" && root === "slices") {
    return "long";
  } else if ((key === "Inpt" || key === "Otpt") && parent._classID === "HsbP") {
    return "enum";
  } else if ((key === "Inpt" || key === "Otpt") && parent._classID === "LvlA") {
    return "VlLs";
  } else if (key === "Intr" && typeof value === "boolean") {
    return "bool";
  } else if (key === "PgPs") {
    return "enum";
  } else if (key === "LghD" && parent._classID === "oilPaint") {
    return "long";
  } else {
    return ownValue(fieldToType, key);
  }
}
function readAsciiStringOrClassId(reader) {
  const length = readInt32(reader);
  return readAsciiString(reader, length || 4);
}
function writeAsciiStringOrClassId(writer, value) {
  if (value.length === 4 && value !== "warp" && value !== "time" && value !== "hold" && value !== "list" && value !== "json") {
    writeInt32(writer, 0);
    writeSignature(writer, value);
  } else {
    writeInt32(writer, value.length);
    for (let i2 = 0; i2 < value.length; i2++) {
      writeUint8(writer, value.charCodeAt(i2));
    }
  }
}
function readDescriptorStructure(reader, includeClass, depth = 0) {
  const struct = readClassStructure(reader);
  consumeMemory(reader, NODE_COST);
  const object = includeClass ? { _name: struct.name, _classID: struct.classID } : {};
  const itemsCount = readUint32(reader);
  for (let i2 = 0; i2 < itemsCount; i2++) {
    const key = readAsciiStringOrClassId(reader);
    consumeMemory(reader, key.length);
    const type = readSignature(reader);
    const data = readOSType(reader, type, includeClass, depth + 1);
    setProperty(object, key, data);
  }
  return object;
}
var outputSettingsRoot = "outputSettings";
function writeDescriptorStructure(writer, name, classId, value, root) {
  if (writer.logMissingFeatures && !classId) writer.log("Missing classId for: ", name, classId, value);
  writeUnicodeStringWithPadding(writer, name);
  if (root === outputSettingsRoot && classId === "null") {
    writeInt32(writer, 4);
    writeSignature(writer, classId);
  } else {
    writeAsciiStringOrClassId(writer, classId);
  }
  const allKeys = Object.keys(value);
  const keys = allKeys.filter((key) => key !== "_name" && key !== "_classID" && value[key] !== void 0);
  writeUint32(writer, keys.length);
  for (const key of keys) {
    const filterKeyType = getSmartFilterKeyType(classId, key, value[key]);
    let type = filterKeyType ?? getTypeByKey(key, value[key], root, value);
    let childRoot = root;
    let extType = ownValue(fieldToExtType, key);
    if (classId === cameraRawFilterClassID) {
      type = ownValue(cameraRawFilterKeyTypes, key) ?? "long";
      childRoot = cameraRawFilterClassID;
    }
    if (key === "bounds" && root === "text") {
      extType = makeType("", "bounds");
    } else if (key === "origin") {
      type = root === "slices" ? "enum" : "Objc";
      if (classId === "PixelSource") {
        extType = nullType;
        childRoot = pixelSourceOriginRoot;
      }
    } else if (key === "Ofst" && root === layerStateRoot && typeof value[key].Hrzn === "number") {
      extType = nullType;
      childRoot = pixelSourceOriginRoot;
    } else if ((key === "Cyn " || key === "Mgnt" || key === "Ylw " || key === "Blck") && value._classID === "CMYC") {
      type = "doub";
    } else if (/^PN[a-z][a-z]$/.test(key)) {
      type = "TEXT";
    } else if (/^PT[a-z][a-z]$/.test(key)) {
      type = "long";
    } else if (/^PF[a-z][a-z]$/.test(key)) {
      type = "doub";
    } else if ((key === "Rds " || key === "Thsh") && typeof value[key] === "number" && value._classID === "SmrB") {
      type = "doub";
    } else if (key === "ClSz" || key === "Rds " || key === "Amnt") {
      type = typeof value[key] === "number" ? "long" : "UntF";
    } else if ((key === "sdwM" || key === "hglM") && typeof value[key] === "string") {
      type = "enum";
    } else if (key === "blur" && typeof value[key] === "string") {
      type = "enum";
    } else if (key === "Hght" && typeof value[key] === "number" && value._classID === "Embs") {
      type = "long";
    } else if (key === "Angl" && typeof value[key] === "number" && (value._classID === "Embs" || value._classID === "smartSharpen" || value._classID === "Twrl" || value._classID === "MtnB")) {
      type = "long";
    } else if (key === "Angl" && typeof value[key] === "number") {
      type = "doub";
    } else if (key === "bounds" && root === "slices") {
      type = "Objc";
      extType = makeType("", "Rct1");
    } else if (key === "Scl ") {
      if (typeof value[key] === "object" && "Hrzn" in value[key]) {
        type = "Objc";
        extType = nullType;
      } else if (typeof value[key] === "number") {
        type = "long";
      } else {
        type = "UntF";
      }
    } else if (key === "audioClipGroupList" && keys.length === 1) {
      type = "VlLs";
    } else if (key === "null" && isReferenceList(value[key])) {
      type = "VlLs";
    } else if ((key === "Strt" || key === "Brgh") && "H   " in value) {
      type = "doub";
    } else if (key === "Wdth" && typeof value[key] === "object") {
      type = "UntF";
    } else if (key === "Ofst" && typeof value[key] === "number") {
      type = "long";
    } else if (key === "Strt" && typeof value[key] === "object") {
      type = "Objc";
      extType = nullType;
    } else if (channels.indexOf(key) !== -1) {
      type = classId === "RGBC" && root !== "artd" || doubleColorClasses.indexOf(classId) !== -1 ? "doub" : "long";
    } else if (key === "profile") {
      type = classId === "printOutput" || classId === "proofSetup" ? "TEXT" : "tdta";
    } else if (key === "alis" && typeof value[key] === "string") {
      type = /[^\x00-\xff]/.test(value[key]) ? "TEXT" : "alis";
    } else if (key === "strokeStyleContent") {
      if (value[key]["Clr "]) {
        extType = makeType("", "solidColorLayer");
      } else if (value[key].Grad) {
        extType = makeType("", "gradientLayer");
      } else if (value[key].Ptrn) {
        extType = makeType("", "patternLayer");
      } else {
        writer.logMissingFeatures && writer.log("Invalid strokeStyleContent value", value[key]);
      }
    } else if (key === "bounds" && root === "quiltWarp") {
      extType = makeType("", "classFloatRect");
    }
    if (filterKeyType) type = filterKeyType;
    if (extType && extType.classID === "RGBC") {
      if ("H   " in value[key]) extType = { classID: "HSBC", name: "" };
      else if ("Cyn " in value[key]) extType = { classID: "CMYC", name: "" };
      else if ("Lmnc" in value[key]) extType = { classID: "LbCl", name: "" };
      else if ("Gry " in value[key]) extType = { classID: "Grsc", name: "" };
    }
    if (!type) type = guessOSType(value[key]);
    writeAsciiStringOrClassId(writer, key);
    writeSignature(writer, type || "long");
    writeOSType(writer, type || "long", value[key], key, extType, childRoot);
    if (writer.logMissingFeatures && !type) writer.log(`Missing descriptor field type for: '${key}' in`, value);
  }
}
var maxDescriptorDepth = 1e3;
function readOSType(reader, type, includeClass, depth) {
  if (depth > maxDescriptorDepth) throw new Error("Descriptor is nested too deeply");
  consumeMemory(reader, NODE_COST);
  switch (type) {
    case "obj ":
      return readReferenceStructure(reader);
    case "Objc":
    // Descriptor
    case "GlbO":
      return readDescriptorStructure(reader, includeClass, depth + 1);
    case "VlLs": {
      const length = readInt32(reader);
      const items = [];
      for (let i2 = 0; i2 < length; i2++) {
        const itemType = readSignature(reader);
        items.push(readOSType(reader, itemType, includeClass, depth + 1));
      }
      return items;
    }
    case "doub":
      return readFloat64(reader);
    case "UntF": {
      const units = readSignature(reader);
      const value = readFloat64(reader);
      const unit = unitsMap.get(units);
      if (!unit) throw new Error(`Invalid units: ${units}`);
      return { units: unit, value };
    }
    case "UnFl": {
      const units = readSignature(reader);
      const value = readFloat32(reader);
      const unit = unitsMap.get(units);
      if (!unit) throw new Error(`Invalid units: ${units}`);
      return { units: unit, value };
    }
    case "TEXT": {
      const value = readUnicodeString(reader);
      consumeMemory(reader, value.length * 2);
      return value;
    }
    case "enum": {
      const enumType = readAsciiStringOrClassId(reader);
      const value = readAsciiStringOrClassId(reader);
      consumeMemory(reader, enumType.length + value.length);
      return `${enumType}.${value}`;
    }
    case "long":
      return readInt32(reader);
    case "comp": {
      const high = readUint32(reader);
      const low = readUint32(reader);
      return { low, high };
    }
    case "bool":
      return !!readUint8(reader);
    case "type":
    // Class
    case "GlbC":
      return readClassStructure(reader);
    case "alis": {
      const length = readInt32(reader);
      const value = readAsciiString(reader, length);
      consumeMemory(reader, value.length);
      return value;
    }
    case "tdta": {
      const length = readInt32(reader);
      if (length > reader.view.byteLength - reader.offset) throw new Error(`Invalid tdta length: ${length}`);
      return readBytes(reader, length);
    }
    case "ObAr": {
      readInt32(reader);
      readUnicodeString(reader);
      readAsciiStringOrClassId(reader);
      const length = readInt32(reader);
      const items = [];
      for (let i2 = 0; i2 < length; i2++) {
        const type1 = readAsciiStringOrClassId(reader);
        readSignature(reader);
        readSignature(reader);
        const valuesCount = readInt32(reader);
        consumeMemory(reader, NODE_COST + type1.length + Math.max(0, valuesCount) * 8);
        const values = [];
        for (let j = 0; j < valuesCount; j++) {
          values.push(readFloat64(reader));
        }
        items.push({ type: type1, values });
      }
      return items;
    }
    case "Pth ": {
      readInt32(reader);
      const sig = readSignature(reader);
      readInt32LE(reader);
      const charsCount = readInt32LE(reader);
      const path = readUnicodeStringWithLengthLE(reader, charsCount);
      consumeMemory(reader, path.length * 2);
      return { sig, path };
    }
    default:
      throw new Error(`Invalid TySh descriptor OSType: ${type} at ${reader.offset.toString(16)}`);
  }
}
var ObArTypes = {
  meshPoints: "rationalPoint",
  quiltSliceX: "UntF",
  quiltSliceY: "UntF"
};
function writeOSType(writer, type, value, key, extType, root) {
  switch (type) {
    case "obj ":
      writeReferenceStructure(writer, key, value);
      break;
    case "Objc":
    // Descriptor
    case "GlbO": {
      if (typeof value !== "object") throw new Error(`Invalid struct value: ${JSON.stringify(value)}, key: ${key}`);
      if (!extType && !value._classID) throw new Error(`Missing ext type for: '${key}' (${JSON.stringify(value)})`);
      const name = value._name || extType?.name || "";
      const classID = value._classID || extType.classID;
      writeDescriptorStructure(writer, name, classID, value, root);
      break;
    }
    case "VlLs":
      if (!Array.isArray(value)) throw new Error(`Invalid list value: ${JSON.stringify(value)}, key: ${key}`);
      writeInt32(writer, value.length);
      for (let i2 = 0; i2 < value.length; i2++) {
        const type2 = root === cameraRawFilterClassID ? "long" : ownValue(fieldToArrayType, key) ?? guessOSType(value[i2]);
        writeSignature(writer, type2 || "long");
        writeOSType(writer, type2 || "long", value[i2], `${key}[]`, ownValue(fieldToArrayExtType, key), root);
        if (writer.logMissingFeatures && !type2) writer.log(`Missing descriptor array type for: '${key}' in`, value);
      }
      break;
    case "doub":
      if (typeof value !== "number") throw new Error(`Invalid number value: ${JSON.stringify(value)}, key: ${key}`);
      writeFloat64(writer, value);
      break;
    case "UntF": {
      const unit = unitsMapRev.get(value.units);
      if (!unit) throw new Error(`Invalid units: ${value.units} in ${key}`);
      if (typeof value.value !== "number") throw new Error(`Invalid number value: ${JSON.stringify(value)}, key: ${key}`);
      writeSignature(writer, unit);
      writeFloat64(writer, value.value);
      break;
    }
    case "UnFl": {
      const unit = unitsMapRev.get(value.units);
      if (!unit) throw new Error(`Invalid units: ${value.units} in ${key}`);
      if (typeof value.value !== "number") throw new Error(`Invalid number value: ${JSON.stringify(value)}, key: ${key}`);
      writeSignature(writer, unit);
      writeFloat32(writer, value.value);
      break;
    }
    case "TEXT":
      writeUnicodeStringWithPadding(writer, value);
      break;
    case "enum": {
      if (typeof value !== "string") throw new Error(`Invalid enum value: ${JSON.stringify(value)}, key: ${key}`);
      const [_type, val] = value.split(".");
      writeAsciiStringOrClassId(writer, _type);
      writeAsciiStringOrClassId(writer, val);
      break;
    }
    case "long":
      if (typeof value !== "number") throw new Error(`Invalid integer value: ${JSON.stringify(value)}, key: ${key}`);
      writeInt32(writer, Math.round(value));
      break;
    case "comp":
      if (!value || typeof value !== "object") throw new Error(`Invalid large integer value: ${JSON.stringify(value)}, key: ${key}`);
      writeUint32(writer, value.high >>> 0);
      writeUint32(writer, value.low >>> 0);
      break;
    case "bool":
      if (typeof value !== "boolean") throw new Error(`Invalid boolean value: ${JSON.stringify(value)}, key: ${key}`);
      writeUint8(writer, value ? 1 : 0);
      break;
    case "type":
    // Class
    case "GlbC":
      if (!value || typeof value !== "object") throw new Error(`Invalid class value: ${JSON.stringify(value)}, key: ${key}`);
      writeUnicodeStringWithPadding(writer, value.name || "");
      writeAsciiStringOrClassId(writer, value.classID);
      break;
    case "alis": {
      if (typeof value !== "string") throw new Error(`Invalid alias value: ${JSON.stringify(value)}, key: ${key}`);
      writeInt32(writer, value.length);
      for (let i2 = 0; i2 < value.length; i2++) {
        writeUint8(writer, value.charCodeAt(i2) & 255);
      }
      break;
    }
    case "tdta":
      writeInt32(writer, value.byteLength);
      writeBytes(writer, value);
      break;
    case "ObAr": {
      writeInt32(writer, 16);
      writeUnicodeStringWithPadding(writer, "");
      const type2 = ownValue(ObArTypes, key);
      if (!type2) throw new Error(`Not implemented ObArType for: ${key}`);
      writeAsciiStringOrClassId(writer, type2);
      writeInt32(writer, value.length);
      for (let i2 = 0; i2 < value.length; i2++) {
        writeAsciiStringOrClassId(writer, value[i2].type);
        writeSignature(writer, "UnFl");
        writeSignature(writer, "#Pxl");
        writeInt32(writer, value[i2].values.length);
        for (let j = 0; j < value[i2].values.length; j++) {
          if (typeof value[i2].values[j] !== "number") throw new Error(`Invalid number value: ${JSON.stringify(value[i2])}, key: ${key}`);
          writeFloat64(writer, value[i2].values[j]);
        }
      }
      break;
    }
    case "Pth ": {
      const path = value.path + "\0";
      const length = 4 + 4 + 4 + path.length * 2;
      writeInt32(writer, length);
      writeSignature(writer, value.sig);
      writeInt32LE(writer, length);
      writeInt32LE(writer, path.length);
      writeUnicodeStringWithoutLengthLE(writer, path);
      break;
    }
    default:
      throw new Error(`Not implemented descriptor OSType: ${type}`);
  }
}
var referenceTypes = ["prop", "Clss", "Enmr", "rele", "Idnt", "indx", "name"];
function isReferenceItem(value) {
  return !!value && typeof value === "object" && referenceTypes.indexOf(value.type) !== -1;
}
function isReferenceList(value) {
  return Array.isArray(value) && value.length > 0 && value.every((item) => Array.isArray(item));
}
function readReferenceStructure(reader) {
  const itemsCount = readInt32(reader);
  const items = [];
  for (let i2 = 0; i2 < itemsCount; i2++) {
    const type = readSignature(reader);
    consumeMemory(reader, NODE_COST);
    switch (type) {
      case "prop": {
        readClassStructure(reader);
        const value = readAsciiStringOrClassId(reader);
        consumeMemory(reader, value.length);
        items.push(value);
        break;
      }
      case "Clss":
        items.push(readClassStructure(reader));
        break;
      case "Enmr": {
        readClassStructure(reader);
        const typeID = readAsciiStringOrClassId(reader);
        const enumValue = readAsciiStringOrClassId(reader);
        consumeMemory(reader, typeID.length + enumValue.length);
        items.push(`${typeID}.${enumValue}`);
        break;
      }
      case "rele":
        readClassStructure(reader);
        items.push(readUint32(reader));
        break;
      case "Idnt":
      // Identifier
      case "indx":
        items.push(readInt32(reader));
        break;
      case "name": {
        readClassStructure(reader);
        const value = readUnicodeString(reader);
        consumeMemory(reader, value.length * 2);
        items.push(value);
        break;
      }
      default:
        throw new Error(`Invalid descriptor reference type: ${type}`);
    }
  }
  return items;
}
function guessReferenceItem(value) {
  if (typeof value === "string") {
    const match = /^([a-z ]{4}|[a-z]{5,})\.([a-z ]+)$/i.exec(value);
    if (match) {
      return { type: "Enmr", _name: "", _classID: match[1], typeID: match[1], enumValue: match[2] };
    } else {
      return { type: "name", _name: "", _classID: "Lyr ", value };
    }
  } else if (typeof value === "number") {
    return { type: "Idnt", value };
  } else if (value && typeof value === "object" && typeof value.classID === "string") {
    return { type: "Clss", _name: value.name || "", _classID: value.classID };
  } else {
    throw new Error(`Invalid descriptor reference value: ${JSON.stringify(value)}`);
  }
}
function pathSelectionStateToReference(items) {
  if (isReferenceList(items)) return items.map((item) => pathSelectionStateToReference(item));
  return items.map((value, index) => {
    const item = guessReferenceItem(value);
    if (item.type === "Enmr") {
      item._classID = index > 0 && item.typeID === "Ordn" ? "Lyr " : "Path";
    }
    return item;
  });
}
function writeReferenceStructure(writer, _key, items) {
  if (!Array.isArray(items)) throw new Error(`Invalid reference value: ${JSON.stringify(items)}, key: ${_key}`);
  writeInt32(writer, items.length);
  for (const value of items) {
    const item = isReferenceItem(value) ? value : guessReferenceItem(value);
    writeSignature(writer, item.type);
    switch (item.type) {
      case "prop":
        writeClassStructure(writer, item._name || "", item._classID);
        writeAsciiStringOrClassId(writer, item.keyID);
        break;
      case "Clss":
        writeClassStructure(writer, item._name || "", item._classID);
        break;
      case "Enmr":
        writeClassStructure(writer, item._name || "", item._classID);
        writeAsciiStringOrClassId(writer, item.typeID);
        writeAsciiStringOrClassId(writer, item.enumValue);
        break;
      case "rele":
        writeClassStructure(writer, item._name || "", item._classID);
        writeUint32(writer, item.value);
        break;
      case "Idnt":
      // Identifier
      case "indx":
        writeInt32(writer, item.value);
        break;
      case "name":
        writeClassStructure(writer, item._name || "", item._classID);
        writeUnicodeStringWithPadding(writer, `${item.value}`);
        break;
      default:
        throw new Error(`Invalid descriptor reference type: ${item.type}`);
    }
  }
  return items;
}
function readClassStructure(reader) {
  const name = readUnicodeString(reader);
  const classID = readAsciiStringOrClassId(reader);
  consumeMemory(reader, name.length * 2 + classID.length);
  return { name, classID };
}
function writeClassStructure(writer, name, classID) {
  writeUnicodeStringWithPadding(writer, name);
  writeAsciiStringOrClassId(writer, classID);
}
function readVersionAndDescriptor(reader, includeClass = false) {
  const version = readUint32(reader);
  if (version !== 16) throw new Error(`Invalid descriptor version: ${version}`);
  const desc = readWithinSection(reader, () => readDescriptorStructure(reader, includeClass));
  return desc;
}
function writeVersionAndDescriptor(writer, name, classID, descriptor, root = "") {
  writeUint32(writer, 16);
  writeDescriptorStructure(writer, name, classID, descriptor, root);
}
function horzVrtcToXY(hv) {
  return { x: hv.Hrzn, y: hv.Vrtc };
}
function xyToHorzVrtc(xy) {
  return { Hrzn: xy.x, Vrtc: xy.y };
}
function descBoundsToBounds(desc) {
  return {
    top: parseUnits(desc["Top "]),
    left: parseUnits(desc.Left),
    right: parseUnits(desc.Rght),
    bottom: parseUnits(desc.Btom)
  };
}
function boundsToDescBounds(bounds) {
  return {
    Left: unitsValue(bounds.left, "bounds.left"),
    ["Top "]: unitsValue(bounds.top, "bounds.top"),
    Rght: unitsValue(bounds.right, "bounds.right"),
    Btom: unitsValue(bounds.bottom, "bounds.bottom")
  };
}
function parseFxObject(fx) {
  const stroke = {
    enabled: !!fx.enab,
    position: FStl.decode(fx.Styl),
    fillType: FrFl.decode(fx.PntT),
    blendMode: BlnM.decode(fx["Md  "]),
    opacity: parsePercent(fx.Opct),
    size: parseUnitsOrNumber(fx["Sz  "])
    // stored as number (pixels) in old versions
  };
  if (fx.present !== void 0) stroke.present = fx.present;
  if (fx.showInDialog !== void 0) stroke.showInDialog = fx.showInDialog;
  if (fx.overprint !== void 0) stroke.overprint = fx.overprint;
  if (fx["Clr "]) stroke.color = parseColor(fx["Clr "]);
  if (fx.Grad) stroke.gradient = parseGradientContent(fx);
  if (fx.Ptrn) stroke.pattern = parsePatternContent(fx);
  return stroke;
}
function serializeFxObject(stroke) {
  let FrFX = {};
  FrFX.enab = !!stroke.enabled;
  if (stroke.present !== void 0) FrFX.present = !!stroke.present;
  if (stroke.showInDialog !== void 0) FrFX.showInDialog = !!stroke.showInDialog;
  FrFX.Styl = FStl.encode(stroke.position);
  FrFX.PntT = FrFl.encode(stroke.fillType);
  FrFX["Md  "] = BlnM.encode(stroke.blendMode);
  FrFX.Opct = unitsPercent(stroke.opacity ?? 1);
  FrFX["Sz  "] = unitsValue(stroke.size ?? { units: "Pixels", value: 3 }, "size");
  if (stroke.color) FrFX["Clr "] = serializeColor(stroke.color);
  if (stroke.gradient) FrFX = { ...FrFX, ...serializeGradientContent(stroke.gradient) };
  if (stroke.pattern) FrFX = { ...FrFX, ...serializePatternContent(stroke.pattern) };
  if (stroke.overprint !== void 0) FrFX.overprint = !!stroke.overprint;
  return FrFX;
}
function serializeEffects(e, writer, multi) {
  const info = multi ? {
    "Scl ": unitsPercentF(e.scale ?? 1),
    masterFXSwitch: !e.disabled
  } : {
    masterFXSwitch: !e.disabled,
    "Scl ": unitsPercentF(e.scale ?? 1)
  };
  const arrayKeys = ["dropShadow", "innerShadow", "solidFill", "gradientOverlay", "stroke"];
  for (const key of arrayKeys) {
    if (e[key] && !Array.isArray(e[key])) throw new Error(`${key} should be an array`);
  }
  const useMulti = (arr) => !!arr && arr.length > 1 && multi;
  const useSingle = (arr) => !!arr && arr.length >= 1 && (!multi || arr.length === 1);
  if (useSingle(e.dropShadow)) info.DrSh = serializeEffectObject(e.dropShadow[0], "dropShadow", writer);
  if (useMulti(e.dropShadow)) info.dropShadowMulti = e.dropShadow.map((i2) => serializeEffectObject(i2, "dropShadow", writer));
  if (useSingle(e.innerShadow)) info.IrSh = serializeEffectObject(e.innerShadow[0], "innerShadow", writer);
  if (useMulti(e.innerShadow)) info.innerShadowMulti = e.innerShadow.map((i2) => serializeEffectObject(i2, "innerShadow", writer));
  if (e.outerGlow) info.OrGl = serializeEffectObject(e.outerGlow, "outerGlow", writer);
  if (useMulti(e.solidFill)) info.solidFillMulti = e.solidFill.map((i2) => serializeEffectObject(i2, "solidFill", writer));
  if (useMulti(e.gradientOverlay)) info.gradientFillMulti = e.gradientOverlay.map((i2) => serializeEffectObject(i2, "gradientOverlay", writer));
  if (useMulti(e.stroke)) info.frameFXMulti = e.stroke.map((i2) => serializeFxObject(i2));
  if (e.innerGlow) info.IrGl = serializeEffectObject(e.innerGlow, "innerGlow", writer);
  if (e.bevel) info.ebbl = serializeEffectObject(e.bevel, "bevel", writer);
  if (useSingle(e.solidFill)) info.SoFi = serializeEffectObject(e.solidFill[0], "solidFill", writer);
  if (e.patternOverlay) info.patternFill = serializeEffectObject(e.patternOverlay, "patternOverlay", writer);
  if (useSingle(e.gradientOverlay)) info.GrFl = serializeEffectObject(e.gradientOverlay[0], "gradientOverlay", writer);
  if (e.satin) info.ChFX = serializeEffectObject(e.satin, "satin", writer);
  if (useSingle(e.stroke)) info.FrFX = serializeFxObject(e.stroke?.[0]);
  if (multi) {
    info.numModifyingFX = 0;
    for (const key of Object.keys(e)) {
      const value = e[key];
      if (value == null || typeof value !== "object") continue;
      if (Array.isArray(value)) {
        for (const effect of value) {
          if (effect?.enabled) info.numModifyingFX++;
        }
      } else if (value.enabled) {
        info.numModifyingFX++;
      }
    }
  }
  return info;
}
function parseEffects(info, reader) {
  const effects = {};
  const { _name, _classID, "Scl ": scale, masterFXSwitch, DrSh, dropShadowMulti, IrSh, innerShadowMulti, OrGl, IrGl, ebbl, SoFi, solidFillMulti, patternFill, GrFl, gradientFillMulti, ChFX, FrFX, frameFXMulti, numModifyingFX, ...rest } = info;
  if (!masterFXSwitch) effects.disabled = true;
  if (scale) effects.scale = parsePercent(scale);
  if (DrSh) effects.dropShadow = [parseEffectObject(DrSh, reader)];
  if (dropShadowMulti) effects.dropShadow = dropShadowMulti.map((i2) => parseEffectObject(i2, reader));
  if (IrSh) effects.innerShadow = [parseEffectObject(IrSh, reader)];
  if (innerShadowMulti) effects.innerShadow = innerShadowMulti.map((i2) => parseEffectObject(i2, reader));
  if (OrGl) effects.outerGlow = parseEffectObject(OrGl, reader);
  if (IrGl) effects.innerGlow = parseEffectObject(IrGl, reader);
  if (ebbl) effects.bevel = parseEffectObject(ebbl, reader, "bevel");
  if (SoFi) effects.solidFill = [parseEffectObject(SoFi, reader)];
  if (solidFillMulti) effects.solidFill = solidFillMulti.map((i2) => parseEffectObject(i2, reader));
  if (patternFill) effects.patternOverlay = parseEffectObject(patternFill, reader);
  if (GrFl) effects.gradientOverlay = [parseEffectObject(GrFl, reader)];
  if (gradientFillMulti) effects.gradientOverlay = gradientFillMulti.map((i2) => parseEffectObject(i2, reader));
  if (ChFX) effects.satin = parseEffectObject(ChFX, reader);
  if (FrFX) effects.stroke = [parseFxObject(FrFX)];
  if (frameFXMulti) effects.stroke = frameFXMulti.map((i2) => parseFxObject(i2));
  if (reader.logMissingFeatures && Object.keys(rest).length) reader.log("Unhandled effect keys:", rest);
  return effects;
}
function parseKeyList(keyList, reader) {
  const keys = [];
  for (let j = 0; j < keyList.length; j++) {
    const key = keyList[j];
    const { time: { denominator, numerator }, selected, animKey } = key;
    const time = { numerator, denominator };
    const interpolation = animInterpStyleEnum.decode(key.animInterpStyle);
    switch (animKey.Type) {
      case "keyType.Opct":
        keys.push({ interpolation, time, selected, type: "opacity", value: parsePercent(animKey.Opct) });
        break;
      case "keyType.Pstn":
        keys.push({ interpolation, time, selected, type: "position", x: animKey.Hrzn, y: animKey.Vrtc });
        break;
      case "keyType.Trnf":
        keys.push({
          interpolation,
          time,
          selected,
          type: "transform",
          scale: horzVrtcToXY(animKey["Scl "]),
          skew: horzVrtcToXY(animKey.Skew),
          rotation: animKey.rotation,
          translation: horzVrtcToXY(animKey.translation)
        });
        break;
      case "keyType.sheetStyle": {
        const key2 = { interpolation, time, selected, type: "style" };
        if (animKey.sheetStyle.Lefx) key2.style = parseEffects(animKey.sheetStyle.Lefx, reader);
        keys.push(key2);
        break;
      }
      case "keyType.globalLighting": {
        keys.push({
          interpolation,
          time,
          selected,
          type: "globalLighting",
          globalAngle: animKey.gblA,
          globalAltitude: animKey.globalAltitude
        });
        break;
      }
      default:
        throw new Error(`Unsupported keyType value`);
    }
  }
  return keys;
}
function serializeKeyList(keys, writer) {
  const keyList = [];
  for (let j = 0; j < keys.length; j++) {
    const key = keys[j];
    const { time, selected = false, interpolation } = key;
    const animInterpStyle = animInterpStyleEnum.encode(interpolation);
    let animKey;
    switch (key.type) {
      case "opacity":
        animKey = { Type: "keyType.Opct", Opct: unitsPercent(key.value) };
        break;
      case "position":
        animKey = { Type: "keyType.Pstn", Hrzn: key.x, Vrtc: key.y };
        break;
      case "transform":
        animKey = { Type: "keyType.Trnf", "Scl ": xyToHorzVrtc(key.scale), Skew: xyToHorzVrtc(key.skew), rotation: key.rotation, translation: xyToHorzVrtc(key.translation) };
        break;
      case "style":
        animKey = { Type: "keyType.sheetStyle", sheetStyle: { Vrsn: 1, blendOptions: {} } };
        if (key.style) animKey.sheetStyle = { Vrsn: 1, Lefx: serializeEffects(key.style, writer, false), blendOptions: {} };
        break;
      case "globalLighting": {
        animKey = { Type: "keyType.globalLighting", gblA: key.globalAngle, globalAltitude: key.globalAltitude };
        break;
      }
      default:
        throw new Error(`Unsupported keyType value`);
    }
    keyList.push({ Vrsn: 1, animInterpStyle, time, animKey, selected });
  }
  return keyList;
}
function parseTrackList(trackList, reader) {
  const tracks = [];
  for (let i2 = 0; i2 < trackList.length; i2++) {
    const tr = trackList[i2];
    const track = {
      type: stdTrackID.decode(tr.trackID),
      enabled: tr.enab,
      keys: parseKeyList(tr.keyList, reader)
    };
    if (tr.effectParams) {
      track.effectParams = {
        fillCanvas: tr.effectParams.fillCanvas,
        zoomOrigin: tr.effectParams.zoomOrigin,
        keys: parseKeyList(tr.effectParams.keyList, reader)
      };
    }
    tracks.push(track);
  }
  return tracks;
}
function serializeTrackList(tracks, writer) {
  const trackList = [];
  for (let i2 = 0; i2 < tracks.length; i2++) {
    const t = tracks[i2];
    trackList.push({
      trackID: stdTrackID.encode(t.type),
      Vrsn: 1,
      enab: !!t.enabled,
      Effc: !!t.effectParams,
      ...t.effectParams ? {
        effectParams: {
          keyList: serializeKeyList(t.effectParams.keys, writer),
          fillCanvas: t.effectParams.fillCanvas,
          zoomOrigin: t.effectParams.zoomOrigin
        }
      } : {},
      keyList: serializeKeyList(t.keys, writer)
    });
  }
  return trackList;
}
function parseEffectObject(obj, reader, objName) {
  const result = {};
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    switch (key) {
      case "enab":
        result.enabled = !!val;
        break;
      case "uglg":
        result.useGlobalLight = !!val;
        break;
      case "AntA":
        result.antialiased = !!val;
        break;
      case "Algn":
        result.align = !!val;
        break;
      case "Dthr":
        result.dither = !!val;
        break;
      case "Invr":
        result.invert = !!val;
        break;
      case "Rvrs":
        result.reverse = !!val;
        break;
      case "Clr ":
        result.color = parseColor(val);
        break;
      case "hglC":
        result.highlightColor = parseColor(val);
        break;
      case "sdwC":
        result.shadowColor = parseColor(val);
        break;
      case "Styl":
        result.position = FStl.decode(val);
        break;
      case "Md  ":
        result.blendMode = BlnM.decode(val);
        break;
      case "hglM":
        result.highlightBlendMode = BlnM.decode(val);
        break;
      case "sdwM":
        result.shadowBlendMode = BlnM.decode(val);
        break;
      case "bvlS":
        result.style = BESl.decode(val);
        break;
      case "bvlD":
        result.direction = BESs.decode(val);
        break;
      case "bvlT":
        result.technique = bvlT.decode(val);
        break;
      case "GlwT":
        result.technique = BETE.decode(val);
        break;
      case "glwS":
        result.source = IGSr.decode(val);
        break;
      case "Type":
        result.type = GrdT.decode(val);
        break;
      case "gs99":
      // gradient overlay
      case "gradientsInterpolationMethod":
        result.interpolationMethod = gradientInterpolationMethodType.decode(val);
        break;
      case "Opct":
        result.opacity = parsePercent(val);
        break;
      case "hglO":
        result.highlightOpacity = parsePercent(val);
        break;
      case "sdwO":
        result.shadowOpacity = parsePercent(val);
        break;
      case "lagl":
        result.angle = parseAngle(val);
        break;
      case "Angl":
        result.angle = parseAngle(val);
        break;
      case "Lald":
        result.altitude = parseAngle(val);
        break;
      case "Sftn":
        result.soften = parseUnits(val);
        break;
      case "srgR":
        result.strength = parsePercent(val);
        break;
      case "blur":
        result.size = parseUnits(val);
        break;
      case "Nose":
        result.noise = parsePercent(val);
        break;
      case "Inpr":
        result.range = parsePercent(val);
        break;
      case "Ckmt":
        result.choke = parseUnits(val);
        break;
      case "ShdN":
        result.jitter = parsePercent(val);
        break;
      case "Dstn":
        result.distance = parseUnits(val);
        break;
      case "Scl ":
        result.scale = parsePercent(val);
        break;
      case "Ptrn":
        result.pattern = { name: val["Nm  "], id: val.Idnt };
        break;
      case "phase":
        result.phase = parsePhase(val);
        break;
      case "Ofst":
        result.offset = { x: parsePercent(val.Hrzn), y: parsePercent(val.Vrtc) };
        break;
      case "MpgS":
      case "TrnS": {
        const contour = {
          name: val["Nm  "],
          curve: val["Crv "].map((p) => p.Cnty !== void 0 ? { x: p.Hrzn, y: p.Vrtc, curved: p.Cnty } : { x: p.Hrzn, y: p.Vrtc })
        };
        if (objName === "bevel" && key === "MpgS") {
          result.shapeContour = contour;
        } else {
          result.contour = contour;
        }
        break;
      }
      case "Grad":
        result.gradient = parseGradient(val);
        break;
      case "useTexture":
      case "useShape":
      case "layerConceals":
      case "present":
      case "showInDialog":
      case "antialiasGloss":
        result[key] = val;
        break;
      case "_name":
      case "_classID":
        break;
      default:
        reader.logMissingFeatures && reader.log(`Invalid effect key: '${key}', value:`, val);
    }
  }
  return result;
}
function serializeEffectObject(obj, objName, writer) {
  const result = {
    enab: false
  };
  if (objName === "dropShadow") {
    result.TrnS = { "Nm  ": "", "Crv ": [] };
  }
  for (const objKey of Object.keys(obj)) {
    const key = objKey;
    const val = obj[key];
    if (val === void 0) continue;
    switch (key) {
      case "enabled":
        result.enab = !!val;
        break;
      case "useGlobalLight":
        result.uglg = !!val;
        break;
      case "antialiased":
        result.AntA = !!val;
        break;
      case "align":
        result.Algn = !!val;
        break;
      case "dither":
        result.Dthr = !!val;
        break;
      case "invert":
        result.Invr = !!val;
        break;
      case "reverse":
        result.Rvrs = !!val;
        break;
      case "color":
        result["Clr "] = serializeColor(val);
        break;
      case "highlightColor":
        result.hglC = serializeColor(val);
        break;
      case "shadowColor":
        result.sdwC = serializeColor(val);
        break;
      case "position":
        result.Styl = FStl.encode(val);
        break;
      case "blendMode":
        result["Md  "] = BlnM.encode(val);
        break;
      case "highlightBlendMode":
        result.hglM = BlnM.encode(val);
        break;
      case "shadowBlendMode":
        result.sdwM = BlnM.encode(val);
        break;
      case "style":
        result.bvlS = BESl.encode(val);
        break;
      case "direction":
        result.bvlD = BESs.encode(val);
        break;
      case "technique":
        if (objName === "bevel") {
          result.bvlT = bvlT.encode(val);
        } else {
          result.GlwT = BETE.encode(val);
        }
        break;
      case "source":
        result.glwS = IGSr.encode(val);
        break;
      case "type":
        result.Type = GrdT.encode(val);
        break;
      case "interpolationMethod":
        result[objName === "outerGlow" || objName === "innerGlow" ? "gradientsInterpolationMethod" : "gs99"] = gradientInterpolationMethodType.encode(val);
        break;
      case "opacity":
        result.Opct = unitsPercent(val);
        break;
      case "highlightOpacity":
        result.hglO = unitsPercent(val);
        break;
      case "shadowOpacity":
        result.sdwO = unitsPercent(val);
        break;
      case "angle":
        if (objName === "gradientOverlay" || objName === "patternOverlay") {
          result.Angl = unitsAngle(val);
        } else {
          result.lagl = unitsAngle(val);
        }
        break;
      case "altitude":
        result.Lald = unitsAngle(val);
        break;
      case "soften":
        result.Sftn = unitsValue(val, key);
        break;
      case "strength":
        result.srgR = unitsPercent(val);
        break;
      case "size":
        result.blur = unitsValue(val, key);
        break;
      case "noise":
        result.Nose = unitsPercent(val);
        break;
      case "range":
        result.Inpr = unitsPercent(val);
        break;
      case "choke":
        result.Ckmt = unitsValue(val, key);
        break;
      case "jitter":
        result.ShdN = unitsPercent(val);
        break;
      case "distance":
        result.Dstn = unitsValue(val, key);
        break;
      case "scale":
        result["Scl "] = unitsPercent(val);
        break;
      case "pattern":
        result.Ptrn = { "Nm  ": val.name, Idnt: val.id };
        break;
      case "phase":
        result.phase = { Hrzn: val.x, Vrtc: val.y };
        break;
      case "offset":
        result.Ofst = { Hrzn: unitsPercentF(val.x), Vrtc: unitsPercentF(val.y) };
        break;
      case "contour":
        result[objName === "satin" ? "MpgS" : "TrnS"] = serializeContour(val);
        break;
      case "shapeContour":
        result.MpgS = serializeContour(val);
        break;
      case "gradient":
        result.Grad = serializeGradient(val);
        break;
      case "useTexture":
      case "useShape":
      case "layerConceals":
      case "present":
      case "showInDialog":
      case "antialiasGloss":
        result[key] = val;
        break;
      default:
        writer.logMissingFeatures && writer.log(`Invalid effect key: '${key}', value:`, val);
    }
  }
  return result;
}
function serializeContour(contour) {
  return {
    "Nm  ": contour.name,
    "Crv ": contour.curve.map((p) => p.curved !== void 0 ? { Hrzn: p.x, Vrtc: p.y, Cnty: !!p.curved } : { Hrzn: p.x, Vrtc: p.y })
  };
}
function parseGradient(grad) {
  if (grad.GrdF === "GrdF.CstS") {
    const samples = 4096;
    return {
      type: "solid",
      name: grad["Nm  "],
      smoothness: grad.Intr / 4096,
      colorStops: grad.Clrs.map((s) => {
        const stop = {
          color: s["Clr "] ? parseColor(s["Clr "]) : { r: 0, g: 0, b: 0 },
          location: s.Lctn / samples,
          midpoint: s.Mdpn / 100
        };
        if (s.Type) {
          try {
            const type = Clry.decode(s.Type);
            if (type !== "user") stop.type = type;
          } catch {
          }
        }
        return stop;
      }),
      opacityStops: grad.Trns.map((s) => ({
        opacity: parsePercent(s.Opct),
        location: s.Lctn / samples,
        midpoint: s.Mdpn / 100
      }))
    };
  } else {
    return {
      type: "noise",
      name: grad["Nm  "],
      roughness: grad.Smth / 4096,
      colorModel: ClrS.decode(grad.ClrS),
      randomSeed: grad.RndS,
      restrictColors: !!grad.VctC,
      addTransparency: !!grad.ShTr,
      min: grad["Mnm "].map((x2) => x2 / 100),
      max: grad["Mxm "].map((x2) => x2 / 100)
    };
  }
}
function serializeGradient(grad) {
  if (grad.type === "solid") {
    const samples = 4096;
    return {
      "Nm  ": grad.name || "",
      GrdF: "GrdF.CstS",
      Intr: Math.round((grad.smoothness ?? 1) * 4096),
      Clrs: grad.colorStops.map((s) => ({
        "Clr ": serializeColor(s.color),
        Type: Clry.encode(s.type ?? "user"),
        Lctn: Math.round(s.location * samples),
        Mdpn: Math.round((s.midpoint ?? 0.5) * 100)
      })),
      Trns: grad.opacityStops.map((s) => ({
        Opct: unitsPercentF(s.opacity),
        Lctn: Math.round(s.location * samples),
        Mdpn: Math.round((s.midpoint ?? 0.5) * 100)
      }))
    };
  } else {
    return {
      GrdF: "GrdF.ClNs",
      "Nm  ": grad.name || "",
      ShTr: !!grad.addTransparency,
      VctC: !!grad.restrictColors,
      ClrS: ClrS.encode(grad.colorModel),
      RndS: grad.randomSeed || 0,
      Smth: Math.round((grad.roughness ?? 1) * 4096),
      "Mnm ": (grad.min || [0, 0, 0, 0]).map((x2) => Math.round(x2 * 100)),
      "Mxm ": (grad.max || [1, 1, 1, 1]).map((x2) => Math.round(x2 * 100))
    };
  }
}
function parseGradientContent(descriptor) {
  const result = parseGradient(descriptor.Grad);
  result.style = GrdT.decode(descriptor.Type);
  if (descriptor.Dthr !== void 0) result.dither = descriptor.Dthr;
  if (descriptor.gradientsInterpolationMethod !== void 0) result.interpolationMethod = gradientInterpolationMethodType.decode(descriptor.gradientsInterpolationMethod);
  if (descriptor.Rvrs !== void 0) result.reverse = descriptor.Rvrs;
  if (descriptor.Angl !== void 0) result.angle = parseAngle(descriptor.Angl);
  if (descriptor["Scl "] !== void 0) result.scale = parsePercent(descriptor["Scl "]);
  if (descriptor.Algn !== void 0) result.align = descriptor.Algn;
  if (descriptor.Ofst !== void 0) {
    result.offset = {
      x: parsePercent(descriptor.Ofst.Hrzn),
      y: parsePercent(descriptor.Ofst.Vrtc)
    };
  }
  if (descriptor.gradientAspectRatio !== void 0) result.aspectRatio = descriptor.gradientAspectRatio;
  if (descriptor.noisePreSeed !== void 0) result.noisePreSeed = descriptor.noisePreSeed;
  return result;
}
function parsePhase({ Hrzn, Vrtc }) {
  return {
    x: typeof Hrzn === "number" ? Hrzn : Hrzn.value,
    y: typeof Vrtc === "number" ? Vrtc : Vrtc.value
  };
}
function parsePatternContent(descriptor) {
  const result = {
    name: descriptor.Ptrn["Nm  "],
    id: descriptor.Ptrn.Idnt
  };
  if (descriptor.Algn !== void 0) result.align = descriptor.Algn;
  if (descriptor.Lnkd !== void 0) result.linked = descriptor.Lnkd;
  if (descriptor.phase !== void 0) result.phase = parsePhase(descriptor.phase);
  if (descriptor["Scl "] !== void 0) result.scale = parsePercent(descriptor["Scl "]);
  if (descriptor.Angl !== void 0) result.angle = parseAngle(descriptor.Angl);
  return result;
}
function parseVectorContent(descriptor) {
  if ("Grad" in descriptor) {
    return parseGradientContent(descriptor);
  } else if ("Ptrn" in descriptor) {
    return { type: "pattern", ...parsePatternContent(descriptor) };
  } else if ("Clr " in descriptor) {
    return { type: "color", color: parseColor(descriptor["Clr "]) };
  } else {
    throw new Error("Invalid vector content");
  }
}
function serializeGradientContent(content) {
  const result = {};
  if (content.dither !== void 0) result.Dthr = content.dither;
  if (content.interpolationMethod !== void 0) result.gradientsInterpolationMethod = gradientInterpolationMethodType.encode(content.interpolationMethod);
  if (content.reverse !== void 0) result.Rvrs = content.reverse;
  if (content.aspectRatio !== void 0) result.gradientAspectRatio = content.aspectRatio;
  if (content.angle !== void 0) result.Angl = unitsAngle(content.angle);
  result.Type = GrdT.encode(content.style);
  if (content.align !== void 0) result.Algn = content.align;
  if (content.scale !== void 0) result["Scl "] = unitsPercentF(content.scale);
  if (content.offset) {
    result.Ofst = {
      Hrzn: unitsPercentF(content.offset.x),
      Vrtc: unitsPercentF(content.offset.y)
    };
  }
  if (content.noisePreSeed !== void 0) result.noisePreSeed = content.noisePreSeed;
  result.Grad = serializeGradient(content);
  return result;
}
function serializePatternContent(content) {
  const result = {
    Ptrn: {
      "Nm  ": content.name || "",
      Idnt: content.id || ""
    }
  };
  if (content.align !== void 0) result.Algn = !!content.align;
  if (content.linked !== void 0) result.Lnkd = !!content.linked;
  if (content.phase !== void 0) result.phase = { Hrzn: content.phase.x, Vrtc: content.phase.y };
  if (content.scale !== void 0) result["Scl "] = unitsPercentF(content.scale);
  if (content.angle !== void 0) result.Angl = unitsAngle(content.angle);
  return result;
}
function serializeVectorContent(content) {
  if (content.type === "color") {
    return { key: "SoCo", descriptor: { "Clr ": serializeColor(content.color) } };
  } else if (content.type === "pattern") {
    return { key: "PtFl", descriptor: serializePatternContent(content) };
  } else {
    return { key: "GdFl", descriptor: serializeGradientContent(content) };
  }
}
var colorConversions = {
  // key: [descriptor -> color, color -> descriptor]
  "H   ": [(x2) => x2 / 360, (x2) => x2 * 360],
  // angle
  Strt: [(x2) => x2 / 100, (x2) => x2 * 100],
  Brgh: [(x2) => x2 / 100, (x2) => x2 * 100],
  "Cyn ": [(x2) => x2 * 255 / 100, (x2) => x2 * 100 / 255],
  Mgnt: [(x2) => x2 * 255 / 100, (x2) => x2 * 100 / 255],
  "Ylw ": [(x2) => x2 * 255 / 100, (x2) => x2 * 100 / 255],
  Blck: [(x2) => x2 * 255 / 100, (x2) => x2 * 100 / 255],
  "Gry ": [(x2) => x2 * 255 / 100, (x2) => x2 * 100 / 255],
  Lmnc: [(x2) => x2 / 100, (x2) => x2 * 100],
  "A   ": [normalizeLabAB, denormalizeLabAB],
  "B   ": [normalizeLabAB, denormalizeLabAB]
};
function colorToDescriptorValue(key, value) {
  const conversion = colorConversions[key];
  if (!conversion) return value;
  const [from, to] = conversion;
  const result = to(value);
  if (!isFinite(result)) return result;
  for (let precision = 1; precision < 17; precision++) {
    const candidate = +result.toPrecision(precision);
    if (from(candidate) === value) return candidate;
  }
  return result;
}
function isBookColor(color2) {
  return color2._classID === "BkCl" || "Bk  " in color2 || "bookID" in color2;
}
function parseColor(color2) {
  const result = parseColorValues(color2);
  if (isBookColor(color2)) {
    const book = color2;
    const key = book.bookKey;
    result.book = {
      book: book["Bk  "] ?? "",
      name: book["Nm  "] ?? "",
      bookID: book.bookID ?? 0,
      bookKey: typeof key === "string" ? key : key ? String.fromCharCode(...Array.from(key)) : ""
    };
  }
  return result;
}
function parseColorValues(color2) {
  if ("H   " in color2) {
    return { h: parsePercentOrAngle(color2["H   "]), s: color2.Strt / 100, b: color2.Brgh / 100 };
  } else if ("Rd  " in color2) {
    return { r: color2["Rd  "], g: color2["Grn "], b: color2["Bl  "] };
  } else if ("Cyn " in color2) {
    return {
      c: color2["Cyn "] * 255 / 100,
      m: color2.Mgnt * 255 / 100,
      y: color2["Ylw "] * 255 / 100,
      k: color2.Blck * 255 / 100
    };
  } else if ("Gry " in color2) {
    return { k: color2["Gry "] * 255 / 100 };
  } else if ("Lmnc" in color2) {
    return { l: color2.Lmnc / 100, a: normalizeLabAB(color2["A   "]), b: normalizeLabAB(color2["B   "]) };
  } else if ("redFloat" in color2) {
    return { fr: color2.redFloat, fg: color2.greenFloat, fb: color2.blueFloat };
  } else if (isBookColor(color2)) {
    return { r: 0, g: 0, b: 0 };
  } else {
    throw new Error("Unsupported color descriptor");
  }
}
function serializeColor(color2) {
  const result = serializeColorValues(color2);
  if (color2?.book) {
    const { book, name, bookID, bookKey } = color2.book;
    const key = new Uint8Array(bookKey.length);
    for (let i2 = 0; i2 < key.length; i2++) key[i2] = bookKey.charCodeAt(i2) & 255;
    Object.assign(result, { "Bk  ": book, "Nm  ": name, bookID, bookKey: key });
  }
  return result;
}
function serializeColorValues(color2) {
  if (!color2) {
    return { _name: "", _classID: "RGBC", "Rd  ": 0, "Grn ": 0, "Bl  ": 0 };
  } else if ("r" in color2) {
    return { _name: "", _classID: "RGBC", "Rd  ": color2.r || 0, "Grn ": color2.g || 0, "Bl  ": color2.b || 0 };
  } else if ("fr" in color2) {
    return { _name: "", _classID: "RGBC", redFloat: color2.fr, greenFloat: color2.fg, blueFloat: color2.fb };
  } else if ("h" in color2) {
    return {
      _name: "",
      _classID: "HSBC",
      "H   ": unitsAngle(colorToDescriptorValue("H   ", color2.h || 0)),
      Strt: colorToDescriptorValue("Strt", color2.s || 0),
      Brgh: colorToDescriptorValue("Brgh", color2.b || 0)
    };
  } else if ("c" in color2) {
    return {
      _name: "",
      _classID: "CMYC",
      "Cyn ": colorToDescriptorValue("Cyn ", color2.c || 0),
      Mgnt: colorToDescriptorValue("Mgnt", color2.m || 0),
      "Ylw ": colorToDescriptorValue("Ylw ", color2.y || 0),
      Blck: colorToDescriptorValue("Blck", color2.k || 0)
    };
  } else if ("l" in color2) {
    return {
      _name: "",
      _classID: "LbCl",
      Lmnc: colorToDescriptorValue("Lmnc", color2.l || 0),
      "A   ": colorToDescriptorValue("A   ", color2.a || 0),
      "B   ": colorToDescriptorValue("B   ", color2.b || 0)
    };
  } else if ("k" in color2) {
    return { _name: "", _classID: "Grsc", "Gry ": colorToDescriptorValue("Gry ", color2.k || 0) };
  } else {
    throw new Error("Invalid color value");
  }
}
function parseAngle(x2) {
  if (x2 === void 0) return 0;
  if (x2.units !== "Angle") throw new Error(`Invalid units: ${x2.units}`);
  return x2.value;
}
function parsePercent(x2) {
  if (x2 === void 0) return 1;
  if (x2.units !== "Percent") throw new Error(`Invalid units: ${x2.units}`);
  return x2.value / 100;
}
function parsePercentOrAngle(x2) {
  if (x2 === void 0) return 1;
  if (x2.units === "Percent") return x2.value / 100;
  if (x2.units === "Angle") return x2.value / 360;
  throw new Error(`Invalid units: ${x2.units}`);
}
function parseUnits({ units, value }) {
  if (units !== "Pixels" && units !== "Millimeters" && units !== "Points" && units !== "None" && units !== "Picas" && units !== "Inches" && units !== "Centimeters" && units !== "Density" && units !== "Distance") {
    throw new Error(`Invalid units: ${JSON.stringify({ units, value })}`);
  }
  return { value, units };
}
function parseUnitsOrNumber(value, units = "Pixels") {
  if (typeof value === "number") return { value, units };
  return parseUnits(value);
}
function unitsAngle(value) {
  return { units: "Angle", value: value || 0 };
}
function unitsPercent(value) {
  return { units: "Percent", value: Math.round((value || 0) * 100) };
}
function unitsPercentF(value) {
  return { units: "Percent", value: (value || 0) * 100 };
}
function unitsValue(x2, key) {
  if (x2 == null) return { units: "Pixels", value: 0 };
  if (typeof x2 !== "object")
    throw new Error(`Invalid value: ${JSON.stringify(x2)} (key: ${key}) (should have value and units)`);
  const { units, value } = x2;
  if (typeof value !== "number")
    throw new Error(`Invalid value in ${JSON.stringify(x2)} (key: ${key})`);
  if (units !== "Pixels" && units !== "Millimeters" && units !== "Points" && units !== "None" && units !== "Picas" && units !== "Inches" && units !== "Centimeters" && units !== "Density" && units !== "Distance") {
    throw new Error(`Invalid units in ${JSON.stringify(x2)} (key: ${key})`);
  }
  return { units, value };
}
function frac({ numerator, denominator }) {
  return { numerator, denominator };
}
var textGridding = createEnum("textGridding", "none", {
  none: "None",
  round: "Rnd "
});
var Ornt = createEnum("Ornt", "horizontal", {
  horizontal: "Hrzn",
  vertical: "Vrtc"
});
var Annt = createEnum("Annt", "sharp", {
  none: "Anno",
  sharp: "antiAliasSharp",
  crisp: "AnCr",
  strong: "AnSt",
  smooth: "AnSm",
  platform: "antiAliasPlatformGray",
  platformLCD: "antiAliasPlatformLCD"
});
var warpStyle = createEnum("warpStyle", "none", {
  none: "warpNone",
  arc: "warpArc",
  arcLower: "warpArcLower",
  arcUpper: "warpArcUpper",
  arch: "warpArch",
  bulge: "warpBulge",
  shellLower: "warpShellLower",
  shellUpper: "warpShellUpper",
  flag: "warpFlag",
  wave: "warpWave",
  fish: "warpFish",
  rise: "warpRise",
  fisheye: "warpFisheye",
  inflate: "warpInflate",
  squeeze: "warpSqueeze",
  twist: "warpTwist",
  cylinder: "warpCylinder",
  custom: "warpCustom"
});
var blendModeEnum = createEnum("BlnM", "normal", {
  "normal": "Nrml",
  "dissolve": "Dslv",
  "darken": "Drkn",
  "multiply": "Mltp",
  "color burn": "CBrn",
  "linear burn": "linearBurn",
  "darker color": "darkerColor",
  "lighten": "Lghn",
  "screen": "Scrn",
  "color dodge": "CDdg",
  "linear dodge": "linearDodge",
  "lighter color": "lighterColor",
  "overlay": "Ovrl",
  "soft light": "SftL",
  "hard light": "HrdL",
  "vivid light": "vividLight",
  "linear light": "linearLight",
  "pin light": "pinLight",
  "hard mix": "hardMix",
  "difference": "Dfrn",
  "exclusion": "Xclu",
  "subtract": "blendSubtraction",
  "divide": "blendDivide",
  "hue": "H   ",
  "saturation": "Strt",
  "color": "Clr ",
  "luminosity": "Lmns",
  // used in ABR
  "linear height": "linearHeight",
  "height": "Hght",
  "subtraction": "Sbtr",
  // 2nd version of subtract ?
  "pass through": "passThrough"
  // only used in layer comps and animation frames
});
var BlnM = {
  // some files store the 4-char blend mode key used in layer records instead of the descriptor value
  // (e.g. 'BlnM.lddg' instead of 'BlnM.linearDodge'), the keys don't overlap with descriptor values
  decode: (val) => ownValue(toBlendMode, val.split(".")[1] ?? "") ?? blendModeEnum.decode(val),
  encode: blendModeEnum.encode
};
var BESl = createEnum("BESl", "inner bevel", {
  "inner bevel": "InrB",
  "outer bevel": "OtrB",
  "emboss": "Embs",
  "pillow emboss": "PlEb",
  "stroke emboss": "strokeEmboss"
});
var bvlT = createEnum("bvlT", "smooth", {
  "smooth": "SfBL",
  "chisel hard": "PrBL",
  "chisel soft": "Slmt"
});
var BESs = createEnum("BESs", "up", {
  up: "In  ",
  down: "Out "
});
var BETE = createEnum("BETE", "softer", {
  softer: "SfBL",
  precise: "PrBL"
});
var IGSr = createEnum("IGSr", "edge", {
  edge: "SrcE",
  center: "SrcC"
});
var GrdT = createEnum("GrdT", "linear", {
  linear: "Lnr ",
  radial: "Rdl ",
  angle: "Angl",
  reflected: "Rflc",
  diamond: "Dmnd",
  // seen in stroke effect gradient fills; Photoshop writes the long-form string ID, no 4-char code is known
  "shape burst": "shapeburst"
});
var animInterpStyleEnum = createEnum("animInterpStyle", "linear", {
  linear: "Lnr ",
  hold: "hold"
});
var stdTrackID = createEnum("stdTrackID", "opacity", {
  opacity: "opacityTrack",
  style: "styleTrack",
  sheetTransform: "sheetTransformTrack",
  sheetPosition: "sheetPositionTrack",
  globalLighting: "globalLightingTrack"
});
var gradientInterpolationMethodType = createEnum("gradientInterpolationMethodType", "perceptual", {
  perceptual: "Perc",
  linear: "Lnr ",
  classic: "Gcls",
  smooth: "Smoo"
  // TODO: stripes
});
var Clry = createEnum("Clry", "user", {
  user: "UsrS",
  foreground: "FrgC",
  background: "BckC"
});
var ClrS = createEnum("ClrS", "rgb", {
  rgb: "RGBC",
  hsb: "HSBl",
  lab: "LbCl",
  hsl: "HSLC"
});
var FStl = createEnum("FStl", "outside", {
  outside: "OutF",
  center: "CtrF",
  inside: "InsF"
});
var FrFl = createEnum("FrFl", "color", {
  color: "SClr",
  gradient: "GrFl",
  pattern: "Ptrn"
});
var ESliceType = createEnum("ESliceType", "image", {
  image: "Img ",
  noImage: "noImage"
});
var ESliceHorzAlign = createEnum("ESliceHorzAlign", "default", {
  default: "default"
});
var ESliceVertAlign = createEnum("ESliceVertAlign", "default", {
  default: "default"
});
var ESliceOrigin = createEnum("ESliceOrigin", "userGenerated", {
  userGenerated: "userGenerated",
  autoGenerated: "autoGenerated",
  layer: "layer"
});
var ESliceBGColorType = createEnum("ESliceBGColorType", "none", {
  none: "None",
  matte: "matte",
  color: "Clr "
});
var strokeStyleLineCapType = createEnum("strokeStyleLineCapType", "butt", {
  butt: "strokeStyleButtCap",
  round: "strokeStyleRoundCap",
  square: "strokeStyleSquareCap"
});
var strokeStyleLineJoinType = createEnum("strokeStyleLineJoinType", "miter", {
  miter: "strokeStyleMiterJoin",
  round: "strokeStyleRoundJoin",
  bevel: "strokeStyleBevelJoin"
});
var strokeStyleLineAlignment = createEnum("strokeStyleLineAlignment", "inside", {
  inside: "strokeStyleAlignInside",
  center: "strokeStyleAlignCenter",
  outside: "strokeStyleAlignOutside"
});
var BlrM = createEnum("BlrM", "spin", {
  spin: "Spn ",
  zoom: "Zm  "
});
var BlrQ = createEnum("BlrQ", "good", {
  draft: "Drft",
  good: "Gd  ",
  best: "Bst "
});
var SmBM = createEnum("SmBM", "normal", {
  normal: "SBMN",
  "edge only": "SBME",
  "overlay edge": "SBMO"
});
var SmBQ = createEnum("SmBQ", "medium", {
  low: "SBQL",
  medium: "SBQM",
  high: "SBQH"
});
var DspM = createEnum("DspM", "stretch to fit", {
  "stretch to fit": "StrF",
  "tile": "Tile"
});
var UndA = createEnum("UndA", "repeat edge pixels", {
  "wrap around": "WrpA",
  "repeat edge pixels": "RptE"
});
var Cnvr = createEnum("Cnvr", "rectangular to polar", {
  "rectangular to polar": "RctP",
  "polar to rectangular": "PlrR"
});
var RplS = createEnum("RplS", "medium", {
  small: "Sml ",
  medium: "Mdm ",
  large: "Lrg "
});
var SphM = createEnum("SphM", "normal", {
  "normal": "Nrml",
  "horizontal only": "HrzO",
  "vertical only": "VrtO"
});
var Wvtp = createEnum("Wvtp", "sine", {
  sine: "WvSn",
  triangle: "WvTr",
  square: "WvSq"
});
var ZZTy = createEnum("ZZTy", "pond ripples", {
  "around center": "ArnC",
  "out from center": "OtFr",
  "pond ripples": "PndR"
});
var Dstr = createEnum("Dstr", "uniform", {
  uniform: "Unfr",
  gaussian: "Gsn "
});
var Chnl = createEnum("Chnl", "composite", {
  red: "Rd  ",
  green: "Grn ",
  blue: "Bl  ",
  composite: "Cmps"
});
var MztT = createEnum("MztT", "fine dots", {
  "fine dots": "FnDt",
  "medium dots": "MdmD",
  "grainy dots": "GrnD",
  "coarse dots": "CrsD",
  "short lines": "ShrL",
  "medium lines": "MdmL",
  "long lines": "LngL",
  "short strokes": "ShSt",
  "medium strokes": "MdmS",
  "long strokes": "LngS"
});
var Lns = createEnum("Lns ", "50-300mm zoom", {
  "50-300mm zoom": "Zm  ",
  "32mm prime": "Nkn ",
  "105mm prime": "Nkn1",
  "movie prime": "PnVs"
});
var blurType = createEnum("blurType", "gaussian blur", {
  "gaussian blur": "GsnB",
  "lens blur": "lensBlur",
  "motion blur": "MtnB"
});
var DfsM = createEnum("DfsM", "normal", {
  "normal": "Nrml",
  "darken only": "DrkO",
  "lighten only": "LghO",
  "anisotropic": "anisotropic"
});
var ExtT = createEnum("ExtT", "blocks", {
  blocks: "Blks",
  pyramids: "Pyrm"
});
var ExtR = createEnum("ExtR", "random", {
  random: "Rndm",
  "level-based": "LvlB"
});
var FlCl = createEnum("FlCl", "background color", {
  "background color": "FlBc",
  "foreground color": "FlFr",
  "inverse image": "FlIn",
  "unaltered image": "FlSm"
});
var CntE = createEnum("CntE", "upper", {
  lower: "Lwr ",
  upper: "Upr "
});
var WndM = createEnum("WndM", "wind", {
  wind: "Wnd ",
  blast: "Blst",
  stagger: "Stgr"
});
var Drct = createEnum("Drct", "right", {
  left: "Left",
  right: "Rght"
});
var IntE = createEnum("IntE", "odd lines", {
  "odd lines": "ElmO",
  "even lines": "ElmE"
});
var IntC = createEnum("IntC", "interpolation", {
  duplication: "CrtD",
  interpolation: "CrtI"
});
var FlMd = createEnum("FlMd", "wrap around", {
  "set to transparent": "Bckg",
  "repeat edge pixels": "Rpt ",
  "wrap around": "Wrp "
});
var prjM = createEnum("prjM", "fisheye", {
  "fisheye": "fisP",
  "perspective": "perP",
  "auto": "auto",
  "full spherical": "fusP"
});
var presetKindType = createEnum("presetKindType", "custom", {
  custom: "presetKindCustom",
  default: "presetKindDefault"
});
var patternColorHandling = createEnum("", "convert", {
  "convert": "conv",
  "avoid conversion": "avod",
  "luminance only": "lumi"
});
var colorLookupType = createEnum("colorLookupType", "3dlut", {
  "3dlut": "3DLUT",
  abstractProfile: "abstractProfile",
  deviceLinkProfile: "deviceLinkProfile"
});
var LUTFormatType = createEnum("LUTFormatType", "look", {
  look: "LUTFormatLOOK",
  cube: "LUTFormatCUBE",
  "3dl": "LUTFormat3DL"
});
var colorLookupOrder = createEnum("colorLookupOrder", "rgb", {
  rgb: "rgbOrder",
  bgr: "bgrOrder"
});
function parseColorLookup(desc) {
  const info = {};
  if (desc.lookupType !== void 0) info.lookupType = colorLookupType.decode(desc.lookupType);
  if (desc["Nm  "] !== void 0) info.name = desc["Nm  "];
  if (desc.Dthr !== void 0) info.dither = desc.Dthr;
  if (desc.profile !== void 0) info.profile = desc.profile;
  if (desc.LUTFormat !== void 0) info.lutFormat = LUTFormatType.decode(desc.LUTFormat);
  if (desc.dataOrder !== void 0) info.dataOrder = colorLookupOrder.decode(desc.dataOrder);
  if (desc.tableOrder !== void 0) info.tableOrder = colorLookupOrder.decode(desc.tableOrder);
  if (desc.LUT3DFileData !== void 0) info.lut3DFileData = desc.LUT3DFileData;
  if (desc.LUT3DFileName !== void 0) info.lut3DFileName = desc.LUT3DFileName;
  return info;
}
function serializeColorLookup(info) {
  const desc = {};
  if (info.lookupType !== void 0) desc.lookupType = colorLookupType.encode(info.lookupType);
  if (info.name !== void 0) desc["Nm  "] = info.name;
  if (info.dither !== void 0) desc.Dthr = info.dither;
  if (info.profile !== void 0) desc.profile = info.profile;
  if (info.lutFormat !== void 0) desc.LUTFormat = LUTFormatType.encode(info.lutFormat);
  if (info.dataOrder !== void 0) desc.dataOrder = colorLookupOrder.encode(info.dataOrder);
  if (info.tableOrder !== void 0) desc.tableOrder = colorLookupOrder.encode(info.tableOrder);
  if (info.lut3DFileData !== void 0) desc.LUT3DFileData = info.lut3DFileData;
  if (info.lut3DFileName !== void 0) desc.LUT3DFileName = info.lut3DFileName;
  return desc;
}

// node_modules/ag-psd/src/imageResources.ts
var resourceHandlers = [];
var resourceHandlersMap = {};
function fieldsCheckedBy(has) {
  const fields = [];
  const target = new Proxy({}, {
    get(_, field) {
      if (typeof field === "string" && !fields.includes(field)) fields.push(field);
      return void 0;
    }
  });
  try {
    has(target);
  } catch {
  }
  return fields;
}
var requiredFields = /* @__PURE__ */ new Set(["layersGroup", "layerGroupsEnabledId", "alphaChannelNames", "transparencyIndex"]);
function addHandler(key, has, read, write, options = {}) {
  const fields = options.fields ?? fieldsCheckedBy(has);
  const required = fields.some((field) => requiredFields.has(field));
  const handler = { key, keyCount: options.keyCount ?? 1, has, read, write, name: options.name, fields, required };
  resourceHandlers.push(handler);
  for (let i2 = 0; i2 < handler.keyCount; i2++) resourceHandlersMap[handler.key + i2] = handler;
}
function shouldReadResource(handler, whitelist) {
  return !whitelist || handler.required || whitelist.size > 0 && handler.fields.some((field) => whitelist.has(field));
}
var LOG_MOCK_HANDLERS = false;
var RESOLUTION_UNITS = [void 0, "PPI", "PPCM"];
var MEASUREMENT_UNITS = [void 0, "Inches", "Centimeters", "Points", "Picas", "Columns"];
var hex = "0123456789abcdef";
function charToNibble(code) {
  if (code <= 57) return code - 48;
  if (code >= 97) return code - 87;
  return code - 55;
}
function byteAt(value, index) {
  return charToNibble(value.charCodeAt(index)) << 4 | charToNibble(value.charCodeAt(index + 1));
}
function readUtf8String(reader, length) {
  const buffer = readBytes(reader, length);
  return decodeUtf8(reader, buffer);
}
function writeUtf8String(writer, value) {
  const buffer = encodeString(value);
  writeBytes(writer, buffer);
}
function readEncodedString(reader) {
  const length = readUint8(reader);
  const buffer = readBytes(reader, length);
  return decodeEncodedString(reader, buffer);
}
function decodeEncodedString(reader, buffer) {
  let notAscii = false;
  for (let i2 = 0; i2 < buffer.byteLength; i2++) {
    if (buffer[i2] & 128) {
      notAscii = true;
      break;
    }
  }
  if (notAscii) {
    for (const decoder of [getGbkStrictDecoder(reader), getUtf8StrictDecoder(reader)]) {
      if (decoder) {
        try {
          return decoder.decode(buffer);
        } catch {
        }
      }
    }
  }
  return decodeUtf8(reader, buffer);
}
function toShortAsciiString(value) {
  let ascii = "";
  for (let i2 = 0; i2 < value.length; ) {
    const code = value.codePointAt(i2);
    ascii += code > 127 ? "?" : String.fromCharCode(code);
    i2 += code > 65535 ? 2 : 1;
  }
  return ascii.length > 255 ? ascii.substring(0, 255) : ascii;
}
function writeEncodedString(writer, value) {
  const buffer = encodeString(toShortAsciiString(value));
  writeUint8(writer, buffer.byteLength);
  writeBytes(writer, buffer);
}
addHandler(
  1028,
  // IPTC-NAA record
  (target) => target.iptcData !== void 0,
  (reader, target, left) => {
    target.iptcData = readBytes(reader, left());
  },
  (writer, target) => {
    writeBytes(writer, target.iptcData);
  }
);
addHandler(
  1061,
  (target) => target.captionDigest !== void 0,
  (reader, target) => {
    let captionDigest = "";
    for (let i2 = 0; i2 < 16; i2++) {
      const byte = readUint8(reader);
      captionDigest += hex[byte >> 4];
      captionDigest += hex[byte & 15];
    }
    target.captionDigest = captionDigest;
  },
  (writer, target) => {
    for (let i2 = 0; i2 < 16; i2++) {
      writeUint8(writer, byteAt(target.captionDigest, i2 * 2));
    }
  }
);
addHandler(
  1060,
  (target) => target.xmpMetadata !== void 0,
  (reader, target, left) => {
    target.xmpMetadata = readUtf8String(reader, left());
  },
  (writer, target) => {
    writeUtf8String(writer, target.xmpMetadata);
  }
);
var Inte = createEnum("Inte", "perceptual", {
  "perceptual": "Img ",
  "saturation": "Grp ",
  "relative colorimetric": "Clrm",
  "absolute colorimetric": "AClr"
});
addHandler(
  1085,
  // Windows DEVMODE. Variable OS specific info for Windows.
  (target) => target.windowsDevMode !== void 0,
  (reader, target, left) => {
    target.windowsDevMode = readBytes(reader, left());
  },
  (writer, target) => {
    writeBytes(writer, target.windowsDevMode);
  }
);
addHandler(
  1082,
  (target) => target.printInformation !== void 0,
  (reader, target) => {
    const desc = readVersionAndDescriptor(reader);
    target.printInformation = {
      printerName: desc.printerName || "",
      renderingIntent: Inte.decode(desc.Inte ?? "Inte.Img ")
    };
    const info = target.printInformation;
    if (desc.PstS !== void 0) info.printerManagesColors = desc.PstS;
    if (desc.ClrS === "ClrS.Grys") info.printerProfileColorSpace = "grayscale";
    if (desc["Nm  "] !== void 0) info.printerProfile = desc["Nm  "];
    if (desc.MpBl !== void 0) info.blackPointCompensation = desc.MpBl;
    if (desc.printSixteenBit !== void 0) info.printSixteenBit = desc.printSixteenBit;
    if (desc.hardProof !== void 0) info.hardProof = desc.hardProof;
    if (desc.printProofSetup) {
      if ("Bltn" in desc.printProofSetup) {
        info.proofSetup = { builtin: desc.printProofSetup.Bltn.split(".")[1] };
      } else {
        info.proofSetup = {
          profile: desc.printProofSetup.profile,
          renderingIntent: Inte.decode(desc.printProofSetup.Inte ?? "Inte.Img "),
          blackPointCompensation: !!desc.printProofSetup.MpBl,
          paperWhite: !!desc.printProofSetup.paperWhite
        };
      }
    }
  },
  (writer, target) => {
    const info = target.printInformation;
    const desc = {};
    if (info.printerManagesColors) {
      desc.PstS = true;
    } else {
      if (info.hardProof !== void 0) desc.hardProof = !!info.hardProof;
      desc.ClrS = info.printerProfileColorSpace === "grayscale" ? "ClrS.Grys" : "ClrS.RGBC";
      if (info.printerProfile !== void 0) desc["Nm  "] = info.printerProfile;
    }
    desc.Inte = Inte.encode(info.renderingIntent);
    if (!info.printerManagesColors && info.blackPointCompensation !== void 0) desc.MpBl = !!info.blackPointCompensation;
    desc.printSixteenBit = !!info.printSixteenBit;
    desc.printerName = info.printerName || "";
    if (info.proofSetup && "profile" in info.proofSetup) {
      desc.printProofSetup = {
        profile: info.proofSetup.profile || "",
        Inte: Inte.encode(info.proofSetup.renderingIntent),
        MpBl: !!info.proofSetup.blackPointCompensation,
        paperWhite: !!info.proofSetup.paperWhite
      };
    } else if (info.proofSetup) {
      desc.printProofSetup = {
        Bltn: `builtinProof.${info.proofSetup.builtin || "proofCMYK"}`
      };
    }
    writeVersionAndDescriptor(writer, "", "printOutput", desc);
  }
);
addHandler(
  1083,
  // Print style
  (target) => target.printStyle !== void 0,
  (reader, target) => {
    const desc = readVersionAndDescriptor(reader);
    target.printStyle = {
      caption: desc.Cptn,
      calibrationBars: desc.Clbr,
      registrationMarks: desc.RgsM,
      cornerCropMarks: desc.CrnC,
      centerCropMarks: desc.CntC,
      labels: desc.Lbls,
      negative: desc.Ngtv,
      emulsionDown: desc.EmlD,
      interpolate: desc.Intr,
      backgroundColor: parseColor(desc.Bckg),
      border: parseUnits(desc.BrdT),
      bleed: parseUnits(desc["Bld "]),
      resolution: parseUnits(desc.Rslt),
      vectorData: desc.vectorData,
      pagePosition: desc.PgPs === "PgPs.PgPC" ? "centered" : desc.PgPs,
      left: parseUnits(desc.Left),
      top: parseUnits(desc["Top "]),
      scale: parsePercent(desc["Scl "])
    };
    if (desc.cropWhenPrinting !== void 0) {
      target.printStyle.cropWhenPrinting = desc.cropWhenPrinting;
      target.printStyle.cropRect = {
        top: desc.cropRectTop || 0,
        left: desc.cropRectLeft || 0,
        bottom: desc.cropRectBottom || 0,
        right: desc.cropRectRight || 0
      };
    }
  },
  (writer, target) => {
    const style = target.printStyle;
    const desc = {
      Cptn: !!style.caption,
      Clbr: !!style.calibrationBars,
      RgsM: !!style.registrationMarks,
      CrnC: !!style.cornerCropMarks,
      CntC: !!style.centerCropMarks,
      Lbls: !!style.labels,
      Ngtv: !!style.negative,
      EmlD: !!style.emulsionDown,
      Intr: !!style.interpolate,
      Bckg: serializeColor(style.backgroundColor || { r: 255, g: 255, b: 255 }),
      BrdT: unitsValue(style.border || { units: "Distance", value: 0 }, "border"),
      "Bld ": unitsValue(style.bleed || { units: "Distance", value: 0 }, "bleed"),
      Rslt: unitsValue(style.resolution || { units: "Pixels", value: 72 }, "resolution"),
      vectorData: style.vectorData ?? true,
      PgPs: !style.pagePosition || style.pagePosition === "centered" ? "PgPs.PgPC" : style.pagePosition,
      Left: unitsValue(style.left || { units: "Distance", value: 0 }, "left"),
      "Top ": unitsValue(style.top || { units: "Distance", value: 0 }, "top"),
      "Scl ": unitsPercentF(style.scale ?? 1)
    };
    if (style.cropWhenPrinting !== void 0 || style.cropRect) {
      desc.cropWhenPrinting = !!style.cropWhenPrinting;
      desc.cropRectBottom = style.cropRect?.bottom ?? 0;
      desc.cropRectLeft = style.cropRect?.left ?? 0;
      desc.cropRectRight = style.cropRect?.right ?? 0;
      desc.cropRectTop = style.cropRect?.top ?? 0;
    }
    writeVersionAndDescriptor(writer, "", "printOutputOptions", desc);
  }
);
addHandler(
  1005,
  (target) => target.resolutionInfo !== void 0,
  (reader, target) => {
    const horizontalResolution = readFixedPoint32(reader);
    const horizontalResolutionUnit = readUint16(reader);
    const widthUnit = readUint16(reader);
    const verticalResolution = readFixedPoint32(reader);
    const verticalResolutionUnit = readUint16(reader);
    const heightUnit = readUint16(reader);
    target.resolutionInfo = {
      horizontalResolution,
      horizontalResolutionUnit: RESOLUTION_UNITS[horizontalResolutionUnit] || "PPI",
      widthUnit: MEASUREMENT_UNITS[widthUnit] || "Inches",
      verticalResolution,
      verticalResolutionUnit: RESOLUTION_UNITS[verticalResolutionUnit] || "PPI",
      heightUnit: MEASUREMENT_UNITS[heightUnit] || "Inches"
    };
  },
  (writer, target) => {
    const info = target.resolutionInfo;
    writeFixedPoint32(writer, info.horizontalResolution || 0);
    writeUint16(writer, Math.max(1, RESOLUTION_UNITS.indexOf(info.horizontalResolutionUnit)));
    writeUint16(writer, Math.max(1, MEASUREMENT_UNITS.indexOf(info.widthUnit)));
    writeFixedPoint32(writer, info.verticalResolution || 0);
    writeUint16(writer, Math.max(1, RESOLUTION_UNITS.indexOf(info.verticalResolutionUnit)));
    writeUint16(writer, Math.max(1, MEASUREMENT_UNITS.indexOf(info.heightUnit)));
  }
);
var printScaleStyles = ["centered", "size to fit", "user defined"];
addHandler(
  1062,
  (target) => target.printScale !== void 0,
  (reader, target) => {
    target.printScale = {
      style: printScaleStyles[readInt16(reader)],
      x: readFloat32(reader),
      y: readFloat32(reader),
      scale: readFloat32(reader)
    };
  },
  (writer, target) => {
    const { style, x: x2, y, scale } = target.printScale;
    writeInt16(writer, Math.max(0, printScaleStyles.indexOf(style)));
    writeFloat32(writer, x2 || 0);
    writeFloat32(writer, y || 0);
    writeFloat32(writer, scale ?? 1);
  }
);
addHandler(
  1006,
  (target) => target.alphaChannelNames !== void 0,
  (reader, target, left) => {
    if (!target.alphaChannelNames) {
      target.alphaChannelNames = [];
      while (left() > 0) {
        const value = readEncodedString(reader);
        consumeMemory(reader, NODE_COST);
        target.alphaChannelNames.push(value);
      }
    } else {
      skipBytes(reader, left());
    }
  },
  (writer, target) => {
    for (const name of target.alphaChannelNames) {
      writeEncodedString(writer, name);
    }
  }
);
addHandler(
  1045,
  (target) => target.alphaChannelNames !== void 0,
  (reader, target, left) => {
    target.alphaChannelNames = [];
    while (left() > 0) {
      consumeMemory(reader, NODE_COST);
      target.alphaChannelNames.push(readUnicodeString(reader));
    }
  },
  (writer, target) => {
    for (const name of target.alphaChannelNames) {
      writeUnicodeStringWithPadding(writer, name);
    }
  }
);
var displayInfoKinds = ["selected", "protected", "spot"];
var supportedColorSpaces = [0 /* RGB */, 1 /* HSB */, 2 /* CMYK */, 7 /* Lab */, 8 /* Grayscale */];
function readDisplayInfo(reader) {
  const info = { opacity: 0, kind: "selected" };
  const colorSpace = reader.view.getUint16(reader.offset);
  if (supportedColorSpaces.indexOf(colorSpace) !== -1) {
    info.color = readColor(reader);
  } else {
    skipBytes(reader, 2);
    info.rawColor = { colorSpace, values: [readUint16(reader), readUint16(reader), readUint16(reader), readUint16(reader)] };
  }
  info.opacity = readUint16(reader) / 100;
  const kind = displayInfoKinds[readUint8(reader)];
  if (!kind) throw new Error("Invalid display info kind");
  info.kind = kind;
  return info;
}
addHandler(
  1007,
  // Display info (obsolete, replaced by 1077), written back as 1077
  () => false,
  (reader, target, left) => {
    const info = [];
    while (left() >= 14) {
      consumeMemory(reader, 2 * NODE_COST);
      info.push(readDisplayInfo(reader));
      skipBytes(reader, 1);
    }
    if (!target.alphaChannelDisplayInfo) target.alphaChannelDisplayInfo = info;
  },
  () => {
  },
  { fields: ["alphaChannelDisplayInfo"] }
  // never written, so `has` doesn't check any fields
);
addHandler(
  1077,
  // Display info (alpha and spot channels)
  (target) => target.alphaChannelDisplayInfo !== void 0,
  (reader, target, left) => {
    const version = readUint32(reader);
    if (version !== 1) throw new Error(`Invalid display info version: ${version}`);
    target.alphaChannelDisplayInfo = [];
    while (left() >= 13) {
      consumeMemory(reader, 2 * NODE_COST);
      target.alphaChannelDisplayInfo.push(readDisplayInfo(reader));
    }
  },
  (writer, target) => {
    writeUint32(writer, 1);
    for (const info of target.alphaChannelDisplayInfo) {
      if (!info.color && info.rawColor) {
        writeUint16(writer, info.rawColor.colorSpace);
        for (let i2 = 0; i2 < 4; i2++) writeUint16(writer, info.rawColor.values[i2] | 0);
      } else {
        writeColor(writer, info.color || { r: 255, g: 0, b: 0 });
      }
      writeUint16(writer, Math.round(clamp(info.opacity, 0, 1) * 100));
      writeUint8(writer, Math.max(0, displayInfoKinds.indexOf(info.kind)));
    }
  }
);
addHandler(
  1053,
  (target) => target.alphaIdentifiers !== void 0,
  (reader, target, left) => {
    target.alphaIdentifiers = [];
    while (left() >= 4) {
      consumeMemory(reader, 8);
      target.alphaIdentifiers.push(readUint32(reader));
    }
  },
  (writer, target) => {
    for (const id of target.alphaIdentifiers) {
      writeUint32(writer, id);
    }
  }
);
addHandler(
  1010,
  (target) => target.backgroundColor !== void 0,
  (reader, target) => target.backgroundColor = readColor(reader),
  (writer, target) => writeColor(writer, target.backgroundColor)
);
addHandler(
  1037,
  (target) => target.globalAngle !== void 0,
  (reader, target) => target.globalAngle = readInt32(reader),
  (writer, target) => writeInt32(writer, target.globalAngle)
);
addHandler(
  1049,
  (target) => target.globalAltitude !== void 0,
  (reader, target) => target.globalAltitude = readUint32(reader),
  (writer, target) => writeUint32(writer, target.globalAltitude)
);
addHandler(
  1011,
  (target) => target.printFlags !== void 0,
  (reader, target, left) => {
    const flag = () => left() > 0 ? !!readUint8(reader) : false;
    target.printFlags = {
      labels: flag(),
      cropMarks: flag(),
      colorBars: flag(),
      registrationMarks: flag(),
      negative: flag(),
      flip: flag(),
      interpolate: flag(),
      caption: flag(),
      printFlags: flag()
    };
  },
  (writer, target) => {
    const flags = target.printFlags;
    writeUint8(writer, flags.labels ? 1 : 0);
    writeUint8(writer, flags.cropMarks ? 1 : 0);
    writeUint8(writer, flags.colorBars ? 1 : 0);
    writeUint8(writer, flags.registrationMarks ? 1 : 0);
    writeUint8(writer, flags.negative ? 1 : 0);
    writeUint8(writer, flags.flip ? 1 : 0);
    writeUint8(writer, flags.interpolate ? 1 : 0);
    writeUint8(writer, flags.caption ? 1 : 0);
    writeUint8(writer, flags.printFlags ? 1 : 0);
  }
);
addHandler(
  1034,
  // Copyright flag
  (target) => target.copyrighted !== void 0,
  (reader, target) => {
    target.copyrighted = !!readUint8(reader);
  },
  (writer, target) => {
    writeUint8(writer, target.copyrighted ? 1 : 0);
  }
);
addHandler(
  1035,
  // URL
  (target) => target.url !== void 0,
  (reader, target, left) => {
    target.url = readAsciiString(reader, left());
  },
  (writer, target) => {
    writeAsciiString(writer, target.url);
  }
);
addHandler(
  1e4,
  // Print flags information
  (target) => target.printFlagsInfo !== void 0,
  (reader, target) => {
    const version = readUint16(reader);
    if (version !== 1) throw new Error(`Invalid print flags information version: ${version}`);
    const centerCropMarks = !!readUint8(reader);
    skipBytes(reader, 1);
    const bleedWidth = readUint32(reader);
    const bleedWidthScale = readUint16(reader);
    target.printFlagsInfo = { centerCropMarks, bleedWidth, bleedWidthScale };
  },
  (writer, target) => {
    const info = target.printFlagsInfo;
    writeUint16(writer, 1);
    writeUint8(writer, info.centerCropMarks ? 1 : 0);
    writeUint8(writer, 0);
    writeUint32(writer, info.bleedWidth | 0);
    writeUint16(writer, info.bleedWidthScale | 0);
  }
);
addHandler(
  1046,
  // Indexed color table count
  (target) => target.indexedColorCount !== void 0,
  (reader, target) => {
    target.indexedColorCount = readUint16(reader);
  },
  (writer, target) => {
    writeUint16(writer, target.indexedColorCount);
  }
);
addHandler(
  1047,
  // Transparency index
  (target) => target.transparencyIndex !== void 0,
  (reader, target) => {
    target.transparencyIndex = readUint16(reader);
  },
  (writer, target) => {
    writeUint16(writer, target.transparencyIndex);
  }
);
var halftoneFrequencyUnits = ["lines/inch", "lines/cm"];
var halftoneShapes = ["round", "ellipse", "line", "square", "cross", void 0, "diamond"];
function readHalftoneScreens(reader, left) {
  const screens = [];
  while (left() >= 18) {
    consumeMemory(reader, NODE_COST);
    const frequency = readFixedPoint32(reader);
    const frequencyUnits = halftoneFrequencyUnits[readUint16(reader) - 1];
    if (!frequencyUnits) throw new Error("Invalid halftone screen frequency units");
    const angle = readFixedPoint32(reader);
    const shape = halftoneShapes[readInt16(reader)];
    if (!shape) throw new Error("Invalid halftone screen shape");
    skipBytes(reader, 4);
    const accurateScreens = !!readUint8(reader);
    const printerDefaultScreens = !!readUint8(reader);
    screens.push({ frequency, frequencyUnits, angle, shape, accurateScreens, printerDefaultScreens });
  }
  return screens;
}
function writeHalftoneScreens(writer, screens) {
  for (const screen of screens) {
    writeFixedPoint32(writer, screen.frequency);
    writeUint16(writer, Math.max(0, halftoneFrequencyUnits.indexOf(screen.frequencyUnits)) + 1);
    writeFixedPoint32(writer, screen.angle);
    writeInt16(writer, Math.max(0, halftoneShapes.indexOf(screen.shape)));
    writeZeros(writer, 4);
    writeUint8(writer, screen.accurateScreens ? 1 : 0);
    writeUint8(writer, screen.printerDefaultScreens ? 1 : 0);
  }
}
addHandler(
  1012,
  // Grayscale and multichannel halftoning information
  (target) => target.grayscaleHalftoneScreens !== void 0,
  (reader, target, left) => target.grayscaleHalftoneScreens = readHalftoneScreens(reader, left),
  (writer, target) => writeHalftoneScreens(writer, target.grayscaleHalftoneScreens)
);
addHandler(
  1013,
  // Color halftoning information
  (target) => target.colorHalftoneScreens !== void 0,
  (reader, target, left) => target.colorHalftoneScreens = readHalftoneScreens(reader, left),
  (writer, target) => writeHalftoneScreens(writer, target.colorHalftoneScreens)
);
function readTransferFunctions(reader, left) {
  const functions = [];
  while (left() >= 28) {
    consumeMemory(reader, 2 * NODE_COST);
    const curve = [];
    for (let i2 = 0; i2 < 13; i2++) curve.push(readInt16(reader));
    const override = !!readUint16(reader);
    functions.push({ curve, override });
  }
  return functions;
}
function writeTransferFunctions(writer, functions) {
  for (const f of functions) {
    for (let i2 = 0; i2 < 13; i2++) writeInt16(writer, f.curve[i2] ?? -1);
    writeUint16(writer, f.override ? 1 : 0);
  }
}
addHandler(
  1014,
  // Duotone halftoning information
  (target) => target.duotoneHalftoneScreens !== void 0,
  (reader, target, left) => target.duotoneHalftoneScreens = readHalftoneScreens(reader, left),
  (writer, target) => writeHalftoneScreens(writer, target.duotoneHalftoneScreens)
);
addHandler(
  1017,
  // Duotone transfer functions
  (target) => target.duotoneTransferFunctions !== void 0,
  (reader, target, left) => target.duotoneTransferFunctions = readTransferFunctions(reader, left),
  (writer, target) => writeTransferFunctions(writer, target.duotoneTransferFunctions)
);
addHandler(
  1018,
  // Duotone image information
  (target) => target.duotoneImageInformation !== void 0,
  (reader, target, left) => target.duotoneImageInformation = readBytes(reader, left()),
  (writer, target) => writeBytes(writer, target.duotoneImageInformation)
);
addHandler(
  1066,
  // Alternate duotone colors
  (target) => target.alternateDuotoneColors !== void 0,
  (reader, target, left) => {
    if (readUint16(reader) !== 1) throw new Error("Invalid alternate duotone colors version");
    const colors = [];
    const count = readUint16(reader);
    for (let i2 = 0; i2 < count && left() >= 10; i2++) {
      consumeMemory(reader, NODE_COST);
      colors.push(readColor(reader));
    }
    const labCount = readUint16(reader);
    if (labCount * 3 > left()) throw new Error("Invalid alternate duotone colors Lab table size");
    const labColors = readBytes(reader, labCount * 3);
    target.alternateDuotoneColors = { colors, labColors };
  },
  (writer, target) => {
    const { colors, labColors } = target.alternateDuotoneColors;
    writeUint16(writer, 1);
    writeUint16(writer, colors.length);
    for (const color2 of colors) writeColor(writer, color2);
    writeUint16(writer, Math.floor(labColors.byteLength / 3));
    writeBytes(writer, labColors.subarray(0, Math.floor(labColors.byteLength / 3) * 3));
  }
);
addHandler(
  1015,
  // Grayscale and multichannel transfer function
  (target) => target.grayscaleTransferFunctions !== void 0,
  (reader, target, left) => target.grayscaleTransferFunctions = readTransferFunctions(reader, left),
  (writer, target) => writeTransferFunctions(writer, target.grayscaleTransferFunctions)
);
addHandler(
  1016,
  // Color transfer functions
  (target) => target.colorTransferFunctions !== void 0,
  (reader, target, left) => target.colorTransferFunctions = readTransferFunctions(reader, left),
  (writer, target) => writeTransferFunctions(writer, target.colorTransferFunctions)
);
addHandler(
  1080,
  // Count Information
  (target) => target.countInformation !== void 0,
  (reader, target) => {
    const desc = readVersionAndDescriptor(reader);
    target.countInformation = desc.countGroupList.map((g) => ({
      color: { r: g["Rd  "], g: g["Grn "], b: g["Bl  "] },
      name: g["Nm  "],
      size: g["Rds "],
      fontSize: g.fontSize,
      visible: g.Vsbl,
      points: g.countObjectList.map((p) => ({ x: p["X   "], y: p["Y   "] }))
    }));
  },
  (writer, target) => {
    const desc = {
      Vrsn: 1,
      countGroupList: target.countInformation.map((g) => ({
        "Rd  ": g.color.r,
        "Grn ": g.color.g,
        "Bl  ": g.color.b,
        "Nm  ": g.name,
        "Rds ": g.size,
        fontSize: g.fontSize,
        Vsbl: g.visible,
        countObjectList: g.points.map((p) => ({ "X   ": p.x, "Y   ": p.y }))
      }))
    };
    writeVersionAndDescriptor(writer, "", "Cnt ", desc);
  }
);
addHandler(
  1024,
  (target) => target.layerState !== void 0,
  (reader, target) => target.layerState = readUint16(reader),
  (writer, target) => writeUint16(writer, target.layerState)
);
addHandler(
  1026,
  (target) => target.layersGroup !== void 0,
  (reader, target, left) => {
    target.layersGroup = [];
    while (left() > 0) {
      consumeMemory(reader, 8);
      target.layersGroup.push(readUint16(reader));
    }
  },
  (writer, target) => {
    for (const g of target.layersGroup) {
      writeUint16(writer, g);
    }
  }
);
addHandler(
  1072,
  (target) => target.layerGroupsEnabledId !== void 0,
  (reader, target, left) => {
    target.layerGroupsEnabledId = [];
    while (left() > 0) {
      consumeMemory(reader, 8);
      target.layerGroupsEnabledId.push(readUint8(reader));
    }
  },
  (writer, target) => {
    for (const id of target.layerGroupsEnabledId) {
      writeUint8(writer, id);
    }
  }
);
addHandler(
  1069,
  (target) => target.layerSelectionIds !== void 0,
  (reader, target, left) => {
    let count = readUint16(reader);
    target.layerSelectionIds = [];
    while (count-- && left() >= 4) {
      consumeMemory(reader, 8);
      target.layerSelectionIds.push(readUint32(reader));
    }
  },
  (writer, target) => {
    writeUint16(writer, target.layerSelectionIds.length);
    for (const id of target.layerSelectionIds) {
      writeUint32(writer, id);
    }
  }
);
addHandler(
  1032,
  (target) => target.gridAndGuidesInformation !== void 0,
  (reader, target, left) => {
    const version = readUint32(reader);
    const horizontal = readUint32(reader);
    const vertical = readUint32(reader);
    const count = readUint32(reader);
    if (version !== 1) throw new Error(`Invalid 1032 resource version: ${version}`);
    const previous = target.gridAndGuidesInformation?.guides;
    const guides = [];
    for (let i2 = 0; i2 < count && left() >= 5; i2++) {
      consumeMemory(reader, NODE_COST);
      const guide = {
        location: readInt32(reader) / 32,
        direction: readUint8(reader) ? "horizontal" : "vertical"
      };
      if (previous?.length === count && previous[i2].color) guide.color = previous[i2].color;
      if (previous?.length === count && previous[i2].id) guide.id = previous[i2].id;
      guides.push(guide);
    }
    target.gridAndGuidesInformation = { grid: { horizontal, vertical }, guides };
  },
  (writer, target) => {
    const info = target.gridAndGuidesInformation;
    const grid = info.grid || { horizontal: 18 * 32, vertical: 18 * 32 };
    const guides = info.guides || [];
    writeUint32(writer, 1);
    writeUint32(writer, Math.round(grid.horizontal));
    writeUint32(writer, Math.round(grid.vertical));
    writeUint32(writer, guides.length);
    for (const g of guides) {
      writeInt32(writer, Math.round(g.location * 32));
      writeUint8(writer, g.direction === "horizontal" ? 1 : 0);
    }
  }
);
var defaultGuideColor = { r: 74, g: 255, b: 255 };
addHandler(
  1092,
  // Grid and guides information with guide colors (same as 1032 with color of each guide)
  (target) => target.gridAndGuidesInformation !== void 0,
  (reader, target, left) => {
    const version = readUint32(reader);
    if (version !== 2) throw new Error(`Invalid 1092 resource version: ${version}`);
    const horizontal = readUint32(reader);
    const vertical = readUint32(reader);
    const count = readUint32(reader);
    const guides = [];
    for (let i2 = 0; i2 < count && left() >= 9; i2++) {
      consumeMemory(reader, 2 * NODE_COST);
      const location = readInt32(reader) / 32;
      const direction = readUint8(reader) ? "horizontal" : "vertical";
      skipBytes(reader, 1);
      const color2 = { r: readUint8(reader), g: readUint8(reader), b: readUint8(reader) };
      guides.push({ location, direction, color: color2 });
    }
    const existing = target.gridAndGuidesInformation?.guides;
    if (existing && existing.length === guides.length) {
      existing.forEach((guide, i2) => guide.color = guides[i2].color);
    } else {
      target.gridAndGuidesInformation = { grid: { horizontal, vertical }, guides };
    }
  },
  (writer, target) => {
    const info = target.gridAndGuidesInformation;
    const grid = info.grid || { horizontal: 18 * 32, vertical: 18 * 32 };
    const guides = info.guides || [];
    writeUint32(writer, 2);
    writeUint32(writer, Math.round(grid.horizontal));
    writeUint32(writer, Math.round(grid.vertical));
    writeUint32(writer, guides.length);
    for (const g of guides) {
      const color2 = g.color || defaultGuideColor;
      writeInt32(writer, Math.round(g.location * 32));
      writeUint8(writer, g.direction === "horizontal" ? 1 : 0);
      writeUint8(writer, 0);
      writeUint8(writer, Math.round(color2.r));
      writeUint8(writer, Math.round(color2.g));
      writeUint8(writer, Math.round(color2.b));
    }
  }
);
var emptyGuid = "00000000-0000-0000-0000-000000000000";
addHandler(
  1097,
  // Guide ids
  (target) => !!target.gridAndGuidesInformation && (target.gridAndGuidesInformation.guides || []).every((g) => g.id),
  (reader, target, left) => {
    const count = readUint32(reader);
    const ids = [];
    for (let i2 = 0; i2 < count && left() >= 12; i2++) {
      consumeMemory(reader, NODE_COST);
      ids.push(readAsciiString(reader, readUint32(reader)));
      readUint32(reader);
      readAsciiString(reader, readUint32(reader));
    }
    const guides = target.gridAndGuidesInformation?.guides;
    if (guides && guides.length === ids.length) guides.forEach((guide, i2) => guide.id = ids[i2]);
  },
  (writer, target) => {
    const guides = target.gridAndGuidesInformation.guides || [];
    writeUint32(writer, guides.length);
    for (const g of guides) {
      writeUint32(writer, g.id.length);
      writeAsciiString(writer, g.id);
      writeUint32(writer, 0);
      writeUint32(writer, emptyGuid.length);
      writeAsciiString(writer, emptyGuid);
    }
  }
);
addHandler(
  1065,
  // Layer Comps
  (target) => target.layerComps !== void 0,
  (reader, target) => {
    const desc = readVersionAndDescriptor(reader, true);
    target.layerComps = { list: [] };
    for (const item of desc.list) {
      target.layerComps.list.push({
        id: item.compID,
        name: item["Nm  "],
        capturedInfo: item.capturedInfo
      });
      if (item.comment !== void 0) target.layerComps.list[target.layerComps.list.length - 1].comment = item.comment;
      if (item.Expn !== void 0) target.layerComps.list[target.layerComps.list.length - 1].expanded = item.Expn;
    }
    if (desc.lastAppliedComp !== void 0) target.layerComps.lastApplied = desc.lastAppliedComp;
  },
  (writer, target) => {
    const layerComps = target.layerComps;
    const desc = { list: [] };
    for (const item of layerComps.list) {
      const t = {};
      t._classID = "Comp";
      t["Nm  "] = item.name;
      if (item.comment !== void 0) t.comment = item.comment;
      t.compID = item.id;
      t.capturedInfo = item.capturedInfo;
      if (item.expanded !== void 0) t.Expn = !!item.expanded;
      desc.list.push(t);
    }
    if (layerComps.lastApplied !== void 0) desc.lastAppliedComp = layerComps.lastApplied;
    writeVersionAndDescriptor(writer, "", "CompList", desc);
  }
);
MOCK_HANDLERS && addHandler(
  1092,
  // ???
  (target) => target._ir1092 !== void 0,
  (reader, target, left) => {
    LOG_MOCK_HANDLERS && console.log("image resource 1092", left());
    target._ir1092 = readBytes(reader, left());
  },
  (writer, target) => {
    writeBytes(writer, target._ir1092);
  }
);
var onionSkinsBlendModes = [
  "normal",
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  "multiply",
  "screen",
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  void 0,
  "difference"
];
addHandler(
  1078,
  // Onion Skins
  (target) => target.onionSkins !== void 0,
  (reader, target) => {
    const desc = readVersionAndDescriptor(reader);
    target.onionSkins = {
      enabled: desc.enab,
      framesBefore: desc.numBefore,
      framesAfter: desc.numAfter,
      frameSpacing: desc.Spcn,
      minOpacity: desc.minOpacity / 100,
      maxOpacity: desc.maxOpacity / 100,
      blendMode: arrayItem(onionSkinsBlendModes, desc.BlnM) || "normal"
    };
  },
  (writer, target) => {
    const onionSkins = target.onionSkins;
    const desc = {
      Vrsn: 1,
      enab: onionSkins.enabled,
      numBefore: onionSkins.framesBefore,
      numAfter: onionSkins.framesAfter,
      Spcn: onionSkins.frameSpacing,
      minOpacity: Math.round(onionSkins.minOpacity * 100),
      maxOpacity: Math.round(onionSkins.maxOpacity * 100),
      BlnM: Math.max(0, onionSkinsBlendModes.indexOf(onionSkins.blendMode))
    };
    writeVersionAndDescriptor(writer, "", "null", desc);
  }
);
addHandler(
  1075,
  // Timeline Information
  (target) => target.timelineInformation !== void 0,
  (reader, target) => {
    const desc = readVersionAndDescriptor(reader);
    target.timelineInformation = {
      enabled: desc.enab,
      frameStep: frac(desc.frameStep),
      frameRate: desc.frameRate,
      time: frac(desc.time),
      duration: frac(desc.duration),
      workInTime: frac(desc.workInTime),
      workOutTime: frac(desc.workOutTime),
      repeats: desc.LCnt,
      hasMotion: desc.hasMotion,
      globalTracks: parseTrackList(desc.globalTrackList, reader)
    };
    if (desc.audioClipGroupList?.audioClipGroupList?.length) {
      target.timelineInformation.audioClipGroups = desc.audioClipGroupList.audioClipGroupList.map((g) => ({
        id: g.groupID,
        muted: g.muted,
        audioClips: g.audioClipList.map(({ clipID, timeScope, muted, audioLevel, frameReader }) => ({
          id: clipID,
          start: frac(timeScope.Strt),
          duration: frac(timeScope.duration),
          inTime: frac(timeScope.inTime),
          outTime: frac(timeScope.outTime),
          muted,
          audioLevel,
          frameReader: {
            type: frameReader.frameReaderType,
            mediaDescriptor: frameReader.mediaDescriptor,
            link: {
              name: frameReader["Lnk "]["Nm  "],
              fullPath: frameReader["Lnk "].fullPath,
              relativePath: frameReader["Lnk "].relPath
            }
          }
        }))
      }));
    }
  },
  (writer, target) => {
    const timeline = target.timelineInformation;
    const desc = {
      Vrsn: 1,
      enab: timeline.enabled,
      frameStep: timeline.frameStep,
      frameRate: timeline.frameRate,
      time: timeline.time,
      duration: timeline.duration,
      workInTime: timeline.workInTime,
      workOutTime: timeline.workOutTime,
      LCnt: timeline.repeats,
      globalTrackList: serializeTrackList(timeline.globalTracks, writer),
      audioClipGroupList: {
        audioClipGroupList: (timeline.audioClipGroups ?? []).map((a) => ({
          groupID: a.id,
          muted: a.muted,
          audioClipList: a.audioClips.map((c) => ({
            clipID: c.id,
            timeScope: {
              Vrsn: 1,
              Strt: c.start,
              duration: c.duration,
              inTime: c.inTime,
              outTime: c.outTime
            },
            frameReader: {
              frameReaderType: c.frameReader.type,
              descVersion: 1,
              "Lnk ": {
                descVersion: 1,
                "Nm  ": c.frameReader.link.name,
                fullPath: c.frameReader.link.fullPath,
                relPath: c.frameReader.link.relativePath
              },
              mediaDescriptor: c.frameReader.mediaDescriptor
            },
            muted: c.muted,
            audioLevel: c.audioLevel
          }))
        }))
      },
      hasMotion: timeline.hasMotion
    };
    writeVersionAndDescriptor(writer, "", "null", desc, "anim");
  }
);
addHandler(
  1076,
  // Sheet Disclosure
  (target) => target.sheetDisclosure !== void 0,
  (reader, target) => {
    const desc = readVersionAndDescriptor(reader);
    target.sheetDisclosure = {};
    if (desc.sheetTimelineOptions) {
      target.sheetDisclosure.sheetTimelineOptions = desc.sheetTimelineOptions.map((o) => ({
        sheetID: o.sheetID,
        sheetDisclosed: o.sheetDisclosed,
        lightsDisclosed: o.lightsDisclosed,
        meshesDisclosed: o.meshesDisclosed,
        materialsDisclosed: o.materialsDisclosed
      }));
    }
  },
  (writer, target) => {
    const disclosure = target.sheetDisclosure;
    const desc = { Vrsn: 1 };
    if (disclosure.sheetTimelineOptions) {
      desc.sheetTimelineOptions = disclosure.sheetTimelineOptions.map((d) => ({
        Vrsn: 2,
        sheetID: d.sheetID,
        sheetDisclosed: d.sheetDisclosed,
        lightsDisclosed: d.lightsDisclosed,
        meshesDisclosed: d.meshesDisclosed,
        materialsDisclosed: d.materialsDisclosed
      }));
    }
    writeVersionAndDescriptor(writer, "", "null", desc);
  }
);
addHandler(
  1054,
  // URL List
  (target) => target.urlsList !== void 0,
  (reader, target, left) => {
    const count = readUint32(reader);
    target.urlsList = [];
    for (let i2 = 0; i2 < count && left() >= 12; i2++) {
      consumeMemory(reader, NODE_COST);
      const long = readSignature(reader);
      if (long !== "slic" && reader.throwForMissingFeatures) throw new Error("Unknown long");
      const id = readUint32(reader);
      const url = readUnicodeString(reader);
      target.urlsList.push({ id, url, ref: "slice" });
    }
  },
  (writer, target) => {
    const list = target.urlsList;
    writeUint32(writer, list.length);
    for (let i2 = 0; i2 < list.length; i2++) {
      writeSignature(writer, "slic");
      writeUint32(writer, list[i2].id);
      writeUnicodeString(writer, list[i2].url);
    }
  }
);
function boundsToBounds(bounds) {
  return { "Top ": bounds.top, Left: bounds.left, Btom: bounds.bottom, Rght: bounds.right };
}
function boundsFromBounds(bounds) {
  return { top: bounds["Top "], left: bounds.Left, bottom: bounds.Btom, right: bounds.Rght };
}
function clamped(array, index) {
  return array[Math.max(0, Math.min(array.length - 1, index))];
}
var sliceOrigins = ["autoGenerated", "layer", "userGenerated"];
var sliceTypes = ["noImage", "image"];
var sliceAlignments = ["default"];
addHandler(
  1050,
  // Slices
  (target) => target.slices ? target.slices.length : 0,
  (reader, target, leftBytes) => {
    const version = readUint32(reader);
    if (version === 6) {
      if (!target.slices) target.slices = [];
      const top = readInt32(reader);
      const left = readInt32(reader);
      const bottom = readInt32(reader);
      const right = readInt32(reader);
      const groupName = readUnicodeString(reader);
      const count = readUint32(reader);
      target.slices.push({ bounds: { top, left, bottom, right }, groupName, slices: [] });
      const slices = target.slices[target.slices.length - 1].slices;
      for (let i2 = 0; i2 < count && leftBytes() >= 69; i2++) {
        consumeMemory(reader, 3 * NODE_COST);
        const id = readUint32(reader);
        const groupId = readUint32(reader);
        const origin = clamped(sliceOrigins, readUint32(reader));
        const associatedLayerId = origin == "layer" ? readUint32(reader) : 0;
        const name = readUnicodeString(reader);
        const type = clamped(sliceTypes, readUint32(reader));
        const left2 = readInt32(reader);
        const top2 = readInt32(reader);
        const right2 = readInt32(reader);
        const bottom2 = readInt32(reader);
        const url = readUnicodeString(reader);
        const target2 = readUnicodeString(reader);
        const message = readUnicodeString(reader);
        const altTag = readUnicodeString(reader);
        const cellTextIsHTML = !!readUint8(reader);
        const cellText = readUnicodeString(reader);
        const horizontalAlignment = clamped(sliceAlignments, readUint32(reader));
        const verticalAlignment = clamped(sliceAlignments, readUint32(reader));
        const a = readUint8(reader);
        const r = readUint8(reader);
        const g = readUint8(reader);
        const b = readUint8(reader);
        const backgroundColorType = a + r + g + b === 0 ? "none" : a === 0 ? "matte" : "color";
        slices.push({
          id,
          groupId,
          origin,
          associatedLayerId,
          name,
          target: target2,
          message,
          altTag,
          cellTextIsHTML,
          cellText,
          horizontalAlignment,
          verticalAlignment,
          type,
          url,
          bounds: { top: top2, left: left2, bottom: bottom2, right: right2 },
          backgroundColorType,
          backgroundColor: { r, g, b, a }
        });
      }
      if (leftBytes()) {
        const desc = readVersionAndDescriptor(reader);
        const slicesById = /* @__PURE__ */ new Map();
        for (const s of slices) {
          if (!slicesById.has(s.id)) slicesById.set(s.id, s);
        }
        desc.slices.forEach((d) => {
          const slice = slicesById.get(d.sliceID);
          if (slice) {
            if (typeof d.bgColorType === "string" && ESliceBGColorType.decode(d.bgColorType) === "color") {
              slice.backgroundColorType = "color";
            }
            slice.topOutset = d.topOutset;
            slice.leftOutset = d.leftOutset;
            slice.bottomOutset = d.bottomOutset;
            slice.rightOutset = d.rightOutset;
          }
        });
      }
    } else if (version === 7 || version === 8) {
      const desc = readVersionAndDescriptor(reader);
      if (!target.slices) target.slices = [];
      target.slices.push({
        groupName: desc.baseName ?? "",
        bounds: boundsFromBounds(desc.bounds),
        slices: desc.slices.map((s) => ({
          ...s["Nm  "] ? { name: s["Nm  "] } : {},
          id: s.sliceID,
          groupId: s.groupID,
          associatedLayerId: s.associatedLayer ?? 0,
          origin: ESliceOrigin.decode(s.origin),
          type: ESliceType.decode(s.Type),
          bounds: boundsFromBounds(s.bounds),
          url: s.url,
          target: s.null,
          message: s.Msge,
          altTag: s.altTag,
          cellTextIsHTML: s.cellTextIsHTML,
          cellText: s.cellText,
          horizontalAlignment: ESliceHorzAlign.decode(s.horzAlign),
          verticalAlignment: ESliceVertAlign.decode(s.vertAlign),
          backgroundColorType: ESliceBGColorType.decode(s.bgColorType),
          backgroundColor: s.bgColor ? { r: s.bgColor["Rd  "], g: s.bgColor["Grn "], b: s.bgColor["Bl  "], a: s.bgColor.alpha } : { r: 0, g: 0, b: 0, a: 0 },
          topOutset: s.topOutset || 0,
          leftOutset: s.leftOutset || 0,
          bottomOutset: s.bottomOutset || 0,
          rightOutset: s.rightOutset || 0
        }))
      });
    } else {
      throw new Error(`Invalid slices version (${version})`);
    }
  },
  (writer, target, index) => {
    const { bounds, groupName, slices } = target.slices[index];
    writeUint32(writer, 6);
    writeInt32(writer, bounds.top);
    writeInt32(writer, bounds.left);
    writeInt32(writer, bounds.bottom);
    writeInt32(writer, bounds.right);
    writeUnicodeString(writer, groupName);
    writeUint32(writer, slices.length);
    for (let i2 = 0; i2 < slices.length; i2++) {
      const slice = slices[i2];
      let { a, r, g, b } = slice.backgroundColor;
      if (slice.backgroundColorType === "none") {
        a = r = g = b = 0;
      } else if (slice.backgroundColorType === "matte") {
        a = 0;
        r = g = b = 255;
      }
      writeUint32(writer, slice.id);
      writeUint32(writer, slice.groupId);
      writeUint32(writer, sliceOrigins.indexOf(slice.origin));
      if (slice.origin === "layer") writeUint32(writer, slice.associatedLayerId);
      writeUnicodeString(writer, slice.name || "");
      writeUint32(writer, sliceTypes.indexOf(slice.type));
      writeInt32(writer, slice.bounds.left);
      writeInt32(writer, slice.bounds.top);
      writeInt32(writer, slice.bounds.right);
      writeInt32(writer, slice.bounds.bottom);
      writeUnicodeString(writer, slice.url);
      writeUnicodeString(writer, slice.target);
      writeUnicodeString(writer, slice.message);
      writeUnicodeString(writer, slice.altTag);
      writeUint8(writer, slice.cellTextIsHTML ? 1 : 0);
      writeUnicodeString(writer, slice.cellText);
      writeUint32(writer, sliceAlignments.indexOf(slice.horizontalAlignment));
      writeUint32(writer, sliceAlignments.indexOf(slice.verticalAlignment));
      writeUint8(writer, a);
      writeUint8(writer, r);
      writeUint8(writer, g);
      writeUint8(writer, b);
    }
    const desc = {
      bounds: boundsToBounds(bounds),
      slices: []
    };
    slices.forEach((s) => {
      const slice = {
        sliceID: s.id,
        groupID: s.groupId,
        origin: ESliceOrigin.encode(s.origin),
        Type: ESliceType.encode(s.type),
        bounds: boundsToBounds(s.bounds),
        ...s.name ? { "Nm  ": s.name } : {},
        url: s.url,
        null: s.target,
        Msge: s.message,
        altTag: s.altTag,
        cellTextIsHTML: s.cellTextIsHTML,
        cellText: s.cellText,
        horzAlign: ESliceHorzAlign.encode(s.horizontalAlignment),
        vertAlign: ESliceVertAlign.encode(s.verticalAlignment),
        bgColorType: ESliceBGColorType.encode(s.backgroundColorType)
      };
      if (s.backgroundColorType === "color") {
        const { r, g, b, a } = s.backgroundColor;
        slice.bgColor = { "Rd  ": r, "Grn ": g, "Bl  ": b, alpha: a };
      }
      slice.topOutset = s.topOutset || 0;
      slice.leftOutset = s.leftOutset || 0;
      slice.bottomOutset = s.bottomOutset || 0;
      slice.rightOutset = s.rightOutset || 0;
      desc.slices.push(slice);
    });
    writeVersionAndDescriptor(writer, "", "null", desc, "slices");
  }
);
addHandler(
  1064,
  (target) => target.pixelAspectRatio !== void 0,
  (reader, target) => {
    if (readUint32(reader) > 2) throw new Error("Invalid pixelAspectRatio version");
    target.pixelAspectRatio = { aspect: readFloat64(reader) };
  },
  (writer, target) => {
    writeUint32(writer, 2);
    writeFloat64(writer, target.pixelAspectRatio.aspect ?? 1);
  }
);
addHandler(
  1041,
  (target) => target.iccUntaggedProfile !== void 0,
  (reader, target) => {
    target.iccUntaggedProfile = !!readUint8(reader);
  },
  (writer, target) => {
    writeUint8(writer, target.iccUntaggedProfile ? 1 : 0);
  }
);
addHandler(
  1039,
  // ICC Profile
  (target) => target.iccProfile !== void 0,
  (reader, target, left) => {
    target.iccProfile = readBytes(reader, left());
  },
  (writer, target) => {
    writeBytes(writer, target.iccProfile);
  }
);
addHandler(
  1044,
  (target) => target.idsSeedNumber !== void 0,
  (reader, target) => target.idsSeedNumber = readUint32(reader),
  (writer, target) => writeUint32(writer, target.idsSeedNumber)
);
addHandler(
  1038,
  // Color samplers (Photoshop 5.0, replaced by 1073 in CS3)
  (target) => target.colorSamplers !== void 0 && !target.colorSamplers.some((s) => s.depth !== void 0),
  (reader, target, left) => {
    const version = readUint32(reader);
    if (version !== 1) throw new Error(`Invalid color samplers version: ${version}`);
    if (target.colorSamplers?.some((s) => s.depth !== void 0)) return skipBytes(reader, left());
    const count = readUint32(reader);
    target.colorSamplers = [];
    for (let i2 = 0; i2 < count && left() >= 10; i2++) {
      consumeMemory(reader, NODE_COST);
      const y = readInt32(reader) / 16;
      const x2 = readInt32(reader) / 16;
      const colorSpace = readInt16(reader);
      target.colorSamplers.push({ x: x2, y, colorSpace });
    }
  },
  (writer, target) => {
    writeUint32(writer, 1);
    writeUint32(writer, target.colorSamplers.length);
    for (const sampler of target.colorSamplers) {
      writeInt32(writer, Math.round(sampler.y * 16));
      writeInt32(writer, Math.round(sampler.x * 16));
      writeInt16(writer, sampler.colorSpace);
    }
  }
);
addHandler(
  1073,
  // Color samplers (Photoshop CS3)
  (target) => target.colorSamplers !== void 0 && target.colorSamplers.some((s) => s.depth !== void 0),
  (reader, target, left) => {
    const version = readUint32(reader);
    if (version < 1 || version > 3) throw new Error(`Invalid color samplers version: ${version}`);
    const count = readUint32(reader);
    target.colorSamplers = [];
    for (let i2 = 0; i2 < count && left() >= 10; i2++) {
      consumeMemory(reader, NODE_COST);
      const samplerVersion = version === 3 ? readUint32(reader) : version;
      const y = samplerVersion === 1 ? readInt32(reader) / 16 : readFloat32(reader);
      const x2 = samplerVersion === 1 ? readInt32(reader) / 16 : readFloat32(reader);
      const colorSpace = readInt16(reader);
      const depth = version >= 2 ? readInt16(reader) : 1;
      target.colorSamplers.push({ x: x2, y, colorSpace, depth });
    }
  },
  (writer, target) => {
    writeUint32(writer, 3);
    writeUint32(writer, target.colorSamplers.length);
    for (const sampler of target.colorSamplers) {
      writeUint32(writer, 1);
      writeInt32(writer, Math.round(sampler.y * 16));
      writeInt32(writer, Math.round(sampler.x * 16));
      writeInt16(writer, sampler.colorSpace);
      writeInt16(writer, sampler.depth ?? 1);
    }
  }
);
addHandler(
  1022,
  // Quick Mask information
  (target) => target.quickMaskInfo !== void 0,
  (reader, target) => {
    const channelId = readUint16(reader);
    const initiallyEmpty = !!readUint8(reader);
    target.quickMaskInfo = { channelId, initiallyEmpty };
  },
  (writer, target) => {
    writeUint16(writer, target.quickMaskInfo.channelId);
    writeUint8(writer, target.quickMaskInfo.initiallyEmpty ? 1 : 0);
  }
);
addHandler(
  1074,
  // Measurement scale
  (target) => target.measurementScale !== void 0,
  (reader, target, left) => {
    target.measurementScale = readBytes(reader, left());
  },
  (writer, target) => {
    writeBytes(writer, target.measurementScale);
  }
);
addHandler(
  1042,
  // Effects visible (only present when effects are hidden)
  (target) => target.effectsVisible !== void 0,
  (reader, target) => {
    target.effectsVisible = !!readUint8(reader);
  },
  (writer, target) => {
    writeUint8(writer, target.effectsVisible ? 1 : 0);
  }
);
addHandler(
  1036,
  (target) => target.thumbnail !== void 0 || target.thumbnailRaw !== void 0,
  (reader, target, left) => {
    if (target.thumbnail || target.thumbnailRaw) return skipBytes(reader, left());
    const format = readUint32(reader);
    const width = readUint32(reader);
    const height = readUint32(reader);
    const widthBytes = readUint32(reader);
    readUint32(reader);
    readUint32(reader);
    const bitsPerPixel = readUint16(reader);
    readUint16(reader);
    if (format === 0 && bitsPerPixel === 24 && width > 0 && height > 0 && widthBytes >= width * 3 && widthBytes * height <= left()) {
      if (reader.useRawThumbnail) {
        reader.logMissingFeatures && reader.log("Raw thumbnail data is not supported with useRawThumbnail option");
        skipBytes(reader, left());
        return;
      }
      const data2 = readBytes(reader, widthBytes * height);
      const imageData = createImageData(width, height);
      for (let y = 0, dst = 0; y < height; y++) {
        for (let x2 = 0, src = y * widthBytes; x2 < width; x2++, src += 3, dst += 4) {
          imageData.data[dst + 0] = data2[src + 0];
          imageData.data[dst + 1] = data2[src + 1];
          imageData.data[dst + 2] = data2[src + 2];
          imageData.data[dst + 3] = 255;
        }
      }
      target.thumbnail = imageDataToCanvas(imageData);
      skipBytes(reader, left());
      return;
    }
    if (format !== 1 || bitsPerPixel !== 24) {
      reader.logMissingFeatures && reader.log(`Invalid thumbnail data (format: ${format}, bitsPerPixel: ${bitsPerPixel})`);
      skipBytes(reader, left());
      return;
    }
    const size = left();
    const data = readBytes(reader, size);
    if (reader.useRawThumbnail) {
      target.thumbnailRaw = { width, height, data };
    } else if (data.byteLength) {
      target.thumbnail = createCanvasFromData(data, reader);
    }
  },
  (writer, target) => {
    let width = 0;
    let height = 0;
    let data = new Uint8Array(0);
    if (target.thumbnailRaw) {
      width = target.thumbnailRaw.width;
      height = target.thumbnailRaw.height;
      data = target.thumbnailRaw.data;
    } else {
      try {
        const dataUrl = target.thumbnail.toDataURL("image/jpeg", 1)?.substring("data:image/jpeg;base64,".length);
        if (dataUrl) {
          data = (0, import_base64_js.toByteArray)(dataUrl);
          width = target.thumbnail.width;
          height = target.thumbnail.height;
        }
      } catch {
      }
    }
    const bitsPerPixel = 24;
    const widthBytes = Math.floor((width * bitsPerPixel + 31) / 32) * 4;
    const planes = 1;
    const totalSize = widthBytes * height * planes;
    const sizeAfterCompression = data.length;
    writeUint32(writer, 1);
    writeUint32(writer, width);
    writeUint32(writer, height);
    writeUint32(writer, widthBytes);
    writeUint32(writer, totalSize);
    writeUint32(writer, sizeAfterCompression);
    writeUint16(writer, bitsPerPixel);
    writeUint16(writer, planes);
    writeBytes(writer, data);
  }
);
addHandler(
  1057,
  (target) => target.versionInfo !== void 0,
  (reader, target, left) => {
    const version = readUint32(reader);
    if (version !== 1) throw new Error("Invalid versionInfo version");
    target.versionInfo = {
      hasRealMergedData: !!readUint8(reader),
      writerName: readUnicodeString(reader),
      readerName: readUnicodeString(reader),
      fileVersion: readUint32(reader)
    };
    skipBytes(reader, left());
  },
  (writer, target) => {
    const versionInfo = target.versionInfo;
    writeUint32(writer, 1);
    writeUint8(writer, versionInfo.hasRealMergedData ? 1 : 0);
    writeUnicodeString(writer, versionInfo.writerName);
    writeUnicodeString(writer, versionInfo.readerName);
    writeUint32(writer, versionInfo.fileVersion);
  }
);
addHandler(
  1058,
  // EXIF data 1
  (target) => target.exifData !== void 0,
  (reader, target, left) => {
    target.exifData = readBytes(reader, left());
  },
  (writer, target) => {
    writeBytes(writer, target.exifData);
  }
);
addHandler(
  7e3,
  (target) => target.imageReadyVariables !== void 0,
  (reader, target, left) => {
    target.imageReadyVariables = readUtf8String(reader, left());
  },
  (writer, target) => {
    writeUtf8String(writer, target.imageReadyVariables);
  }
);
addHandler(
  7001,
  (target) => target.imageReadyDataSets !== void 0,
  (reader, target, left) => {
    target.imageReadyDataSets = readUtf8String(reader, left());
  },
  (writer, target) => {
    writeUtf8String(writer, target.imageReadyDataSets);
  }
);
addHandler(
  1088,
  (target) => target.pathSelectionState !== void 0,
  (reader, target, _left) => {
    const desc = readVersionAndDescriptor(reader);
    target.pathSelectionState = desc["null"];
  },
  (writer, target) => {
    const desc = { "null": pathSelectionStateToReference(target.pathSelectionState) };
    writeVersionAndDescriptor(writer, "", "null", desc);
  }
);
addHandler(
  1025,
  // Work path
  (target) => target.workPath !== void 0,
  (reader, target, left, { width, height }) => {
    target.workPath = { paths: [] };
    readVectorMask(reader, target.workPath, width, height, left());
    skipBytes(reader, left());
  },
  (writer, target, _index, { width, height }) => {
    writeVectorMask(writer, target.workPath, width, height);
  }
);
var MAX_SAVED_PATHS = 999;
addHandler(
  2e3,
  // Saved paths (one resource for each path, named after the path)
  (target) => target.savedPaths ? Math.min(target.savedPaths.length, MAX_SAVED_PATHS) : 0,
  (reader, target, left, { signature, id, name, width, height }) => {
    if (signature !== "8BIM") {
      reader.logMissingFeatures && reader.log(`Unhandled image resource: ${signature} ${id}`);
      skipBytes(reader, left());
      return;
    }
    const savedPaths = target.savedPaths ??= [];
    const path = { name: decodeEncodedString(reader, name), paths: [] };
    readVectorMask(reader, path, width, height, left());
    skipBytes(reader, left());
    const keyDescriptorList = target.savedPathsOrigination?.[savedPaths.length];
    if (keyDescriptorList) path.vectorOrigination = { keyDescriptorList };
    savedPaths.push(path);
  },
  (writer, target, index, { width, height }) => {
    writeVectorMask(writer, target.savedPaths[index], width, height);
  },
  { keyCount: MAX_SAVED_PATHS, name: (target, index) => toShortAsciiString(target.savedPaths[index].name) }
);
addHandler(
  3e3,
  // Origin path info (origination data of saved paths)
  (target) => !!target.savedPaths?.some((path) => path.vectorOrigination),
  (reader, target, left) => {
    const desc = readVersionAndDescriptor(reader);
    desc.keyRootDescriptorList.forEach((item, i2) => {
      const keyDescriptorList = parseKeyDescriptorList(item);
      if (!keyDescriptorList.length) return;
      const path = target.savedPaths?.[i2];
      if (path) {
        path.vectorOrigination = { keyDescriptorList };
      } else {
        (target.savedPathsOrigination ??= [])[i2] = keyDescriptorList;
      }
    });
    skipBytes(reader, left());
  },
  (writer, target) => {
    const desc = {
      keyRootDescriptorList: target.savedPaths.slice(0, MAX_SAVED_PATHS).map((path) => serializeKeyDescriptorList(path.vectorOrigination?.keyDescriptorList ?? []))
    };
    writeVersionAndDescriptor(writer, "", "null", desc);
  },
  { name: () => "OriginDataIRB" }
);
addHandler(
  2999,
  // Clipping path
  (target) => target.clippingPath !== void 0,
  (reader, target, left) => {
    const name = readEncodedString(reader);
    const flatness = readFixedPoint32(reader);
    skipBytes(reader, left());
    target.clippingPath = { name, flatness };
  },
  (writer, target) => {
    writeEncodedString(writer, target.clippingPath.name);
    writeFixedPoint32(writer, target.clippingPath.flatness);
    writeUint16(writer, 1);
  }
);
var FrmD = createEnum("FrmD", "auto", {
  auto: "Auto",
  none: "None",
  dispose: "Disp"
});
function pluginResourceKeys(target) {
  const keys = [];
  if (target.outputSettings !== void 0) keys.push("mset");
  if (target.animations !== void 0) keys.push("mani", "mfri");
  return keys;
}
addHandler(
  4e3,
  // Plug-In resource(s), identified by key stored in the data (ids 4000-4999)
  (target) => pluginResourceKeys(target).length,
  (reader, target, left) => {
    const key = readSignature(reader);
    if (key === "mset") {
      target.outputSettings = readVersionAndDescriptor(reader, true);
      skipBytes(reader, left());
    } else if (key === "mfri") {
      skipBytes(reader, left());
    } else if (key === "mani") {
      checkSignature(reader, "IRFR");
      readSection(reader, 1, (left2) => {
        while (left2() > 0) {
          checkSignature(reader, "8BIM");
          const key2 = readSignature(reader);
          readSection(reader, 1, (left3) => {
            if (key2 === "AnDs") {
              const desc = readVersionAndDescriptor(reader);
              target.animations = {
                frames: desc.FrIn.map((x2) => {
                  const frame = {
                    id: x2.FrID,
                    delay: (x2.FrDl || 0) / 100,
                    dispose: x2.FrDs ? FrmD.decode(x2.FrDs) : "auto"
                    // missing == auto
                  };
                  if (x2.FrGA !== void 0) frame.globalAngle = x2.FrGA;
                  if (x2.FrGL !== void 0) frame.globalAltitude = x2.FrGL;
                  return frame;
                }),
                animations: desc.FSts.map((x2) => ({
                  id: x2.FsID,
                  frames: x2.FsFr,
                  repeats: x2.LCnt,
                  activeFrame: x2.AFrm || 0
                }))
              };
              if (desc.AFSt !== void 0) target.animations.activeAnimation = desc.AFSt;
              skipBytes(reader, left3());
            } else if (key2 === "Roll") {
              const bytes = readBytes(reader, left3());
              reader.logDevFeatures && reader.log("#4000 Roll", bytes);
            } else {
              reader.logMissingFeatures && reader.log("Unhandled subsection in #4000", key2);
              skipBytes(reader, left3());
            }
          });
        }
      });
      skipBytes(reader, left());
    } else if (key === "mopt") {
      const bytes = readBytes(reader, left());
      reader.logDevFeatures && reader.log("#4000 mopt", bytes);
    } else {
      reader.logMissingFeatures && reader.log(`Unhandled plug-in resource key: ${key}`);
      skipBytes(reader, left());
    }
  },
  (writer, target, index) => {
    const key = pluginResourceKeys(target)[index];
    if (key === "mset") {
      writeSignature(writer, "mset");
      writeVersionAndDescriptor(writer, "", "null", target.outputSettings, outputSettingsRoot);
    } else if (key === "mfri") {
      const animations = target.animations;
      writeSignature(writer, "mfri");
      writeUint32(writer, 2);
      writeUint32(writer, 16);
      writeUint32(writer, animations.frames.length);
      writeUint32(writer, animations.animations[0]?.activeFrame ?? 0);
      writeUint32(writer, animations.animations.length);
      writeUint32(writer, 0);
    } else if (key === "mani") {
      writeSignature(writer, "mani");
      writeSignature(writer, "IRFR");
      writeSection(writer, 1, () => {
        writeSignature(writer, "8BIM");
        writeSignature(writer, "AnDs");
        writeSection(writer, 1, () => {
          const desc = {
            ...target.animations.activeAnimation !== void 0 ? { AFSt: target.animations.activeAnimation } : {},
            FrIn: [],
            FSts: []
          };
          for (let i2 = 0; i2 < target.animations.frames.length; i2++) {
            const f = target.animations.frames[i2];
            const frame = {
              FrID: f.id
            };
            if (f.delay) frame.FrDl = Math.round(f.delay * 100);
            frame.FrDs = FrmD.encode(f.dispose);
            if (f.globalAngle !== void 0) frame.FrGA = f.globalAngle;
            if (f.globalAltitude !== void 0) frame.FrGL = f.globalAltitude;
            desc.FrIn.push(frame);
          }
          for (let i2 = 0; i2 < target.animations.animations.length; i2++) {
            const a = target.animations.animations[i2];
            const anim = {
              FsID: a.id,
              AFrm: a.activeFrame | 0,
              FsFr: a.frames,
              LCnt: a.repeats | 0
            };
            desc.FSts.push(anim);
          }
          writeVersionAndDescriptor(writer, "", "null", desc);
        });
        writeSignature(writer, "8BIM");
        writeSignature(writer, "Roll");
        writeSection(writer, 1, () => {
          writeZeros(writer, 8);
        });
      });
    }
  },
  { keyCount: 1e3 }
);

// node_modules/ag-psd/src/psdWriter.ts
function writeUint8(writer, value) {
  const offset = addSize(writer, 1);
  writer.view.setUint8(offset, value);
}
function writeInt16(writer, value) {
  const offset = addSize(writer, 2);
  writer.view.setInt16(offset, value, false);
}
function writeUint16(writer, value) {
  const offset = addSize(writer, 2);
  writer.view.setUint16(offset, value, false);
}
function writeUint16LE(writer, value) {
  const offset = addSize(writer, 2);
  writer.view.setUint16(offset, value, true);
}
function writeInt32(writer, value) {
  const offset = addSize(writer, 4);
  writer.view.setInt32(offset, value, false);
}
function writeInt32LE(writer, value) {
  const offset = addSize(writer, 4);
  writer.view.setInt32(offset, value, true);
}
function writeUint32(writer, value) {
  const offset = addSize(writer, 4);
  writer.view.setUint32(offset, value, false);
}
function writeFloat32(writer, value) {
  const offset = addSize(writer, 4);
  writer.view.setFloat32(offset, value, false);
}
function writeFloat64(writer, value) {
  const offset = addSize(writer, 8);
  writer.view.setFloat64(offset, value, false);
}
function writeFixedPoint32(writer, value) {
  writeInt32(writer, value * (1 << 16));
}
function writeFixedPointPath32(writer, value) {
  writeInt32(writer, value * (1 << 24));
}
function writeBytes(writer, buffer) {
  if (buffer) {
    ensureSize(writer, writer.offset + buffer.length);
    const bytes = new Uint8Array(writer.buffer);
    bytes.set(buffer, writer.offset);
    writer.offset += buffer.length;
  }
}
function writeZeros(writer, count) {
  for (let i2 = 0; i2 < count; i2++) {
    writeUint8(writer, 0);
  }
}
function writeSignature(writer, signature) {
  if (signature.length !== 4) throw new Error(`Invalid signature: '${signature}'`);
  for (let i2 = 0; i2 < 4; i2++) {
    writeUint8(writer, signature.charCodeAt(i2));
  }
}
function writeAsciiString(writer, text) {
  for (let i2 = 0; i2 < text.length; i2++) {
    writeUint8(writer, text.charCodeAt(i2));
  }
}
function writePascalString(writer, text, padTo) {
  let length = text.length;
  if (length > 255) throw new Error(`String too long`);
  writeUint8(writer, length);
  for (let i2 = 0; i2 < length; i2++) {
    const code = text.charCodeAt(i2);
    writeUint8(writer, code < 128 ? code : "?".charCodeAt(0));
  }
  while (++length % padTo) {
    writeUint8(writer, 0);
  }
}
function writeUnicodeStringWithoutLength(writer, text) {
  for (let i2 = 0; i2 < text.length; i2++) {
    writeUint16(writer, text.charCodeAt(i2));
  }
}
function writeUnicodeStringWithoutLengthLE(writer, text) {
  for (let i2 = 0; i2 < text.length; i2++) {
    writeUint16LE(writer, text.charCodeAt(i2));
  }
}
function writeUnicodeString(writer, text) {
  writeUint32(writer, text.length);
  writeUnicodeStringWithoutLength(writer, text);
}
function writeUnicodeStringWithPadding(writer, text) {
  writeUint32(writer, text.length + 1);
  for (let i2 = 0; i2 < text.length; i2++) {
    writeUint16(writer, text.charCodeAt(i2));
  }
  writeUint16(writer, 0);
}
function getRLEChannelBound(width, height, large) {
  return height * ((large ? 4 : 2) + width + Math.ceil(width / 128));
}
function writeUint64(writer, value) {
  writeUint32(writer, Math.floor(value / 4294967296));
  writeUint32(writer, value >>> 0);
}
function writeSection(writer, round, func, writeTotalLength = false, large = false) {
  const offset = writer.offset;
  if (large) writeUint32(writer, 0);
  writeUint32(writer, 0);
  const start = writer.offset;
  func();
  let length = writer.offset - start;
  let len = length;
  while (len % round) {
    writeUint8(writer, 0);
    len++;
  }
  if (writeTotalLength) {
    length = len;
  }
  if (large) {
    writer.view.setUint32(offset, Math.floor(length / 4294967296), false);
    writer.view.setUint32(offset + 4, length >>> 0, false);
  } else {
    if (length > 4294967295) throw new Error("Section too large, use PSB format instead");
    writer.view.setUint32(offset, length, false);
  }
}
var writeBitDepths = {
  [0 /* Bitmap */]: [1],
  [1 /* Grayscale */]: [8, 16, 32],
  [2 /* Indexed */]: [8],
  [3 /* RGB */]: [8, 16, 32],
  [4 /* CMYK */]: [8, 16]
};
var colorModeNames = {
  [0 /* Bitmap */]: "Bitmap",
  [1 /* Grayscale */]: "Grayscale",
  [2 /* Indexed */]: "Indexed",
  [3 /* RGB */]: "RGB",
  [4 /* CMYK */]: "CMYK",
  [7 /* Multichannel */]: "Multichannel",
  [8 /* Duotone */]: "Duotone",
  [9 /* Lab */]: "Lab"
};
function resizeBuffer(writer, size) {
  const newLength = Math.max(writer.buffer.byteLength * 2, size);
  const newBuffer = new ArrayBuffer(newLength);
  const newBytes = new Uint8Array(newBuffer);
  const oldBytes = new Uint8Array(writer.buffer);
  newBytes.set(oldBytes);
  writer.buffer = newBuffer;
  writer.view = new DataView(writer.buffer);
}
function ensureSize(writer, size) {
  if (size > writer.buffer.byteLength) {
    resizeBuffer(writer, size);
  }
}
function addSize(writer, size) {
  const offset = writer.offset;
  ensureSize(writer, writer.offset += size);
  return offset;
}
function writeColor(writer, color2) {
  if (!color2) {
    writeUint16(writer, 0 /* RGB */);
    writeZeros(writer, 8);
  } else if ("r" in color2) {
    writeUint16(writer, 0 /* RGB */);
    writeUint16(writer, Math.round(color2.r * 257));
    writeUint16(writer, Math.round(color2.g * 257));
    writeUint16(writer, Math.round(color2.b * 257));
    writeUint16(writer, 0);
  } else if ("fr" in color2) {
    writeUint16(writer, 0 /* RGB */);
    writeUint16(writer, Math.round(color2.fr * 255 * 257));
    writeUint16(writer, Math.round(color2.fg * 255 * 257));
    writeUint16(writer, Math.round(color2.fb * 255 * 257));
    writeUint16(writer, 0);
  } else if ("l" in color2) {
    writeUint16(writer, 7 /* Lab */);
    writeInt16(writer, Math.round(color2.l * 1e4));
    writeInt16(writer, Math.round(denormalizeLabAB(color2.a, 100)));
    writeInt16(writer, Math.round(denormalizeLabAB(color2.b, 100)));
    writeUint16(writer, 0);
  } else if ("h" in color2) {
    writeUint16(writer, 1 /* HSB */);
    writeUint16(writer, Math.round(color2.h * 65535));
    writeUint16(writer, Math.round(color2.s * 65535));
    writeUint16(writer, Math.round(color2.b * 65535));
    writeUint16(writer, 0);
  } else if ("c" in color2) {
    writeUint16(writer, 2 /* CMYK */);
    writeUint16(writer, 65535 - Math.round(clamp(color2.c, 0, 255) * 257));
    writeUint16(writer, 65535 - Math.round(clamp(color2.m, 0, 255) * 257));
    writeUint16(writer, 65535 - Math.round(clamp(color2.y, 0, 255) * 257));
    writeUint16(writer, 65535 - Math.round(clamp(color2.k, 0, 255) * 257));
  } else {
    writeUint16(writer, 8 /* Grayscale */);
    writeUint16(writer, Math.round(color2.k * 1e4 / 255));
    writeZeros(writer, 6);
  }
}
function writePattern(writer, pattern) {
  const width = pattern.bounds.w;
  const height = pattern.bounds.h;
  const pixelData = { width, height, data: pattern.data };
  writeUint32(writer, 0);
  const pattsOffset = writer.offset;
  writeUint32(writer, 1);
  writeUint32(writer, 3 /* RGB */);
  writeInt16(writer, pattern.x);
  writeInt16(writer, pattern.y);
  writeUnicodeString(writer, pattern.name + "\0");
  writePascalString(writer, pattern.id, 1);
  writeUint32(writer, 3);
  writeUint32(writer, 0);
  const vlOffset = writer.offset;
  const top = pattern.bounds.y;
  const left = pattern.bounds.x;
  const bottom = top + height;
  const right = left + width;
  writeUint32(writer, top);
  writeUint32(writer, left);
  writeUint32(writer, bottom);
  writeUint32(writer, right);
  writeUint32(writer, 24);
  const buffer = new Uint8Array(getRLEChannelBound(width, height, false));
  for (let i2 = 0; i2 < 24 + 2; i2++) {
    const offset = i2 < 3 ? i2 : i2 === 25 ? 3 : -1;
    if (offset < 0) {
      writeUint32(writer, 0);
      continue;
    }
    const data = writeDataRLE(buffer, pixelData, [offset], false);
    writeUint32(writer, 1);
    writeUint32(writer, data.length + 4 + 16 + 2 + 1);
    writeUint32(writer, 8);
    writeUint32(writer, top);
    writeUint32(writer, left);
    writeUint32(writer, bottom);
    writeUint32(writer, right);
    writeUint16(writer, 8);
    writeUint8(writer, 1);
    writeBytes(writer, data);
  }
  const vlLength = writer.offset - vlOffset;
  let pattsLength = writer.offset - pattsOffset;
  while (pattsLength % 4) {
    writeZeros(writer, 1);
    pattsLength++;
  }
  writer.view.setUint32(vlOffset - 4, vlLength, false);
  writer.view.setUint32(pattsOffset - 4, pattsLength, false);
}

// node_modules/ag-psd/src/effectsHelpers.ts
var bevelStyles = [
  void 0,
  "outer bevel",
  "inner bevel",
  "emboss",
  "pillow emboss",
  "stroke emboss"
];
function readBlendMode(reader) {
  checkSignature(reader, "8BIM");
  return toBlendMode[readSignature(reader)] || "normal";
}
function writeBlendMode(writer, mode) {
  writeSignature(writer, "8BIM");
  writeSignature(writer, fromBlendMode[mode] || "norm");
}
function readFixedPoint8(reader) {
  return readUint8(reader) / 255;
}
function writeFixedPoint8(writer, value) {
  writeUint8(writer, Math.round(value * 255) | 0);
}
function readEffects(reader) {
  const version = readUint16(reader);
  if (version !== 0) throw new Error(`Invalid effects layer version: ${version}`);
  const effectsCount = readUint16(reader);
  const effects = {};
  for (let i2 = 0; i2 < effectsCount; i2++) {
    checkSignature(reader, "8BIM");
    const type = readSignature(reader);
    switch (type) {
      case "cmnS": {
        const size = readUint32(reader);
        const version2 = readUint32(reader);
        readUint8(reader);
        skipBytes(reader, 2);
        if (size !== 7 || version2 !== 0) throw new Error(`Invalid effects common state`);
        break;
      }
      case "dsdw":
      // drop shadow (see See Effects layer, drop shadow and inner shadow info)
      case "isdw": {
        const blockSize = readUint32(reader);
        const version2 = readUint32(reader);
        if (blockSize !== 41 && blockSize !== 51) throw new Error(`Invalid shadow size: ${blockSize}`);
        if (version2 !== 0 && version2 !== 2) throw new Error(`Invalid shadow version: ${version2}`);
        const size = readFixedPoint32(reader);
        readFixedPoint32(reader);
        const angle = readFixedPoint32(reader);
        const distance = readFixedPoint32(reader);
        const color2 = readColor(reader);
        const blendMode = readBlendMode(reader);
        const enabled = !!readUint8(reader);
        const useGlobalLight = !!readUint8(reader);
        const opacity = readFixedPoint8(reader);
        if (blockSize >= 51) readColor(reader);
        const shadowInfo = {
          size: { units: "Pixels", value: size },
          distance: { units: "Pixels", value: distance },
          angle,
          color: color2,
          blendMode,
          enabled,
          useGlobalLight,
          opacity
        };
        if (type === "dsdw") {
          effects.dropShadow = [shadowInfo];
        } else {
          effects.innerShadow = [shadowInfo];
        }
        break;
      }
      case "oglw": {
        const blockSize = readUint32(reader);
        const version2 = readUint32(reader);
        if (blockSize !== 32 && blockSize !== 42) throw new Error(`Invalid outer glow size: ${blockSize}`);
        if (version2 !== 0 && version2 !== 2) throw new Error(`Invalid outer glow version: ${version2}`);
        const size = readFixedPoint32(reader);
        readFixedPoint32(reader);
        const color2 = readColor(reader);
        const blendMode = readBlendMode(reader);
        const enabled = !!readUint8(reader);
        const opacity = readFixedPoint8(reader);
        if (blockSize >= 42) readColor(reader);
        effects.outerGlow = {
          size: { units: "Pixels", value: size },
          color: color2,
          blendMode,
          enabled,
          opacity
        };
        break;
      }
      case "iglw": {
        const blockSize = readUint32(reader);
        const version2 = readUint32(reader);
        if (blockSize !== 32 && blockSize !== 43) throw new Error(`Invalid inner glow size: ${blockSize}`);
        if (version2 !== 0 && version2 !== 2) throw new Error(`Invalid inner glow version: ${version2}`);
        const size = readFixedPoint32(reader);
        readFixedPoint32(reader);
        const color2 = readColor(reader);
        const blendMode = readBlendMode(reader);
        const enabled = !!readUint8(reader);
        const opacity = readFixedPoint8(reader);
        effects.innerGlow = {
          size: { units: "Pixels", value: size },
          color: color2,
          blendMode,
          enabled,
          opacity
        };
        if (blockSize >= 43) {
          effects.innerGlow.source = readUint8(reader) ? "edge" : "center";
          readColor(reader);
        }
        break;
      }
      case "bevl": {
        const blockSize = readUint32(reader);
        const version2 = readUint32(reader);
        if (blockSize !== 58 && blockSize !== 78) throw new Error(`Invalid bevel size: ${blockSize}`);
        if (version2 !== 0 && version2 !== 2) throw new Error(`Invalid bevel version: ${version2}`);
        const angle = readFixedPoint32(reader);
        const strength = readFixedPoint32(reader);
        const size = readFixedPoint32(reader);
        const highlightBlendMode = readBlendMode(reader);
        const shadowBlendMode = readBlendMode(reader);
        const highlightColor = readColor(reader);
        const shadowColor = readColor(reader);
        const style = bevelStyles[readUint8(reader)] || "inner bevel";
        const highlightOpacity = readFixedPoint8(reader);
        const shadowOpacity = readFixedPoint8(reader);
        const enabled = !!readUint8(reader);
        const useGlobalLight = !!readUint8(reader);
        const direction = readUint8(reader) ? "down" : "up";
        if (blockSize >= 78) {
          readColor(reader);
          readColor(reader);
        }
        effects.bevel = {
          size: { units: "Pixels", value: size },
          angle,
          strength,
          highlightBlendMode,
          shadowBlendMode,
          highlightColor,
          shadowColor,
          style,
          highlightOpacity,
          shadowOpacity,
          enabled,
          useGlobalLight,
          direction
        };
        break;
      }
      case "sofi": {
        const size = readUint32(reader);
        const version2 = readUint32(reader);
        if (size !== 34) throw new Error(`Invalid effects solid fill info size: ${size}`);
        if (version2 !== 2) throw new Error(`Invalid effects solid fill info version: ${version2}`);
        const blendMode = readBlendMode(reader);
        const color2 = readColor(reader);
        const opacity = readFixedPoint8(reader);
        const enabled = !!readUint8(reader);
        readColor(reader);
        effects.solidFill = [{ blendMode, color: color2, opacity, enabled }];
        break;
      }
      default:
        throw new Error(`Invalid effect type: '${type}'`);
    }
  }
  return effects;
}
function writeShadowInfo(writer, shadow) {
  writeUint32(writer, 51);
  writeUint32(writer, 2);
  writeFixedPoint32(writer, shadow.size && shadow.size.value || 0);
  writeFixedPoint32(writer, 0);
  writeFixedPoint32(writer, shadow.angle || 0);
  writeFixedPoint32(writer, shadow.distance && shadow.distance.value || 0);
  writeColor(writer, shadow.color);
  writeBlendMode(writer, shadow.blendMode);
  writeUint8(writer, shadow.enabled ? 1 : 0);
  writeUint8(writer, shadow.useGlobalLight ? 1 : 0);
  writeFixedPoint8(writer, shadow.opacity ?? 1);
  writeColor(writer, shadow.color);
}
function writeEffects(writer, effects) {
  const dropShadow = effects.dropShadow?.[0];
  const innerShadow = effects.innerShadow?.[0];
  const outerGlow = effects.outerGlow;
  const innerGlow = effects.innerGlow;
  const bevel = effects.bevel;
  const solidFill = effects.solidFill?.[0];
  let count = 1;
  if (dropShadow) count++;
  if (innerShadow) count++;
  if (outerGlow) count++;
  if (innerGlow) count++;
  if (bevel) count++;
  if (solidFill) count++;
  writeUint16(writer, 0);
  writeUint16(writer, count);
  writeSignature(writer, "8BIM");
  writeSignature(writer, "cmnS");
  writeUint32(writer, 7);
  writeUint32(writer, 0);
  writeUint8(writer, 1);
  writeZeros(writer, 2);
  if (dropShadow) {
    writeSignature(writer, "8BIM");
    writeSignature(writer, "dsdw");
    writeShadowInfo(writer, dropShadow);
  }
  if (innerShadow) {
    writeSignature(writer, "8BIM");
    writeSignature(writer, "isdw");
    writeShadowInfo(writer, innerShadow);
  }
  if (outerGlow) {
    writeSignature(writer, "8BIM");
    writeSignature(writer, "oglw");
    writeUint32(writer, 42);
    writeUint32(writer, 2);
    writeFixedPoint32(writer, outerGlow.size?.value || 0);
    writeFixedPoint32(writer, 0);
    writeColor(writer, outerGlow.color);
    writeBlendMode(writer, outerGlow.blendMode);
    writeUint8(writer, outerGlow.enabled ? 1 : 0);
    writeFixedPoint8(writer, outerGlow.opacity ?? 1);
    writeColor(writer, outerGlow.color);
  }
  if (innerGlow) {
    writeSignature(writer, "8BIM");
    writeSignature(writer, "iglw");
    writeUint32(writer, 43);
    writeUint32(writer, 2);
    writeFixedPoint32(writer, innerGlow.size?.value || 0);
    writeFixedPoint32(writer, 0);
    writeColor(writer, innerGlow.color);
    writeBlendMode(writer, innerGlow.blendMode);
    writeUint8(writer, innerGlow.enabled ? 1 : 0);
    writeFixedPoint8(writer, innerGlow.opacity ?? 1);
    writeUint8(writer, innerGlow.source === "center" ? 0 : 1);
    writeColor(writer, innerGlow.color);
  }
  if (bevel) {
    writeSignature(writer, "8BIM");
    writeSignature(writer, "bevl");
    writeUint32(writer, 78);
    writeUint32(writer, 2);
    writeFixedPoint32(writer, bevel.angle || 0);
    writeFixedPoint32(writer, bevel.strength || 0);
    writeFixedPoint32(writer, bevel.size?.value || 0);
    writeBlendMode(writer, bevel.highlightBlendMode);
    writeBlendMode(writer, bevel.shadowBlendMode);
    writeColor(writer, bevel.highlightColor);
    writeColor(writer, bevel.shadowColor);
    const style = bevelStyles.indexOf(bevel.style);
    writeUint8(writer, style <= 0 ? bevelStyles.indexOf("inner bevel") : style);
    writeFixedPoint8(writer, bevel.highlightOpacity ?? 1);
    writeFixedPoint8(writer, bevel.shadowOpacity ?? 1);
    writeUint8(writer, bevel.enabled ? 1 : 0);
    writeUint8(writer, bevel.useGlobalLight ? 1 : 0);
    writeUint8(writer, bevel.direction === "down" ? 1 : 0);
    writeColor(writer, bevel.highlightColor);
    writeColor(writer, bevel.shadowColor);
  }
  if (solidFill) {
    writeSignature(writer, "8BIM");
    writeSignature(writer, "sofi");
    writeUint32(writer, 34);
    writeUint32(writer, 2);
    writeBlendMode(writer, solidFill.blendMode);
    writeColor(writer, solidFill.color);
    writeFixedPoint8(writer, solidFill.opacity ?? 1);
    writeUint8(writer, solidFill.enabled ? 1 : 0);
    writeColor(writer, solidFill.color);
  }
}

// node_modules/ag-psd/src/text.ts
var defaultFont = {
  name: "MyriadPro-Regular",
  script: 0,
  type: 0,
  synthetic: 0
};
var defaultParagraphStyle = {
  justification: "left",
  firstLineIndent: 0,
  startIndent: 0,
  endIndent: 0,
  spaceBefore: 0,
  spaceAfter: 0,
  autoHyphenate: true,
  hyphenatedWordSize: 6,
  preHyphen: 2,
  postHyphen: 2,
  consecutiveHyphens: 8,
  zone: 36,
  wordSpacing: [0.8, 1, 1.33],
  letterSpacing: [0, 0, 0],
  glyphSpacing: [1, 1, 1],
  autoLeading: 1.2,
  leadingType: 0,
  hanging: false,
  burasagari: false,
  kinsokuOrder: 0,
  everyLineComposer: false
};
var defaultStyle = {
  font: defaultFont,
  fontSize: 12,
  fauxBold: false,
  fauxItalic: false,
  autoLeading: true,
  leading: 0,
  horizontalScale: 1,
  verticalScale: 1,
  tracking: 0,
  autoKerning: true,
  kerning: 0,
  baselineShift: 0,
  fontCaps: 0,
  fontBaseline: 0,
  underline: false,
  strikethrough: false,
  ligatures: true,
  dLigatures: false,
  baselineDirection: 2,
  tsume: 0,
  styleRunAlignment: 2,
  language: 0,
  noBreak: false,
  fillColor: { r: 0, g: 0, b: 0 },
  strokeColor: { r: 0, g: 0, b: 0 },
  fillFlag: true,
  strokeFlag: false,
  fillFirst: true,
  yUnderline: 1,
  outlineWidth: 1,
  characterDirection: 0,
  hindiNumbers: false,
  kashida: 1,
  diacriticPos: 2
};
var defaultGridInfo = {
  isOn: false,
  show: false,
  size: 18,
  leading: 22,
  color: { r: 0, g: 0, b: 255 },
  leadingFillColor: { r: 0, g: 0, b: 255 },
  alignLineHeightToGridFlags: false
};
var paragraphStyleKeys = [
  "justification",
  "firstLineIndent",
  "startIndent",
  "endIndent",
  "spaceBefore",
  "spaceAfter",
  "autoHyphenate",
  "hyphenatedWordSize",
  "preHyphen",
  "postHyphen",
  "consecutiveHyphens",
  "zone",
  "wordSpacing",
  "letterSpacing",
  "glyphSpacing",
  "autoLeading",
  "leadingType",
  "hanging",
  "burasagari",
  "kinsokuOrder",
  "everyLineComposer"
];
var styleKeys = [
  "font",
  "fontSize",
  "fauxBold",
  "fauxItalic",
  "autoLeading",
  "leading",
  "horizontalScale",
  "verticalScale",
  "tracking",
  "autoKerning",
  "kerning",
  "baselineShift",
  "fontCaps",
  "fontBaseline",
  "underline",
  "strikethrough",
  "ligatures",
  "dLigatures",
  "baselineDirection",
  "tsume",
  "styleRunAlignment",
  "language",
  "noBreak",
  "fillColor",
  "strokeColor",
  "fillFlag",
  "strokeFlag",
  "fillFirst",
  "yUnderline",
  "outlineWidth",
  "characterDirection",
  "hindiNumbers",
  "kashida",
  "diacriticPos"
];
var antialias = [
  "none",
  // 0
  "crisp",
  // 1
  "strong",
  // 2
  "smooth",
  // 3
  "sharp",
  // 4
  void 0,
  // 5 - unknown
  "platformLCD",
  // 6
  "platform"
  // 7
];
var justification = [
  "left",
  // 0
  "right",
  // 1
  "center",
  // 2
  "justify-left",
  // 3
  "justify-right",
  // 4
  "justify-center",
  // 5
  "justify-all"
  // 6
];
function upperFirst(value) {
  return value.substring(0, 1).toUpperCase() + value.substring(1);
}
function decodeColor(color2) {
  const c = color2.Values;
  switch (color2.Type) {
    case 0:
      return { k: c[1] * 255 };
    // grayscale (alpha?)
    case 1:
      return c[0] === 1 ? { r: c[1] * 255, g: c[2] * 255, b: c[3] * 255 } : (
        // rgb
        { r: c[1] * 255, g: c[2] * 255, b: c[3] * 255, a: c[0] * 255 }
      );
    // rgba
    case 2:
      return { c: c[1] * 255, m: c[2] * 255, y: c[3] * 255, k: c[4] * 255 };
    // cmyk (alpha?)
    default:
      throw new Error("Unknown color type in text layer");
  }
}
function hsbToRgb(h, s, v) {
  h = clamp(h || 0, 0, 1);
  s = clamp(s || 0, 0, 1);
  v = clamp(v || 0, 0, 1);
  const h6 = h * 6 % 6;
  const i2 = Math.floor(h6);
  const f = h6 - i2;
  const p = v * (1 - s);
  const q = v * (1 - s * f);
  const t = v * (1 - s * (1 - f));
  switch (i2) {
    case 0:
      return [v, t, p];
    case 1:
      return [q, v, p];
    case 2:
      return [p, v, t];
    case 3:
      return [p, q, v];
    case 4:
      return [t, p, v];
    default:
      return [v, p, q];
  }
}
function encodeColor(color2) {
  if (!color2) {
    return { Type: 1, Values: [0, 0, 0, 0] };
  } else if ("r" in color2) {
    return { Type: 1, Values: ["a" in color2 ? color2.a / 255 : 1, color2.r / 255, color2.g / 255, color2.b / 255] };
  } else if ("fr" in color2) {
    return { Type: 1, Values: [1, clamp(color2.fr || 0, 0, 1), clamp(color2.fg || 0, 0, 1), clamp(color2.fb || 0, 0, 1)] };
  } else if ("h" in color2) {
    const [r, g, b] = hsbToRgb(color2.h, color2.s, color2.b);
    return { Type: 1, Values: [1, r, g, b] };
  } else if ("c" in color2) {
    return { Type: 2, Values: [1, color2.c / 255, color2.m / 255, color2.y / 255, color2.k / 255] };
  } else if ("l" in color2) {
    throw new Error("LAB colors are not supported in text layers, use RGB, CMYK or grayscale color instead");
  } else if ("k" in color2) {
    return { Type: 0, Values: [1, color2.k / 255] };
  } else {
    throw new Error("Invalid color type in text layer");
  }
}
function arraysEqual(a, b) {
  if (!a || !b) return false;
  if (a.length !== b.length) return false;
  for (let i2 = 0; i2 < a.length; i2++) if (a[i2] !== b[i2]) return false;
  return true;
}
function objectsEqual(a, b) {
  if (!a || !b) return false;
  for (const key of Object.keys(a)) if (a[key] !== b[key]) return false;
  for (const key of Object.keys(b)) if (a[key] !== b[key]) return false;
  return true;
}
function findOrAddFont(fonts, font) {
  for (let i2 = 0; i2 < fonts.length; i2++) {
    if (fonts[i2].name === font.name && (fonts[i2].synthetic || 0) === (font.synthetic || 0)) return i2;
  }
  fonts.push(font);
  return fonts.length - 1;
}
function decodeObject(obj, keys, fonts) {
  const result = {};
  for (const key of keys) {
    const Key = upperFirst(key);
    if (obj[Key] === void 0) continue;
    if (key === "justification") {
      result[key] = justification[obj[Key] | 0] ?? "left";
    } else if (key === "font") {
      const font = fonts[obj[Key] | 0];
      if (font) result[key] = font;
    } else if (key === "fillColor" || key === "strokeColor") {
      result[key] = decodeColor(obj[Key]);
    } else {
      result[key] = obj[Key];
    }
  }
  return result;
}
function encodeObject(obj, keys, fonts) {
  const result = {};
  for (const key of keys) {
    const Key = upperFirst(key);
    if (obj[key] === void 0) continue;
    if (key === "justification") {
      result[Key] = Math.max(0, justification.indexOf(obj[key] ?? "left"));
    } else if (key === "font") {
      result[Key] = findOrAddFont(fonts, obj[key]);
    } else if (key === "fillColor" || key === "strokeColor") {
      result[Key] = encodeColor(obj[key]);
    } else {
      result[Key] = obj[key];
    }
  }
  return result;
}
function decodeParagraphStyle(obj, fonts) {
  return decodeObject(obj, paragraphStyleKeys, fonts);
}
function decodeStyle(obj, fonts) {
  return decodeObject(obj, styleKeys, fonts);
}
function encodeParagraphStyle(obj, fonts) {
  return encodeObject(obj, paragraphStyleKeys, fonts);
}
function encodeStyle(obj, fonts) {
  return encodeObject(obj, styleKeys, fonts);
}
function deduplicateValues(base, runs, keys) {
  if (!runs.length) return;
  for (const key of keys) {
    const value = runs[0].style[key];
    if (value !== void 0) {
      let identical = false;
      if (Array.isArray(value)) {
        identical = runs.every((r) => arraysEqual(r.style[key], value));
      } else if (typeof value === "object") {
        identical = runs.every((r) => objectsEqual(r.style[key], value));
      } else {
        identical = runs.every((r) => r.style[key] === value);
      }
      if (identical) {
        base[key] = value;
      }
    }
    const styleValue = base[key];
    if (styleValue !== void 0) {
      for (const r of runs) {
        let same = false;
        if (Array.isArray(value)) {
          same = arraysEqual(r.style[key], value);
        } else if (typeof value === "object") {
          same = objectsEqual(r.style[key], value);
        } else {
          same = r.style[key] === value;
        }
        if (same) delete r.style[key];
      }
    }
  }
  if (runs.every((x2) => Object.keys(x2.style).length === 0)) {
    runs.length = 0;
  }
}
function isDefaultGridColor(color2) {
  return !!color2 && "r" in color2 && color2.r === 0 && color2.g === 0 && color2.b === 255;
}
function decodeGridColor(color2, defaultColor) {
  try {
    return color2 ? decodeColor(color2) : defaultColor;
  } catch {
    return defaultColor;
  }
}
function decodeGridInfo(grid) {
  if (!grid || typeof grid !== "object") return void 0;
  const result = {
    isOn: !!grid.GridIsOn,
    show: !!grid.ShowGrid,
    size: grid.GridSize ?? defaultGridInfo.size,
    leading: grid.GridLeading ?? defaultGridInfo.leading,
    color: decodeGridColor(grid.GridColor, defaultGridInfo.color),
    leadingFillColor: decodeGridColor(grid.GridLeadingFillColor, defaultGridInfo.leadingFillColor),
    alignLineHeightToGridFlags: !!grid.AlignLineHeightToGridFlags
  };
  const isDefault = !result.isOn && !result.show && result.size === defaultGridInfo.size && result.leading === defaultGridInfo.leading && !result.alignLineHeightToGridFlags && isDefaultGridColor(result.color) && isDefaultGridColor(result.leadingFillColor);
  return isDefault ? void 0 : result;
}
function decodeEngineData(engineData) {
  const engineDict = engineData.EngineDict;
  const resourceDict = engineData.ResourceDict;
  const fonts = resourceDict.FontSet.map((f) => ({
    name: f.Name,
    script: f.Script,
    type: f.FontType,
    synthetic: f.Synthetic
  }));
  let text = engineDict.Editor.Text.replace(/\r/g, "\n");
  let removedCharacters = 0;
  if (/\n$/.test(text)) {
    text = text.substring(0, text.length - 1);
    if (text.length) removedCharacters = 1;
  }
  const result = {
    text,
    antiAlias: arrayItem(antialias, engineDict.AntiAlias) ?? "smooth",
    useFractionalGlyphWidths: !!engineDict.UseFractionalGlyphWidths,
    superscriptSize: resourceDict.SuperscriptSize,
    superscriptPosition: resourceDict.SuperscriptPosition,
    subscriptSize: resourceDict.SubscriptSize,
    subscriptPosition: resourceDict.SubscriptPosition,
    smallCapSize: resourceDict.SmallCapSize
  };
  const photoshop = engineDict.Rendered?.Shapes?.Children?.[0]?.Cookie?.Photoshop;
  if (photoshop) {
    result.shapeType = photoshop.ShapeType === 1 ? "box" : "point";
    if (photoshop.PointBase) result.pointBase = photoshop.PointBase;
    if (photoshop.BoxBounds) result.boxBounds = photoshop.BoxBounds;
  }
  const gridInfo = decodeGridInfo(engineDict.GridInfo);
  if (gridInfo) result.gridInfo = gridInfo;
  const paragraphRun = engineDict.ParagraphRun;
  result.paragraphStyle = {};
  result.paragraphStyleRuns = [];
  for (let i2 = 0; i2 < paragraphRun.RunArray.length; i2++) {
    const run = paragraphRun.RunArray[i2];
    const length = paragraphRun.RunLengthArray[i2];
    const style = decodeParagraphStyle(run.ParagraphSheet.Properties, fonts);
    result.paragraphStyleRuns.push({
      length,
      style
      /*, adjustments*/
    });
  }
  for (let counter = removedCharacters; result.paragraphStyleRuns.length && counter > 0; counter--) {
    if (--result.paragraphStyleRuns[result.paragraphStyleRuns.length - 1].length === 0 && result.paragraphStyleRuns.length === 1) {
      result.paragraphStyleRuns.pop();
    }
  }
  deduplicateValues(result.paragraphStyle, result.paragraphStyleRuns, paragraphStyleKeys);
  if (!result.paragraphStyleRuns.length) delete result.paragraphStyleRuns;
  const styleRun = engineDict.StyleRun;
  const styleSheetSet = Array.isArray(resourceDict.StyleSheetSet) ? resourceDict.StyleSheetSet : [];
  const normalStyleSheet = arrayItem(styleSheetSet, resourceDict.TheNormalStyleSheet ?? 0)?.StyleSheetData;
  const normalFont = arrayItem(fonts, normalStyleSheet?.Font) ?? fonts[0];
  result.style = {};
  result.styleRuns = [];
  for (let i2 = 0; i2 < styleRun.RunArray.length; i2++) {
    const length = styleRun.RunLengthArray[i2];
    const style = decodeStyle(styleRun.RunArray[i2].StyleSheet.StyleSheetData, fonts);
    if (!style.font && normalFont) style.font = normalFont;
    result.styleRuns.push({ length, style });
  }
  for (let counter = removedCharacters; result.styleRuns.length && counter > 0; counter--) {
    if (--result.styleRuns[result.styleRuns.length - 1].length === 0) {
      result.styleRuns.pop();
    }
  }
  deduplicateValues(result.style, result.styleRuns, styleKeys);
  if (!result.styleRuns.length) delete result.styleRuns;
  return result;
}
var fixed = (value) => value / 65536;
function mapByMark(items) {
  const map = /* @__PURE__ */ new Map();
  for (const item of items) if (!map.has(item.mark)) map.set(item.mark, item);
  return map;
}
function decodeLegacyTextData(data) {
  const styleRuns = [];
  let text = "";
  for (const line of data.lines) {
    for (const { code, style } of line.chars) {
      text += String.fromCharCode(code);
      const last = styleRuns[styleRuns.length - 1];
      if (last && last.mark === style) {
        last.length++;
      } else {
        styleRuns.push({ length: 1, mark: style });
      }
    }
  }
  if (text.endsWith("\r")) {
    text = text.slice(0, -1);
    if (--styleRuns[styleRuns.length - 1].length === 0) styleRuns.pop();
  }
  const stylesByMark = mapByMark(data.styles);
  const facesByMark = mapByMark(data.faces);
  const runs = styleRuns.map(({ length, mark }) => {
    const s = stylesByMark.get(mark) ?? data.styles[0];
    const face = s && (facesByMark.get(s.faceMark) ?? data.faces[0]);
    const style = {};
    if (face) style.font = { name: face.name, script: face.script };
    if (s) {
      style.fontSize = fixed(s.size);
      style.autoLeading = s.leading === 0;
      if (s.leading) style.leading = fixed(s.leading);
      style.tracking = Math.round(fixed(s.tracking) * 1e3);
      style.autoKerning = s.autoKerning;
      style.kerning = Math.round(fixed(s.kerning) * 1e3);
      style.baselineShift = fixed(s.baselineShift);
    }
    style.fillColor = data.color;
    return { length, style };
  });
  const result = {
    text: text.replace(/\r/g, "\n"),
    transform: data.transform,
    antiAlias: data.antiAlias ? "smooth" : "none",
    orientation: data.lines[0]?.orientation === 1 ? "vertical" : "horizontal",
    paragraphStyle: { justification: justification[(data.lines[0]?.alignment ?? 0) | 0] ?? "left" },
    style: {},
    styleRuns: runs
  };
  deduplicateValues(result.style, result.styleRuns, styleKeys);
  if (!result.styleRuns.length) delete result.styleRuns;
  return result;
}
function adjustRunLengths(runs, removed) {
  if (!runs || !removed.length) return runs;
  let start = 0;
  let removedIndex = 0;
  return runs.map((run) => {
    const length = Math.max(0, run.length || 0);
    const end = start + length;
    let count = 0;
    while (removedIndex < removed.length && removed[removedIndex] < end) {
      if (removed[removedIndex] >= start) count++;
      removedIndex++;
    }
    start = end;
    return { ...run, length: length - count };
  });
}
function encodeEngineData(data) {
  const sourceText = data.text || "";
  const removedIndices = [];
  for (let i2 = 0; i2 < sourceText.length - 1; i2++) {
    if (sourceText.charCodeAt(i2) === 13 && sourceText.charCodeAt(i2 + 1) === 10) removedIndices.push(i2);
  }
  const text = `${sourceText.replace(/\r?\n/g, "\r")}\r`;
  const fonts = [
    { name: "AdobeInvisFont", script: 0, type: 0, synthetic: 0 }
  ];
  const defFont = data.style?.font || data.styleRuns?.find((s) => s.style.font)?.style.font || defaultFont;
  const paragraphRunArray = [];
  const paragraphRunLengthArray = [];
  const paragraphRuns = adjustRunLengths(data.paragraphStyleRuns, removedIndices);
  if (paragraphRuns && paragraphRuns.length) {
    let leftLength2 = text.length;
    for (const run of paragraphRuns) {
      let runLength = Math.min(run.length, leftLength2);
      leftLength2 -= runLength;
      if (leftLength2 === 1 && run === paragraphRuns[paragraphRuns.length - 1]) {
        runLength++;
        leftLength2--;
      }
      if (!runLength) continue;
      paragraphRunLengthArray.push(runLength);
      paragraphRunArray.push({
        ParagraphSheet: {
          DefaultStyleSheet: 0,
          Properties: encodeParagraphStyle({ ...defaultParagraphStyle, ...data.paragraphStyle, ...run.style }, fonts)
        },
        Adjustments: { Axis: [1, 0, 1], XY: [0, 0] }
      });
    }
    if (leftLength2) {
      paragraphRunLengthArray.push(leftLength2);
      paragraphRunArray.push({
        ParagraphSheet: {
          DefaultStyleSheet: 0,
          Properties: encodeParagraphStyle({ ...defaultParagraphStyle, ...data.paragraphStyle }, fonts)
        },
        Adjustments: { Axis: [1, 0, 1], XY: [0, 0] }
      });
    }
  } else {
    for (let i2 = 0, last = 0; i2 < text.length; i2++) {
      const code = text.charCodeAt(i2);
      if (code === 13 || code === 3) {
        paragraphRunLengthArray.push(i2 - last + 1);
        paragraphRunArray.push({
          ParagraphSheet: {
            DefaultStyleSheet: 0,
            Properties: encodeParagraphStyle({ ...defaultParagraphStyle, ...data.paragraphStyle }, fonts)
          },
          Adjustments: { Axis: [1, 0, 1], XY: [0, 0] }
        });
        last = i2 + 1;
      }
    }
  }
  const styleSheetData = encodeStyle({ ...defaultStyle, font: defFont }, fonts);
  const styleRuns = data.styleRuns?.length ? adjustRunLengths(data.styleRuns, removedIndices) : [{ length: text.length, style: data.style || {} }];
  const styleRunArray = [];
  const styleRunLengthArray = [];
  let leftLength = text.length;
  for (const run of styleRuns) {
    let runLength = Math.min(run.length, leftLength);
    leftLength -= runLength;
    if (!runLength) continue;
    if (leftLength === 1 && run === styleRuns[styleRuns.length - 1]) {
      runLength++;
      leftLength--;
    }
    styleRunLengthArray.push(runLength);
    styleRunArray.push({
      StyleSheet: {
        StyleSheetData: encodeStyle({
          kerning: 0,
          autoKerning: true,
          fillColor: { r: 0, g: 0, b: 0 },
          ...data.style,
          ...run.style
        }, fonts)
      }
    });
  }
  if (leftLength) {
    styleRunLengthArray.push(leftLength);
    styleRunArray.push({
      StyleSheet: {
        StyleSheetData: encodeStyle({
          kerning: 0,
          autoKerning: true,
          fillColor: { r: 0, g: 0, b: 0 },
          ...data.style
        }, fonts)
      }
    });
  }
  const gridInfo = { ...defaultGridInfo, ...data.gridInfo };
  const antiAliasIndex = antialias.indexOf(data.antiAlias ?? "sharp");
  const WritingDirection = data.orientation === "vertical" ? 2 : 0;
  const Procession = data.orientation === "vertical" ? 1 : 0;
  const ShapeType = data.shapeType === "box" ? 1 : 0;
  const Photoshop = {
    ShapeType
  };
  if (ShapeType === 0) {
    Photoshop.PointBase = data.pointBase || [0, 0];
  } else {
    Photoshop.BoxBounds = data.boxBounds || [0, 0, 0, 0];
  }
  Photoshop.Base = {
    ShapeType,
    TransformPoint0: [1, 0],
    TransformPoint1: [0, 1],
    TransformPoint2: [0, 0]
  };
  const defaultResources = {
    KinsokuSet: [
      {
        Name: "PhotoshopKinsokuHard",
        NoStart: "、。，．・：；？！ー―’”）〕］｝〉》」』】ヽヾゝゞ々ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ゛゜?!)]},.:;℃℉¢％‰",
        NoEnd: "‘“（〔［｛〈《「『【([{￥＄£＠§〒＃",
        Keep: "―‥",
        Hanging: "、。.,"
      },
      {
        Name: "PhotoshopKinsokuSoft",
        NoStart: "、。，．・：；？！’”）〕］｝〉》」』】ヽヾゝゞ々",
        NoEnd: "‘“（〔［｛〈《「『【",
        Keep: "―‥",
        Hanging: "、。.,"
      }
    ],
    MojiKumiSet: [
      { InternalName: "Photoshop6MojiKumiSet1" },
      { InternalName: "Photoshop6MojiKumiSet2" },
      { InternalName: "Photoshop6MojiKumiSet3" },
      { InternalName: "Photoshop6MojiKumiSet4" }
    ],
    TheNormalStyleSheet: 0,
    TheNormalParagraphSheet: 0,
    ParagraphSheetSet: [
      {
        Name: "Normal RGB",
        DefaultStyleSheet: 0,
        Properties: encodeParagraphStyle({ ...defaultParagraphStyle, ...data.paragraphStyle }, fonts)
      }
    ],
    StyleSheetSet: [
      {
        Name: "Normal RGB",
        StyleSheetData: styleSheetData
      }
    ],
    FontSet: fonts.map((f) => ({
      Name: f.name,
      Script: f.script || 0,
      FontType: f.type || 0,
      Synthetic: f.synthetic || 0
    })),
    SuperscriptSize: data.superscriptSize ?? 0.583,
    SuperscriptPosition: data.superscriptPosition ?? 0.333,
    SubscriptSize: data.subscriptSize ?? 0.583,
    SubscriptPosition: data.subscriptPosition ?? 0.333,
    SmallCapSize: data.smallCapSize ?? 0.7
  };
  const engineData = {
    EngineDict: {
      Editor: { Text: text },
      ParagraphRun: {
        DefaultRunData: {
          ParagraphSheet: { DefaultStyleSheet: 0, Properties: {} },
          Adjustments: { Axis: [1, 0, 1], XY: [0, 0] }
        },
        RunArray: paragraphRunArray,
        RunLengthArray: paragraphRunLengthArray,
        IsJoinable: 1
      },
      StyleRun: {
        DefaultRunData: { StyleSheet: { StyleSheetData: {} } },
        RunArray: styleRunArray,
        RunLengthArray: styleRunLengthArray,
        IsJoinable: 2
      },
      GridInfo: {
        GridIsOn: !!gridInfo.isOn,
        ShowGrid: !!gridInfo.show,
        GridSize: gridInfo.size ?? 18,
        GridLeading: gridInfo.leading ?? 22,
        GridColor: encodeColor(gridInfo.color),
        GridLeadingFillColor: encodeColor(gridInfo.leadingFillColor),
        AlignLineHeightToGridFlags: !!gridInfo.alignLineHeightToGridFlags
      },
      AntiAlias: antiAliasIndex === -1 ? antialias.indexOf("sharp") : antiAliasIndex,
      UseFractionalGlyphWidths: data.useFractionalGlyphWidths ?? true,
      Rendered: {
        Version: 1,
        Shapes: {
          WritingDirection,
          Children: [
            {
              ShapeType,
              Procession,
              Lines: { WritingDirection, Children: [] },
              Cookie: { Photoshop }
            }
          ]
        }
      }
    },
    ResourceDict: { ...defaultResources },
    DocumentResources: { ...defaultResources }
  };
  return engineData;
}

// node_modules/ag-psd/src/engineData2.ts
var keysColor = {
  "0": {
    uproot: true,
    children: {
      "0": { name: "Type" },
      "1": { name: "Values" }
    }
  }
};
var keysStyleSheet = {
  "0": { name: "Font" },
  "1": { name: "FontSize" },
  "2": { name: "FauxBold" },
  "3": { name: "FauxItalic" },
  "4": { name: "AutoLeading" },
  "5": { name: "Leading" },
  "6": { name: "HorizontalScale" },
  "7": { name: "VerticalScale" },
  "8": { name: "Tracking" },
  "9": { name: "BaselineShift" },
  // '10': ???
  "11": { name: "Kerning?" },
  // different value than EngineData (0 - numerical value, 1 - metric, 2 - optical)
  "12": { name: "FontCaps" },
  "13": { name: "FontBaseline" },
  "15": { name: "Strikethrough?" },
  // number instead of bool
  "16": { name: "Underline?" },
  // number instead of bool
  "18": { name: "Ligatures" },
  "19": { name: "DLigatures" },
  // '20': ???
  // '21': ???
  // '22': ???
  "23": { name: "Fractions" },
  // not present in EngineData
  "24": { name: "Ordinals" },
  // not present in EngineData
  // '25': ???
  // '26': ???
  // '27': ???
  "28": { name: "StylisticAlternates" },
  // not present in EngineData
  // '29': ???
  "30": { name: "OldStyle?" },
  // OpenType > OldStyle, number instead of bool, not present in EngineData
  "35": { name: "BaselineDirection" },
  "38": { name: "Language" },
  "52": { name: "NoBreak" },
  "53": { name: "FillColor", children: keysColor },
  "54": { name: "StrokeColor", children: keysColor },
  "55": { children: { "99": { uproot: true } } },
  // '68': ???
  // '70': ???
  // '71': ???
  // '72': ???
  // '73': ???
  "79": { children: keysColor }
  // '85': ???
  // '87': ???
  // '88': ???
};
var keysParagraph = {
  "0": { name: "Justification" },
  "1": { name: "FirstLineIndent" },
  "2": { name: "StartIndent" },
  "3": { name: "EndIndent" },
  "4": { name: "SpaceBefore" },
  "5": { name: "SpaceAfter" },
  "7": { name: "AutoLeading" },
  "9": { name: "AutoHyphenate" },
  "10": { name: "HyphenatedWordSize" },
  "11": { name: "PreHyphen" },
  "12": { name: "PostHyphen" },
  "13": { name: "ConsecutiveHyphens?" },
  // different value than EngineData
  "14": { name: "Zone" },
  "15": { name: "HypenateCapitalizedWords" },
  // not present in EngineData
  "17": { name: "WordSpacing" },
  "18": { name: "LetterSpacing" },
  "19": { name: "GlyphSpacing" },
  "32": { name: "StyleSheet", children: keysStyleSheet }
};
var keysStyleSheetData = {
  name: "StyleSheetData",
  children: keysStyleSheet
};
var keysRoot = {
  "0": {
    name: "ResourceDict",
    children: {
      "1": {
        name: "FontSet",
        children: {
          "0": {
            uproot: true,
            children: {
              "0": {
                uproot: true,
                children: {
                  "0": {
                    uproot: true,
                    children: {
                      "0": { name: "Name" },
                      "2": { name: "FontType" }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "2": {
        name: "2",
        children: {}
      },
      "3": {
        name: "MojiKumiSet",
        children: {
          "0": {
            uproot: true,
            children: {
              "0": {
                uproot: true,
                children: {
                  "0": { name: "InternalName" }
                }
              }
            }
          }
        }
      },
      "4": {
        name: "KinsokuSet",
        children: {
          "0": {
            uproot: true,
            children: {
              "0": {
                uproot: true,
                children: {
                  "0": { name: "Name" },
                  "5": {
                    uproot: true,
                    children: {
                      "0": { name: "NoStart" },
                      "1": { name: "NoEnd" },
                      "2": { name: "Keep" },
                      "3": { name: "Hanging" },
                      "4": { name: "Name" }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "5": {
        name: "StyleSheetSet",
        children: {
          "0": {
            uproot: true,
            children: {
              "0": {
                uproot: true,
                children: {
                  "0": { name: "Name" },
                  "6": keysStyleSheetData
                }
              }
            }
          }
        }
      },
      "6": {
        name: "ParagraphSheetSet",
        children: {
          "0": {
            uproot: true,
            children: {
              "0": {
                uproot: true,
                children: {
                  "0": { name: "Name" },
                  "5": {
                    name: "Properties",
                    children: keysParagraph
                  },
                  "6": { name: "DefaultStyleSheet" }
                }
              }
            }
          }
        }
      },
      "8": {
        name: "TextFrameSet",
        children: {
          "0": {
            uproot: true,
            children: {
              "0": {
                name: "path",
                children: {
                  "0": { name: "name" },
                  "1": {
                    name: "bezierCurve",
                    children: {
                      "0": { name: "controlPoints" }
                    }
                  },
                  "2": {
                    name: "data",
                    children: {
                      "0": { name: "type" },
                      "1": { name: "orientation" },
                      "2": { name: "frameMatrix" },
                      "4": { name: "4" },
                      "6": { name: "textRange" },
                      "7": { name: "rowGutter" },
                      "8": { name: "columnGutter" },
                      "9": { name: "9" },
                      "10": {
                        name: "baselineAlignment",
                        children: {
                          "0": { name: "flag" },
                          "1": { name: "min" }
                        }
                      },
                      "11": {
                        name: "pathData",
                        children: {
                          "1": { name: "1" },
                          "0": { name: "reversed" },
                          "2": { name: "2" },
                          "3": { name: "3" },
                          "4": { name: "spacing" },
                          "5": { name: "5" },
                          "6": { name: "6" },
                          "7": { name: "7" },
                          "18": { name: "18" }
                        }
                      },
                      "12": { name: "12" },
                      "13": { name: "13" }
                    }
                  },
                  "3": { name: "3" },
                  "97": { name: "uuid" }
                }
              }
            }
          }
        }
      },
      "9": {
        name: "Predefined",
        children: {
          "0": {
            children: { "0": { uproot: true } }
          },
          "1": {
            children: { "0": { uproot: true } }
          }
        }
      }
    }
  },
  "1": {
    name: "EngineDict",
    children: {
      "0": {
        name: "0",
        children: {
          // 0: ???
          // 1: ???
          // 2: ???
          "3": { name: "SuperscriptSize" },
          "4": { name: "SuperscriptPosition" },
          "5": { name: "SubscriptSize" },
          "6": { name: "SubscriptPosition" },
          "7": { name: "SmallCapSize" },
          "8": { name: "UseFractionalGlyphWidths" },
          // ???
          "15": { children: { "0": { uproot: true } } }
          // 16: ???
          // 17: ???
        }
      },
      "1": {
        name: "Editors?",
        // layer.text.index is specifying the index of the editor related to the layer
        children: {
          "0": {
            name: "Editor",
            children: {
              "0": { name: "Text" },
              "5": {
                name: "ParagraphRun",
                children: {
                  "0": {
                    name: "RunArray",
                    children: {
                      "0": {
                        name: "ParagraphSheet",
                        children: {
                          "0": {
                            uproot: true,
                            children: {
                              "0": { name: "0" },
                              "5": {
                                name: "5",
                                children: keysParagraph
                              },
                              "6": { name: "6" }
                            }
                          }
                        }
                      },
                      "1": { name: "RunLength" }
                    }
                  }
                }
              },
              "6": {
                name: "StyleRun",
                children: {
                  "0": {
                    name: "RunArray",
                    children: {
                      "0": {
                        name: "StyleSheet",
                        children: {
                          "0": {
                            uproot: true,
                            children: {
                              "6": keysStyleSheetData
                            }
                          }
                        }
                      },
                      "1": { name: "RunLength" }
                    }
                  }
                }
              }
            }
          },
          "1": {
            name: "FontVectorData ???"
            // children: {
            // 	'0': {},
            // 	'2': {
            // 		// '5'
            // 		// '6'
            // 	},
            // }
            //     "1": [ // this is probably bounding box? there seem to be many of them nested
            //       0,
            //       0,
            //       999,
            //       176.30014
            //     ],
            // various types: /PC, /F, /R, /L, /S, /G
          }
        }
      },
      "2": {
        name: "StyleSheet",
        children: keysStyleSheet
      },
      "3": {
        name: "ParagraphSheet",
        children: keysParagraph
      }
    }
  }
};
var MAX_DEPTH = 256;
function getKey(keys, key) {
  return Object.prototype.hasOwnProperty.call(keys, key) ? keys[key] : void 0;
}
function decodeObj(obj, keys, depth) {
  if (depth > MAX_DEPTH) throw new Error(`Engine data is nested too deeply (more than ${MAX_DEPTH} levels)`);
  if (obj === null || obj === void 0) return obj;
  if (Array.isArray(obj)) return obj.map((x2) => decodeObj(x2, keys, depth + 1));
  if (typeof obj !== "object") return obj;
  const objKeys = Object.keys(obj);
  const uprootKey = objKeys.find((key) => key !== "99" && getKey(keys, key)?.uproot);
  let result;
  if (uprootKey !== void 0) {
    result = decodeObj(obj[uprootKey], getKey(keys, uprootKey).children ?? {}, depth + 1);
    if (result === null || typeof result !== "object") return result;
    if (obj["99"]) result._type = obj["99"];
    if (Array.isArray(result)) return result;
  } else {
    result = {};
  }
  for (const key of objKeys) {
    if (key === uprootKey) continue;
    const info = getKey(keys, key);
    if (key === "99") {
      if (uprootKey === void 0) result._type = obj[key];
    } else {
      const name = info?.name || key;
      if (uprootKey === void 0 || !(name in result)) {
        setProperty(result, name, decodeObj(obj[key], info?.children ?? {}, depth + 1));
      }
    }
  }
  return result;
}
function emptyResourceDict() {
  return { FontSet: [], StyleSheetSet: [], ParagraphSheetSet: [] };
}
function decodeEngineData2(data) {
  const result = decodeObj(data, keysRoot, 0);
  if (!result || typeof result !== "object" || Array.isArray(result)) {
    return { ResourceDict: emptyResourceDict(), EngineDict: {} };
  }
  if (!result.ResourceDict || typeof result.ResourceDict !== "object") {
    result.ResourceDict = emptyResourceDict();
  }
  return result;
}

// node_modules/ag-psd/src/smartFilters.ts
function charID(code) {
  return code.charCodeAt(0) << 24 | code.charCodeAt(1) << 16 | code.charCodeAt(2) << 8 | code.charCodeAt(3);
}
function isCharID(id) {
  return id > 16777215;
}
function parseFields(desc, fields) {
  const result = {};
  for (const [key, property, codec] of fields) {
    if (desc[key] !== void 0) result[property] = codec ? codec.parse(desc[key]) : desc[key];
  }
  return result;
}
function serializeFields(filter, fields) {
  const result = {};
  for (const [key, property, codec] of fields) {
    if (filter[property] !== void 0) result[key] = codec ? codec.serialize(filter[property]) : filter[property];
  }
  return result;
}
function fieldsCodec(_name, _classID, fields) {
  return {
    parse: (desc) => parseFields(desc, fields),
    serialize: (value) => ({ _name, _classID, ...serializeFields(value, fields) })
  };
}
function enumCodec(getEnum) {
  const get = () => typeof getEnum === "function" ? getEnum() : getEnum;
  return { parse: (value) => get().decode(value), serialize: (value) => get().encode(value) };
}
function percentValue(value) {
  return { units: "Percent", value };
}
var color = { parse: (value) => parseColor(value), serialize: (value) => serializeColor(value) };
var gradient = {
  parse: (value) => parseGradient(value),
  serialize: (value) => ({ _name: "Gradient", _classID: "Grdn", ...serializeGradient(value) })
};
var fraction = {
  parse: (value) => value.value / 100,
  serialize: (value) => percentValue(+(value * 100).toPrecision(15))
};
var presetKind = ["presetKind", "presetKind", enumCodec(() => presetKindType)];
function fieldsHandler(type, filterID, name, classID, fields) {
  return {
    type,
    filterID,
    name,
    classID,
    parse: (desc) => parseFields(desc, fields),
    serialize: (filter) => serializeFields(filter, fields)
  };
}
var hueRanges = ["reds", "yellows", "greens", "cyans", "blues", "magentas"];
function parseHueSaturation(desc) {
  const result = parseFields(desc, [presetKind, ["Clrz", "colorize"]]);
  for (const a of desc.Adjs || []) {
    const values = { hue: a["H   "] ?? 0, saturation: a.Strt ?? 0, lightness: a.Lght ?? 0 };
    if (a.LclR === void 0) {
      result[desc.Clrz ? "colorization" : "master"] = values;
    } else if (a.LclR >= 1 && a.LclR <= hueRanges.length) {
      result[hueRanges[a.LclR - 1]] = { a: a.BgnR ?? 0, b: a.BgnS ?? 0, c: a.EndS ?? 0, d: a.EndR ?? 0, ...values };
    }
  }
  return result;
}
function serializeHueSaturation(filter) {
  const adjustments = [];
  function add(values, range) {
    if (!values) return;
    adjustments.push({ _name: "", _classID: "Hst2", ...range, "H   ": values.hue ?? 0, Strt: values.saturation ?? 0, Lght: values.lightness ?? 0 });
  }
  add(filter.colorize ? filter.colorization : filter.master, {});
  hueRanges.forEach((property, i2) => {
    const v = filter[property];
    if (v) add(v, { LclR: i2 + 1, BgnR: v.a ?? 0, BgnS: v.b ?? 0, EndS: v.c ?? 0, EndR: v.d ?? 0 });
  });
  return {
    ...serializeFields(filter, [presetKind, ["Clrz", "colorize"]]),
    ...adjustments.length ? { Adjs: adjustments } : {}
  };
}
var colorBalance = {
  parse: (v) => ({ cyanRed: v[0] ?? 0, magentaGreen: v[1] ?? 0, yellowBlue: v[2] ?? 0 }),
  serialize: (v) => [v.cyanRed ?? 0, v.magentaGreen ?? 0, v.yellowBlue ?? 0]
};
function parsePercentValues(desc, fields) {
  const result = {};
  for (const [key, property] of fields) result[property] = desc[key]?.value ?? 0;
  return result;
}
function serializePercentValues(values, fields) {
  const result = {};
  for (const [key, property] of fields) {
    if (values[property]) result[key] = percentValue(values[property]);
  }
  return result;
}
var mixerFields = [["Rd  ", "red"], ["Grn ", "green"], ["Bl  ", "blue"], ["Cnst", "constant"]];
var mixerChannel = {
  parse: (desc) => parsePercentValues(desc, mixerFields),
  serialize: (value) => ({ _name: "", _classID: "ChMx", ...serializePercentValues(value, mixerFields) })
};
var correctionMethod = createEnum("CrcM", "relative", {
  relative: "Rltv",
  absolute: "Absl"
});
var selectiveColorFields = [presetKind, ["Mthd", "mode", enumCodec(() => correctionMethod)]];
var cmykFields = [["Cyn ", "c"], ["Mgnt", "m"], ["Ylw ", "y"], ["Blck", "k"]];
var selectiveColors = {
  "Clrs.Rds ": "reds",
  "Clrs.Ylws": "yellows",
  "Clrs.Grns": "greens",
  "Clrs.Cyns": "cyans",
  "Clrs.Bls ": "blues",
  "Clrs.Mgnt": "magentas",
  "Clrs.Whts": "whites",
  "Clrs.Ntrl": "neutrals",
  "Clrs.Blks": "blacks"
};
function parseSelectiveColor(desc) {
  const result = parseFields(desc, selectiveColorFields);
  for (const c of desc.ClrC || []) {
    const property = ownValue(selectiveColors, c.Clrs);
    if (property) result[property] = parsePercentValues(c, cmykFields);
  }
  return result;
}
function serializeSelectiveColor(filter) {
  const colors = Object.keys(selectiveColors).filter((code) => filter[selectiveColors[code]]).map((code) => ({ _name: "", _classID: "ClrC", Clrs: code, ...serializePercentValues(filter[selectiveColors[code]], cmykFields) }));
  return { ...serializeFields(filter, selectiveColorFields), ...colors.length ? { ClrC: colors } : {} };
}
var correctionTones = fieldsCodec("Parameters", "adaptCorrectTones", [
  ["Amnt", "amount", fraction],
  ["Wdth", "tonalWidth", fraction],
  ["Rds ", "radius"]
]);
var lightDirections = ["bottom", "bottom left", "left", "top left", "top", "top right", "right", "bottom right"];
var lightDirectionCodes = ["Bt", "BL", "Lf", "TL", "Tp", "TR", "Rg", "BR"];
function lightDirectionCodec(prefix, codePrefix, def) {
  const map = {};
  lightDirections.forEach((name, i2) => map[name] = codePrefix + lightDirectionCodes[i2]);
  return enumCodec(createEnum(prefix, def, map));
}
var galleryFields = [
  ["BckL", "backgroundLevel"],
  ["Blnc", "balance"],
  ["BlcI", "blackIntensity"],
  ["BlcL", "foregroundLevel"],
  ["BrdT", "borderThickness"],
  ["Brgh", "brightness"],
  ["BrsD", "brushDetail"],
  ["BrsS", "brushSize"],
  ["BrsT", "brushType", enumCodec(createEnum("BrsT", "simple", {
    "simple": "BrSm",
    "light rough": "BrsL",
    "dark rough": "BrDR",
    "wide sharp": "BrsW",
    "wide blurry": "BrbW",
    "sparkle": "BrSp"
  }))],
  ["ClSz", "cellSize"],
  ["ChlA", "chalkArea"],
  ["ChAm", "charcoalThickness"],
  ["ChrA", "charcoalArea"],
  ["ClrA", "clearAmount"],
  ["Clr ", "color", color],
  ["Cntr", "contrast"],
  ["CrcB", "crackBrightness"],
  ["CrcD", "crackDepth"],
  ["CrcS", "crackSpacing"],
  ["DrkI", "darkIntensity"],
  ["Drkn", "darkness"],
  ["Dfnt", "definition"],
  ["Dnst", "density"],
  ["Dtl ", "detail"],
  ["DrcB", "directionBalance"],
  ["Dstr", "distortion"],
  ["EdgB", "edgeBrightness"],
  ["EdgF", "edgeFidelity"],
  ["EdgI", "edgeIntensity"],
  ["EdgS", "edgeSimplicity"],
  ["EdgT", "edgeThickness"],
  ["EdgW", "edgeWidth"],
  ["FbrL", "fiberLength"],
  ["FrgL", "foregroundLevel"],
  ["GlwA", "glowAmount"],
  ["Grn ", "grain"],
  ["Grns", "graininess"],
  ["Grnt", "grainType", enumCodec(createEnum("Grnt", "regular", {
    regular: "GrnR",
    soft: "GrSf",
    sprinkles: "GrSr",
    clumped: "GrnC",
    contrasty: "GrCn",
    enlarged: "GrnE",
    stippled: "GrSt",
    horizontal: "GrnH",
    vertical: "GrnV",
    speckle: "GrSp"
  }))],
  ["GrtW", "groutWidth"],
  ["HlSz", "size"],
  ["HghA", "highlightArea"],
  ["HghS", "highlightStrength"],
  ["ImgB", "imageBalance"],
  ["Intn", "intensity"],
  ["InvT", "invertTexture"],
  ["LgDr", "lightDarkBalance"],
  ["LghD", "lightDirection", lightDirectionCodec("LghD", "LD", "bottom")],
  ["LghP", "lightDirection", lightDirectionCodec("LghP", "LP", "top")],
  ["LghG", "lightenGrout"],
  ["LghI", "lightIntensity"],
  ["NmbL", "levels"],
  ["PprB", "paperBrightness"],
  ["Pncl", "pencilWidth"],
  ["Pstr", "posterization"],
  ["Rlf ", "relief"],
  ["RplM", "rippleMagnitude"],
  ["RplS", "rippleSize"],
  ["Scln", "scaling"],
  ["ScrT", "patternType", enumCodec(createEnum("ScrT", "dot", { circle: "ScrC", dot: "ScrD", line: "ScrL" }))],
  ["ShdI", "shadowIntensity"],
  ["Shrp", "sharpness"],
  ["Sz  ", "size"],
  ["Smth", "smoothness"],
  ["Sftn", "softness"],
  ["SprR", "sprayRadius"],
  ["SqrS", "squareSize"],
  ["Strg", "strength"],
  ["StDt", "strokeDetail"],
  ["SDir", "strokeDirection", enumCodec(createEnum("StrD", "right diagonal", {
    "right diagonal": "SDRD",
    "horizontal": "SDHz",
    "left diagonal": "SDLD",
    "vertical": "SDVt"
  }))],
  ["StrL", "strokeLength"],
  ["StrP", "strokePressure"],
  ["StrS", "strokeSize"],
  ["StrW", "strokeWidth"],
  ["Txtr", "texture"],
  ["TxtC", "textureCoverage"],
  ["TlSz", "tileSize"],
  ["WhtI", "whiteIntensity"],
  ["WhtL", "backgroundLevel"]
];
var textureType = createEnum("TxtT", "canvas", {
  "brick": "TxBr",
  "burlap": "TxBu",
  "canvas": "TxCa",
  "sandstone": "TxSt",
  "blocks": "TxBl",
  "frosted": "TxFr",
  "tiny lens": "TxTL"
});
var galleryFieldsByKey = {};
for (const field of galleryFields) galleryFieldsByKey[field[0]] = field;
var galleryEffects = {
  AccE: ["accented edges", "EdgW", "EdgB", "Smth"],
  AngS: ["angled strokes", "DrcB", "StrL", "Shrp"],
  BsRl: ["bas relief", "Dtl ", "Smth", "LghD"],
  ChlC: ["chalk & charcoal", "ChrA", "ChlA", "StrP"],
  Chrc: ["charcoal", "ChAm", "Dtl ", "LgDr"],
  Chrm: ["chrome", "Dtl ", "Smth"],
  ClrP: ["colored pencil", "Pncl", "StrP", "PprB"],
  CntC: ["conte crayon", "FrgL", "BckL", "TxtT", "Scln", "Rlf ", "LghD", "InvT"],
  Crql: ["craquelure", "CrcS", "CrcD", "CrcB"],
  Crsh: ["crosshatch", "StrL", "Shrp", "Strg"],
  "Ct  ": ["cutout", "NmbL", "EdgS", "EdgF"],
  DrkS: ["dark strokes", "Blnc", "BlcI", "WhtI"],
  DfsG: ["diffuse glow", "Grns", "GlwA", "ClrA"],
  DryB: ["dry brush", "BrsS", "BrsD", "Txtr"],
  FlmG: ["film grain", "Grn ", "HghA", "Intn"],
  Frsc: ["fresco", "BrsS", "BrsD", "Txtr"],
  "Gls ": ["glass", "Dstr", "Smth", "TxtT", "Scln", "InvT"],
  GlwE: ["glowing edges", "EdgW", "EdgB", "Smth"],
  "Grn ": ["grain", "Intn", "Cntr", "Grnt"],
  GraP: ["graphic pen", "StrL", "LgDr", "SDir"],
  HlfS: ["halftone pattern", "HlSz", "Cntr", "ScrT"],
  InkO: ["ink outlines", "StrL", "DrkI", "LghI"],
  MscT: ["mosaic tiles", "TlSz", "GrtW", "LghG"],
  NGlw: ["neon glow", "Sz  ", "Brgh", "Clr "],
  NtPr: ["note paper", "ImgB", "Grns", "Rlf "],
  OcnR: ["ocean ripple", "RplS", "RplM"],
  PntD: ["paint daubs", "Sz  ", "Shrp", "BrsT"],
  PltK: ["palette knife", "StrS", "StDt", "Sftn"],
  Ptch: ["patchwork", "SqrS", "Rlf "],
  Phtc: ["photocopy", "Dtl ", "Drkn"],
  Plst: ["plaster", "ImgB", "Smth", "LghP"],
  PlsW: ["plastic wrap", "HghS", "Dtl ", "Smth"],
  PstE: ["poster edges", "EdgT", "EdgI", "Pstr"],
  Rtcl: ["reticulation", "Dnst", "BlcL", "WhtL"],
  RghP: ["rough pastels", "StrL", "StDt", "TxtT", "Scln", "Rlf ", "LghD", "InvT"],
  SmdS: ["smudge stick", "StrL", "HghA", "Intn"],
  "Spt ": ["spatter", "SprR", "Smth"],
  Spng: ["sponge", "BrsS", "Dfnt", "Smth"],
  SprS: ["sprayed strokes", "StrL", "SprR", "SDir"],
  StnG: ["stained glass", "ClSz", "BrdT", "LghI"],
  Stmp: ["stamp", "LgDr", "Smth"],
  Smie: ["sumi-e", "StrW", "StrP", "Cntr"],
  Txtz: ["texturizer", "TxtT", "Scln", "Rlf ", "LghD", "InvT"],
  TrnE: ["torn edges", "ImgB", "Smth", "Cntr"],
  Undr: ["underpainting", "BrsS", "TxtC", "TxtT", "Scln", "Rlf ", "LghD", "InvT"],
  Wtrc: ["watercolor", "BrsD", "ShdI", "Txtr"],
  WtrP: ["water paper", "FbrL", "Brgh", "Cntr"]
};
function parseGalleryEffect(desc) {
  const effect = typeof desc.GEfk === "string" ? ownValue(galleryEffects, desc.GEfk.split(".")[1]) : void 0;
  if (!effect) return void 0;
  const [type, ...keys] = effect;
  const result = { type };
  for (const key of keys) {
    const value = desc[key];
    if (value === void 0) continue;
    if (key === "TxtT") {
      if (typeof value === "string") result.textureType = textureType.decode(value);
      else result.textureFile = { signature: value.sig, path: value.path };
    } else {
      const [, property, codec] = galleryFieldsByKey[key];
      result[property] = codec ? codec.parse(value) : value;
    }
  }
  if (desc.FlRs !== void 0) result.randomSeed = desc.FlRs;
  if (desc.GELv !== void 0) result.visible = desc.GELv;
  return result;
}
function serializeGalleryEffect(effect) {
  const code = Object.keys(galleryEffects).find((code2) => galleryEffects[code2][0] === effect.type);
  if (!code) throw new Error(`Unknown filter gallery effect: ${effect.type}`);
  const [, ...keys] = galleryEffects[code];
  const result = { GEfk: `GEft.${code}` };
  for (const key of keys) {
    if (key === "TxtT") {
      if (effect.textureFile) result.TxtT = { sig: effect.textureFile.signature, path: effect.textureFile.path };
      else if (effect.textureType !== void 0) result.TxtT = textureType.encode(effect.textureType);
    } else {
      const [, property, codec] = galleryFieldsByKey[key];
      const value = effect[property];
      if (value !== void 0) result[key] = codec ? codec.serialize(value) : value;
    }
  }
  if (effect.randomSeed !== void 0) result.FlRs = effect.randomSeed;
  if (effect.visible !== void 0) result.GELv = effect.visible;
  return result;
}
function parseFilterGallery(desc) {
  const items = desc.GEfs || (desc.GEfk !== void 0 ? [desc] : []);
  const effects = items.map(parseGalleryEffect);
  return effects.every((e) => !!e) ? { effects } : void 0;
}
function serializeFilterGallery(filter) {
  const effects = (filter.effects || []).map(serializeGalleryEffect);
  if (!effects.length) return {};
  if (effects.length === 1) return effects[0];
  return { GEfs: effects.map((e) => ({ _name: "Filter Gallery", _classID: filterGalleryClassID, ...e })) };
}
var handlers = [
  {
    type: "hue/saturation",
    filterID: charID("HStr"),
    name: "Hue/Saturation",
    classID: "HStr",
    parse: parseHueSaturation,
    serialize: serializeHueSaturation
  },
  fieldsHandler("exposure", charID("Exps"), "Exposure", "Exps", [
    presetKind,
    ["Exps", "exposure"],
    ["Ofst", "offset"],
    ["gammaCorrection", "gamma"]
  ]),
  fieldsHandler("vibrance", 153, "Vibrance", "vibrance", [
    ["vibrance", "vibrance"],
    ["Strt", "saturation"]
  ]),
  fieldsHandler("color balance", charID("ClrB"), "Color Balance", "ClrB", [
    ["ShdL", "shadows", colorBalance],
    ["MdtL", "midtones", colorBalance],
    ["HghL", "highlights", colorBalance],
    ["PrsL", "preserveLuminosity"]
  ]),
  fieldsHandler("black & white", charID("BanW"), "Black & White", "BanW", [
    presetKind,
    ["Rd  ", "reds"],
    ["Yllw", "yellows"],
    ["Grn ", "greens"],
    ["Cyn ", "cyans"],
    ["Bl  ", "blues"],
    ["Mgnt", "magentas"],
    ["useTint", "useTint"],
    ["tintColor", "tintColor", color]
  ]),
  fieldsHandler("photo filter", 152, "Photo Filter", "photoFilter", [
    ["Clr ", "color", color],
    ["Dnst", "density"],
    ["PrsL", "preserveLuminosity"]
  ]),
  {
    ...fieldsHandler("gradient map", charID("GrMp"), "Gradient Map", "GrMp", [
      ["Grad", "gradient", gradient],
      ["Dthr", "dither"],
      ["Rvrs", "reverse"],
      ["gradientsInterpolationMethod", "interpolationMethod", enumCodec(() => gradientInterpolationMethodType)]
    ]),
    altClassID: "GdMp"
  },
  {
    type: "selective color",
    filterID: charID("SlcC"),
    name: "Selective Color",
    classID: "SlcC",
    parse: parseSelectiveColor,
    serialize: serializeSelectiveColor
  },
  fieldsHandler("threshold", charID("Thrs"), "Threshold", "Thrs", [["Lvl ", "level"]]),
  fieldsHandler("channel mixer", charID("ChnM"), "Channel Mixer", "ChnM", [
    presetKind,
    ["Mnch", "monochrome"],
    ["Rd  ", "red", mixerChannel],
    ["Grn ", "green", mixerChannel],
    ["Bl  ", "blue", mixerChannel],
    ["Gry ", "gray", mixerChannel]
  ]),
  {
    type: "color lookup",
    filterID: 154,
    name: "Color Lookup",
    classID: "colorLookup",
    parse: (desc) => parseColorLookup(desc),
    serialize: (filter) => serializeColorLookup(filter)
  },
  fieldsHandler("posterize", charID("Pstr"), "Posterize", "Pstr", [["Lvls", "levels"]]),
  fieldsHandler("shadows/highlights", 655, "Shadow/Highlight", "adaptCorrect", [
    ["sdwM", "shadows", correctionTones],
    ["hglM", "highlights", correctionTones],
    ["BlcC", "blackClip"],
    ["WhtC", "whiteClip"],
    ["Cntr", "midtoneContrast"],
    ["ClrC", "colorCorrection"]
  ]),
  fieldsHandler("variations", charID("Vrtn"), "Variations", "Vrtn", [
    ["RdGm", "redGamma"],
    ["GrnG", "greenGamma"],
    ["BlGm", "blueGamma"],
    ["RdWh", "redWhite"],
    ["GrnW", "greenWhite"],
    ["BlWh", "blueWhite"],
    ["RdBl", "redBlack"],
    ["GrnB", "greenBlack"],
    ["BlBl", "blueBlack"],
    ["Strt", "saturation"]
  ]),
  fieldsHandler("lens correction", charID("LnCr"), "Lens Correction", "LnCr", [
    ["LnAg", "autoGeometricDistortion"],
    ["LnAc", "autoChromaticAberration"],
    ["LnAv", "autoVignette"],
    ["LnAs", "autoScale"],
    ["LnIp", "profileInterpolation"],
    ["LnFo", "focusDistance"],
    ["LnPr", "profile"],
    ["LnPp", "profilePath"],
    ["LnIa", "distortion"],
    ["LnI0", "distortionCoefficient0"],
    ["LnI1", "distortionCoefficient1"],
    ["LnI2", "distortionCoefficient2"],
    ["LnI3", "distortionCoefficient3"],
    ["LnRa", "rotation"],
    ["LnVp", "verticalPerspective"],
    ["LnHp", "horizontalPerspective"],
    ["LnSi", "scale"],
    ["LnFt", "edgeFill"],
    ["LnSb", "vignetteAmount"],
    ["LnSt", "vignetteMidpoint"],
    ["LnRc", "redCyanFringe"],
    ["LnGm", "greenMagentaFringe"],
    ["LnBy", "blueYellowFringe"],
    ["LnNa", "gridSize"],
    ["LnIh", "gridOffsetX"],
    ["LnIv", "gridOffsetY"],
    ["LnIs", "gridColor", color],
    ["LnNm", "showGrid"]
  ]),
  {
    type: "filter gallery",
    filterID: charID("GEfc"),
    name: "Filter Gallery",
    classID: filterGalleryClassID,
    parse: parseFilterGallery,
    serialize: serializeFilterGallery
  }
];
function parseSmartFilter(filterID, desc) {
  const handler = handlers.find((h) => desc ? h.classID === desc._classID || h.altClassID === desc._classID : isCharID(filterID) && h.filterID === filterID);
  const filter = handler?.parse(desc || {});
  return filter && { type: handler.type, filter };
}
function serializeSmartFilter(f) {
  const handler = handlers.find((h) => h.type === f.type);
  if (!handler) return void 0;
  const { name: _name, classID: _classID, filterID } = handler;
  const desc = handler.serialize("filter" in f && f.filter || {});
  if (!Object.keys(desc).length && isCharID(filterID)) return { filterID };
  return { Fltr: { _name, _classID, ...desc }, filterID };
}

// node_modules/ag-psd/src/additionalInfo.ts
var fromAtoZ = "abcdefghijklmnopqrstuvwxyz";
var infoHandlers = [];
var infoHandlersMap = {};
function addHandler2(key, has, read, write) {
  const handler = { key, has, read, write };
  infoHandlers.push(handler);
  infoHandlersMap[handler.key] = handler;
}
function addHandlerAlias(key, target) {
  infoHandlersMap[key] = infoHandlersMap[target];
}
function hasKey(key) {
  return (target) => target[key] !== void 0;
}
function readLength64(reader) {
  if (readUint32(reader)) throw new Error(`Resource size above 4 GB limit at ${reader.offset.toString(16)}`);
  return readUint32(reader);
}
addHandler2(
  "TySh",
  hasKey("text"),
  (reader, target, leftBytes) => {
    if (readInt16(reader) !== 1) throw new Error(`Invalid TySh version`);
    const transform = [];
    for (let i2 = 0; i2 < 6; i2++) transform.push(readFloat64(reader));
    if (readInt16(reader) !== 50) throw new Error(`Invalid TySh text version`);
    const text = readVersionAndDescriptor(reader);
    if (readInt16(reader) !== 1) throw new Error(`Invalid TySh warp version`);
    const warp = readVersionAndDescriptor(reader);
    target.text = {
      transform,
      left: readFloat32(reader),
      top: readFloat32(reader),
      right: readFloat32(reader),
      bottom: readFloat32(reader),
      text: text["Txt "].replace(/\r/g, "\n"),
      index: text.TextIndex || 0,
      gridding: textGridding.decode(text.textGridding),
      antiAlias: Annt.decode(text.AntA),
      orientation: Ornt.decode(text.Ornt),
      warp: {
        style: warpStyle.decode(warp.warpStyle),
        value: warp.warpValue || 0,
        perspective: warp.warpPerspective || 0,
        perspectiveOther: warp.warpPerspectiveOther || 0,
        rotate: Ornt.decode(warp.warpRotate)
      }
    };
    if (text.bounds) target.text.bounds = descBoundsToBounds(text.bounds);
    if (text.boundingBox) target.text.boundingBox = descBoundsToBounds(text.boundingBox);
    if (text.substitutesUsed !== void 0) target.text.substitutesUsed = text.substitutesUsed;
    if (text.TxtC) target.text.clickPoint = horzVrtcToXY(text.TxtC);
    if (text.TxPT !== void 0 || text.TxPR !== void 0 || text.TxMP !== void 0) {
      target.text.textOnPath = {};
      if (text.TxPT !== void 0) target.text.textOnPath.type = text.TxPT.split(".")[1];
      if (text.TxPR !== void 0) target.text.textOnPath.direction = text.TxPR.split(".")[1];
      if (text.TxMP !== void 0) target.text.textOnPath.mirror = text.TxMP;
    }
    if (text.VAlign !== void 0) target.text.verticalAlignment = text.VAlign;
    if (text.EngineData) {
      const engineData = parseEngineData(text.EngineData, reader);
      const textData = decodeEngineData(engineData);
      target.text = { ...target.text, ...textData, antiAlias: target.text.antiAlias ?? textData.antiAlias };
    }
    skipBytes(reader, leftBytes());
  },
  (writer, target) => {
    const text = target.text;
    const warp = text.warp || {};
    const transform = text.transform || [1, 0, 0, 1, 0, 0];
    if (transform.length !== 6) throw new Error("Text transform must have 6 values");
    const textDescriptor = {
      "Txt ": (text.text || "").replace(/\r?\n/g, "\r"),
      ...text.clickPoint ? { TxtC: xyToHorzVrtc(text.clickPoint) } : {},
      ...text.substitutesUsed !== void 0 ? { substitutesUsed: !!text.substitutesUsed } : {},
      textGridding: textGridding.encode(text.gridding),
      Ornt: Ornt.encode(text.orientation),
      AntA: Annt.encode(text.antiAlias),
      ...text.textOnPath?.type !== void 0 ? { TxPT: `TxPT.${text.textOnPath.type}` } : {},
      ...text.textOnPath?.direction !== void 0 ? { TxPR: `TxPR.${text.textOnPath.direction}` } : {},
      ...text.textOnPath?.mirror !== void 0 ? { TxMP: !!text.textOnPath.mirror } : {},
      ...text.bounds ? { bounds: boundsToDescBounds(text.bounds) } : {},
      ...text.boundingBox ? { boundingBox: boundsToDescBounds(text.boundingBox) } : {},
      TextIndex: text.index || 0,
      ...text.verticalAlignment !== void 0 ? { VAlign: text.verticalAlignment } : {},
      EngineData: serializeEngineData(encodeEngineData(text))
    };
    writeInt16(writer, 1);
    for (let i2 = 0; i2 < 6; i2++) {
      writeFloat64(writer, transform[i2]);
    }
    writeInt16(writer, 50);
    writeVersionAndDescriptor(writer, "", "TxLr", textDescriptor, "text");
    writeInt16(writer, 1);
    writeVersionAndDescriptor(writer, "", "warp", encodeWarp(warp, 0));
    writeFloat32(writer, text.left ?? 0);
    writeFloat32(writer, text.top ?? 0);
    writeFloat32(writer, text.right ?? 0);
    writeFloat32(writer, text.bottom ?? 0);
  }
);
addHandler2(
  "tySh",
  () => false,
  (reader, target, left) => {
    if (readInt16(reader) !== 1) throw new Error(`Invalid tySh version`);
    const transform = [];
    for (let i2 = 0; i2 < 6; i2++) transform.push(readFloat64(reader));
    if (readInt16(reader) !== 6) throw new Error(`Invalid tySh font version`);
    const data = { transform, faces: [], styles: [], lines: [], color: { r: 0, g: 0, b: 0 }, antiAlias: false };
    const facesCount = readInt16(reader);
    for (let i2 = 0; i2 < facesCount && left() >= 15; i2++) {
      consumeMemory(reader, NODE_COST);
      const mark = readInt16(reader);
      readInt32(reader);
      const name = readPascalString(reader, 1);
      const familyName = readPascalString(reader, 1);
      const styleName = readPascalString(reader, 1);
      const script = readInt16(reader);
      const axesCount = readInt32(reader);
      if (axesCount < 0 || axesCount * 4 > left()) throw new Error(`Invalid tySh design axes count`);
      skipBytes(reader, axesCount * 4);
      data.faces.push({ mark, name, familyName, styleName, script });
    }
    const stylesCount = readInt16(reader);
    for (let i2 = 0; i2 < stylesCount && left() >= 26; i2++) {
      consumeMemory(reader, NODE_COST);
      const mark = readInt16(reader);
      const faceMark = readInt16(reader);
      const size = readInt32(reader);
      const tracking = readInt32(reader);
      const kerning = readInt32(reader);
      const leading = readInt32(reader);
      const baselineShift = readInt32(reader);
      const autoKerning = !!readUint8(reader);
      readUint8(reader);
      data.styles.push({ mark, faceMark, size, tracking, kerning, leading, baselineShift, autoKerning });
    }
    readInt16(reader);
    readInt32(reader);
    readInt32(reader);
    readInt32(reader);
    readInt32(reader);
    readInt32(reader);
    readInt32(reader);
    const linesCount = readInt16(reader);
    for (let i2 = 0; i2 < linesCount && left() >= 8; i2++) {
      const charCount = readInt32(reader);
      const orientation = readInt16(reader);
      const alignment = readInt16(reader);
      if (charCount < 0 || charCount * 4 > left()) throw new Error(`Invalid tySh character count`);
      consumeMemory(reader, (2 + charCount) * NODE_COST);
      const chars = [];
      for (let j = 0; j < charCount; j++) {
        const code = readUint16(reader);
        const style = readInt16(reader);
        chars.push({ code, style });
      }
      data.lines.push({ orientation, alignment, chars });
    }
    data.color = readColor(reader);
    data.antiAlias = !!readUint8(reader);
    if (!target.text) target.text = decodeLegacyTextData(data);
    skipBytes(reader, left());
  },
  () => {
  }
);
addHandler2(
  "SoCo",
  (target) => target.vectorFill !== void 0 && target.vectorStroke === void 0 && target.vectorFill.type === "color",
  (reader, target, left) => {
    const descriptor = readVersionAndDescriptor(reader);
    target.vectorFill = parseVectorContent(descriptor);
    skipBytes(reader, left());
  },
  (writer, target) => {
    const { descriptor } = serializeVectorContent(target.vectorFill);
    writeVersionAndDescriptor(writer, "", "null", descriptor);
  }
);
addHandler2(
  "GdFl",
  (target) => target.vectorFill !== void 0 && target.vectorStroke === void 0 && (target.vectorFill.type === "solid" || target.vectorFill.type === "noise"),
  (reader, target, left) => {
    const descriptor = readVersionAndDescriptor(reader);
    target.vectorFill = parseVectorContent(descriptor);
    skipBytes(reader, left());
  },
  (writer, target) => {
    const { descriptor } = serializeVectorContent(target.vectorFill);
    writeVersionAndDescriptor(writer, "", "null", descriptor);
  }
);
addHandler2(
  "PtFl",
  (target) => target.vectorFill !== void 0 && target.vectorStroke === void 0 && target.vectorFill.type === "pattern",
  (reader, target, left) => {
    const descriptor = readVersionAndDescriptor(reader);
    target.vectorFill = parseVectorContent(descriptor);
    skipBytes(reader, left());
  },
  (writer, target) => {
    const { descriptor } = serializeVectorContent(target.vectorFill);
    writeVersionAndDescriptor(writer, "", "null", descriptor);
  }
);
addHandler2(
  "vscg",
  (target) => target.vectorFill !== void 0 && target.vectorStroke !== void 0,
  (reader, target, left) => {
    readSignature(reader);
    const desc = readVersionAndDescriptor(reader);
    target.vectorFill = parseVectorContent(desc);
    skipBytes(reader, left());
  },
  (writer, target) => {
    const { descriptor, key } = serializeVectorContent(target.vectorFill);
    writeSignature(writer, key);
    writeVersionAndDescriptor(writer, "", "null", descriptor);
  }
);
function readBezierKnot(reader, width, height) {
  const y0 = readFixedPointPath32(reader) * height;
  const x0 = readFixedPointPath32(reader) * width;
  const y1 = readFixedPointPath32(reader) * height;
  const x1 = readFixedPointPath32(reader) * width;
  const y2 = readFixedPointPath32(reader) * height;
  const x2 = readFixedPointPath32(reader) * width;
  return [x0, y0, x1, y1, x2, y2];
}
function writeBezierKnot(writer, points, width, height) {
  writeFixedPointPath32(writer, points[1] / height);
  writeFixedPointPath32(writer, points[0] / width);
  writeFixedPointPath32(writer, points[3] / height);
  writeFixedPointPath32(writer, points[2] / width);
  writeFixedPointPath32(writer, points[5] / height);
  writeFixedPointPath32(writer, points[4] / width);
}
var booleanOperations = ["exclude", "combine", "subtract", "intersect"];
function readVectorMask(reader, vectorMask, width, height, size) {
  const end = reader.offset + size;
  const paths = vectorMask.paths;
  let path = void 0;
  while (end - reader.offset >= 26) {
    consumeMemory(reader, NODE_COST);
    const selector = readUint16(reader);
    switch (selector) {
      case 0:
      // Closed subpath length record
      case 3: {
        readUint16(reader);
        const boolOp = readInt16(reader);
        const flags = readUint16(reader);
        skipBytes(reader, 18);
        path = {
          open: selector === 3,
          knots: [],
          fillRule: flags === 2 ? "non-zero" : "even-odd"
        };
        if (boolOp !== -1) path.operation = booleanOperations[boolOp];
        paths.push(path);
        break;
      }
      case 1:
      // Closed subpath Bezier knot, linked
      case 2:
      // Closed subpath Bezier knot, unlinked
      case 4:
      // Open subpath Bezier knot, linked
      case 5:
        if (!path) throw new Error("Bezier knot record without subpath length record");
        path.knots.push({ linked: selector === 1 || selector === 4, points: readBezierKnot(reader, width, height) });
        break;
      case 6:
        skipBytes(reader, 24);
        break;
      case 7: {
        const top = readFixedPointPath32(reader);
        const left = readFixedPointPath32(reader);
        const bottom = readFixedPointPath32(reader);
        const right = readFixedPointPath32(reader);
        const resolution = readFixedPointPath32(reader);
        skipBytes(reader, 4);
        vectorMask.clipboard = { top, left, bottom, right, resolution };
        break;
      }
      case 8:
        vectorMask.fillStartsWithAllPixels = !!readUint16(reader);
        skipBytes(reader, 22);
        break;
      default:
        throw new Error("Invalid vmsk section");
    }
  }
  return paths;
}
function writeVectorMask(writer, vectorMask, width, height, componentIndices = false) {
  writeUint16(writer, 6);
  writeZeros(writer, 24);
  const clipboard = vectorMask.clipboard;
  if (clipboard) {
    writeUint16(writer, 7);
    writeFixedPointPath32(writer, clipboard.top);
    writeFixedPointPath32(writer, clipboard.left);
    writeFixedPointPath32(writer, clipboard.bottom);
    writeFixedPointPath32(writer, clipboard.right);
    writeFixedPointPath32(writer, clipboard.resolution);
    writeZeros(writer, 4);
  }
  writeUint16(writer, 8);
  writeUint16(writer, vectorMask.fillStartsWithAllPixels ? 1 : 0);
  writeZeros(writer, 22);
  let componentIndex = -1;
  for (const path of vectorMask.paths) {
    if (path.operation || componentIndex < 0) componentIndex++;
    writeUint16(writer, path.open ? 3 : 0);
    writeUint16(writer, path.knots.length);
    writeUint16(writer, path.operation ? booleanOperations.indexOf(path.operation) : -1);
    writeUint16(writer, path.fillRule === "non-zero" ? 2 : 1);
    writeZeros(writer, 4);
    writeUint32(writer, componentIndices ? componentIndex : 0);
    writeZeros(writer, 10);
    const linkedKnot = path.open ? 4 : 1;
    const unlinkedKnot = path.open ? 5 : 2;
    for (const { linked, points } of path.knots) {
      writeUint16(writer, linked ? linkedKnot : unlinkedKnot);
      writeBezierKnot(writer, points, width, height);
    }
  }
}
addHandler2(
  "vmsk",
  hasKey("vectorMask"),
  (reader, target, left, { width, height }) => {
    if (readUint32(reader) !== 3) throw new Error("Invalid vmsk version");
    target.vectorMask = { paths: [] };
    const vectorMask = target.vectorMask;
    const flags = readUint32(reader);
    vectorMask.invert = (flags & 1) !== 0;
    vectorMask.notLink = (flags & 2) !== 0;
    vectorMask.disable = (flags & 4) !== 0;
    readVectorMask(reader, vectorMask, width, height, left());
    skipBytes(reader, left());
  },
  (writer, target, { width, height }) => {
    const vectorMask = target.vectorMask;
    const flags = (vectorMask.invert ? 1 : 0) | (vectorMask.notLink ? 2 : 0) | (vectorMask.disable ? 4 : 0);
    writeUint32(writer, 3);
    writeUint32(writer, flags);
    writeVectorMask(writer, vectorMask, width, height, true);
  }
);
addHandlerAlias("vsms", "vmsk");
addHandler2(
  "vowv",
  // something with vectors?
  hasKey("vowv"),
  (reader, target) => {
    target.vowv = readUint32(reader);
  },
  (writer, target) => {
    writeUint32(writer, target.vowv);
  }
);
function parseBoxCorners(corners) {
  return [
    horzVrtcToXY(corners.rectangleCornerA),
    horzVrtcToXY(corners.rectangleCornerB),
    horzVrtcToXY(corners.rectangleCornerC),
    horzVrtcToXY(corners.rectangleCornerD)
  ];
}
function serializeBoxCorners(corners) {
  return {
    rectangleCornerA: xyToHorzVrtc(corners[0]),
    rectangleCornerB: xyToHorzVrtc(corners[1]),
    rectangleCornerC: xyToHorzVrtc(corners[2]),
    rectangleCornerD: xyToHorzVrtc(corners[3])
  };
}
function parseKeyDescriptorList(desc) {
  const keyDescriptorList = [];
  for (const i2 of desc.keyDescriptorList) {
    const item = {};
    if (i2.keyShapeInvalidated != null) item.keyShapeInvalidated = i2.keyShapeInvalidated;
    if (i2.keyOriginType != null) item.keyOriginType = i2.keyOriginType;
    if (i2.keyOriginResolution != null) item.keyOriginResolution = i2.keyOriginResolution;
    if (i2.keyOriginShapeBBox) {
      item.keyOriginShapeBoundingBox = {
        top: parseUnitsOrNumber(i2.keyOriginShapeBBox["Top "]),
        left: parseUnitsOrNumber(i2.keyOriginShapeBBox.Left),
        bottom: parseUnitsOrNumber(i2.keyOriginShapeBBox.Btom),
        right: parseUnitsOrNumber(i2.keyOriginShapeBBox.Rght)
      };
    }
    const rectRadii = i2.keyOriginRRectRadii;
    if (rectRadii) {
      item.keyOriginRRectRadii = {
        topRight: parseUnits(rectRadii.topRight),
        topLeft: parseUnits(rectRadii.topLeft),
        bottomLeft: parseUnits(rectRadii.bottomLeft),
        bottomRight: parseUnits(rectRadii.bottomRight)
      };
    }
    if (i2.keyOriginBoxCorners) item.keyOriginBoxCorners = parseBoxCorners(i2.keyOriginBoxCorners);
    if (i2.keyOriginPolySides != null) item.keyOriginPolySides = i2.keyOriginPolySides;
    if (i2.keyOriginPolyCornerRadius != null) item.keyOriginPolyCornerRadius = i2.keyOriginPolyCornerRadius;
    if (i2.keyOriginPolyStarRatio) item.keyOriginPolyStarRatio = parsePercent(i2.keyOriginPolyStarRatio);
    if (i2.keyOriginPolyPreviousTightBoxCorners) item.keyOriginPolyPreviousTightBoxCorners = parseBoxCorners(i2.keyOriginPolyPreviousTightBoxCorners);
    if (i2.keyOriginPolyTrueRectCorners) item.keyOriginPolyTrueRectCorners = parseBoxCorners(i2.keyOriginPolyTrueRectCorners);
    if (i2.keyOriginPolyPixelHSF != null) item.keyOriginPolyPixelHSF = i2.keyOriginPolyPixelHSF;
    if (i2.keyOriginLineStart) item.keyOriginLineStart = horzVrtcToXY(i2.keyOriginLineStart);
    if (i2.keyOriginLineEnd) item.keyOriginLineEnd = horzVrtcToXY(i2.keyOriginLineEnd);
    if (i2.keyOriginLineWeight != null) item.keyOriginLineWeight = i2.keyOriginLineWeight;
    if (i2.keyOriginLineArrowSt != null) item.keyOriginLineArrowStart = i2.keyOriginLineArrowSt;
    if (i2.keyOriginLineArrowEnd != null) item.keyOriginLineArrowEnd = i2.keyOriginLineArrowEnd;
    if (i2.keyOriginLineArrWdth != null) item.keyOriginLineArrowWidth = i2.keyOriginLineArrWdth;
    if (i2.keyOriginLineArrLngth != null) item.keyOriginLineArrowLength = i2.keyOriginLineArrLngth;
    if (i2.keyOriginLineArrConc != null) item.keyOriginLineArrowConcavity = i2.keyOriginLineArrConc;
    const trnf = i2.Trnf;
    if (trnf) {
      item.transform = [trnf.xx, trnf.xy, trnf.yx, trnf.yy, trnf.tx, trnf.ty];
    }
    keyDescriptorList.push(item);
  }
  return keyDescriptorList;
}
function serializeKeyDescriptorList(keyDescriptorList) {
  const desc = { keyDescriptorList: [] };
  for (let i2 = 0; i2 < keyDescriptorList.length; i2++) {
    const item = keyDescriptorList[i2];
    desc.keyDescriptorList.push({});
    const out = desc.keyDescriptorList[desc.keyDescriptorList.length - 1];
    if (item.keyOriginType != null) out.keyOriginType = item.keyOriginType;
    if (item.keyOriginResolution != null) out.keyOriginResolution = item.keyOriginResolution;
    const radii = item.keyOriginRRectRadii;
    if (radii) {
      out.keyOriginRRectRadii = {
        unitValueQuadVersion: 1,
        topRight: unitsValue(radii.topRight, "topRight"),
        topLeft: unitsValue(radii.topLeft, "topLeft"),
        bottomLeft: unitsValue(radii.bottomLeft, "bottomLeft"),
        bottomRight: unitsValue(radii.bottomRight, "bottomRight")
      };
    }
    const box = item.keyOriginShapeBoundingBox;
    if (box) {
      out.keyOriginShapeBBox = {
        unitValueQuadVersion: 1,
        "Top ": unitsValue(box.top, "top"),
        Left: unitsValue(box.left, "left"),
        Btom: unitsValue(box.bottom, "bottom"),
        Rght: unitsValue(box.right, "right")
      };
    }
    const corners = item.keyOriginBoxCorners;
    if (corners && corners.length === 4) out.keyOriginBoxCorners = serializeBoxCorners(corners);
    if (item.keyOriginPolySides != null) out.keyOriginPolySides = item.keyOriginPolySides;
    if (item.keyOriginPolyCornerRadius != null) out.keyOriginPolyCornerRadius = item.keyOriginPolyCornerRadius;
    if (item.keyOriginPolyStarRatio != null) out.keyOriginPolyStarRatio = unitsPercentF(item.keyOriginPolyStarRatio);
    const previousCorners = item.keyOriginPolyPreviousTightBoxCorners;
    if (previousCorners && previousCorners.length === 4) out.keyOriginPolyPreviousTightBoxCorners = serializeBoxCorners(previousCorners);
    const trueCorners = item.keyOriginPolyTrueRectCorners;
    if (trueCorners && trueCorners.length === 4) out.keyOriginPolyTrueRectCorners = serializeBoxCorners(trueCorners);
    if (item.keyOriginPolyPixelHSF != null) out.keyOriginPolyPixelHSF = item.keyOriginPolyPixelHSF;
    if (item.keyOriginLineEnd) out.keyOriginLineEnd = xyToHorzVrtc(item.keyOriginLineEnd);
    if (item.keyOriginLineStart) out.keyOriginLineStart = xyToHorzVrtc(item.keyOriginLineStart);
    if (item.keyOriginLineWeight != null) out.keyOriginLineWeight = item.keyOriginLineWeight;
    if (item.keyOriginLineArrowStart != null) out.keyOriginLineArrowSt = !!item.keyOriginLineArrowStart;
    if (item.keyOriginLineArrowEnd != null) out.keyOriginLineArrowEnd = !!item.keyOriginLineArrowEnd;
    if (item.keyOriginLineArrowWidth != null) out.keyOriginLineArrWdth = item.keyOriginLineArrowWidth;
    if (item.keyOriginLineArrowLength != null) out.keyOriginLineArrLngth = item.keyOriginLineArrowLength;
    if (item.keyOriginLineArrowConcavity != null) out.keyOriginLineArrConc = item.keyOriginLineArrowConcavity;
    const transform = item.transform;
    if (transform && transform.length === 6) {
      out.Trnf = {
        xx: transform[0],
        xy: transform[1],
        yx: transform[2],
        yy: transform[3],
        tx: transform[4],
        ty: transform[5]
      };
    }
    if (item.keyShapeInvalidated != null) out.keyShapeInvalidated = item.keyShapeInvalidated;
    out.keyOriginIndex = i2;
  }
  return desc;
}
addHandler2(
  "vogk",
  hasKey("vectorOrigination"),
  (reader, target, left) => {
    if (readInt32(reader) !== 1) throw new Error(`Invalid vogk version`);
    const desc = readVersionAndDescriptor(reader);
    target.vectorOrigination = { keyDescriptorList: parseKeyDescriptorList(desc) };
    skipBytes(reader, left());
  },
  (writer, target) => {
    const desc = serializeKeyDescriptorList(target.vectorOrigination.keyDescriptorList);
    writeInt32(writer, 1);
    writeVersionAndDescriptor(writer, "", "null", desc);
  }
);
addHandler2(
  "lmfx",
  (target) => target.effects !== void 0 && !isGroupLayer(target) && hasMultiEffects(target.effects),
  (reader, target, left) => {
    const version = readUint32(reader);
    if (version !== 0) throw new Error("Invalid lmfx version");
    const desc = readVersionAndDescriptor(reader);
    target.effects = parseEffects(desc, reader);
    skipBytes(reader, left());
  },
  (writer, target) => {
    const desc = serializeEffects(target.effects, writer, true);
    writeUint32(writer, 0);
    writeVersionAndDescriptor(writer, "", "null", desc);
  }
);
addHandler2(
  "lrFX",
  hasKey("effects"),
  (reader, target, left) => {
    if (!target.effects) target.effects = readEffects(reader);
    skipBytes(reader, left());
  },
  (writer, target) => {
    writeEffects(writer, target.effects);
  }
);
addHandler2(
  "luni",
  hasKey("name"),
  (reader, target, left) => {
    if (left() > 4) {
      const length = readUint32(reader);
      if (left() >= length * 2) {
        target.name = readUnicodeStringWithLength(reader, length);
      } else {
        if (reader.logDevFeatures) reader.log("name in luni section is too long");
      }
    } else {
      if (reader.logDevFeatures) reader.log("empty luni section");
    }
    skipBytes(reader, left());
  },
  (writer, target) => {
    writeUnicodeString(writer, target.name);
  }
);
addHandler2(
  "lnsr",
  hasKey("nameSource"),
  (reader, target) => target.nameSource = readSignature(reader),
  (writer, target) => writeSignature(writer, target.nameSource)
);
function layerNeedsId(target) {
  return !!(target.animationFrames || target.timeline || target.comps);
}
function getExplicitLayerIds(psd, options) {
  if (!options.explicitLayerIds) {
    const ids = /* @__PURE__ */ new Set();
    const addIds = (layers) => {
      for (const layer of layers ?? []) {
        if (layer.id !== void 0) ids.add(layer.id);
        addIds(layer.children);
      }
    };
    addIds(psd.children);
    options.explicitLayerIds = ids;
  }
  return options.explicitLayerIds;
}
function getLayerId(target, options) {
  const id = options.layerToId.get(target) ?? target.id;
  if (id === void 0) throw new Error("Missing layer id");
  return id;
}
addHandler2(
  "lyid",
  (target) => target.id !== void 0 || layerNeedsId(target),
  (reader, target) => {
    target.id = readUint32(reader);
  },
  (writer, target, psd, options) => {
    let id;
    if (target.id !== void 0) {
      id = target.id;
      if (options.layerIds.has(id)) {
        const explicitIds = getExplicitLayerIds(psd, options);
        while (options.layerIds.has(id) || explicitIds.has(id)) id += 100;
      }
    } else {
      const explicitIds = getExplicitLayerIds(psd, options);
      id = options.nextGeneratedLayerId ?? 1;
      while (options.layerIds.has(id) || explicitIds.has(id)) id++;
      options.nextGeneratedLayerId = id + 1;
    }
    writeUint32(writer, id);
    options.layerIds.add(id);
    options.layerToId.set(target, id);
  }
);
addHandler2(
  "lsct",
  hasKey("sectionDivider"),
  (reader, target, left) => {
    target.sectionDivider = { type: readUint32(reader) };
    if (left()) {
      checkSignature(reader, "8BIM");
      target.sectionDivider.key = readSignature(reader);
    }
    if (left()) {
      target.sectionDivider.subType = readUint32(reader);
    }
  },
  (writer, target) => {
    writeUint32(writer, target.sectionDivider.type);
    if (target.sectionDivider.key) {
      writeSignature(writer, "8BIM");
      writeSignature(writer, target.sectionDivider.key);
      if (target.sectionDivider.subType !== void 0) {
        writeUint32(writer, target.sectionDivider.subType);
      }
    }
  }
);
addHandlerAlias("lsdk", "lsct");
addHandler2(
  "clbl",
  hasKey("blendClippendElements"),
  (reader, target) => {
    target.blendClippendElements = !!readUint8(reader);
    skipBytes(reader, 3);
  },
  (writer, target) => {
    writeUint8(writer, target.blendClippendElements ? 1 : 0);
    writeZeros(writer, 3);
  }
);
addHandler2(
  "infx",
  hasKey("blendInteriorElements"),
  (reader, target) => {
    target.blendInteriorElements = !!readUint8(reader);
    skipBytes(reader, 3);
  },
  (writer, target) => {
    writeUint8(writer, target.blendInteriorElements ? 1 : 0);
    writeZeros(writer, 3);
  }
);
addHandler2(
  "knko",
  hasKey("knockout"),
  (reader, target) => {
    target.knockout = !!readUint8(reader);
    skipBytes(reader, 3);
  },
  (writer, target) => {
    writeUint8(writer, target.knockout ? 1 : 0);
    writeZeros(writer, 3);
  }
);
addHandler2(
  "lmgm",
  hasKey("layerMaskAsGlobalMask"),
  (reader, target) => {
    target.layerMaskAsGlobalMask = !!readUint8(reader);
    skipBytes(reader, 3);
  },
  (writer, target) => {
    writeUint8(writer, target.layerMaskAsGlobalMask ? 1 : 0);
    writeZeros(writer, 3);
  }
);
addHandler2(
  "vmgm",
  hasKey("vectorMaskAsGlobalMask"),
  (reader, target) => {
    target.vectorMaskAsGlobalMask = !!readUint8(reader);
    skipBytes(reader, 3);
  },
  (writer, target) => {
    writeUint8(writer, target.vectorMaskAsGlobalMask ? 1 : 0);
    writeZeros(writer, 3);
  }
);
addHandler2(
  "ffxi",
  hasKey("foreignEffectId"),
  (reader, target) => {
    target.foreignEffectId = readInt32(reader);
  },
  (writer, target) => {
    writeInt32(writer, target.foreignEffectId);
  }
);
addHandler2(
  "shpa",
  hasKey("patternData"),
  (reader, target, left) => {
    if (readInt32(reader) !== 0) throw new Error(`Invalid shpa version`);
    const count = readInt32(reader);
    target.patternData = [];
    for (let i2 = 0; i2 < count && left() > 0; i2++) {
      consumeMemory(reader, 2 * NODE_COST);
      const signature = readSignature(reader);
      const key = readSignature(reader);
      const patternsCount = readInt32(reader);
      const copyOnSheetDuplication = !!readUint8(reader);
      skipBytes(reader, 3);
      const patterns = [];
      for (let j = 0; j < patternsCount && left() > 0; j++) {
        consumeMemory(reader, NODE_COST);
        const colorHandling = patternColorHandling.decode("." + readSignature(reader));
        readPascalString(reader, 1);
        const name = readUnicodeString(reader);
        const id = readPascalString(reader, 1);
        patterns.push({ colorHandling, name, id });
      }
      target.patternData.push({ signature, key, copyOnSheetDuplication, patterns });
    }
    skipBytes(reader, left());
  },
  (writer, target) => {
    const sets = target.patternData;
    writeInt32(writer, 0);
    writeInt32(writer, sets.length);
    for (const set of sets) {
      writeSignature(writer, set.signature);
      writeSignature(writer, set.key);
      writeInt32(writer, set.patterns.length);
      writeUint8(writer, set.copyOnSheetDuplication ? 1 : 0);
      writeZeros(writer, 3);
      for (const pattern of set.patterns) {
        writeSignature(writer, patternColorHandling.encode(pattern.colorHandling).split(".")[1]);
        writePascalString(writer, pattern.name.replace(/[^\x20-\x7e]/g, "?"), 1);
        writeUnicodeString(writer, pattern.name);
        writePascalString(writer, pattern.id, 1);
      }
    }
  }
);
addHandler2(
  "lspf",
  hasKey("protected"),
  (reader, target) => {
    const flags = readUint32(reader);
    target.protected = {
      transparency: (flags & 1) !== 0,
      composite: (flags & 2) !== 0,
      position: (flags & 4) !== 0
    };
    if (flags & 8) target.protected.artboards = true;
    if (flags & 2147483648) target.protected.all = true;
  },
  (writer, target) => {
    const flags = (target.protected.transparency ? 1 : 0) | (target.protected.composite ? 2 : 0) | (target.protected.position ? 4 : 0) | (target.protected.artboards ? 8 : 0) | (target.protected.all ? 2147483648 : 0);
    writeUint32(writer, flags >>> 0);
  }
);
addHandler2(
  "lclr",
  hasKey("layerColor"),
  (reader, target) => {
    const color2 = readUint16(reader);
    skipBytes(reader, 6);
    target.layerColor = layerColors[color2];
  },
  (writer, target) => {
    const index = layerColors.indexOf(target.layerColor);
    writeUint16(writer, index === -1 ? 0 : index);
    writeZeros(writer, 6);
  }
);
function parseGeneratorSettings(settings) {
  const result = {};
  if (settings.exportAs) {
    result.exportAs = {};
    if (settings.exportAs.exportOption !== void 0) result.exportAs.exportOption = settings.exportAs.exportOption;
    if (settings.exportAs.scaleSettings !== void 0) result.exportAs.scaleSettings = settings.exportAs.scaleSettings;
  }
  if (settings.generator_45_assets) result.assets = settings.generator_45_assets.json;
  if (settings.layerTime !== void 0) result.layerTime = settings.layerTime;
  if (settings.crema) result.crema = settings.crema.json;
  return result;
}
function serializeGeneratorSettings(generatorSettings) {
  const settings = {
    _name: "",
    _classID: generatorSettings.assets !== void 0 ? "generatorSettings" : "null"
  };
  if (generatorSettings.exportAs) {
    settings.exportAs = { _name: "", _classID: "null" };
    if (generatorSettings.exportAs.exportOption !== void 0) settings.exportAs.exportOption = generatorSettings.exportAs.exportOption;
    if (generatorSettings.exportAs.scaleSettings !== void 0) settings.exportAs.scaleSettings = generatorSettings.exportAs.scaleSettings;
  }
  if (generatorSettings.assets !== void 0) settings.generator_45_assets = { _name: "", _classID: "generatorSettings", json: generatorSettings.assets };
  if (generatorSettings.layerTime !== void 0) settings.layerTime = generatorSettings.layerTime;
  if (generatorSettings.crema !== void 0) settings.crema = { _name: "", _classID: "null", json: generatorSettings.crema };
  return { generatorSettings: settings };
}
function isDocument(target) {
  return target.width !== void 0;
}
var knockoutType = createEnum("knockout", "none", {
  none: "none",
  shallow: "shallow",
  deep: "deep"
});
function parseLayerStateBlendOptions(desc, target) {
  if (desc["Md  "] !== void 0) target.blendMode = BlnM.decode(desc["Md  "]);
  if (desc.Opct !== void 0) target.opacity = parsePercent(desc.Opct);
  if (desc.fillOpacity !== void 0) target.fillOpacity = parsePercent(desc.fillOpacity);
  if (desc.blendInterior !== void 0) target.blendInteriorElements = desc.blendInterior;
  if (desc.blendClipped !== void 0) target.blendClippedElements = desc.blendClipped;
  if (desc.knockout !== void 0) target.knockout = knockoutType.decode(desc.knockout);
}
function serializeLayerStateBlendOptions(source) {
  const desc = {};
  if (source.blendMode !== void 0) desc["Md  "] = BlnM.encode(source.blendMode);
  if (source.opacity !== void 0) desc.Opct = unitsPercentF(source.opacity);
  if (source.fillOpacity !== void 0) desc.fillOpacity = unitsPercentF(source.fillOpacity);
  if (source.blendInteriorElements !== void 0) desc.blendInterior = !!source.blendInteriorElements;
  if (source.blendClippedElements !== void 0) desc.blendClipped = !!source.blendClippedElements;
  if (source.knockout !== void 0) desc.knockout = knockoutType.encode(source.knockout);
  return Object.keys(desc).length ? desc : void 0;
}
function parseLayerStateSpecific(desc, target) {
  const settings = desc.textLayerSettings;
  if (settings) {
    target.text = {
      warp: {
        style: warpStyle.decode(settings.warpStyle),
        value: settings.warpValue || 0,
        perspective: settings.warpPerspective || 0,
        perspectiveOther: settings.warpPerspectiveOther || 0,
        rotate: Ornt.decode(settings.warpRotate)
      },
      warpRect: settings.textLayerSettingsWarpRect || [0, 0, 0, 0]
    };
  }
  if (desc.placedLayerSettings) target.placedLayerCompId = desc.placedLayerSettings.placedLayerCompID;
}
function serializeLayerStateSpecific(source) {
  const desc = {};
  const text = source.text;
  if (text) {
    desc.textLayerSettings = {
      warpStyle: warpStyle.encode(text.warp.style),
      warpValue: text.warp.value || 0,
      warpPerspective: text.warp.perspective || 0,
      warpPerspectiveOther: text.warp.perspectiveOther || 0,
      warpRotate: Ornt.encode(text.warp.rotate),
      textLayerSettingsWarpRect: text.warpRect || [0, 0, 0, 0]
    };
  }
  if (source.placedLayerCompId !== void 0) desc.placedLayerSettings = { placedLayerCompID: source.placedLayerCompId };
  return Object.keys(desc).length ? desc : void 0;
}
addHandler2(
  "shmd",
  // Metadata setting
  (target) => target.timestamp !== void 0 || target.animationFrames !== void 0 || target.animationFrameFlags !== void 0 || target.timeline !== void 0 || target.comps !== void 0 || target.generatorSettings !== void 0 && !isDocument(target),
  (reader, target, left) => {
    const count = readUint32(reader);
    for (let i2 = 0; i2 < count && left() >= 16; i2++) {
      const signature = readSignature(reader);
      if (signature !== "8BIM" && signature !== "8ELE") throw new Error(`Invalid shmd signature: '${signature}'`);
      const key = readSignature(reader);
      readUint8(reader);
      skipBytes(reader, 3);
      const end = reader.offset + 4 + reader.view.getUint32(reader.offset);
      try {
        readSection(reader, 1, (left2) => {
          if (key === "cust") {
            const desc = readVersionAndDescriptor(reader);
            if (desc.layerTime !== void 0) target.timestamp = desc.layerTime;
          } else if (key === "mlst") {
            const desc = readVersionAndDescriptor(reader);
            target.animationFrames = [];
            for (let i3 = 0; i3 < desc.LaSt.length; i3++) {
              const f = desc.LaSt[i3];
              const frame = { frames: f.FrLs };
              if (f.enab !== void 0) frame.enable = f.enab;
              if (f.Ofst) frame.offset = horzVrtcToXY(f.Ofst);
              if (f.IMsk?.Ofst) frame.maskOffset = horzVrtcToXY(f.IMsk.Ofst);
              if (f.VMsk?.Ofst) frame.vectorMaskOffset = horzVrtcToXY(f.VMsk.Ofst);
              if (f.FXRf) frame.referencePoint = horzVrtcToXY(f.FXRf);
              if (f.Lefx) frame.effects = parseEffects(f.Lefx, reader);
              if (f.blendOptions) parseLayerStateBlendOptions(f.blendOptions, frame);
              if (f.LSpc) parseLayerStateSpecific(f.LSpc, frame);
              target.animationFrames.push(frame);
            }
          } else if (key === "mdyn") {
            readUint16(reader);
            const propagate = readUint8(reader);
            const flags = readUint8(reader);
            target.animationFrameFlags = {
              propagateFrameOne: !propagate,
              unifyLayerPosition: (flags & 1) !== 0,
              unifyLayerStyle: (flags & 2) !== 0,
              unifyLayerVisibility: (flags & 4) !== 0
            };
          } else if (key === "tmln") {
            const desc = readVersionAndDescriptor(reader);
            const timeScope = desc.timeScope;
            const timeline = {
              start: frac(timeScope.Strt),
              duration: frac(timeScope.duration),
              inTime: frac(timeScope.inTime),
              outTime: frac(timeScope.outTime),
              autoScope: desc.autoScope,
              audioLevel: desc.audioLevel
            };
            if (desc.trackList) {
              timeline.tracks = parseTrackList(desc.trackList, reader);
            }
            target.timeline = timeline;
          } else if (key === "cmls") {
            const desc = readVersionAndDescriptor(reader);
            target.comps = {
              settings: []
            };
            if (desc.origFXRefPoint) target.comps.originalEffectsReferencePoint = { x: desc.origFXRefPoint.Hrzn, y: desc.origFXRefPoint.Vrtc };
            for (const item of desc.layerSettings) {
              target.comps.settings.push({ compList: item.compList });
              const t = target.comps.settings[target.comps.settings.length - 1];
              if ("enab" in item) t.enabled = item.enab;
              if (item.Ofst) t.offset = { x: item.Ofst.Hrzn, y: item.Ofst.Vrtc };
              if (item.vectorMask?.Ofst) t.vectorMaskOffset = horzVrtcToXY(item.vectorMask.Ofst);
              if (item.Lefx) t.effects = parseEffects(item.Lefx, reader);
              if (item.blendOptions) parseLayerStateBlendOptions(item.blendOptions, t);
              if (item.FXRefPoint) t.effectsReferencePoint = { x: item.FXRefPoint.Hrzn, y: item.FXRefPoint.Vrtc };
              if (item.layerSpecific) parseLayerStateSpecific(item.layerSpecific, t);
            }
          } else if (key === "extn") {
            const desc = readVersionAndDescriptor(reader);
            if (desc.generatorSettings) target.generatorSettings = parseGeneratorSettings(desc.generatorSettings);
          } else {
            reader.logMissingFeatures && reader.log('Unhandled "shmd" section key', key);
          }
          skipBytes(reader, left2());
        });
      } catch (e) {
        if (reader.throwForMissingFeatures) throw e;
        reader.logMissingFeatures && reader.log(`Failed to read "shmd" section key ${key}: ${e.message}`);
        reader.offset = end;
      }
    }
    skipBytes(reader, left());
  },
  (writer, target, _, options) => {
    const { animationFrames, animationFrameFlags, timestamp, timeline, comps } = target;
    const generatorSettings = isDocument(target) ? void 0 : target.generatorSettings;
    let count = 0;
    if (animationFrames) count++;
    if (animationFrameFlags) count++;
    if (timeline) count++;
    if (timestamp !== void 0) count++;
    if (comps) count++;
    if (generatorSettings) count++;
    writeUint32(writer, count);
    if (animationFrames) {
      writeSignature(writer, "8BIM");
      writeSignature(writer, "mlst");
      writeUint8(writer, 0);
      writeZeros(writer, 3);
      writeSection(writer, 2, () => {
        const desc = {
          LaID: getLayerId(target, options),
          LaSt: []
        };
        for (let i2 = 0; i2 < animationFrames.length; i2++) {
          const f = animationFrames[i2];
          const frame = {};
          if (f.enable !== void 0) frame.enab = f.enable;
          frame.FrLs = f.frames;
          if (f.offset) frame.Ofst = xyToHorzVrtc(f.offset);
          if (f.maskOffset) frame.IMsk = { Ofst: xyToHorzVrtc(f.maskOffset) };
          if (f.vectorMaskOffset) frame.VMsk = { Ofst: xyToHorzVrtc(f.vectorMaskOffset) };
          if (f.referencePoint) frame.FXRf = xyToHorzVrtc(f.referencePoint);
          const layerSpecific = serializeLayerStateSpecific(f);
          if (layerSpecific) frame.LSpc = layerSpecific;
          if (f.effects) frame.Lefx = serializeEffects(f.effects, writer, hasMultiEffects(f.effects));
          const blendOptions = serializeLayerStateBlendOptions(f);
          if (blendOptions) frame.blendOptions = blendOptions;
          desc.LaSt.push(frame);
        }
        writeVersionAndDescriptor(writer, "", "null", desc, layerStateRoot);
      }, true);
    }
    if (animationFrameFlags) {
      writeSignature(writer, "8BIM");
      writeSignature(writer, "mdyn");
      writeUint8(writer, 0);
      writeZeros(writer, 3);
      writeSection(writer, 2, () => {
        writeUint16(writer, 0);
        writeUint8(writer, animationFrameFlags.propagateFrameOne ? 0 : 15);
        writeUint8(
          writer,
          (animationFrameFlags.unifyLayerPosition ? 1 : 0) | (animationFrameFlags.unifyLayerStyle ? 2 : 0) | (animationFrameFlags.unifyLayerVisibility ? 4 : 0)
        );
      });
    }
    if (timeline) {
      writeSignature(writer, "8BIM");
      writeSignature(writer, "tmln");
      writeUint8(writer, 0);
      writeZeros(writer, 3);
      writeSection(writer, 2, () => {
        const desc = {
          Vrsn: 1,
          timeScope: {
            Vrsn: 1,
            Strt: timeline.start,
            duration: timeline.duration,
            inTime: timeline.inTime,
            outTime: timeline.outTime
          },
          autoScope: timeline.autoScope,
          audioLevel: timeline.audioLevel
        };
        if (timeline.tracks) {
          desc.trackList = serializeTrackList(timeline.tracks, writer);
        }
        desc.LyrI = getLayerId(target, options);
        writeVersionAndDescriptor(writer, "", "null", desc, "anim");
      }, true);
    }
    if (timestamp !== void 0) {
      writeSignature(writer, "8BIM");
      writeSignature(writer, "cust");
      writeUint8(writer, 0);
      writeZeros(writer, 3);
      writeSection(writer, 2, () => {
        const desc = {
          layerTime: timestamp
        };
        writeVersionAndDescriptor(writer, "", "metadata", desc);
      }, true);
    }
    if (comps) {
      writeSignature(writer, "8BIM");
      writeSignature(writer, "cmls");
      writeUint8(writer, 0);
      writeZeros(writer, 3);
      writeSection(writer, 2, () => {
        const desc = {};
        if (comps.originalEffectsReferencePoint) {
          desc.origFXRefPoint = { Hrzn: comps.originalEffectsReferencePoint.x, Vrtc: comps.originalEffectsReferencePoint.y };
        }
        desc.LyrI = getLayerId(target, options);
        desc.layerSettings = [];
        for (const item of comps.settings) {
          const t = {};
          if (item.enabled !== void 0) t.enab = item.enabled;
          if (item.offset) t.Ofst = xyToHorzVrtc(item.offset);
          if (item.vectorMaskOffset) t.vectorMask = { Ofst: xyToHorzVrtc(item.vectorMaskOffset) };
          if (item.effects) {
            const { numModifyingFX: _2, ...effects } = serializeEffects(item.effects, writer, true);
            t.Lefx = effects;
          }
          const blendOptions = serializeLayerStateBlendOptions(item);
          if (blendOptions) t.blendOptions = blendOptions;
          if (item.effectsReferencePoint) t.FXRefPoint = { Hrzn: item.effectsReferencePoint.x, Vrtc: item.effectsReferencePoint.y };
          const layerSpecific = serializeLayerStateSpecific(item);
          if (layerSpecific) t.layerSpecific = layerSpecific;
          t.compList = item.compList;
          desc.layerSettings.push(t);
        }
        writeVersionAndDescriptor(writer, "", "null", desc, layerStateRoot);
      }, true);
    }
    if (generatorSettings) {
      writeSignature(writer, "8BIM");
      writeSignature(writer, "extn");
      writeUint8(writer, 0);
      writeZeros(writer, 3);
      writeSection(writer, 2, () => {
        writeVersionAndDescriptor(writer, "", "null", serializeGeneratorSettings(generatorSettings));
      }, true);
    }
  }
);
addHandler2(
  "PxSc",
  hasKey("pixelSource"),
  (reader, target) => {
    const desc = readVersionAndDescriptor(reader, true);
    if (desc.pixelSourceType === 1986285651) {
      target.pixelSource = {
        type: "vdPS",
        origin: { x: desc.origin.Hrzn, y: desc.origin.Vrtc },
        interpretation: {
          interpretAlpha: desc.interpretation.interpretAlpha.split(".")[1],
          profile: desc.interpretation.profile
        },
        frameReader: {
          type: "QTFR",
          link: {
            name: desc.frameReader["Lnk "]["Nm  "],
            fullPath: desc.frameReader["Lnk "].fullPath,
            originalPath: desc.frameReader["Lnk "].originalPath,
            relativePath: desc.frameReader["Lnk "].relPath,
            alias: desc.frameReader["Lnk "].alis
          },
          mediaDescriptor: desc.frameReader.mediaDescriptor
        },
        showAlteredVideo: desc.showAlteredVideo
      };
    } else {
      reader.log(`Unknown pixelSourceType`);
    }
  },
  (writer, target) => {
    const source = target.pixelSource;
    const desc = {
      _name: "",
      _classID: "PixelSource",
      pixelSourceType: 1986285651,
      // vdP
      descVersion: 1,
      origin: { Hrzn: source.origin.x, Vrtc: source.origin.y },
      // written as 'null' class with 'long' values (see writeDescriptorStructure)
      interpretation: {
        _name: "",
        _classID: "footageInterpretation",
        Vrsn: 1,
        interpretAlpha: `alphaInterpretation.${source.interpretation.interpretAlpha}`,
        profile: source.interpretation.profile
      },
      frameReader: {
        _name: "",
        _classID: "FrameReader",
        frameReaderType: 1364477522,
        // QTF
        descVersion: 1,
        "Lnk ": {
          _name: "",
          _classID: "ExternalFileLink",
          descVersion: 2,
          "Nm  ": source.frameReader.link.name,
          fullPath: source.frameReader.link.fullPath,
          originalPath: source.frameReader.link.originalPath,
          alis: source.frameReader.link.alias,
          relPath: source.frameReader.link.relativePath
        },
        mediaDescriptor: source.frameReader.mediaDescriptor
      },
      showAlteredVideo: source.showAlteredVideo
    };
    writeVersionAndDescriptor(writer, "", "PixelSource", desc);
  }
);
addHandler2(
  "vstk",
  hasKey("vectorStroke"),
  (reader, target, left) => {
    const desc = readVersionAndDescriptor(reader);
    target.vectorStroke = {
      strokeEnabled: desc.strokeEnabled,
      fillEnabled: desc.fillEnabled,
      lineWidth: parseUnits(desc.strokeStyleLineWidth),
      lineDashOffset: parseUnits(desc.strokeStyleLineDashOffset),
      miterLimit: desc.strokeStyleMiterLimit,
      lineCapType: strokeStyleLineCapType.decode(desc.strokeStyleLineCapType),
      lineJoinType: strokeStyleLineJoinType.decode(desc.strokeStyleLineJoinType),
      lineAlignment: strokeStyleLineAlignment.decode(desc.strokeStyleLineAlignment),
      scaleLock: desc.strokeStyleScaleLock,
      strokeAdjust: desc.strokeStyleStrokeAdjust,
      lineDashSet: (desc.strokeStyleLineDashSet || []).map(parseUnits),
      blendMode: BlnM.decode(desc.strokeStyleBlendMode),
      opacity: parsePercent(desc.strokeStyleOpacity),
      content: parseVectorContent(desc.strokeStyleContent),
      resolution: desc.strokeStyleResolution
    };
    skipBytes(reader, left());
  },
  (writer, target) => {
    const stroke = target.vectorStroke;
    const desc = {
      strokeStyleVersion: 2,
      strokeEnabled: !!stroke.strokeEnabled,
      fillEnabled: !!stroke.fillEnabled,
      strokeStyleLineWidth: stroke.lineWidth || { value: 3, units: "Points" },
      strokeStyleLineDashOffset: stroke.lineDashOffset || { value: 0, units: "Points" },
      strokeStyleMiterLimit: stroke.miterLimit ?? 100,
      strokeStyleLineCapType: strokeStyleLineCapType.encode(stroke.lineCapType),
      strokeStyleLineJoinType: strokeStyleLineJoinType.encode(stroke.lineJoinType),
      strokeStyleLineAlignment: strokeStyleLineAlignment.encode(stroke.lineAlignment),
      strokeStyleScaleLock: !!stroke.scaleLock,
      strokeStyleStrokeAdjust: !!stroke.strokeAdjust,
      strokeStyleLineDashSet: stroke.lineDashSet || [],
      strokeStyleBlendMode: BlnM.encode(stroke.blendMode),
      strokeStyleOpacity: unitsPercent(stroke.opacity ?? 1),
      strokeStyleContent: serializeVectorContent(
        stroke.content || { type: "color", color: { r: 0, g: 0, b: 0 } }
      ).descriptor,
      strokeStyleResolution: stroke.resolution ?? 72
    };
    writeVersionAndDescriptor(writer, "", "strokeStyle", desc);
  }
);
function defaultArtboardColor(backgroundType) {
  return backgroundType === 2 ? { r: 0, g: 0, b: 0 } : { r: 255, g: 255, b: 255 };
}
addHandler2(
  "artb",
  // per-layer arboard info
  hasKey("artboard"),
  (reader, target, left) => {
    const desc = readVersionAndDescriptor(reader);
    const rect = desc.artboardRect;
    target.artboard = {
      rect: { top: rect["Top "], left: rect.Left, bottom: rect.Btom, right: rect.Rght },
      guideIndices: desc.guideIndeces,
      presetName: desc.artboardPresetName
    };
    if (desc["Clr "]) target.artboard.color = parseColor(desc["Clr "]);
    if (desc.artboardBackgroundType !== void 0) target.artboard.backgroundType = desc.artboardBackgroundType;
    skipBytes(reader, left());
  },
  (writer, target) => {
    const artboard = target.artboard;
    const rect = artboard.rect;
    const desc = {
      artboardRect: { "Top ": rect.top, Left: rect.left, Btom: rect.bottom, Rght: rect.right },
      guideIndeces: artboard.guideIndices || [],
      artboardPresetName: artboard.presetName || "",
      "Clr ": serializeColor(artboard.color ?? defaultArtboardColor(artboard.backgroundType)),
      artboardBackgroundType: artboard.backgroundType ?? 1
    };
    writeVersionAndDescriptor(writer, "", "artboard", desc);
  }
);
addHandler2(
  "sn2P",
  hasKey("usingAlignedRendering"),
  (reader, target) => target.usingAlignedRendering = !!readUint32(reader),
  (writer, target) => writeUint32(writer, target.usingAlignedRendering ? 1 : 0)
);
var placedLayerTypes = ["unknown", "vector", "raster", "image stack"];
function parseWarp(warp) {
  const result = {
    style: warpStyle.decode(warp.warpStyle),
    ...warp.warpValues ? { values: warp.warpValues } : { value: warp.warpValue || 0 },
    perspective: warp.warpPerspective || 0,
    perspectiveOther: warp.warpPerspectiveOther || 0,
    rotate: Ornt.decode(warp.warpRotate),
    bounds: warp.bounds && {
      top: parseUnitsOrNumber(warp.bounds["Top "]),
      left: parseUnitsOrNumber(warp.bounds.Left),
      bottom: parseUnitsOrNumber(warp.bounds.Btom),
      right: parseUnitsOrNumber(warp.bounds.Rght)
    },
    uOrder: warp.uOrder,
    vOrder: warp.vOrder
  };
  if (warp.deformNumRows != null || warp.deformNumCols != null) {
    result.deformNumRows = warp.deformNumRows;
    result.deformNumCols = warp.deformNumCols;
  }
  const envelopeWarp = warp.customEnvelopeWarp;
  if (envelopeWarp) {
    result.customEnvelopeWarp = {
      meshPoints: []
    };
    const xs = envelopeWarp.meshPoints.find((i2) => i2.type === "Hrzn")?.values || [];
    const ys = envelopeWarp.meshPoints.find((i2) => i2.type === "Vrtc")?.values || [];
    for (let i2 = 0; i2 < xs.length; i2++) {
      result.customEnvelopeWarp.meshPoints.push({ x: xs[i2], y: ys[i2] });
    }
    if (envelopeWarp.quiltSliceX || envelopeWarp.quiltSliceY) {
      result.customEnvelopeWarp.quiltSliceX = envelopeWarp.quiltSliceX?.[0]?.values || [];
      result.customEnvelopeWarp.quiltSliceY = envelopeWarp.quiltSliceY?.[0]?.values || [];
    }
  }
  return result;
}
function isQuiltWarp(warp) {
  return warp.deformNumCols != null || warp.deformNumRows != null || warp.customEnvelopeWarp?.quiltSliceX || warp.customEnvelopeWarp?.quiltSliceY;
}
function encodeWarp(warp, defaultOrder) {
  const bounds = warp.bounds;
  const desc = {
    warpStyle: warpStyle.encode(warp.style),
    ...warp.values ? { warpValues: warp.values } : { warpValue: warp.value || 0 },
    warpPerspective: warp.perspective || 0,
    warpPerspectiveOther: warp.perspectiveOther || 0,
    warpRotate: Ornt.encode(warp.rotate),
    bounds: (
      /*1 ? { // testing
      	_classID: 'classFloatRect',
      	'Top ': bounds && bounds.top && bounds.top.value || 0,
      	Left: bounds && bounds.left && bounds.left.value || 0,
      	Btom: bounds && bounds.bottom && bounds.bottom.value || 0,
      	Rght: bounds && bounds.right && bounds.right.value || 0,
      } :*/
      {
        "Top ": unitsValue(bounds && bounds.top || { units: "Pixels", value: 0 }, "bounds.top"),
        Left: unitsValue(bounds && bounds.left || { units: "Pixels", value: 0 }, "bounds.left"),
        Btom: unitsValue(bounds && bounds.bottom || { units: "Pixels", value: 0 }, "bounds.bottom"),
        Rght: unitsValue(bounds && bounds.right || { units: "Pixels", value: 0 }, "bounds.right")
      }
    ),
    uOrder: warp.uOrder ?? defaultOrder,
    vOrder: warp.vOrder ?? defaultOrder
  };
  const isQuilt = isQuiltWarp(warp);
  if (isQuilt) {
    const desc2 = desc;
    desc2.deformNumRows = warp.deformNumRows || 0;
    desc2.deformNumCols = warp.deformNumCols || 0;
  }
  const customEnvelopeWarp = warp.customEnvelopeWarp;
  if (customEnvelopeWarp) {
    const meshPoints = customEnvelopeWarp.meshPoints || [];
    if (isQuilt) {
      const desc2 = desc;
      desc2.customEnvelopeWarp = {
        _name: "",
        _classID: "customEnvelopeWarp",
        quiltSliceX: [{
          type: "quiltSliceX",
          values: customEnvelopeWarp.quiltSliceX || []
        }],
        quiltSliceY: [{
          type: "quiltSliceY",
          values: customEnvelopeWarp.quiltSliceY || []
        }],
        meshPoints: [
          { type: "Hrzn", values: meshPoints.map((p) => p.x) },
          { type: "Vrtc", values: meshPoints.map((p) => p.y) }
        ]
      };
    } else {
      desc.customEnvelopeWarp = {
        _name: "",
        _classID: "customEnvelopeWarp",
        meshPoints: [
          { type: "Hrzn", values: meshPoints.map((p) => p.x) },
          { type: "Vrtc", values: meshPoints.map((p) => p.y) }
        ]
      };
    }
  }
  return desc;
}
addHandler2(
  "PlLd",
  (target) => !!target.placedLayer && !target.placedLayer.external,
  // linked smart objects are stored in SoLE
  (reader, target, left) => {
    if (readSignature(reader) !== "plcL") throw new Error(`Invalid PlLd signature`);
    if (readInt32(reader) !== 3) throw new Error(`Invalid PlLd version`);
    const id = readPascalString(reader, 1);
    const pageNumber = readInt32(reader);
    const totalPages = readInt32(reader);
    readInt32(reader);
    const placedLayerType = readInt32(reader);
    if (!placedLayerTypes[placedLayerType]) throw new Error("Invalid PlLd type");
    const transform = [];
    for (let i2 = 0; i2 < 8; i2++) transform.push(readFloat64(reader));
    const warpVersion = readInt32(reader);
    if (warpVersion !== 0) throw new Error(`Invalid Warp version ${warpVersion}`);
    const warp = readVersionAndDescriptor(reader);
    target.placedLayer = target.placedLayer || {
      // skip if SoLd already set it
      id,
      type: placedLayerTypes[placedLayerType],
      pageNumber,
      totalPages,
      transform,
      warp: parseWarp(warp)
    };
    skipBytes(reader, left());
  },
  (writer, target) => {
    const placed = target.placedLayer;
    writeSignature(writer, "plcL");
    writeInt32(writer, 3);
    if (!placed.id || typeof placed.id !== "string" || !/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(placed.id)) {
      throw new Error("Placed layer ID must be in a GUID format (example: 20953ddb-9391-11ec-b4f1-c15674f50bc4)");
    }
    writePascalString(writer, placed.id, 1);
    writeInt32(writer, placed.pageNumber || 1);
    writeInt32(writer, placed.totalPages || 1);
    writeInt32(writer, 16);
    if (placedLayerTypes.indexOf(placed.type) === -1) throw new Error("Invalid placedLayer type");
    writeInt32(writer, placedLayerTypes.indexOf(placed.type));
    if (placed.transform?.length !== 8) throw new Error("Placed layer transform must have 8 values");
    for (let i2 = 0; i2 < 8; i2++) writeFloat64(writer, placed.transform[i2]);
    writeInt32(writer, 0);
    const warp = getWarpFromPlacedLayer(placed);
    const isQuilt = isQuiltWarp(warp);
    const type = isQuilt ? "quiltWarp" : "warp";
    writeVersionAndDescriptor(writer, "", type, encodeWarp(warp, 4), type);
  }
);
var levelsFilterKeys = ["_name", "_classID", "presetKind", "Adjs"];
var levelsFilterAdjustmentKeys = ["_name", "_classID", "Chnl", "Inpt", "Otpt", "Gmm "];
function uint8ToFloat32(array) {
  const length = Math.floor(array.byteLength / 4);
  return new Float32Array(array.buffer.slice(array.byteOffset, array.byteOffset + length * 4), 0, length);
}
function uint8ToUint32(array) {
  const length = Math.floor(array.byteLength / 4);
  return new Uint32Array(array.buffer.slice(array.byteOffset, array.byteOffset + length * 4), 0, length);
}
function toUint8(array) {
  return new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
}
function arrayToPoints(array) {
  const points = [];
  for (let i2 = 0; i2 < array.length; i2 += 2) {
    points.push({ x: array[i2], y: array[i2 + 1] });
  }
  return points;
}
function pointsToArray(points) {
  const array = [];
  for (let i2 = 0; i2 < points.length; i2++) {
    array.push(points[i2].x, points[i2].y);
  }
  return array;
}
function uint8ToPoints(array) {
  return arrayToPoints(uint8ToFloat32(array));
}
function hrznVrtcToPoint(desc) {
  return {
    x: parseUnits(desc.Hrzn),
    y: parseUnits(desc.Vrtc)
  };
}
function pointToHrznVrtc(point) {
  return {
    _name: "",
    _classID: "Pnt ",
    Hrzn: unitsValue(point.x, "x"),
    Vrtc: unitsValue(point.y, "y")
  };
}
var cameraRawColorKeys = [
  ["red", "R"],
  ["orange", "O"],
  ["yellow", "Y"],
  ["green", "G"],
  ["aqua", "A"],
  ["blue", "B"],
  ["purple", "P"],
  ["magenta", "M"]
];
var cameraRawSettings = [
  ["version", "CrVe"],
  ["processVersion", "PrVN"],
  ["processVersionCode", "PrVe"],
  ["whiteBalance", "WBal"],
  ["temperature", "Temp"],
  ["tint", "Tint"],
  ["exposure", "Ex12"],
  ["contrast", "Cr12"],
  ["highlights", "Hi12"],
  ["shadows", "Sh12"],
  ["whites", "Wh12"],
  ["blacks", "Bk12"],
  ["texture", "CrTx"],
  ["clarity", "Cl12"],
  ["dehaze", "Dhze"],
  ["vibrance", "Vibr"],
  ["saturation", "Strt"],
  ["parametricCurve.shadows", "PC_S"],
  ["parametricCurve.darks", "PC_D"],
  ["parametricCurve.lights", "PC_L"],
  ["parametricCurve.highlights", "PC_H"],
  ["parametricCurve.shadowSplit", "PC_1"],
  ["parametricCurve.midtoneSplit", "PC_2"],
  ["parametricCurve.highlightSplit", "PC_3"],
  ["pointCurve.composite", "Crv "],
  ["pointCurve.red", "CrvR"],
  ["pointCurve.green", "CrvG"],
  ["pointCurve.blue", "CrvB"],
  ...cameraRawColorKeys.map(([name, key]) => [`hsl.hue.${name}`, `HA_${key}`]),
  ...cameraRawColorKeys.map(([name, key]) => [`hsl.saturation.${name}`, `SA_${key}`]),
  ...cameraRawColorKeys.map(([name, key]) => [`hsl.luminance.${name}`, `LA_${key}`]),
  ["colorGrading.shadows.hue", "STSH"],
  ["colorGrading.shadows.saturation", "STSS"],
  ["colorGrading.shadows.luminance", "CgSL"],
  ["colorGrading.midtones.hue", "CgMH"],
  ["colorGrading.midtones.saturation", "CgMS"],
  ["colorGrading.midtones.luminance", "CgML"],
  ["colorGrading.highlights.hue", "STHH"],
  ["colorGrading.highlights.saturation", "STHS"],
  ["colorGrading.highlights.luminance", "CgHL"],
  ["colorGrading.global.hue", "CgGH"],
  ["colorGrading.global.saturation", "CgGS"],
  ["colorGrading.global.luminance", "CgGL"],
  ["colorGrading.blending", "CgBl"],
  ["colorGrading.balance", "STB "],
  ["sharpening.amount", "Shrp"],
  ["sharpening.radius", "ShpR"],
  ["sharpening.detail", "ShpD"],
  ["sharpening.masking", "ShpM"],
  ["noiseReduction.luminance", "LNR "],
  ["noiseReduction.luminanceDetail", "LNRD"],
  ["noiseReduction.luminanceContrast", "LNRC"],
  ["noiseReduction.color", "CNR "],
  ["noiseReduction.colorDetail", "CNRD"],
  ["noiseReduction.colorSmoothness", "CNRS"],
  ["grain.amount", "GRNA"],
  ["grain.size", "GRNS"],
  ["grain.roughness", "GRNF"],
  ["postCropVignette.amount", "PCVA"],
  ["postCropVignette.midpoint", "PCVM"],
  ["postCropVignette.feather", "PCVF"],
  ["postCropVignette.roundness", "PCVR"]
];
var cameraRawCurveKeys = ["Crv ", "CrvR", "CrvG", "CrvB"];
var cameraRawFilterID = 2783;
function parseCameraRawSettings(desc, reader) {
  const settings = {};
  for (const [path, key] of cameraRawSettings) {
    let value = desc[key];
    if (value === void 0) continue;
    if (key === "WBal") {
      value = value.split(".")[1];
    } else if (cameraRawCurveKeys.includes(key)) {
      const values = value;
      value = [];
      for (let i2 = 0; i2 + 1 < values.length; i2 += 2) value.push({ input: values[i2], output: values[i2 + 1] });
    }
    const parts = path.split(".");
    let target = settings;
    for (let i2 = 0; i2 < parts.length - 1; i2++) target = target[parts[i2]] = target[parts[i2]] ?? {};
    target[parts[parts.length - 1]] = value;
  }
  for (const key of Object.keys(desc)) {
    if (key !== "_name" && key !== "_classID" && !cameraRawSettings.some((s) => s[1] === key)) {
      reader.logMissingFeatures && reader.log(`Unhandled Camera Raw Filter setting: ${key}`);
    }
  }
  return settings;
}
function serializeCameraRawSettings(settings) {
  const desc = { _name: "", _classID: cameraRawFilterClassID };
  for (const [path, key] of cameraRawSettings) {
    let value = settings;
    for (const part of path.split(".")) value = value?.[part];
    if (value === void 0) continue;
    if (key === "WBal") {
      value = `WBal.${value}`;
    } else if (cameraRawCurveKeys.includes(key)) {
      value = value.flatMap((p) => [Math.round(p.input), Math.round(p.output)]);
    } else if (typeof value === "number" && key !== "Ex12" && key !== "ShpR") {
      value = Math.round(value);
    }
    desc[key] = value;
  }
  return desc;
}
function parseFilterFXItem(f, reader) {
  const base = {
    name: f["Nm  "],
    opacity: parsePercent(f.blendOptions.Opct),
    blendMode: BlnM.decode(f.blendOptions["Md  "]),
    enabled: f.enab,
    hasOptions: f.hasoptions,
    foregroundColor: parseColor(f.FrgC),
    backgroundColor: parseColor(f.BckC)
  };
  if ("Fltr" in f && f.Fltr._classID === cameraRawFilterClassID) {
    return { ...base, type: "camera raw", filter: parseCameraRawSettings(f.Fltr, reader) };
  }
  const smartFilter = parseSmartFilter(f.filterID, "Fltr" in f ? f.Fltr : void 0);
  if (smartFilter) return { ...base, ...smartFilter };
  if ("Fltr" in f) {
    switch (f.Fltr._classID) {
      case "boxblur":
        return {
          ...base,
          type: "box blur",
          filter: {
            radius: parseUnits(f.Fltr["Rds "])
          }
        };
      case "GsnB":
        return {
          ...base,
          type: "gaussian blur",
          filter: {
            radius: parseUnits(f.Fltr["Rds "])
          }
        };
      case "MtnB":
        return {
          ...base,
          type: "motion blur",
          filter: {
            angle: f.Fltr.Angl,
            distance: parseUnits(f.Fltr.Dstn)
          }
        };
      case "RdlB":
        return {
          ...base,
          type: "radial blur",
          filter: {
            amount: f.Fltr.Amnt,
            method: BlrM.decode(f.Fltr.BlrM),
            quality: BlrQ.decode(f.Fltr.BlrQ)
          }
        };
      case "shapeBlur":
        return {
          ...base,
          type: "shape blur",
          filter: {
            radius: parseUnits(f.Fltr["Rds "]),
            customShape: { name: f.Fltr.customShape["Nm  "], id: f.Fltr.customShape.Idnt }
          }
        };
      case "SmrB":
        return {
          ...base,
          type: "smart blur",
          filter: {
            radius: f.Fltr["Rds "],
            threshold: f.Fltr.Thsh,
            quality: SmBQ.decode(f.Fltr.SmBQ),
            mode: SmBM.decode(f.Fltr.SmBM)
          }
        };
      case "surfaceBlur":
        return {
          ...base,
          type: "surface blur",
          filter: {
            radius: parseUnits(f.Fltr["Rds "]),
            threshold: f.Fltr.Thsh
          }
        };
      case "Dspl":
        return {
          ...base,
          type: "displace",
          filter: {
            horizontalScale: f.Fltr.HrzS,
            verticalScale: f.Fltr.VrtS,
            displacementMap: DspM.decode(f.Fltr.DspM),
            undefinedAreas: UndA.decode(f.Fltr.UndA),
            displacementFile: {
              signature: f.Fltr.DspF.sig,
              path: f.Fltr.DspF.path
            }
          }
        };
      case "Pnch":
        return {
          ...base,
          type: "pinch",
          filter: {
            amount: f.Fltr.Amnt
          }
        };
      case "Plr ":
        return {
          ...base,
          type: "polar coordinates",
          filter: {
            conversion: Cnvr.decode(f.Fltr.Cnvr)
          }
        };
      case "Rple":
        return {
          ...base,
          type: "ripple",
          filter: {
            amount: f.Fltr.Amnt,
            size: RplS.decode(f.Fltr.RplS)
          }
        };
      case "Shr ":
        return {
          ...base,
          type: "shear",
          filter: {
            shearPoints: f.Fltr.ShrP.map((p) => ({ x: p.Hrzn, y: p.Vrtc })),
            shearStart: f.Fltr.ShrS,
            shearEnd: f.Fltr.ShrE,
            undefinedAreas: UndA.decode(f.Fltr.UndA)
          }
        };
      case "Sphr":
        return {
          ...base,
          type: "spherize",
          filter: {
            amount: f.Fltr.Amnt,
            mode: SphM.decode(f.Fltr.SphM)
          }
        };
      case "Twrl":
        return {
          ...base,
          type: "twirl",
          filter: {
            angle: f.Fltr.Angl
          }
        };
      case "Wave":
        return {
          ...base,
          type: "wave",
          filter: {
            numberOfGenerators: f.Fltr.NmbG,
            type: Wvtp.decode(f.Fltr.Wvtp),
            wavelength: { min: f.Fltr.WLMn, max: f.Fltr.WLMx },
            amplitude: { min: f.Fltr.AmMn, max: f.Fltr.AmMx },
            scale: { x: f.Fltr.SclH, y: f.Fltr.SclV },
            randomSeed: f.Fltr.RndS,
            undefinedAreas: UndA.decode(f.Fltr.UndA)
          }
        };
      case "ZgZg":
        return {
          ...base,
          type: "zigzag",
          filter: {
            amount: f.Fltr.Amnt,
            ridges: f.Fltr.NmbR,
            style: ZZTy.decode(f.Fltr.ZZTy)
          }
        };
      case "AdNs":
        return {
          ...base,
          type: "add noise",
          filter: {
            amount: parsePercent(f.Fltr.Nose),
            distribution: Dstr.decode(f.Fltr.Dstr),
            monochromatic: f.Fltr.Mnch,
            randomSeed: f.Fltr.FlRs
          }
        };
      case "DstS":
        return {
          ...base,
          type: "dust and scratches",
          filter: {
            radius: f.Fltr["Rds "],
            threshold: f.Fltr.Thsh
          }
        };
      case "Mdn ":
        return {
          ...base,
          type: "median",
          filter: {
            radius: parseUnits(f.Fltr["Rds "])
          }
        };
      case "denoise":
        return {
          ...base,
          type: "reduce noise",
          filter: {
            preset: f.Fltr.preset,
            removeJpegArtifact: f.Fltr.removeJPEGArtifact,
            reduceColorNoise: parsePercent(f.Fltr.ClNs),
            sharpenDetails: parsePercent(f.Fltr.Shrp),
            channelDenoise: f.Fltr.channelDenoise.map((c) => ({
              channels: c.Chnl.map(Chnl.decode),
              amount: c.Amnt,
              ...c.EdgF ? { preserveDetails: c.EdgF } : {}
            }))
          }
        };
      case "ClrH":
        return {
          ...base,
          type: "color halftone",
          filter: {
            radius: f.Fltr["Rds "],
            angle1: f.Fltr.Ang1,
            angle2: f.Fltr.Ang2,
            angle3: f.Fltr.Ang3,
            angle4: f.Fltr.Ang4
          }
        };
      case "Crst":
        return {
          ...base,
          type: "crystallize",
          filter: {
            cellSize: f.Fltr.ClSz,
            randomSeed: f.Fltr.FlRs
          }
        };
      case "Mztn":
        return {
          ...base,
          type: "mezzotint",
          filter: {
            type: MztT.decode(f.Fltr.MztT),
            randomSeed: f.Fltr.FlRs
          }
        };
      case "Msc ":
        return {
          ...base,
          type: "mosaic",
          filter: {
            cellSize: parseUnits(f.Fltr.ClSz)
          }
        };
      case "Pntl":
        return {
          ...base,
          type: "pointillize",
          filter: {
            cellSize: f.Fltr.ClSz,
            randomSeed: f.Fltr.FlRs
          }
        };
      case "Clds":
        return {
          ...base,
          type: "clouds",
          filter: {
            randomSeed: f.Fltr.FlRs
          }
        };
      case "DfrC":
        return {
          ...base,
          type: "difference clouds",
          filter: {
            randomSeed: f.Fltr.FlRs
          }
        };
      case "Fbrs":
        return {
          ...base,
          type: "fibers",
          filter: {
            variance: f.Fltr.Vrnc,
            strength: f.Fltr.Strg,
            randomSeed: f.Fltr.RndS
          }
        };
      case "LnsF":
        return {
          ...base,
          type: "lens flare",
          filter: {
            brightness: f.Fltr.Brgh,
            position: { x: f.Fltr.FlrC.Hrzn, y: f.Fltr.FlrC.Vrtc },
            lensType: Lns.decode(f.Fltr["Lns "])
          }
        };
      case "smartSharpen":
        return {
          ...base,
          type: "smart sharpen",
          filter: {
            amount: parsePercent(f.Fltr.Amnt),
            radius: parseUnits(f.Fltr["Rds "]),
            threshold: f.Fltr.Thsh,
            angle: f.Fltr.Angl,
            moreAccurate: f.Fltr.moreAccurate,
            blur: blurType.decode(f.Fltr.blur),
            preset: f.Fltr.preset,
            shadow: {
              fadeAmount: parsePercent(f.Fltr.sdwM.Amnt),
              tonalWidth: parsePercent(f.Fltr.sdwM.Wdth),
              radius: f.Fltr.sdwM["Rds "]
            },
            highlight: {
              fadeAmount: parsePercent(f.Fltr.hglM.Amnt),
              tonalWidth: parsePercent(f.Fltr.hglM.Wdth),
              radius: f.Fltr.hglM["Rds "]
            }
          }
        };
      case "UnsM":
        return {
          ...base,
          type: "unsharp mask",
          filter: {
            amount: parsePercent(f.Fltr.Amnt),
            radius: parseUnits(f.Fltr["Rds "]),
            threshold: f.Fltr.Thsh
          }
        };
      case "Dfs ":
        return {
          ...base,
          type: "diffuse",
          filter: {
            mode: DfsM.decode(f.Fltr["Md  "]),
            randomSeed: f.Fltr.FlRs
          }
        };
      case "Embs":
        return {
          ...base,
          type: "emboss",
          filter: {
            angle: f.Fltr.Angl,
            height: f.Fltr.Hght,
            amount: f.Fltr.Amnt
          }
        };
      case "Extr":
        return {
          ...base,
          type: "extrude",
          filter: {
            type: ExtT.decode(f.Fltr.ExtT),
            size: f.Fltr.ExtS,
            depth: f.Fltr.ExtD,
            depthMode: ExtR.decode(f.Fltr.ExtR),
            randomSeed: f.Fltr.FlRs,
            solidFrontFaces: f.Fltr.ExtF,
            maskIncompleteBlocks: f.Fltr.ExtM
          }
        };
      case "Tls ":
        return {
          ...base,
          type: "tiles",
          filter: {
            numberOfTiles: f.Fltr.TlNm,
            maximumOffset: f.Fltr.TlOf,
            fillEmptyAreaWith: FlCl.decode(f.Fltr.FlCl),
            randomSeed: f.Fltr.FlRs
          }
        };
      case "TrcC":
        return {
          ...base,
          type: "trace contour",
          filter: {
            level: f.Fltr["Lvl "],
            edge: CntE.decode(f.Fltr["Edg "])
          }
        };
      case "Wnd ":
        return {
          ...base,
          type: "wind",
          filter: {
            method: WndM.decode(f.Fltr.WndM),
            direction: Drct.decode(f.Fltr.Drct)
          }
        };
      case "Dntr":
        return {
          ...base,
          type: "de-interlace",
          filter: {
            eliminate: IntE.decode(f.Fltr.IntE),
            newFieldsBy: IntC.decode(f.Fltr.IntC)
          }
        };
      case "Cstm":
        return {
          ...base,
          type: "custom",
          filter: {
            scale: f.Fltr["Scl "],
            offset: f.Fltr.Ofst,
            matrix: f.Fltr.Mtrx
          }
        };
      case "HghP":
        return {
          ...base,
          type: "high pass",
          filter: {
            radius: parseUnits(f.Fltr["Rds "])
          }
        };
      case "Mxm ":
        return {
          ...base,
          type: "maximum",
          filter: {
            radius: parseUnits(f.Fltr["Rds "])
          }
        };
      case "Mnm ":
        return {
          ...base,
          type: "minimum",
          filter: {
            radius: parseUnits(f.Fltr["Rds "])
          }
        };
      case "Ofst":
        return {
          ...base,
          type: "offset",
          filter: {
            horizontal: f.Fltr.Hrzn,
            vertical: f.Fltr.Vrtc,
            undefinedAreas: FlMd.decode(f.Fltr["Fl  "])
          }
        };
      case "rigidTransform":
        return {
          ...base,
          type: "puppet",
          filter: {
            rigidType: f.Fltr.rigidType,
            bounds: [
              { x: f.Fltr.PuX0, y: f.Fltr.PuY0 },
              { x: f.Fltr.PuX1, y: f.Fltr.PuY1 },
              { x: f.Fltr.PuX2, y: f.Fltr.PuY2 },
              { x: f.Fltr.PuX3, y: f.Fltr.PuY3 }
            ],
            puppetShapeList: (f.Fltr.puppetShapeList || []).map((p) => ({
              rigidType: p.rigidType,
              // VrsM / VrsN - version (always 1.0)
              originalVertexArray: uint8ToPoints(p.originalVertexArray),
              deformedVertexArray: uint8ToPoints(p.deformedVertexArray),
              indexArray: Array.from(uint8ToUint32(p.indexArray)),
              pinOffsets: arrayToPoints(p.pinOffsets),
              posFinalPins: arrayToPoints(p.posFinalPins),
              pinVertexIndices: p.pinVertexIndices,
              selectedPin: p.selectedPin,
              pinPosition: arrayToPoints(p.PinP),
              pinRotation: p.PnRt,
              pinOverlay: p.PnOv,
              pinDepth: p.PnDp,
              meshQuality: p.meshQuality,
              meshExpansion: p.meshExpansion,
              meshRigidity: p.meshRigidity,
              imageResolution: p.imageResolution,
              meshBoundaryPath: {
                pathComponents: p.meshBoundaryPath.pathComponents.map((c) => ({
                  shapeOperation: c.shapeOperation.split(".")[1],
                  paths: c.SbpL.map((t) => ({
                    closed: t.Clsp,
                    points: t["Pts "].map((pt) => ({
                      anchor: hrznVrtcToPoint(pt.Anch),
                      forward: hrznVrtcToPoint(pt["Fwd "]),
                      backward: hrznVrtcToPoint(pt["Bwd "]),
                      smooth: pt.Smoo
                    }))
                  }))
                }))
              }
            }))
          }
        };
      case "PbPl": {
        const parameters = [];
        const Flrt = f.Fltr;
        for (let i2 = 0; i2 < fromAtoZ.length; i2++) {
          if (!Flrt[`PN${fromAtoZ[i2]}a`]) break;
          for (let j = 0; j < fromAtoZ.length; j++) {
            if (!Flrt[`PN${fromAtoZ[i2]}${fromAtoZ[j]}`]) break;
            parameters.push({
              name: Flrt[`PN${fromAtoZ[i2]}${fromAtoZ[j]}`],
              value: Flrt[`PF${fromAtoZ[i2]}${fromAtoZ[j]}`]
            });
          }
        }
        return {
          ...base,
          type: "oil paint plugin",
          filter: {
            name: f.Fltr.KnNm,
            gpu: f.Fltr.GpuY,
            lighting: f.Fltr.LIWy,
            parameters
          }
        };
      }
      // case 2089: return {
      // 	...base,
      // 	type: 'adaptive wide angle',
      // 	params: {
      // 		correction: prjM.decode(f.Fltr.prjM),
      // 		focalLength: f.Fltr.focL,
      // 		cropFactor: f.Fltr.CrpF,
      // 		imageScale: f.Fltr.imgS,
      // 		imageX: f.Fltr.imgX,
      // 		imageY: f.Fltr.imgY,
      // 	},
      // };
      case "HsbP":
        return {
          ...base,
          type: "hsb/hsl",
          filter: {
            inputMode: ClrS.decode(f.Fltr.Inpt),
            rowOrder: ClrS.decode(f.Fltr.Otpt)
          }
        };
      case "oilPaint":
        return {
          ...base,
          type: "oil paint",
          filter: {
            lightingOn: f.Fltr.lightingOn,
            stylization: f.Fltr.stylization,
            cleanliness: f.Fltr.cleanliness,
            brushScale: f.Fltr.brushScale,
            microBrush: f.Fltr.microBrush,
            lightDirection: f.Fltr.LghD,
            specularity: f.Fltr.specularity
          }
        };
      case "LqFy":
        {
          return {
            ...base,
            type: "liquify",
            filter: {
              liquifyMesh: f.Fltr.LqMe
            }
          };
        }
        ;
      case "perspectiveWarpTransform":
        {
          return {
            ...base,
            type: "perspective warp",
            filter: {
              vertices: f.Fltr.vertices.map(hrznVrtcToPoint),
              warpedVertices: f.Fltr.warpedVertices.map(hrznVrtcToPoint),
              quads: f.Fltr.quads.map((q) => q.indices)
            }
          };
        }
        ;
      case "Crvs":
        {
          return {
            ...base,
            type: "curves",
            filter: {
              // Photoshop doesn't write preset kind for filters with explicit values
              ...f.Fltr.presetKind !== void 0 ? { presetKind: presetKindType.decode(f.Fltr.presetKind) } : {},
              ...f.Fltr.Adjs ? {
                adjustments: f.Fltr.Adjs.map((a) => {
                  const channels2 = a.Chnl.map(Chnl.decode);
                  if (a["Crv "]) {
                    return {
                      channels: channels2,
                      curve: a["Crv "].map((c) => {
                        const point = { x: c.Hrzn, y: c.Vrtc };
                        if (c.Cnty) point.curved = true;
                        return point;
                      })
                    };
                  } else if (a.Mpng) {
                    return { channels: channels2, values: a.Mpng };
                  } else {
                    throw new Error(`Unknown curve adjustment`);
                  }
                })
              } : {}
            }
          };
        }
        ;
      case "Lvls":
        {
          const adjustments = f.Fltr.Adjs;
          const isKnown = (obj, keys) => Object.keys(obj).every((k) => keys.indexOf(k) !== -1);
          if (!isKnown(f.Fltr, levelsFilterKeys) || adjustments && !adjustments.every((a) => isKnown(a, levelsFilterAdjustmentKeys))) {
            if (reader.throwForMissingFeatures) throw new Error("Unknown levels filter settings");
            reader.logMissingFeatures && reader.log(`Skipped levels smart filter with unknown settings`);
            return void 0;
          }
          return {
            ...base,
            type: "levels",
            filter: {
              ...f.Fltr.presetKind !== void 0 ? { presetKind: presetKindType.decode(f.Fltr.presetKind) } : {},
              ...adjustments ? {
                adjustments: adjustments.map((a) => {
                  const result = { channels: a.Chnl.map(Chnl.decode) };
                  if (a.Inpt) {
                    result.shadowInput = a.Inpt[0];
                    result.highlightInput = a.Inpt[1];
                  }
                  if (a.Otpt) {
                    result.shadowOutput = a.Otpt[0];
                    result.highlightOutput = a.Otpt[1];
                  }
                  if (a["Gmm "] !== void 0) result.midtoneInput = a["Gmm "];
                  return result;
                })
              } : {}
            }
          };
        }
        ;
      case "BrgC":
        {
          return {
            ...base,
            type: "brightness/contrast",
            filter: {
              brightness: f.Fltr.Brgh,
              contrast: f.Fltr.Cntr,
              useLegacy: !!f.Fltr.useLegacy
            }
          };
        }
        ;
      default:
        if (reader.throwForMissingFeatures) {
          throw new Error(`Unknown filter classId: ${f.Fltr._classID}`);
        }
        reader.logMissingFeatures && reader.log(`Unhandled smart filter: ${f.Fltr._classID} (${f["Nm  "]})`);
        return void 0;
    }
  } else {
    switch (f.filterID) {
      case 1098281575:
        return { ...base, type: "average" };
      case 1114403360:
        return { ...base, type: "blur" };
      case 1114403405:
        return { ...base, type: "blur more" };
      case 1148416099:
        return { ...base, type: "despeckle" };
      case 1180922912:
        return { ...base, type: "facet" };
      case 1181902701:
        return { ...base, type: "fragment" };
      case 1399353968:
        return { ...base, type: "sharpen" };
      case 1399353925:
        return { ...base, type: "sharpen edges" };
      case 1399353933:
        return { ...base, type: "sharpen more" };
      case 1181639749:
        return { ...base, type: "find edges" };
      case 1399616122:
        return { ...base, type: "solarize" };
      case 1314149187:
        return { ...base, type: "ntsc colors" };
      case 1231976050:
        return { ...base, type: "invert" };
      default:
        if (reader.throwForMissingFeatures) {
          throw new Error(`Unknown filterID: ${f.filterID}`);
        }
        reader.logMissingFeatures && reader.log(`Unhandled smart filter: ${f.filterID} (${f["Nm  "]})`);
        return void 0;
    }
  }
}
function parseFilterFX(desc, reader) {
  return {
    enabled: desc.enab,
    validAtPosition: desc.validAtPosition,
    maskEnabled: desc.filterMaskEnable,
    maskLinked: desc.filterMaskLinked,
    maskExtendWithWhite: desc.filterMaskExtendWithWhite,
    list: desc.filterFXList.map((x2) => parseFilterFXItem(x2, reader)).filter((x2) => !!x2)
  };
}
function uvRadius(t) {
  return unitsValue(t.radius, "radius");
}
function serializeFilterFXItem(f) {
  const base = {
    _name: "",
    _classID: "filterFX",
    "Nm  ": f.name,
    blendOptions: {
      _name: "",
      _classID: "blendOptions",
      Opct: unitsPercentF(f.opacity),
      "Md  ": BlnM.encode(f.blendMode)
    },
    enab: f.enabled,
    hasoptions: f.hasOptions,
    FrgC: serializeColor(f.foregroundColor),
    BckC: serializeColor(f.backgroundColor)
  };
  switch (f.type) {
    case "average":
      return { ...base, filterID: 1098281575 };
    case "blur":
      return { ...base, filterID: 1114403360 };
    case "blur more":
      return { ...base, filterID: 1114403405 };
    case "box blur":
      return {
        ...base,
        Fltr: {
          _name: "Box Blur",
          _classID: "boxblur",
          "Rds ": uvRadius(f.filter)
        },
        filterID: 697
      };
    case "gaussian blur":
      return {
        ...base,
        Fltr: {
          // _name: '高斯模糊', // Testing
          _name: "Gaussian Blur",
          _classID: "GsnB",
          "Rds ": uvRadius(f.filter)
        },
        filterID: 1198747202
      };
    case "motion blur":
      return {
        ...base,
        Fltr: {
          _name: "Motion Blur",
          _classID: "MtnB",
          Angl: f.filter.angle,
          Dstn: unitsValue(f.filter.distance, "distance")
        },
        filterID: 1299476034
      };
    case "radial blur":
      return {
        ...base,
        Fltr: {
          _name: "Radial Blur",
          _classID: "RdlB",
          Amnt: f.filter.amount,
          BlrM: BlrM.encode(f.filter.method),
          BlrQ: BlrQ.encode(f.filter.quality)
        },
        filterID: 1382313026
      };
    case "shape blur":
      return {
        ...base,
        Fltr: {
          _name: "Shape Blur",
          _classID: "shapeBlur",
          "Rds ": uvRadius(f.filter),
          customShape: {
            _name: "",
            _classID: "customShape",
            "Nm  ": f.filter.customShape.name,
            Idnt: f.filter.customShape.id
          }
        },
        filterID: 702
      };
    case "smart blur":
      return {
        ...base,
        Fltr: {
          _name: "Smart Blur",
          _classID: "SmrB",
          "Rds ": f.filter.radius,
          Thsh: f.filter.threshold,
          SmBQ: SmBQ.encode(f.filter.quality),
          SmBM: SmBM.encode(f.filter.mode)
        },
        filterID: 1399681602
      };
    case "surface blur":
      return {
        ...base,
        Fltr: {
          _name: "Surface Blur",
          _classID: "surfaceBlur",
          "Rds ": uvRadius(f.filter),
          Thsh: f.filter.threshold
        },
        filterID: 701
      };
    case "displace":
      return {
        ...base,
        Fltr: {
          _name: "Displace",
          _classID: "Dspl",
          HrzS: f.filter.horizontalScale,
          VrtS: f.filter.verticalScale,
          DspM: DspM.encode(f.filter.displacementMap),
          UndA: UndA.encode(f.filter.undefinedAreas),
          DspF: {
            sig: f.filter.displacementFile.signature,
            path: f.filter.displacementFile.path
          }
        },
        filterID: 1148416108
      };
    case "pinch":
      return {
        ...base,
        Fltr: {
          _name: "Pinch",
          _classID: "Pnch",
          Amnt: f.filter.amount
        },
        filterID: 1349411688
      };
    case "polar coordinates":
      return {
        ...base,
        Fltr: {
          _name: "Polar Coordinates",
          _classID: "Plr ",
          Cnvr: Cnvr.encode(f.filter.conversion)
        },
        filterID: 1349284384
      };
    case "ripple":
      return {
        ...base,
        Fltr: {
          _name: "Ripple",
          _classID: "Rple",
          Amnt: f.filter.amount,
          RplS: RplS.encode(f.filter.size)
        },
        filterID: 1383099493
      };
    case "shear":
      return {
        ...base,
        Fltr: {
          _name: "Shear",
          _classID: "Shr ",
          ShrP: f.filter.shearPoints.map((p) => ({ _name: "", _classID: "Pnt ", Hrzn: p.x, Vrtc: p.y })),
          UndA: UndA.encode(f.filter.undefinedAreas),
          ShrS: f.filter.shearStart,
          ShrE: f.filter.shearEnd
        },
        filterID: 1399353888
      };
    case "spherize":
      return {
        ...base,
        Fltr: {
          _name: "Spherize",
          _classID: "Sphr",
          Amnt: f.filter.amount,
          SphM: SphM.encode(f.filter.mode)
        },
        filterID: 1399875698
      };
    case "twirl":
      return {
        ...base,
        Fltr: {
          _name: "Twirl",
          _classID: "Twrl",
          Angl: f.filter.angle
        },
        filterID: 1417114220
      };
    case "wave":
      return {
        ...base,
        Fltr: {
          _name: "Wave",
          _classID: "Wave",
          Wvtp: Wvtp.encode(f.filter.type),
          NmbG: f.filter.numberOfGenerators,
          WLMn: f.filter.wavelength.min,
          WLMx: f.filter.wavelength.max,
          AmMn: f.filter.amplitude.min,
          AmMx: f.filter.amplitude.max,
          SclH: f.filter.scale.x,
          SclV: f.filter.scale.y,
          UndA: UndA.encode(f.filter.undefinedAreas),
          RndS: f.filter.randomSeed
        },
        filterID: 1466005093
      };
    case "zigzag":
      return {
        ...base,
        Fltr: {
          _name: "ZigZag",
          _classID: "ZgZg",
          Amnt: f.filter.amount,
          NmbR: f.filter.ridges,
          ZZTy: ZZTy.encode(f.filter.style)
        },
        filterID: 1516722791
      };
    case "add noise":
      return {
        ...base,
        Fltr: {
          _name: "Add Noise",
          _classID: "AdNs",
          Dstr: Dstr.encode(f.filter.distribution),
          Nose: unitsPercentF(f.filter.amount),
          Mnch: f.filter.monochromatic,
          FlRs: f.filter.randomSeed
        },
        filterID: 1097092723
      };
    case "despeckle":
      return { ...base, filterID: 1148416099 };
    case "dust and scratches":
      return {
        ...base,
        Fltr: {
          _name: "Dust & Scratches",
          _classID: "DstS",
          "Rds ": f.filter.radius,
          Thsh: f.filter.threshold
        },
        filterID: 1148417107
      };
    case "median":
      return {
        ...base,
        Fltr: {
          _name: "Median",
          _classID: "Mdn ",
          "Rds ": uvRadius(f.filter)
        },
        filterID: 1298427424
      };
    case "reduce noise":
      return {
        ...base,
        Fltr: {
          _name: "Reduce Noise",
          _classID: "denoise",
          ClNs: unitsPercentF(f.filter.reduceColorNoise),
          Shrp: unitsPercentF(f.filter.sharpenDetails),
          removeJPEGArtifact: f.filter.removeJpegArtifact,
          channelDenoise: f.filter.channelDenoise.map((c) => ({
            _name: "",
            _classID: "channelDenoiseParams",
            Chnl: c.channels.map((i2) => Chnl.encode(i2)),
            Amnt: c.amount,
            ...c.preserveDetails ? { EdgF: c.preserveDetails } : {}
          })),
          preset: f.filter.preset
        },
        filterID: 633
      };
    case "color halftone":
      return {
        ...base,
        Fltr: {
          _name: "Color Halftone",
          _classID: "ClrH",
          "Rds ": f.filter.radius,
          Ang1: f.filter.angle1,
          Ang2: f.filter.angle2,
          Ang3: f.filter.angle3,
          Ang4: f.filter.angle4
        },
        filterID: 1131180616
      };
    case "crystallize":
      return {
        ...base,
        Fltr: {
          _name: "Crystallize",
          _classID: "Crst",
          ClSz: f.filter.cellSize,
          FlRs: f.filter.randomSeed
        },
        filterID: 1131574132
      };
    case "facet":
      return { ...base, filterID: 1180922912 };
    case "fragment":
      return { ...base, filterID: 1181902701 };
    case "mezzotint":
      return {
        ...base,
        Fltr: {
          _name: "Mezzotint",
          _classID: "Mztn",
          MztT: MztT.encode(f.filter.type),
          FlRs: f.filter.randomSeed
        },
        filterID: 1299870830
      };
    case "mosaic":
      return {
        ...base,
        Fltr: {
          _name: "Mosaic",
          _classID: "Msc ",
          ClSz: unitsValue(f.filter.cellSize, "cellSize")
        },
        filterID: 1299407648
      };
    case "pointillize":
      return {
        ...base,
        Fltr: {
          _name: "Pointillize",
          _classID: "Pntl",
          ClSz: f.filter.cellSize,
          FlRs: f.filter.randomSeed
        },
        filterID: 1349416044
      };
    case "clouds":
      return {
        ...base,
        Fltr: {
          _name: "Clouds",
          _classID: "Clds",
          FlRs: f.filter.randomSeed
        },
        filterID: 1131177075
      };
    case "difference clouds":
      return {
        ...base,
        Fltr: {
          _name: "Difference Clouds",
          _classID: "DfrC",
          FlRs: f.filter.randomSeed
        },
        filterID: 1147564611
      };
    case "fibers":
      return {
        ...base,
        Fltr: {
          _name: "Fibers",
          _classID: "Fbrs",
          Vrnc: f.filter.variance,
          Strg: f.filter.strength,
          RndS: f.filter.randomSeed
        },
        filterID: 1180856947
      };
    case "lens flare":
      return {
        ...base,
        Fltr: {
          _name: "Lens Flare",
          _classID: "LnsF",
          Brgh: f.filter.brightness,
          FlrC: {
            _name: "",
            _classID: "Pnt ",
            Hrzn: f.filter.position.x,
            Vrtc: f.filter.position.y
          },
          "Lns ": Lns.encode(f.filter.lensType)
        },
        filterID: 1282306886
      };
    case "sharpen":
      return { ...base, filterID: 1399353968 };
    case "sharpen edges":
      return { ...base, filterID: 1399353925 };
    case "sharpen more":
      return { ...base, filterID: 1399353933 };
    case "smart sharpen":
      return {
        ...base,
        Fltr: {
          _name: "Smart Sharpen",
          _classID: "smartSharpen",
          Amnt: unitsPercentF(f.filter.amount),
          "Rds ": uvRadius(f.filter),
          Thsh: f.filter.threshold,
          Angl: f.filter.angle,
          moreAccurate: f.filter.moreAccurate,
          blur: blurType.encode(f.filter.blur),
          preset: f.filter.preset,
          sdwM: {
            _name: "Parameters",
            _classID: "adaptCorrectTones",
            Amnt: unitsPercentF(f.filter.shadow.fadeAmount),
            Wdth: unitsPercentF(f.filter.shadow.tonalWidth),
            "Rds ": f.filter.shadow.radius
          },
          hglM: {
            _name: "Parameters",
            _classID: "adaptCorrectTones",
            Amnt: unitsPercentF(f.filter.highlight.fadeAmount),
            Wdth: unitsPercentF(f.filter.highlight.tonalWidth),
            "Rds ": f.filter.highlight.radius
          }
        },
        filterID: 698
      };
    case "unsharp mask":
      return {
        ...base,
        Fltr: {
          _name: "Unsharp Mask",
          _classID: "UnsM",
          Amnt: unitsPercentF(f.filter.amount),
          "Rds ": uvRadius(f.filter),
          Thsh: f.filter.threshold
        },
        filterID: 1433301837
      };
    case "diffuse":
      return {
        ...base,
        Fltr: {
          _name: "Diffuse",
          _classID: "Dfs ",
          "Md  ": DfsM.encode(f.filter.mode),
          FlRs: f.filter.randomSeed
        },
        filterID: 1147564832
      };
    case "emboss":
      return {
        ...base,
        Fltr: {
          _name: "Emboss",
          _classID: "Embs",
          Angl: f.filter.angle,
          Hght: f.filter.height,
          Amnt: f.filter.amount
        },
        filterID: 1164796531
      };
    case "extrude":
      return {
        ...base,
        Fltr: {
          _name: "Extrude",
          _classID: "Extr",
          ExtS: f.filter.size,
          ExtD: f.filter.depth,
          ExtF: f.filter.solidFrontFaces,
          ExtM: f.filter.maskIncompleteBlocks,
          ExtT: ExtT.encode(f.filter.type),
          ExtR: ExtR.encode(f.filter.depthMode),
          FlRs: f.filter.randomSeed
        },
        filterID: 1165522034
      };
    case "find edges":
      return { ...base, filterID: 1181639749 };
    case "solarize":
      return { ...base, filterID: 1399616122 };
    case "tiles":
      return {
        ...base,
        Fltr: {
          _name: "Tiles",
          _classID: "Tls ",
          TlNm: f.filter.numberOfTiles,
          TlOf: f.filter.maximumOffset,
          FlCl: FlCl.encode(f.filter.fillEmptyAreaWith),
          FlRs: f.filter.randomSeed
        },
        filterID: 1416393504
      };
    case "trace contour":
      return {
        ...base,
        Fltr: {
          _name: "Trace Contour",
          _classID: "TrcC",
          "Lvl ": f.filter.level,
          "Edg ": CntE.encode(f.filter.edge)
        },
        filterID: 1416782659
      };
    case "wind":
      return {
        ...base,
        Fltr: {
          _name: "Wind",
          _classID: "Wnd ",
          WndM: WndM.encode(f.filter.method),
          Drct: Drct.encode(f.filter.direction)
        },
        filterID: 1466852384
      };
    case "de-interlace":
      return {
        ...base,
        Fltr: {
          _name: "De-Interlace",
          _classID: "Dntr",
          IntE: IntE.encode(f.filter.eliminate),
          IntC: IntC.encode(f.filter.newFieldsBy)
        },
        filterID: 1148089458
      };
    case "ntsc colors":
      return { ...base, filterID: 1314149187 };
    case "invert":
      return { ...base, filterID: 1231976050 };
    case "custom":
      return {
        ...base,
        Fltr: {
          _name: "Custom",
          _classID: "Cstm",
          "Scl ": f.filter.scale,
          Ofst: f.filter.offset,
          Mtrx: f.filter.matrix
        },
        filterID: 1131639917
      };
    case "high pass":
      return {
        ...base,
        Fltr: {
          _name: "High Pass",
          _classID: "HghP",
          "Rds ": uvRadius(f.filter)
        },
        filterID: 1214736464
      };
    case "maximum":
      return {
        ...base,
        Fltr: {
          _name: "Maximum",
          _classID: "Mxm ",
          "Rds ": uvRadius(f.filter)
        },
        filterID: 1299737888
      };
    case "minimum":
      return {
        ...base,
        Fltr: {
          _name: "Minimum",
          _classID: "Mnm ",
          "Rds ": uvRadius(f.filter)
        },
        filterID: 1299082528
      };
    case "offset":
      return {
        ...base,
        Fltr: {
          _name: "Offset",
          _classID: "Ofst",
          Hrzn: f.filter.horizontal,
          Vrtc: f.filter.vertical,
          "Fl  ": FlMd.encode(f.filter.undefinedAreas)
        },
        filterID: 1332114292
      };
    case "puppet":
      return {
        ...base,
        Fltr: {
          _name: "Rigid Transform",
          _classID: "rigidTransform",
          "null": ["Ordn.Trgt"],
          // target layer reference
          rigidType: f.filter.rigidType,
          puppetShapeList: (f.filter.puppetShapeList || []).map((p) => ({
            _name: "",
            _classID: "puppetShape",
            rigidType: p.rigidType,
            VrsM: 1,
            // version major
            VrsN: 0,
            // version minor
            originalVertexArray: toUint8(new Float32Array(pointsToArray(p.originalVertexArray))),
            deformedVertexArray: toUint8(new Float32Array(pointsToArray(p.deformedVertexArray))),
            indexArray: toUint8(new Uint32Array(p.indexArray)),
            pinOffsets: pointsToArray(p.pinOffsets),
            posFinalPins: pointsToArray(p.posFinalPins),
            pinVertexIndices: p.pinVertexIndices,
            PinP: pointsToArray(p.pinPosition),
            PnRt: p.pinRotation,
            PnOv: p.pinOverlay,
            PnDp: p.pinDepth,
            meshQuality: p.meshQuality,
            meshExpansion: p.meshExpansion,
            meshRigidity: p.meshRigidity,
            imageResolution: p.imageResolution,
            meshBoundaryPath: {
              _name: "",
              _classID: "pathClass",
              pathComponents: p.meshBoundaryPath.pathComponents.map((c) => ({
                _name: "",
                _classID: "PaCm",
                shapeOperation: `shapeOperation.${c.shapeOperation}`,
                SbpL: c.paths.map((path) => ({
                  _name: "",
                  _classID: "Sbpl",
                  Clsp: path.closed,
                  "Pts ": path.points.map((pt) => ({
                    _name: "",
                    _classID: "Pthp",
                    Anch: pointToHrznVrtc(pt.anchor),
                    "Fwd ": pointToHrznVrtc(pt.forward),
                    "Bwd ": pointToHrznVrtc(pt.backward),
                    Smoo: pt.smooth
                  }))
                }))
              }))
            },
            selectedPin: p.selectedPin
          })),
          PuX0: f.filter.bounds[0].x,
          PuX1: f.filter.bounds[1].x,
          PuX2: f.filter.bounds[2].x,
          PuX3: f.filter.bounds[3].x,
          PuY0: f.filter.bounds[0].y,
          PuY1: f.filter.bounds[1].y,
          PuY2: f.filter.bounds[2].y,
          PuY3: f.filter.bounds[3].y
        },
        filterID: 991
      };
    case "oil paint plugin": {
      const params = {};
      for (let i2 = 0; i2 < f.filter.parameters.length; i2++) {
        const { name, value } = f.filter.parameters[i2];
        const suffix = `${fromAtoZ[Math.floor(i2 / fromAtoZ.length)]}${fromAtoZ[i2 % fromAtoZ.length]}`;
        params[`PN${suffix}`] = name;
        params[`PT${suffix}`] = 0;
        params[`PF${suffix}`] = value;
      }
      return {
        ...base,
        Fltr: {
          _name: "Oil Paint Plugin",
          _classID: "PbPl",
          KnNm: f.filter.name,
          GpuY: f.filter.gpu,
          LIWy: f.filter.lighting,
          FPth: "1",
          ...params
        },
        filterID: 1348620396
      };
    }
    case "oil paint":
      return {
        ...base,
        Fltr: {
          _name: "Oil Paint",
          _classID: "oilPaint",
          lightingOn: f.filter.lightingOn,
          stylization: f.filter.stylization,
          cleanliness: f.filter.cleanliness,
          brushScale: f.filter.brushScale,
          microBrush: f.filter.microBrush,
          LghD: f.filter.lightDirection,
          specularity: f.filter.specularity
        },
        filterID: 1122
      };
    case "liquify":
      return {
        ...base,
        Fltr: {
          _name: "Liquify",
          _classID: "LqFy",
          LqMe: f.filter.liquifyMesh
        },
        filterID: 1282492025
      };
    case "perspective warp":
      return {
        ...base,
        Fltr: {
          _name: "Perspective Warp",
          _classID: "perspectiveWarpTransform",
          vertices: f.filter.vertices.map(pointToHrznVrtc),
          warpedVertices: f.filter.warpedVertices.map(pointToHrznVrtc),
          quads: f.filter.quads.map((indices) => ({ _name: "", _classID: "quadIndices", indices }))
        },
        filterID: 442
      };
    case "curves":
      return {
        ...base,
        Fltr: {
          _name: "Curves",
          _classID: "Crvs",
          ...f.filter.presetKind !== void 0 ? { presetKind: presetKindType.encode(f.filter.presetKind) } : {},
          ...f.filter.adjustments ? {
            Adjs: f.filter.adjustments.map((a) => "curve" in a ? {
              _name: "",
              _classID: "CrvA",
              Chnl: a.channels.map(Chnl.encode),
              "Crv ": a.curve.map((c) => ({
                _name: "",
                _classID: "Pnt ",
                Hrzn: c.x,
                Vrtc: c.y,
                ...c.curved ? { Cnty: true } : {}
              }))
            } : {
              _name: "",
              _classID: "CrvA",
              Chnl: a.channels.map(Chnl.encode),
              Mpng: a.values
            })
          } : {}
        },
        filterID: 1131574899
      };
    case "levels":
      return {
        ...base,
        Fltr: {
          _name: "Levels",
          _classID: "Lvls",
          ...f.filter.presetKind !== void 0 ? { presetKind: presetKindType.encode(f.filter.presetKind) } : {},
          ...f.filter.adjustments ? {
            Adjs: f.filter.adjustments.map((a) => {
              const adjustment = { _name: "", _classID: "LvlA", Chnl: a.channels.map(Chnl.encode) };
              if (a.shadowInput !== void 0 || a.highlightInput !== void 0) {
                adjustment.Inpt = [Math.round(a.shadowInput ?? 0), Math.round(a.highlightInput ?? 255)];
              }
              if (a.shadowOutput !== void 0 || a.highlightOutput !== void 0) {
                adjustment.Otpt = [Math.round(a.shadowOutput ?? 0), Math.round(a.highlightOutput ?? 255)];
              }
              if (a.midtoneInput !== void 0) adjustment["Gmm "] = a.midtoneInput;
              return adjustment;
            })
          } : {}
        },
        filterID: 1282829427
      };
    case "camera raw":
      return {
        ...base,
        Fltr: serializeCameraRawSettings(f.filter),
        filterID: cameraRawFilterID
      };
    case "brightness/contrast":
      return {
        ...base,
        Fltr: {
          _name: "Brightness/Contrast",
          _classID: "BrgC",
          Brgh: f.filter.brightness,
          Cntr: f.filter.contrast,
          useLegacy: !!f.filter.useLegacy
        },
        filterID: 1114793795
      };
    case "hsb/hsl":
      return {
        ...base,
        Fltr: {
          _name: "HSB/HSL",
          _classID: "HsbP",
          Inpt: ClrS.encode(f.filter.inputMode),
          Otpt: ClrS.encode(f.filter.rowOrder)
        },
        filterID: 1215521360
      };
    default: {
      const smartFilter = serializeSmartFilter(f);
      if (!smartFilter) throw new Error(`Unknown filter type: ${f.type}`);
      return { ...base, ...smartFilter };
    }
  }
}
function getWarpFromPlacedLayer(placed) {
  if (placed.warp) return placed.warp;
  if (!placed.width || !placed.height) throw new Error("You must provide width and height of the linked image in placedLayer");
  const w = placed.width;
  const h = placed.height;
  const x0 = 0, x1 = w / 3, x2 = w * 2 / 3, x3 = w;
  const y0 = 0, y1 = h / 3, y2 = h * 2 / 3, y3 = h;
  return {
    style: "custom",
    value: 0,
    perspective: 0,
    perspectiveOther: 0,
    rotate: "horizontal",
    bounds: {
      top: { value: 0, units: "Pixels" },
      left: { value: 0, units: "Pixels" },
      bottom: { value: h, units: "Pixels" },
      right: { value: w, units: "Pixels" }
    },
    uOrder: 4,
    vOrder: 4,
    customEnvelopeWarp: {
      meshPoints: [
        { x: x0, y: y0 },
        { x: x1, y: y0 },
        { x: x2, y: y0 },
        { x: x3, y: y0 },
        { x: x0, y: y1 },
        { x: x1, y: y1 },
        { x: x2, y: y1 },
        { x: x3, y: y1 },
        { x: x0, y: y2 },
        { x: x1, y: y2 },
        { x: x2, y: y2 },
        { x: x3, y: y2 },
        { x: x0, y: y3 },
        { x: x1, y: y3 },
        { x: x2, y: y3 },
        { x: x3, y: y3 }
      ]
    }
  };
}
addHandler2(
  "SoLd",
  (target) => !!target.placedLayer && !target.placedLayer.external,
  // linked smart objects are stored in SoLE
  (reader, target, left) => {
    if (readSignature(reader) !== "soLD") throw new Error(`Invalid SoLd type`);
    const version = readInt32(reader);
    if (version !== 4 && version !== 5) throw new Error(`Invalid SoLd version`);
    const desc = readVersionAndDescriptor(reader, true);
    target.placedLayer = {
      id: desc.Idnt,
      placed: desc.placed,
      type: arrayItem(placedLayerTypes, desc.Type),
      pageNumber: desc.PgNm,
      totalPages: desc.totalPages,
      frameStep: frac(desc.frameStep),
      duration: frac(desc.duration),
      frameCount: desc.frameCount,
      transform: desc.Trnf,
      width: desc["Sz  "].Wdth,
      height: desc["Sz  "].Hght,
      resolution: parseUnits(desc.Rslt),
      warp: parseWarp(desc.quiltWarp || desc.warp)
    };
    if (desc.nonAffineTransform && desc.nonAffineTransform.some((x2, i2) => x2 !== desc.Trnf[i2])) {
      target.placedLayer.nonAffineTransform = desc.nonAffineTransform;
    }
    if (desc.Crop) target.placedLayer.crop = desc.Crop;
    if (desc.comp) target.placedLayer.comp = desc.comp;
    if (desc.compInfo) {
      target.placedLayer.compInfo = {
        compID: desc.compInfo.compID,
        originalCompID: desc.compInfo.originalCompID
      };
    }
    if (desc.filterFX) target.placedLayer.filter = parseFilterFX(desc.filterFX, reader);
    if (desc.Impr) target.placedLayer.imported = true;
    skipBytes(reader, left());
  },
  (writer, target) => {
    writeSignature(writer, "soLD");
    writeInt32(writer, 4);
    const placed = target.placedLayer;
    if (!placed.id || typeof placed.id !== "string" || !/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(placed.id)) {
      throw new Error("Placed layer ID must be in a GUID format (example: 20953ddb-9391-11ec-b4f1-c15674f50bc4)");
    }
    const placedType = placedLayerTypes.indexOf(placed.type);
    if (placedType === -1) throw new Error("Invalid placedLayer type");
    const warp = getWarpFromPlacedLayer(placed);
    const bounds = warp.bounds;
    const width = placed.width || (bounds ? bounds.right.value - bounds.left.value : 0);
    const height = placed.height || (bounds ? bounds.bottom.value - bounds.top.value : 0);
    const desc = {
      Idnt: placed.id,
      placed: placed.placed ?? placed.id,
      PgNm: placed.pageNumber || 1,
      totalPages: placed.totalPages || 1,
      ...placed.crop ? { Crop: placed.crop } : {},
      frameStep: placed.frameStep || { numerator: 0, denominator: 600 },
      duration: placed.duration || { numerator: 0, denominator: 600 },
      frameCount: placed.frameCount || 0,
      Annt: 16,
      Type: placedType,
      Trnf: placed.transform,
      nonAffineTransform: placed.nonAffineTransform ?? placed.transform,
      // quiltWarp: {} as any,
      warp: encodeWarp(warp, 4),
      "Sz  ": {
        _name: "",
        _classID: "Pnt ",
        Wdth: width,
        Hght: height
      },
      Rslt: placed.resolution ? unitsValue(placed.resolution, "resolution") : { units: "Density", value: 72 }
    };
    if (placed.filter) {
      desc.filterFX = {
        _name: "",
        _classID: "filterFXStyle",
        enab: placed.filter.enabled,
        validAtPosition: placed.filter.validAtPosition,
        filterMaskEnable: placed.filter.maskEnabled,
        filterMaskLinked: placed.filter.maskLinked,
        filterMaskExtendWithWhite: placed.filter.maskExtendWithWhite,
        filterFXList: placed.filter.list.map((f) => serializeFilterFXItem(f))
      };
    }
    if (placed.warp && isQuiltWarp(placed.warp)) {
      const quiltWarp = encodeWarp(placed.warp, 4);
      desc.quiltWarp = quiltWarp;
      desc.warp = {
        warpStyle: "warpStyle.warpNone",
        warpValue: quiltWarp.warpValue,
        warpPerspective: quiltWarp.warpPerspective,
        warpPerspectiveOther: quiltWarp.warpPerspectiveOther,
        warpRotate: quiltWarp.warpRotate,
        bounds: quiltWarp.bounds,
        uOrder: quiltWarp.uOrder,
        vOrder: quiltWarp.vOrder
      };
    } else {
      delete desc.quiltWarp;
    }
    if (placed.comp) desc.comp = placed.comp;
    if (placed.compInfo) desc.compInfo = placed.compInfo;
    if (placed.imported) desc.Impr = {};
    writeVersionAndDescriptor(writer, "", "null", desc, desc.quiltWarp ? "quiltWarp" : "warp");
  }
);
var soLdHandler = infoHandlersMap["SoLd"];
addHandler2(
  "SoLE",
  // linked smart object (Photoshop doesn't write PlLd for these)
  (target) => !!target.placedLayer?.external,
  (reader, target, left, psd, imageResources) => {
    soLdHandler.read(reader, target, left, psd, imageResources);
    target.placedLayer.external = true;
  },
  soLdHandler.write
);
addHandler2(
  "fxrp",
  hasKey("referencePoint"),
  (reader, target) => {
    target.referencePoint = {
      x: readFloat64(reader),
      y: readFloat64(reader)
    };
  },
  (writer, target) => {
    writeFloat64(writer, target.referencePoint.x ?? 0);
    writeFloat64(writer, target.referencePoint.y ?? 0);
  }
);
function createGlobalLayerInfoHandler(key, bitsPerChannel) {
  addHandler2(
    key,
    () => false,
    (reader, _target, left, psd, imageResources) => {
      if (!reader.layersInGlobalInfo && (psd.bitsPerChannel === bitsPerChannel || !psd.children?.length)) {
        const sectionLayers = psd.children;
        psd.children = [];
        try {
          readLayerInfo(reader, psd, imageResources);
        } catch (e) {
          psd.children = sectionLayers;
          throw e;
        }
        reader.layersInGlobalInfo = true;
      }
      skipBytes(reader, left());
    },
    () => {
    }
  );
}
createGlobalLayerInfoHandler("Lr16", 16);
createGlobalLayerInfoHandler("Lr32", 32);
createGlobalLayerInfoHandler("Layr", void 0);
for (const key of ["Mtrn", "Mt16", "Mt32"]) {
  addHandler2(
    key,
    () => false,
    (reader, _target, left) => {
      reader.globalAlpha = true;
      skipBytes(reader, left());
    },
    () => {
    }
  );
}
addHandler2(
  "LMsk",
  hasKey("userMask"),
  (reader, target) => {
    target.userMask = {
      colorSpace: readColor(reader),
      opacity: readUint16(reader) / 100
    };
    const flag = readUint8(reader);
    if (flag !== 128) throw new Error("Invalid flag value");
    skipBytes(reader, 1);
  },
  (writer, target) => {
    const userMask = target.userMask;
    writeColor(writer, userMask.colorSpace);
    writeUint16(writer, Math.round(clamp(userMask.opacity, 0, 1) * 100));
    writeUint8(writer, 128);
    writeZeros(writer, 1);
  }
);
addHandler2(
  "Patt",
  // 'Pat2' and 'Pat3' (16 and 32 bit documents) are aliases, patterns are always written as 8 bit
  (target) => !!(target.patterns && target.patterns.length > 0),
  (reader, target, left) => {
    while (left() >= 4) {
      const pattern = readPatternSafe(reader);
      if (!pattern) continue;
      if (target.patterns === void 0) target.patterns = [];
      target.patterns.push(pattern);
    }
  },
  (writer, target, _, _options) => {
    const patterns = target.patterns || [];
    for (const pattern of patterns) {
      writePattern(writer, pattern);
    }
  }
);
addHandlerAlias("Pat2", "Patt");
addHandlerAlias("Pat3", "Patt");
if (MOCK_HANDLERS) {
  addHandler2(
    "CAI ",
    // Content Authenticity Initiative / C2PA provenance metadata
    (target) => target._CAI_ !== void 0,
    (reader, target, left) => {
      target._CAI_ = readBytes(reader, left());
    },
    (writer, target) => {
      writeBytes(writer, target._CAI_);
    }
  );
}
if (MOCK_HANDLERS) {
  addHandler2(
    "OCIO",
    // Document color management info
    (target) => target._OCIO !== void 0,
    (reader, target, left) => {
      target._OCIO = readBytes(reader, left());
    },
    (writer, target) => {
      writeBytes(writer, target._OCIO);
    }
  );
}
if (MOCK_HANDLERS) {
  addHandler2(
    "GenI",
    // Generative Fill / generative AI (Firefly) features
    (target) => target._GenI !== void 0,
    (reader, target, left) => {
      target._GenI = readBytes(reader, left());
    },
    (writer, target) => {
      writeBytes(writer, target._GenI);
    }
  );
}
function readRect(reader) {
  const top = readInt32(reader);
  const left = readInt32(reader);
  const bottom = readInt32(reader);
  const right = readInt32(reader);
  return { top, left, bottom, right };
}
function writeRect(writer, rect) {
  writeInt32(writer, rect.top);
  writeInt32(writer, rect.left);
  writeInt32(writer, rect.bottom);
  writeInt32(writer, rect.right);
}
addHandler2(
  "Anno",
  (target) => target.annotations !== void 0,
  (reader, target, left) => {
    const major = readUint16(reader);
    const minor = readUint16(reader);
    if (major !== 2 || minor !== 1) throw new Error("Invalid Anno version");
    const count = readUint32(reader);
    const annotations = [];
    for (let i2 = 0; i2 < count && left() > 0; i2++) {
      consumeMemory(reader, 4 * NODE_COST);
      const recordStart = reader.offset;
      const length = readUint32(reader);
      const type = readSignature(reader);
      const open = !!readUint8(reader);
      readUint8(reader);
      readUint16(reader);
      const iconLocation = readRect(reader);
      const popupLocation = readRect(reader);
      const color2 = readColor(reader);
      const author = readPascalString(reader, 2);
      const name = readPascalString(reader, 2);
      const date = readPascalString(reader, 2);
      readUint32(reader);
      readSignature(reader);
      const dataLength = readUint32(reader);
      let data;
      if (type === "txtA") {
        const dataStart = reader.offset;
        if (dataLength >= 2 && readUint16(reader) === 65279) {
          data = readUnicodeStringWithLength(reader, Math.floor((dataLength - 2) / 2));
        } else {
          reader.offset = dataStart;
          data = readAsciiString(reader, dataLength);
        }
        data = data.replace(/\r/g, "\n");
      } else if (type === "sndA") {
        data = readBytes(reader, dataLength);
      } else {
        throw new Error("Unknown annotation type");
      }
      annotations.push({
        type: type === "txtA" ? "text" : "sound",
        open,
        iconLocation,
        popupLocation,
        color: color2,
        author,
        name,
        date,
        data
      });
      if (length >= reader.offset - recordStart) reader.offset = recordStart + length;
    }
    target.annotations = annotations;
    skipBytes(reader, left());
  },
  (writer, target) => {
    const annotations = target.annotations;
    writeUint16(writer, 2);
    writeUint16(writer, 1);
    writeUint32(writer, annotations.length);
    for (const annotation of annotations) {
      const sound = annotation.type === "sound";
      if (sound && !(annotation.data instanceof Uint8Array)) throw new Error("Sound annotation data should be Uint8Array");
      if (!sound && typeof annotation.data !== "string") throw new Error("Text annotation data should be string");
      const lengthOffset = writer.offset;
      writeUint32(writer, 0);
      writeSignature(writer, sound ? "sndA" : "txtA");
      writeUint8(writer, annotation.open ? 1 : 0);
      writeUint8(writer, 28);
      writeUint16(writer, 1);
      writeRect(writer, annotation.iconLocation);
      writeRect(writer, annotation.popupLocation);
      writeColor(writer, annotation.color);
      writePascalString(writer, annotation.author || "", 2);
      writePascalString(writer, annotation.name || "", 2);
      writePascalString(writer, annotation.date || "", 2);
      const contentOffset = writer.offset;
      writeUint32(writer, 0);
      writeSignature(writer, sound ? "sndM" : "txtC");
      writeUint32(writer, 0);
      const dataOffset = writer.offset;
      if (sound) {
        writeBytes(writer, annotation.data);
      } else {
        writeUint16(writer, 65279);
        const text = annotation.data.replace(/\n/g, "\r");
        for (let i2 = 0; i2 < text.length; i2++) writeUint16(writer, text.charCodeAt(i2));
      }
      writer.view.setUint32(lengthOffset, writer.offset - lengthOffset, false);
      writer.view.setUint32(contentOffset, writer.offset - contentOffset, false);
      writer.view.setUint32(dataOffset - 4, writer.offset - dataOffset, false);
    }
  }
);
function readFileTypeSignature(reader) {
  const value = readSignature(reader);
  return /^[\0 ]*$/.test(value) ? "" : value.trim();
}
function createLnkHandler(tag) {
  addHandler2(
    tag,
    (target) => {
      const psd = target;
      if (!psd.linkedFiles || !psd.linkedFiles.length) return false;
      if (tag === "lnkE" && !psd.linkedFiles.some((f) => f.linkedFile)) return false;
      return true;
    },
    (reader, target, left, _psd) => {
      const psd = target;
      psd.linkedFiles = psd.linkedFiles || [];
      while (left() > 8) {
        let size = readLength64(reader);
        const startOffset = reader.offset;
        const recordEnd = startOffset + size;
        readWithinSection(reader, () => {
          const recordLeft = () => reader.view.byteLength - reader.offset;
          const type = readSignature(reader);
          const version = readInt32(reader);
          const id = readPascalString(reader, 1);
          const name = readUnicodeString(reader);
          consumeMemory(reader, NODE_COST + id.length + name.length * 2);
          const fileType = readFileTypeSignature(reader);
          const fileCreator = readFileTypeSignature(reader);
          const dataSize = readLength64(reader);
          const hasFileOpenDescriptor = readUint8(reader);
          const fileOpenDescriptor = hasFileOpenDescriptor ? readVersionAndDescriptor(reader) : void 0;
          const linkedFileDescriptor = type === "liFE" ? readVersionAndDescriptor(reader) : void 0;
          const file = { id, name };
          if (fileType) file.type = fileType;
          if (fileCreator) file.creator = fileCreator;
          if (fileOpenDescriptor) {
            file.descriptor = {
              compInfo: {
                compID: fileOpenDescriptor.compInfo.compID,
                originalCompID: fileOpenDescriptor.compInfo.originalCompID
              }
            };
          }
          if (type === "liFE" && version > 3) {
            const year = readInt32(reader);
            const month = readUint8(reader);
            const day = readUint8(reader);
            const hour = readUint8(reader);
            const minute = readUint8(reader);
            const seconds = readFloat64(reader);
            const wholeSeconds = Math.floor(seconds);
            const ms = (seconds - wholeSeconds) * 1e3;
            try {
              file.time = new Date(Date.UTC(year, month, day, hour, minute, wholeSeconds, ms)).toISOString();
            } catch {
              file.time = (/* @__PURE__ */ new Date(0)).toISOString();
            }
          }
          const fileSize = type === "liFE" ? readLength64(reader) : 0;
          if (type === "liFD" && dataSize > recordLeft()) throw new Error("Invalid linked file data size");
          if (type === "liFA") skipBytes(reader, 8);
          if (type === "liFD") file.data = readBytes(reader, dataSize);
          if (version >= 5) {
            file.childDocumentID = readUnicodeString(reader);
            consumeMemory(reader, file.childDocumentID.length * 2);
          }
          if (version >= 6) file.assetModTime = readFloat64(reader);
          if (version >= 7) file.assetLockedState = readUint8(reader);
          if (type === "liFE" && version === 2) {
            if (fileSize > recordLeft()) throw new Error("Invalid linked file size");
            file.data = readBytes(reader, fileSize);
          }
          if (reader.skipLinkedFilesData) file.data = void 0;
          if (tag === "lnkE") {
            file.linkedFile = {
              fileSize,
              name: linkedFileDescriptor?.["Nm  "] || "",
              fullPath: linkedFileDescriptor?.fullPath || "",
              originalPath: linkedFileDescriptor?.originalPath || "",
              relativePath: linkedFileDescriptor?.relPath || ""
            };
            if (linkedFileDescriptor?.alis !== void 0) file.linkedFile.alias = linkedFileDescriptor.alis;
          }
          psd.linkedFiles.push(file);
        }, recordEnd);
        while (size % 4) size++;
        reader.offset = startOffset + size;
      }
      skipBytes(reader, left());
    },
    (writer, target) => {
      const psd = target;
      for (const file of psd.linkedFiles) {
        if (tag === "lnkE" !== !!file.linkedFile) continue;
        const external = tag === "lnkE";
        let version = 2;
        if (file.assetLockedState != null) version = 7;
        else if (file.assetModTime != null) version = 6;
        else if (file.childDocumentID != null) version = 5;
        else if (external && !file.data) version = 4;
        writeUint64(writer, 0);
        const sizeOffset = writer.offset;
        writeSignature(writer, external ? "liFE" : file.data ? "liFD" : "liFA");
        writeInt32(writer, version);
        if (!file.id || typeof file.id !== "string" || !/^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(file.id)) {
          throw new Error("Linked file ID must be in a GUID format (example: 20953ddb-9391-11ec-b4f1-c15674f50bc4)");
        }
        writePascalString(writer, file.id, 1);
        writeUnicodeStringWithPadding(writer, file.name || "");
        writeSignature(writer, file.type ? `${file.type}    `.substring(0, 4) : "    ");
        writeSignature(writer, file.creator ? `${file.creator}    `.substring(0, 4) : "\0\0\0\0");
        writeUint64(writer, !external && file.data ? file.data.byteLength : 0);
        if (file.descriptor && file.descriptor.compInfo) {
          const desc = {
            compInfo: {
              compID: file.descriptor.compInfo.compID,
              originalCompID: file.descriptor.compInfo.originalCompID
            }
          };
          writeUint8(writer, 1);
          writeVersionAndDescriptor(writer, "", "null", desc);
        } else {
          writeUint8(writer, 0);
        }
        if (external) {
          const desc = {
            descVersion: 2,
            "Nm  ": file.linkedFile?.name ?? "",
            fullPath: file.linkedFile?.fullPath ?? "",
            ...file.linkedFile?.alias !== void 0 ? { alis: file.linkedFile.alias } : {},
            originalPath: file.linkedFile?.originalPath ?? "",
            relPath: file.linkedFile?.relativePath ?? ""
          };
          writeVersionAndDescriptor(writer, "", "ExternalFileLink", desc);
        }
        if (external && version > 3) {
          const time = file.time ? new Date(file.time) : /* @__PURE__ */ new Date();
          writeInt32(writer, time.getUTCFullYear());
          writeUint8(writer, time.getUTCMonth());
          writeUint8(writer, time.getUTCDate());
          writeUint8(writer, time.getUTCHours());
          writeUint8(writer, time.getUTCMinutes());
          writeFloat64(writer, time.getUTCSeconds() + time.getUTCMilliseconds() / 1e3);
        }
        if (external) {
          writeUint64(writer, (version === 2 ? file.data?.byteLength : file.linkedFile?.fileSize) || 0);
        } else if (file.data) {
          writeBytes(writer, file.data);
        } else {
          writeZeros(writer, 8);
        }
        if (version >= 5) writeUnicodeStringWithPadding(writer, file.childDocumentID || "");
        if (version >= 6) writeFloat64(writer, file.assetModTime || 0);
        if (version >= 7) writeUint8(writer, file.assetLockedState || 0);
        if (external && version === 2 && file.data) writeBytes(writer, file.data);
        let size = writer.offset - sizeOffset;
        writer.view.setUint32(sizeOffset - 4, size, false);
        while (size % 4) {
          size++;
          writeUint8(writer, 0);
        }
      }
    }
  );
}
createLnkHandler("lnk2");
createLnkHandler("lnkE");
addHandlerAlias("lnkD", "lnk2");
addHandlerAlias("lnk3", "lnk2");
addHandler2(
  "pths",
  (target) => target.imageResources?.savedPaths !== void 0,
  (reader, _target, left, psd) => {
    if (!left()) return;
    if (reader.imageResourcesWhitelistSet && !reader.imageResourcesWhitelistSet.has("savedPaths")) {
      skipBytes(reader, left());
      return;
    }
    const desc = readVersionAndDescriptor(reader, true);
    const imageResources = psd.imageResources ??= {};
    const savedPaths = imageResources.savedPaths ??= [];
    for (let i2 = 0; i2 < desc.pathList.length && i2 < savedPaths.length; i2++) {
      const { pathUnicodeName, pathSymmetryClass } = desc.pathList[i2];
      const path = savedPaths[i2];
      if (imageResources.clippingPath && imageResources.clippingPath.name === path.name) {
        imageResources.clippingPath.name = pathUnicodeName;
      }
      path.name = pathUnicodeName;
      if (pathSymmetryClass) path.symmetryMode = pathSymmetryClass.pathSymmetryMode.split(".")[1];
    }
    skipBytes(reader, left());
  },
  (writer, _target, psd) => {
    const desc = {
      pathList: psd.imageResources.savedPaths.map((path) => ({
        _name: "",
        _classID: "pathInfoClass",
        pathUnicodeName: path.name,
        ...path.symmetryMode ? {
          pathSymmetryClass: {
            _name: "",
            _classID: "pathSymmetryClass",
            pathSymmetryMode: `pathSymmetryModeEnum.${path.symmetryMode}`
          }
        } : {}
      }))
    };
    writeVersionAndDescriptor(writer, "", "pathsDataClass", desc);
  }
);
addHandler2(
  "lyvr",
  hasKey("version"),
  (reader, target) => target.version = readUint32(reader),
  (writer, target) => writeUint32(writer, target.version)
);
addHandler2(
  "lfxs",
  // effects of group layers (instead of 'lfx2' / 'lmfx')
  (target) => target.effects !== void 0 && isGroupLayer(target),
  (reader, target, left) => {
    const version = readUint32(reader);
    if (version !== 0) throw new Error(`Invalid lfxs version`);
    const desc = readVersionAndDescriptor(reader);
    target.effects = parseEffects(desc, reader);
    skipBytes(reader, left());
  },
  (writer, target) => {
    const desc = serializeEffects(target.effects, writer, true);
    writeUint32(writer, 0);
    writeVersionAndDescriptor(writer, "", "null", desc);
  }
);
function adjustmentType(type) {
  return (target) => !!target.adjustment && target.adjustment.type === type;
}
addHandler2(
  "brit",
  adjustmentType("brightness/contrast"),
  (reader, target, left) => {
    if (!target.adjustment) {
      target.adjustment = {
        type: "brightness/contrast",
        brightness: readInt16(reader),
        contrast: readInt16(reader),
        meanValue: readInt16(reader),
        labColorOnly: !!readUint8(reader),
        useLegacy: true
      };
    }
    skipBytes(reader, left());
  },
  (writer, target) => {
    const info = target.adjustment;
    writeInt16(writer, info.brightness || 0);
    writeInt16(writer, info.contrast || 0);
    writeInt16(writer, info.meanValue ?? 127);
    writeUint8(writer, info.labColorOnly ? 1 : 0);
    writeZeros(writer, 1);
  }
);
function readLevelsChannel(reader) {
  const shadowInput = readInt16(reader);
  const highlightInput = readInt16(reader);
  const shadowOutput = readInt16(reader);
  const highlightOutput = readInt16(reader);
  const midtoneInput = readInt16(reader) / 100;
  return { shadowInput, highlightInput, shadowOutput, highlightOutput, midtoneInput };
}
var defaultLevelsChannel = { shadowInput: 0, highlightInput: 255, shadowOutput: 0, highlightOutput: 255, midtoneInput: 1 };
function isDefaultLevelsChannel(c) {
  return c.shadowInput === 0 && c.highlightInput === 255 && c.shadowOutput === 0 && c.highlightOutput === 255 && c.midtoneInput === 1;
}
function writeLevelsChannel(writer, channel) {
  writeInt16(writer, channel.shadowInput ?? defaultLevelsChannel.shadowInput);
  writeInt16(writer, channel.highlightInput ?? defaultLevelsChannel.highlightInput);
  writeInt16(writer, channel.shadowOutput ?? defaultLevelsChannel.shadowOutput);
  writeInt16(writer, channel.highlightOutput ?? defaultLevelsChannel.highlightOutput);
  writeInt16(writer, Math.round((channel.midtoneInput ?? defaultLevelsChannel.midtoneInput) * 100));
}
addHandler2(
  "levl",
  adjustmentType("levels"),
  (reader, target, left) => {
    if (readUint16(reader) !== 2) throw new Error("Invalid levl version");
    const channels2 = [];
    for (let i2 = 0; i2 < 29 && left() >= 10; i2++) {
      channels2.push(readLevelsChannel(reader));
    }
    if (left() >= 8) {
      const signature = readSignature(reader);
      let totalChannelRecords;
      if (signature === "ls\0") {
        totalChannelRecords = readUint16(reader);
      } else {
        if (signature !== "Lvls") throw new Error(`Invalid levl signature`);
        if (readUint16(reader) !== 3) throw new Error(`Invalid levl version`);
        totalChannelRecords = readUint16(reader);
      }
      while (channels2.length < totalChannelRecords && left() >= 10) {
        consumeMemory(reader, NODE_COST);
        channels2.push(readLevelsChannel(reader));
      }
    }
    while (channels2.length && isDefaultLevelsChannel(channels2[channels2.length - 1])) channels2.pop();
    target.adjustment = {
      ...target.adjustment,
      type: "levels",
      channels: channels2
    };
    skipBytes(reader, left());
  },
  (writer, target) => {
    const channels2 = target.adjustment.channels || [];
    writeUint16(writer, 2);
    for (let i2 = 0; i2 < 29; i2++) {
      writeLevelsChannel(writer, channels2[i2] || defaultLevelsChannel);
    }
    writeSignature(writer, "Lvls");
    writeUint16(writer, 3);
    writeUint16(writer, 62);
    for (let i2 = 29; i2 < 62; i2++) {
      writeLevelsChannel(writer, channels2[i2] || defaultLevelsChannel);
    }
  }
);
function readCurveChannel(reader) {
  const nodes = readUint16(reader);
  consumeMemory(reader, (1 + nodes) * NODE_COST);
  const channel = [];
  for (let j = 0; j < nodes; j++) {
    const output = readInt16(reader);
    const input = readInt16(reader);
    channel.push({ input, output });
  }
  return channel;
}
function writeCurveChannel(writer, channel) {
  writeUint16(writer, channel.length);
  for (const n of channel) {
    writeUint16(writer, n.output);
    writeUint16(writer, n.input);
  }
}
addHandler2(
  "curv",
  adjustmentType("curves"),
  (reader, target, left) => {
    const isMap = !!readUint8(reader);
    const version = readUint16(reader);
    if (version !== 1 && version !== 4) throw new Error("Invalid curv version");
    const countOrMask = readUint32(reader);
    const channels2 = [];
    const readChannel = () => isMap ? Array.from(readBytes(reader, 256)) : readCurveChannel(reader);
    if (version === 1) {
      for (let i2 = 0; i2 < 32; i2++) {
        if (countOrMask & 1 << i2) {
          while (channels2.length < i2) channels2.push([]);
          channels2.push(readChannel());
        }
      }
    } else {
      if (countOrMask > 64) throw new Error("Invalid curv channel count");
      for (let i2 = 0; i2 < countOrMask; i2++) channels2.push(readChannel());
    }
    if (version === 1 && left() >= 10 && readSignature(reader) === "Crv ") {
      readUint16(reader);
      const count = readUint32(reader);
      for (let i2 = 0; i2 < count && left() >= 2; i2++) {
        const index = readUint16(reader);
        const channel = readChannel();
        while (channels2.length < index) channels2.push([]);
        channels2[index] = channel;
      }
    }
    target.adjustment = {
      ...target.adjustment,
      type: "curves",
      ...isMap ? { values: channels2 } : { channels: channels2 }
    };
    skipBytes(reader, left());
  },
  (writer, target) => {
    const adjustment = target.adjustment;
    const isMap = !!adjustment.values;
    const channels2 = (isMap ? adjustment.values : adjustment.channels) || [];
    const used = [];
    let channelsMask = 0;
    for (let i2 = 0; i2 < channels2.length; i2++) {
      if (channels2[i2]?.length) {
        if (i2 < 32) channelsMask |= 1 << i2;
        used.push(i2);
      }
    }
    const writeChannel = (channel) => {
      if (isMap) {
        for (let i2 = 0; i2 < 256; i2++) writeUint8(writer, clamp(Math.round(channel[i2] ?? i2), 0, 255));
      } else {
        writeCurveChannel(writer, channel);
      }
    };
    writeUint8(writer, isMap ? 1 : 0);
    writeUint16(writer, 1);
    writeUint32(writer, channelsMask >>> 0);
    for (const i2 of used) if (i2 < 32) writeChannel(channels2[i2]);
    writeSignature(writer, "Crv ");
    writeUint16(writer, 4);
    writeUint32(writer, used.length);
    for (const i2 of used) {
      writeUint16(writer, i2);
      writeChannel(channels2[i2]);
    }
  }
);
addHandler2(
  "expA",
  adjustmentType("exposure"),
  (reader, target, left) => {
    if (readUint16(reader) !== 1) throw new Error("Invalid expA version");
    target.adjustment = {
      ...target.adjustment,
      type: "exposure",
      exposure: readFloat32(reader),
      offset: readFloat32(reader),
      gamma: readFloat32(reader)
    };
    skipBytes(reader, left());
  },
  (writer, target) => {
    const info = target.adjustment;
    writeUint16(writer, 1);
    writeFloat32(writer, info.exposure ?? 0);
    writeFloat32(writer, info.offset ?? 0);
    writeFloat32(writer, info.gamma ?? 1);
    writeZeros(writer, 2);
  }
);
addHandler2(
  "vibA",
  adjustmentType("vibrance"),
  (reader, target, left) => {
    const desc = readVersionAndDescriptor(reader);
    target.adjustment = { type: "vibrance" };
    if (desc.vibrance !== void 0) target.adjustment.vibrance = desc.vibrance;
    if (desc.Strt !== void 0) target.adjustment.saturation = desc.Strt;
    skipBytes(reader, left());
  },
  (writer, target) => {
    const info = target.adjustment;
    const desc = {};
    if (info.vibrance !== void 0) desc.vibrance = info.vibrance;
    if (info.saturation !== void 0) desc.Strt = info.saturation;
    writeVersionAndDescriptor(writer, "", "null", desc);
  }
);
function readHueChannel(reader) {
  return {
    a: readInt16(reader),
    b: readInt16(reader),
    c: readInt16(reader),
    d: readInt16(reader),
    hue: readInt16(reader),
    saturation: readInt16(reader),
    lightness: readInt16(reader)
  };
}
var defaultHueReds = [315, 345, 15, 45];
var defaultHueYellows = [15, 45, 75, 105];
var defaultHueGreens = [75, 105, 135, 165];
var defaultHueCyans = [135, 165, 195, 225];
var defaultHueBlues = [195, 225, 255, 285];
var defaultHueMagentas = [255, 285, 315, 345];
function writeHueChannel(writer, channel, defaultRange) {
  const c = channel || {};
  writeInt16(writer, c.a ?? defaultRange[0]);
  writeInt16(writer, c.b ?? defaultRange[1]);
  writeInt16(writer, c.c ?? defaultRange[2]);
  writeInt16(writer, c.d ?? defaultRange[3]);
  writeInt16(writer, c.hue || 0);
  writeInt16(writer, c.saturation || 0);
  writeInt16(writer, c.lightness || 0);
}
addHandler2(
  "hue2",
  adjustmentType("hue/saturation"),
  (reader, target, left) => {
    if (readUint16(reader) !== 2) throw new Error("Invalid hue2 version");
    const colorize = !!readUint8(reader);
    skipBytes(reader, 1);
    const colorizeHue = readInt16(reader);
    const colorizeSaturation = readInt16(reader);
    const colorizeLightness = readInt16(reader);
    target.adjustment = {
      ...target.adjustment,
      type: "hue/saturation",
      colorize,
      colorization: {
        hue: colorizeHue < 0 ? colorizeHue + 360 : colorizeHue,
        saturation: colorizeSaturation,
        lightness: colorizeLightness
      },
      master: {
        hue: readInt16(reader),
        saturation: readInt16(reader),
        lightness: readInt16(reader)
      },
      reds: readHueChannel(reader),
      yellows: readHueChannel(reader),
      greens: readHueChannel(reader),
      cyans: readHueChannel(reader),
      blues: readHueChannel(reader),
      magentas: readHueChannel(reader)
    };
    skipBytes(reader, left());
  },
  (writer, target) => {
    const info = target.adjustment;
    writeUint16(writer, 2);
    writeUint8(writer, info.colorize ? 1 : 0);
    writeUint8(writer, 0);
    const colorizeHue = Math.round(info.colorization?.hue ?? 0);
    writeInt16(writer, colorizeHue > 180 ? colorizeHue - 360 : colorizeHue);
    writeInt16(writer, Math.round(info.colorization?.saturation ?? 25));
    writeInt16(writer, Math.round(info.colorization?.lightness ?? 0));
    writeInt16(writer, Math.round(info.master?.hue ?? 0));
    writeInt16(writer, Math.round(info.master?.saturation ?? 0));
    writeInt16(writer, Math.round(info.master?.lightness ?? 0));
    writeHueChannel(writer, info.reds, defaultHueReds);
    writeHueChannel(writer, info.yellows, defaultHueYellows);
    writeHueChannel(writer, info.greens, defaultHueGreens);
    writeHueChannel(writer, info.cyans, defaultHueCyans);
    writeHueChannel(writer, info.blues, defaultHueBlues);
    writeHueChannel(writer, info.magentas, defaultHueMagentas);
  }
);
function readColorBalance(reader) {
  return {
    cyanRed: readInt16(reader),
    magentaGreen: readInt16(reader),
    yellowBlue: readInt16(reader)
  };
}
function writeColorBalance(writer, value) {
  writeInt16(writer, value.cyanRed || 0);
  writeInt16(writer, value.magentaGreen || 0);
  writeInt16(writer, value.yellowBlue || 0);
}
addHandler2(
  "blnc",
  adjustmentType("color balance"),
  (reader, target, left) => {
    target.adjustment = {
      type: "color balance",
      shadows: readColorBalance(reader),
      midtones: readColorBalance(reader),
      highlights: readColorBalance(reader),
      preserveLuminosity: !!readUint8(reader)
    };
    skipBytes(reader, left());
  },
  (writer, target) => {
    const info = target.adjustment;
    writeColorBalance(writer, info.shadows || {});
    writeColorBalance(writer, info.midtones || {});
    writeColorBalance(writer, info.highlights || {});
    writeUint8(writer, info.preserveLuminosity ? 1 : 0);
    writeZeros(writer, 1);
  }
);
addHandler2(
  "blwh",
  adjustmentType("black & white"),
  (reader, target, left) => {
    const desc = readVersionAndDescriptor(reader);
    target.adjustment = {
      type: "black & white",
      reds: desc["Rd  "],
      yellows: desc.Yllw,
      greens: desc["Grn "],
      cyans: desc["Cyn "],
      blues: desc["Bl  "],
      magentas: desc.Mgnt,
      useTint: !!desc.useTint,
      presetKind: desc.bwPresetKind,
      presetFileName: desc.blackAndWhitePresetFileName
    };
    if (desc.tintColor !== void 0) target.adjustment.tintColor = parseColor(desc.tintColor);
    skipBytes(reader, left());
  },
  (writer, target) => {
    const info = target.adjustment;
    const desc = {
      "Rd  ": info.reds ?? 40,
      Yllw: info.yellows ?? 60,
      "Grn ": info.greens ?? 40,
      "Cyn ": info.cyans ?? 60,
      "Bl  ": info.blues ?? 20,
      Mgnt: info.magentas ?? 80,
      useTint: !!info.useTint,
      tintColor: serializeColor(info.tintColor ?? { r: 225, g: 211, b: 179 }),
      bwPresetKind: info.presetKind || 0,
      blackAndWhitePresetFileName: info.presetFileName || ""
    };
    writeVersionAndDescriptor(writer, "", "null", desc);
  }
);
addHandler2(
  "phfl",
  adjustmentType("photo filter"),
  (reader, target, left) => {
    const version = readUint16(reader);
    if (version !== 2 && version !== 3) throw new Error("Invalid phfl version");
    let color2;
    if (version === 2) {
      color2 = readColor(reader);
    } else {
      const x2 = readInt32(reader) / 32768;
      const y = readInt32(reader) / 32768;
      const z = readInt32(reader) / 32768;
      if (!(x2 >= 0 && y >= 0 && z >= 0 && x2 <= 2 && y <= 2 && z <= 2)) throw new Error("Invalid phfl XYZ color");
      const f = (t) => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
      color2 = {
        l: Math.max(0, 116 * f(y) - 16) / 100,
        a: normalizeLabAB(500 * (f(x2) - f(y))),
        b: normalizeLabAB(200 * (f(y) - f(z)))
      };
    }
    target.adjustment = {
      type: "photo filter",
      color: color2,
      density: readUint32(reader) / 100,
      preserveLuminosity: !!readUint8(reader)
    };
    skipBytes(reader, left());
  },
  (writer, target) => {
    const info = target.adjustment;
    writeUint16(writer, 2);
    writeColor(writer, info.color || { l: 0.6706, a: 32 / 127, b: 120 / 127 });
    writeUint32(writer, Math.round(Math.max(0, info.density ?? 0.25) * 100));
    writeUint8(writer, info.preserveLuminosity ? 1 : 0);
    writeZeros(writer, 3);
  }
);
function readMixrChannel(reader) {
  const red = readInt16(reader);
  const green = readInt16(reader);
  const blue = readInt16(reader);
  const black = readInt16(reader);
  const constant = readInt16(reader);
  return { red, green, blue, ...black ? { black } : {}, constant };
}
var defaultMixrRed = [100, 0, 0, 0];
var defaultMixrGreen = [0, 100, 0, 0];
var defaultMixrBlue = [0, 0, 100, 0];
var defaultMixrBlack = [0, 0, 0, 100];
var defaultMixrMonochrome = [40, 40, 20, 0];
function writeMixrChannel(writer, channel, defaultSources) {
  const sources = channel ? [channel.red ?? 0, channel.green ?? 0, channel.blue ?? 0, channel.black ?? 0] : defaultSources;
  for (const source of sources) writeInt16(writer, source);
  writeInt16(writer, channel?.constant ?? 0);
}
addHandler2(
  "mixr",
  adjustmentType("channel mixer"),
  (reader, target, left) => {
    if (readUint16(reader) !== 1) throw new Error("Invalid mixr version");
    const adjustment = target.adjustment = {
      ...target.adjustment,
      type: "channel mixer",
      monochrome: !!readUint16(reader)
    };
    if (!adjustment.monochrome) {
      adjustment.red = readMixrChannel(reader);
      adjustment.green = readMixrChannel(reader);
      adjustment.blue = readMixrChannel(reader);
    }
    adjustment.gray = readMixrChannel(reader);
    skipBytes(reader, left());
  },
  (writer, target) => {
    const info = target.adjustment;
    writeUint16(writer, 1);
    writeUint16(writer, info.monochrome ? 1 : 0);
    if (info.monochrome) {
      writeMixrChannel(writer, info.gray, defaultMixrMonochrome);
      writeZeros(writer, 3 * 5 * 2);
    } else {
      writeMixrChannel(writer, info.red, defaultMixrRed);
      writeMixrChannel(writer, info.green, defaultMixrGreen);
      writeMixrChannel(writer, info.blue, defaultMixrBlue);
      writeMixrChannel(writer, info.gray, defaultMixrBlack);
    }
  }
);
addHandler2(
  "clrL",
  adjustmentType("color lookup"),
  (reader, target, left) => {
    if (readUint16(reader) !== 1) throw new Error("Invalid clrL version");
    target.adjustment = { type: "color lookup", ...parseColorLookup(readVersionAndDescriptor(reader)) };
    skipBytes(reader, left());
  },
  (writer, target) => {
    writeUint16(writer, 1);
    writeVersionAndDescriptor(writer, "", "null", serializeColorLookup(target.adjustment));
  }
);
addHandler2(
  "nvrt",
  adjustmentType("invert"),
  (reader, target, left) => {
    target.adjustment = { type: "invert" };
    skipBytes(reader, left());
  },
  () => {
  }
);
addHandler2(
  "post",
  adjustmentType("posterize"),
  (reader, target, left) => {
    target.adjustment = {
      type: "posterize",
      levels: readUint16(reader)
    };
    skipBytes(reader, left());
  },
  (writer, target) => {
    const info = target.adjustment;
    writeUint16(writer, info.levels ?? 4);
    writeZeros(writer, 2);
  }
);
addHandler2(
  "thrs",
  adjustmentType("threshold"),
  (reader, target, left) => {
    target.adjustment = {
      type: "threshold",
      level: readUint16(reader)
    };
    skipBytes(reader, left());
  },
  (writer, target) => {
    const info = target.adjustment;
    writeUint16(writer, info.level ?? 128);
    writeZeros(writer, 2);
  }
);
var grdmColorModels = ["", "", "", "rgb", "hsb", "", "lab"];
var defaultColorStops = [
  { color: { r: 0, g: 0, b: 0 }, location: 0, midpoint: 0.5 },
  { color: { r: 255, g: 255, b: 255 }, location: 1, midpoint: 0.5 }
];
var defaultOpacityStops = [
  { opacity: 1, location: 0, midpoint: 0.5 },
  { opacity: 1, location: 1, midpoint: 0.5 }
];
addHandler2(
  "grdm",
  adjustmentType("gradient map"),
  (reader, target, left) => {
    const version = readUint16(reader);
    if (version !== 1 && version !== 3) throw new Error("Invalid grdm version");
    const info = {
      type: "gradient map",
      gradientType: "solid"
    };
    info.reverse = !!readUint8(reader);
    info.dither = !!readUint8(reader);
    const hasMethod = !!readUint8(reader);
    reader.offset--;
    if (hasMethod) {
      const method = readSignature(reader);
      info.method = gradientInterpolationMethodType.decode(`gradientInterpolationMethodType.${method}`);
    }
    info.name = readUnicodeString(reader);
    info.colorStops = [];
    info.opacityStops = [];
    const stopsCount = readUint16(reader);
    for (let i2 = 0; i2 < stopsCount && left() >= 20; i2++) {
      consumeMemory(reader, 2 * NODE_COST);
      info.colorStops.push({
        location: readUint32(reader),
        midpoint: readUint32(reader) / 100,
        color: readColor(reader)
      });
      skipBytes(reader, 2);
    }
    const opacityStopsCount = readUint16(reader);
    for (let i2 = 0; i2 < opacityStopsCount && left() >= 10; i2++) {
      consumeMemory(reader, NODE_COST);
      info.opacityStops.push({
        location: readUint32(reader),
        midpoint: readUint32(reader) / 100,
        opacity: readUint16(reader) / 255
      });
    }
    const expansionCount = readUint16(reader);
    if (expansionCount !== 2) throw new Error("Invalid grdm expansion count");
    const interpolation = readUint16(reader);
    info.smoothness = interpolation / 4096;
    const length = readUint16(reader);
    if (length !== 32) throw new Error("Invalid grdm length");
    info.gradientType = readUint16(reader) ? "noise" : "solid";
    info.randomSeed = readUint32(reader);
    info.addTransparency = !!readUint16(reader);
    info.restrictColors = !!readUint16(reader);
    info.roughness = readUint32(reader) / 4096;
    info.colorModel = grdmColorModels[readUint16(reader)] || "rgb";
    info.min = [
      readUint16(reader) / 32768,
      readUint16(reader) / 32768,
      readUint16(reader) / 32768,
      readUint16(reader) / 32768
    ];
    info.max = [
      readUint16(reader) / 32768,
      readUint16(reader) / 32768,
      readUint16(reader) / 32768,
      readUint16(reader) / 32768
    ];
    skipBytes(reader, left());
    for (const s of info.colorStops) s.location /= 4096;
    for (const s of info.opacityStops) s.location /= 4096;
    target.adjustment = info;
  },
  (writer, target) => {
    const info = target.adjustment;
    writeUint16(writer, info.method !== void 0 ? 3 : 1);
    writeUint8(writer, info.reverse ? 1 : 0);
    writeUint8(writer, info.dither ? 1 : 0);
    if (info.method !== void 0) {
      writeSignature(writer, gradientInterpolationMethodType.encode(info.method).split(".")[1]);
    }
    writeUnicodeStringWithPadding(writer, info.name || "");
    const solid = info.gradientType !== "noise";
    const colorStops = info.colorStops ?? (solid ? defaultColorStops : []);
    const opacityStops = info.opacityStops ?? (solid ? defaultOpacityStops : []);
    writeUint16(writer, colorStops.length);
    const interpolation = Math.round(clamp(info.smoothness ?? 1, 0, 1) * 4096);
    for (const s of colorStops) {
      writeUint32(writer, Math.round(clamp(s.location, 0, 1) * 4096));
      writeUint32(writer, Math.round((s.midpoint ?? 0.5) * 100));
      writeColor(writer, s.color);
      writeZeros(writer, 2);
    }
    writeUint16(writer, opacityStops.length);
    for (const s of opacityStops) {
      writeUint32(writer, Math.round(clamp(s.location, 0, 1) * 4096));
      writeUint32(writer, Math.round((s.midpoint ?? 0.5) * 100));
      writeUint16(writer, Math.round(clamp(s.opacity, 0, 1) * 255));
    }
    writeUint16(writer, 2);
    writeUint16(writer, interpolation);
    writeUint16(writer, 32);
    writeUint16(writer, info.gradientType === "noise" ? 1 : 0);
    writeUint32(writer, info.randomSeed || 0);
    writeUint16(writer, info.addTransparency ? 1 : 0);
    writeUint16(writer, info.restrictColors ? 1 : 0);
    writeUint32(writer, Math.round((info.roughness ?? 1) * 4096));
    const colorModel = grdmColorModels.indexOf(info.colorModel ?? "rgb");
    writeUint16(writer, colorModel === -1 ? 3 : colorModel);
    for (let i2 = 0; i2 < 4; i2++)
      writeUint16(writer, Math.round((info.min && info.min[i2] || 0) * 32768));
    for (let i2 = 0; i2 < 4; i2++)
      writeUint16(writer, Math.round((info.max?.[i2] ?? 1) * 32768));
    writeZeros(writer, 4);
  }
);
function readSelectiveColors(reader) {
  return {
    c: readInt16(reader),
    m: readInt16(reader),
    y: readInt16(reader),
    k: readInt16(reader)
  };
}
function writeSelectiveColors(writer, cmyk) {
  const c = cmyk || {};
  writeInt16(writer, c.c);
  writeInt16(writer, c.m);
  writeInt16(writer, c.y);
  writeInt16(writer, c.k);
}
addHandler2(
  "selc",
  adjustmentType("selective color"),
  (reader, target) => {
    if (readUint16(reader) !== 1) throw new Error("Invalid selc version");
    const mode = readUint16(reader) ? "absolute" : "relative";
    skipBytes(reader, 8);
    target.adjustment = {
      type: "selective color",
      mode,
      reds: readSelectiveColors(reader),
      yellows: readSelectiveColors(reader),
      greens: readSelectiveColors(reader),
      cyans: readSelectiveColors(reader),
      blues: readSelectiveColors(reader),
      magentas: readSelectiveColors(reader),
      whites: readSelectiveColors(reader),
      neutrals: readSelectiveColors(reader),
      blacks: readSelectiveColors(reader)
    };
  },
  (writer, target) => {
    const info = target.adjustment;
    writeUint16(writer, 1);
    writeUint16(writer, info.mode === "absolute" ? 1 : 0);
    writeZeros(writer, 8);
    writeSelectiveColors(writer, info.reds);
    writeSelectiveColors(writer, info.yellows);
    writeSelectiveColors(writer, info.greens);
    writeSelectiveColors(writer, info.cyans);
    writeSelectiveColors(writer, info.blues);
    writeSelectiveColors(writer, info.magentas);
    writeSelectiveColors(writer, info.whites);
    writeSelectiveColors(writer, info.neutrals);
    writeSelectiveColors(writer, info.blacks);
  }
);
addHandler2(
  "CgEd",
  (target) => {
    const a = target.adjustment;
    if (!a) return false;
    return a.type === "brightness/contrast" && !a.useLegacy || (a.type === "levels" || a.type === "curves" || a.type === "exposure" || a.type === "channel mixer" || a.type === "hue/saturation") && a.presetFileName !== void 0;
  },
  (reader, target, left) => {
    const desc = readVersionAndDescriptor(reader);
    if (desc.Vrsn !== 1) throw new Error("Invalid CgEd version");
    if ("presetFileName" in desc) {
      target.adjustment = {
        ...target.adjustment,
        presetKind: desc.presetKind,
        presetFileName: desc.presetFileName
      };
    } else if ("curvesPresetFileName" in desc) {
      target.adjustment = {
        ...target.adjustment,
        presetKind: desc.curvesPresetKind,
        presetFileName: desc.curvesPresetFileName
      };
    } else if ("mixerPresetFileName" in desc) {
      target.adjustment = {
        ...target.adjustment,
        presetKind: desc.mixerPresetKind,
        presetFileName: desc.mixerPresetFileName
      };
    } else {
      target.adjustment = {
        type: "brightness/contrast",
        brightness: desc.Brgh,
        contrast: desc.Cntr,
        meanValue: desc.means,
        useLegacy: !!desc.useLegacy,
        labColorOnly: !!desc["Lab "],
        auto: !!desc.Auto
      };
    }
    skipBytes(reader, left());
  },
  (writer, target) => {
    const info = target.adjustment;
    if (info.type === "levels" || info.type === "exposure" || info.type === "hue/saturation") {
      const desc = {
        Vrsn: 1,
        presetKind: info.presetKind ?? 1,
        presetFileName: info.presetFileName || ""
      };
      writeVersionAndDescriptor(writer, "", "null", desc);
    } else if (info.type === "curves") {
      const desc = {
        Vrsn: 1,
        curvesPresetKind: info.presetKind ?? 1,
        curvesPresetFileName: info.presetFileName || ""
      };
      writeVersionAndDescriptor(writer, "", "null", desc);
    } else if (info.type === "channel mixer") {
      const desc = {
        Vrsn: 1,
        mixerPresetKind: info.presetKind ?? 1,
        mixerPresetFileName: info.presetFileName || ""
      };
      writeVersionAndDescriptor(writer, "", "null", desc);
    } else if (info.type === "brightness/contrast") {
      const desc = {
        Vrsn: 1,
        Brgh: info.brightness || 0,
        Cntr: info.contrast || 0,
        means: info.meanValue ?? 127,
        "Lab ": !!info.labColorOnly,
        useLegacy: !!info.useLegacy,
        Auto: !!info.auto
      };
      writeVersionAndDescriptor(writer, "", "null", desc);
    } else {
      throw new Error("Unhandled CgEd case");
    }
  }
);
function getTextLayersSortedByIndex(psd) {
  const layers = [];
  function collect(layer) {
    if (layer.children) {
      for (const child of layer.children) {
        if (child.text?.index !== void 0) {
          layers[child.text.index] = child;
        }
        collect(child);
      }
    }
  }
  collect(psd);
  return layers;
}
addHandler2(
  "Txt2",
  hasKey("engineData"),
  (reader, target, left, psd) => {
    const data = readBytes(reader, left());
    target.engineData = (0, import_base64_js2.fromByteArray)(data);
    const layersByIndex = getTextLayersSortedByIndex(psd);
    const engineData = parseEngineData(data, reader);
    const engineData2 = decodeEngineData2(engineData);
    const TextFrameSet = engineData2.ResourceDict.TextFrameSet;
    if (TextFrameSet) {
      for (let i2 = 0; i2 < TextFrameSet.length; i2++) {
        const layer = layersByIndex[i2];
        if (TextFrameSet[i2].path && layer?.text) {
          layer.text.textPath = TextFrameSet[i2].path;
        }
      }
    }
  },
  (writer, target) => {
    const buffer = (0, import_base64_js2.toByteArray)(target.engineData);
    writeBytes(writer, buffer);
  }
);
addHandler2(
  "FEid",
  hasKey("filterEffectsMasks"),
  (reader, target, leftBytes, psd) => {
    const version = readInt32(reader);
    if (version < 1 || version > 3) throw new Error(`Invalid filterEffects version ${version}`);
    target.filterEffectsMasks = [];
    while (leftBytes() > 8) {
      if (readUint32(reader)) throw new Error("filterEffects: 64 bit length is not supported");
      const length = readUint32(reader);
      const end = reader.offset + length;
      readWithinSection(reader, () => {
        const recordLeft = () => reader.view.byteLength - reader.offset;
        const id = readPascalString(reader, 1);
        const effectVersion = readInt32(reader);
        if (effectVersion !== 1) throw new Error(`Invalid filterEffect version ${effectVersion}`);
        if (readUint32(reader)) throw new Error("filterEffect: 64 bit length is not supported");
        readUint32(reader);
        const top = readInt32(reader);
        const left = readInt32(reader);
        const bottom = readInt32(reader);
        const right = readInt32(reader);
        const depth = readInt32(reader);
        const maxChannels = readInt32(reader);
        consumeMemory(reader, NODE_COST + id.length);
        const channels2 = [];
        for (let i2 = 0; i2 < maxChannels + 2; i2++) {
          const exists = readInt32(reader);
          if (exists) {
            if (readUint32(reader)) throw new Error("filterEffect: 64 bit length is not supported");
            const channelLength = readUint32(reader);
            if (!channelLength) throw new Error("filterEffect: Empty channel");
            if (channelLength < 2) throw new Error("filterEffect: Invalid channel length");
            const compressionMode = readUint16(reader);
            if (channelLength - 2 > recordLeft()) throw new Error("filterEffect: Invalid channel length");
            consumeMemory(reader, NODE_COST);
            const data = readBytes(reader, channelLength - 2);
            channels2.push({ compressionMode, data });
          } else {
            consumeMemory(reader, 8);
            channels2.push(void 0);
          }
        }
        target.filterEffectsMasks.push({ id, top, left, bottom, right, depth, colorMode: psd.colorMode, channels: channels2 });
        if (recordLeft() > 0 && readUint8(reader)) {
          const top2 = readInt32(reader);
          const left2 = readInt32(reader);
          const bottom2 = readInt32(reader);
          const right2 = readInt32(reader);
          if (readUint32(reader)) throw new Error("filterEffect: 64 bit length is not supported");
          const extraLength = readUint32(reader);
          if (extraLength < 2) throw new Error("filterEffect: Invalid extra channel length");
          const compressionMode = readUint16(reader);
          if (extraLength - 2 > recordLeft()) throw new Error("filterEffect: Invalid extra channel length");
          consumeMemory(reader, NODE_COST);
          const data = readBytes(reader, extraLength - 2);
          target.filterEffectsMasks[target.filterEffectsMasks.length - 1].extra = { top: top2, left: left2, bottom: bottom2, right: right2, compressionMode, data };
        }
      }, end);
      reader.offset = end;
      let len = length;
      while (len % 4) {
        reader.offset++;
        len++;
      }
    }
  },
  (writer, target) => {
    writeInt32(writer, 3);
    for (const mask of target.filterEffectsMasks) {
      writeUint32(writer, 0);
      writeUint32(writer, 0);
      const lengthOffset = writer.offset;
      writePascalString(writer, mask.id, 1);
      writeInt32(writer, 1);
      writeUint32(writer, 0);
      writeUint32(writer, 0);
      const length2Offset = writer.offset;
      writeInt32(writer, mask.top);
      writeInt32(writer, mask.left);
      writeInt32(writer, mask.bottom);
      writeInt32(writer, mask.right);
      writeInt32(writer, mask.depth);
      const maxChannels = Math.max(0, mask.channels.length - 2);
      writeInt32(writer, maxChannels);
      for (let i2 = 0; i2 < maxChannels + 2; i2++) {
        const channel = mask.channels[i2];
        writeInt32(writer, channel ? 1 : 0);
        if (channel) {
          writeUint32(writer, 0);
          writeUint32(writer, channel.data.length + 2);
          writeUint16(writer, channel.compressionMode);
          writeBytes(writer, channel.data);
        }
      }
      writer.view.setUint32(length2Offset - 4, writer.offset - length2Offset, false);
      const extra = mask.extra;
      if (extra) {
        writeUint8(writer, 1);
        writeInt32(writer, extra.top);
        writeInt32(writer, extra.left);
        writeInt32(writer, extra.bottom);
        writeInt32(writer, extra.right);
        writeUint32(writer, 0);
        writeUint32(writer, extra.data.byteLength + 2);
        writeUint16(writer, extra.compressionMode);
        writeBytes(writer, extra.data);
      }
      let length = writer.offset - lengthOffset;
      writer.view.setUint32(lengthOffset - 4, length, false);
      while (length % 4) {
        writeZeros(writer, 1);
        length++;
      }
    }
  }
);
addHandlerAlias("FXid", "FEid");
addHandlerAlias("FELS", "FEid");
addHandlerAlias("hue ", "hue2");
addHandlerAlias("plLd", "PlLd");
addHandlerAlias("abdd", "artb");
addHandler2(
  "FMsk",
  hasKey("filterMask"),
  (reader, target) => {
    target.filterMask = {
      colorSpace: readColor(reader),
      opacity: readUint16(reader) / 100
    };
  },
  (writer, target) => {
    writeColor(writer, target.filterMask.colorSpace);
    writeUint16(writer, Math.round(clamp(target.filterMask.opacity ?? 1, 0, 1) * 100));
  }
);
addHandler2(
  "artd",
  // document-wide artboard info
  (target) => target.artboards !== void 0,
  (reader, target, left) => {
    const desc = readVersionAndDescriptor(reader);
    const artboards = target.artboards = { count: desc["Cnt "] };
    if (desc.autoExpandOffset) artboards.autoExpandOffset = { horizontal: desc.autoExpandOffset.Hrzn, vertical: desc.autoExpandOffset.Vrtc };
    if (desc.origin) artboards.origin = { horizontal: desc.origin.Hrzn, vertical: desc.origin.Vrtc };
    if (desc.autoExpandEnabled !== void 0) artboards.autoExpandEnabled = desc.autoExpandEnabled;
    if (desc.autoNestEnabled !== void 0) artboards.autoNestEnabled = desc.autoNestEnabled;
    if (desc.autoPositionEnabled !== void 0) artboards.autoPositionEnabled = desc.autoPositionEnabled;
    artboards.shrinkwrapOnSaveEnabled = !!desc.shrinkwrapOnSaveEnabled;
    if (desc.docDefaultNewArtboardBackgroundColor) artboards.docDefaultNewArtboardBackgroundColor = parseColor(desc.docDefaultNewArtboardBackgroundColor);
    if (desc.docDefaultNewArtboardBackgroundType !== void 0) artboards.docDefaultNewArtboardBackgroundType = desc.docDefaultNewArtboardBackgroundType;
    skipBytes(reader, left());
  },
  (writer, target) => {
    const artb = target.artboards;
    const desc = {
      "Cnt ": artb.count,
      autoExpandOffset: artb.autoExpandOffset ? { Hrzn: artb.autoExpandOffset.horizontal, Vrtc: artb.autoExpandOffset.vertical } : { Hrzn: 0, Vrtc: 0 },
      origin: artb.origin ? { Hrzn: artb.origin.horizontal, Vrtc: artb.origin.vertical } : { Hrzn: 0, Vrtc: 0 },
      autoExpandEnabled: artb.autoExpandEnabled ?? true,
      autoNestEnabled: artb.autoNestEnabled ?? true,
      autoPositionEnabled: artb.autoPositionEnabled ?? true,
      shrinkwrapOnSaveEnabled: artb.shrinkwrapOnSaveEnabled ?? true,
      docDefaultNewArtboardBackgroundColor: serializeColor(artb.docDefaultNewArtboardBackgroundColor ?? defaultArtboardColor(artb.docDefaultNewArtboardBackgroundType)),
      docDefaultNewArtboardBackgroundType: artb.docDefaultNewArtboardBackgroundType ?? 1
    };
    writeVersionAndDescriptor(writer, "", "null", desc, "artd");
  }
);
function isGroupLayer(target) {
  return !!target.children;
}
function hasMultiEffects(effects) {
  return Object.keys(effects).map((key) => effects[key]).some((v) => Array.isArray(v) && v.length > 1);
}
addHandler2(
  "lfx2",
  (target) => target.effects !== void 0 && !isGroupLayer(target) && !hasMultiEffects(target.effects),
  (reader, target, left) => {
    const version = readUint32(reader);
    if (version !== 0) throw new Error(`Invalid lfx2 version`);
    const desc = readVersionAndDescriptor(reader);
    target.effects = parseEffects(desc, reader);
    skipBytes(reader, left());
  },
  (writer, target) => {
    const desc = serializeEffects(target.effects, writer, true);
    writeUint32(writer, 0);
    writeVersionAndDescriptor(writer, "", "null", desc);
  }
);
addHandler2(
  "cinf",
  hasKey("compositorUsed"),
  (reader, target, left) => {
    const desc = readVersionAndDescriptor(reader);
    function enumValue(desc2) {
      return desc2.split(".")[1];
    }
    target.compositorUsed = {
      description: desc.description,
      reason: desc.reason,
      engine: enumValue(desc.Engn)
    };
    if (desc.Vrsn) target.compositorUsed.version = desc.Vrsn;
    if (desc.psVersion) target.compositorUsed.photoshopVersion = desc.psVersion;
    if (desc.enableCompCore) target.compositorUsed.enableCompCore = enumValue(desc.enableCompCore);
    if (desc.enableCompCoreGPU) target.compositorUsed.enableCompCoreGPU = enumValue(desc.enableCompCoreGPU);
    if (desc.enableCompCoreThreads) target.compositorUsed.enableCompCoreThreads = enumValue(desc.enableCompCoreThreads);
    if (desc.compCoreSupport) target.compositorUsed.compCoreSupport = enumValue(desc.compCoreSupport);
    if (desc.compCoreGPUSupport) target.compositorUsed.compCoreGPUSupport = enumValue(desc.compCoreGPUSupport);
    skipBytes(reader, left());
  },
  (writer, target) => {
    const cinf = target.compositorUsed;
    const desc = {
      Vrsn: cinf.version || { major: 1, minor: 0, fix: 0 }
    };
    if (cinf.photoshopVersion) desc.psVersion = cinf.photoshopVersion;
    desc.description = cinf.description;
    desc.reason = cinf.reason;
    desc.Engn = `Engn.${cinf.engine}`;
    if (cinf.enableCompCore) desc.enableCompCore = `enable.${cinf.enableCompCore}`;
    if (cinf.enableCompCoreGPU) desc.enableCompCoreGPU = `enable.${cinf.enableCompCoreGPU}`;
    if (cinf.enableCompCoreThreads) desc.enableCompCoreThreads = `enable.${cinf.enableCompCoreThreads}`;
    if (cinf.compCoreSupport) desc.compCoreSupport = `reason.${cinf.compCoreSupport}`;
    if (cinf.compCoreGPUSupport) desc.compCoreGPUSupport = `reason.${cinf.compCoreGPUSupport}`;
    writeVersionAndDescriptor(writer, "", "null", desc);
  }
);
addHandler2(
  "extn",
  (target) => target.generatorSettings !== void 0 && isDocument(target),
  (reader, target, left) => {
    const desc = readVersionAndDescriptor(reader);
    if (desc.generatorSettings) target.generatorSettings = parseGeneratorSettings(desc.generatorSettings);
    skipBytes(reader, left());
  },
  (writer, target) => {
    writeVersionAndDescriptor(writer, "", "null", serializeGeneratorSettings(target.generatorSettings));
  }
);
addHandler2(
  "extd",
  () => false,
  (reader, target, left) => {
    const desc = readVersionAndDescriptor(reader);
    if (desc.generatorSettings && target.generatorSettings === void 0) {
      target.generatorSettings = parseGeneratorSettings(desc.generatorSettings);
    }
    skipBytes(reader, left());
  },
  () => {
  }
);
addHandler2(
  "frgb",
  // frame tool group
  hasKey("framedGroup"),
  (reader, target, left) => {
    const desc = readVersionAndDescriptor(reader);
    const rect = desc.framedGroupRect;
    target.framedGroup = {
      rect: { top: rect["Top "], left: rect.Left, bottom: rect.Btom, right: rect.Rght },
      type: desc.framedGroupType
    };
    if (desc.LockPPI !== void 0) target.framedGroup.lockPPI = desc.LockPPI;
    if (desc.PreferredResolution !== void 0) target.framedGroup.preferredResolution = desc.PreferredResolution;
    if (desc.SavedIteratedName !== void 0) target.framedGroup.savedIteratedName = desc.SavedIteratedName;
    skipBytes(reader, left());
  },
  (writer, target) => {
    const group = target.framedGroup;
    const rect = group.rect;
    const desc = {
      framedGroupRect: { _name: "", _classID: "classFloatRect", "Top ": rect.top, Left: rect.left, Btom: rect.bottom, Rght: rect.right },
      framedGroupType: group.type
    };
    if (group.lockPPI !== void 0) desc.LockPPI = group.lockPPI;
    if (group.preferredResolution !== void 0) desc.PreferredResolution = group.preferredResolution;
    if (group.savedIteratedName !== void 0) desc.SavedIteratedName = group.savedIteratedName;
    writeVersionAndDescriptor(writer, "", "framedGroup", desc);
  }
);
addHandler2(
  "anFX",
  hasKey("animationEffects"),
  (reader, target, left) => {
    target.animationEffects = readBytes(reader, left());
  },
  (writer, target) => {
    writeBytes(writer, target.animationEffects);
  }
);
addHandler2(
  "PxSD",
  // pixel source data 2 (video layer frames)
  hasKey("pixelSourceData"),
  (reader, target, left) => {
    target.pixelSourceData = [];
    while (left() >= 8) {
      const length = readLength64(reader);
      if (length > left()) throw new Error("Invalid PxSD data length");
      consumeMemory(reader, NODE_COST);
      target.pixelSourceData.push(readBytes(reader, length));
    }
    skipBytes(reader, left());
  },
  (writer, target) => {
    for (const data of target.pixelSourceData) {
      writeUint32(writer, 0);
      writeUint32(writer, data.byteLength);
      writeBytes(writer, data);
    }
  }
);
addHandler2(
  "iOpa",
  hasKey("fillOpacity"),
  (reader, target) => {
    target.fillOpacity = readUint8(reader) / 255;
    skipBytes(reader, 3);
  },
  (writer, target) => {
    writeUint8(writer, Math.round(clamp(target.fillOpacity, 0, 1) * 255));
    writeZeros(writer, 3);
  }
);
addHandler2(
  "brst",
  hasKey("channelBlendingRestrictions"),
  (reader, target, left) => {
    target.channelBlendingRestrictions = [];
    while (left() >= 4) {
      consumeMemory(reader, 8);
      target.channelBlendingRestrictions.push(readInt32(reader));
    }
  },
  (writer, target) => {
    for (const channel of target.channelBlendingRestrictions) {
      writeInt32(writer, channel);
    }
  }
);
addHandler2(
  "tsly",
  hasKey("transparencyShapesLayer"),
  (reader, target) => {
    target.transparencyShapesLayer = !!readUint8(reader);
    skipBytes(reader, 3);
  },
  (writer, target) => {
    writeUint8(writer, target.transparencyShapesLayer ? 1 : 0);
    writeZeros(writer, 3);
  }
);

// node_modules/ag-psd/src/psdReader.ts
var supportedColorModes = [0 /* Bitmap */, 1 /* Grayscale */, 3 /* RGB */, 2 /* Indexed */, 4 /* CMYK */];
var colorModes = ["bitmap", "grayscale", "indexed", "RGB", "CMYK", "", "", "multichannel", "duotone", "lab"];
function setupGrayscale(data) {
  const size = data.width * data.height * 4;
  for (let i2 = 0; i2 < size; i2 += 4) {
    const c = data.data[i2];
    data.data[i2 + 1] = c;
    data.data[i2 + 2] = c;
  }
}
function createTextDecoder(label, options) {
  try {
    return typeof TextDecoder !== "undefined" ? new TextDecoder(label, options) : null;
  } catch {
    return null;
  }
}
function getUtf8Decoder(reader) {
  if (reader.utf8Decoder === void 0) reader.utf8Decoder = createTextDecoder("utf-8", { ignoreBOM: true });
  return reader.utf8Decoder;
}
function getUtf8StrictDecoder(reader) {
  if (reader.utf8StrictDecoder === void 0) reader.utf8StrictDecoder = createTextDecoder("utf-8", { ignoreBOM: true, fatal: true });
  return reader.utf8StrictDecoder;
}
function getGbkStrictDecoder(reader) {
  if (reader.gbkDecoder === void 0) reader.gbkDecoder = createTextDecoder("gbk", { fatal: true });
  return reader.gbkDecoder;
}
function decodeUtf8(reader, buffer) {
  const decoder = buffer.byteLength > 1e3 ? getUtf8Decoder(reader) : null;
  return decoder ? decoder.decode(buffer) : decodeString(buffer);
}
function createReader(buffer, offset, length) {
  const view = new DataView(buffer, offset, length);
  return { view, offset: 0, strict: false, debug: false, large: false, globalAlpha: false, log: console.log };
}
function warnOrThrow(reader, message) {
  if (reader.strict) throw new Error(message);
  if (reader.debug) reader.log(message);
}
function readUint8(reader) {
  reader.offset += 1;
  return reader.view.getUint8(reader.offset - 1);
}
function peekUint8(reader) {
  return reader.view.getUint8(reader.offset);
}
function readInt16(reader) {
  reader.offset += 2;
  return reader.view.getInt16(reader.offset - 2, false);
}
function readUint16(reader) {
  reader.offset += 2;
  return reader.view.getUint16(reader.offset - 2, false);
}
function readInt32(reader) {
  reader.offset += 4;
  return reader.view.getInt32(reader.offset - 4, false);
}
function readInt32LE(reader) {
  reader.offset += 4;
  return reader.view.getInt32(reader.offset - 4, true);
}
function readUint32(reader) {
  reader.offset += 4;
  return reader.view.getUint32(reader.offset - 4, false);
}
function readFloat32(reader) {
  reader.offset += 4;
  return reader.view.getFloat32(reader.offset - 4, false);
}
function readFloat64(reader) {
  reader.offset += 8;
  return reader.view.getFloat64(reader.offset - 8, false);
}
function readFixedPoint32(reader) {
  return readInt32(reader) / (1 << 16);
}
function readFixedPointPath32(reader) {
  return readInt32(reader) / (1 << 24);
}
function readBytes(reader, length) {
  if (!(length >= 0)) throw new Error(`Invalid length: ${length}`);
  const start = reader.offset;
  const viewLength = reader.view.byteLength;
  reader.offset += length;
  if (start + length > viewLength) {
    warnOrThrow(reader, "Reading bytes exceeding buffer length");
    if (length > 100 * 1024 * 1024) throw new Error("Reading past end of file");
    consumeMemory(reader, length);
    const result = new Uint8Array(length);
    const len = Math.min(length, viewLength - start);
    if (len > 0) result.set(new Uint8Array(reader.view.buffer, reader.view.byteOffset + start, len));
    return result;
  } else {
    return new Uint8Array(reader.view.buffer, reader.view.byteOffset + start, length);
  }
}
function readSignature(reader) {
  return readShortString(reader, 4);
}
function validSignatureAt(reader, offset) {
  const sig = String.fromCharCode(reader.view.getUint8(offset)) + String.fromCharCode(reader.view.getUint8(offset + 1)) + String.fromCharCode(reader.view.getUint8(offset + 2)) + String.fromCharCode(reader.view.getUint8(offset + 3));
  return sig == "8BIM" || sig == "8B64";
}
function readPascalString(reader, padTo) {
  let length = readUint8(reader);
  const text = length ? readShortString(reader, length) : "";
  while (++length % padTo) {
    reader.offset++;
  }
  return text;
}
function readUnicodeString(reader) {
  const length = readUint32(reader);
  return readUnicodeStringWithLength(reader, length);
}
var STRING_CHUNK_SIZE = 8192;
var SHORT_STRING_LENGTH = 64;
function checkReadBounds(reader, size) {
  if (reader.offset < 0 || reader.offset + size > reader.view.byteLength) {
    throw new RangeError("Offset is outside the bounds of the DataView");
  }
}
function readUtf16String(reader, length, littleEndian) {
  if (!(length > 0)) return "";
  checkReadBounds(reader, length * 2);
  const view = reader.view;
  let offset = reader.offset;
  let text = "";
  if (length <= SHORT_STRING_LENGTH) {
    for (let i2 = 0; i2 < length; i2++, offset += 2) {
      text += String.fromCharCode(view.getUint16(offset, littleEndian));
    }
    reader.offset = offset;
    if (text.charCodeAt(text.length - 1) === 0) text = text.substring(0, text.length - 1);
    return text;
  }
  const codes = new Uint16Array(Math.min(length, STRING_CHUNK_SIZE));
  for (let i2 = 0; i2 < length; i2 += STRING_CHUNK_SIZE) {
    const count = Math.min(STRING_CHUNK_SIZE, length - i2);
    for (let j = 0; j < count; j++, offset += 2) {
      codes[j] = view.getUint16(offset, littleEndian);
    }
    text += String.fromCharCode.apply(null, count === codes.length ? codes : codes.subarray(0, count));
  }
  reader.offset = offset;
  if (text.charCodeAt(text.length - 1) === 0) text = text.substring(0, text.length - 1);
  return text;
}
function bytesToString(bytes) {
  let text = "";
  for (let i2 = 0; i2 < bytes.length; i2 += STRING_CHUNK_SIZE) {
    text += String.fromCharCode.apply(null, bytes.subarray(i2, i2 + STRING_CHUNK_SIZE));
  }
  return text;
}
function readUnicodeStringWithLength(reader, length) {
  return readUtf16String(reader, length, false);
}
function readUnicodeStringWithLengthLE(reader, length) {
  return readUtf16String(reader, length, true);
}
function readAsciiString(reader, length) {
  if (!(length > 0)) return "";
  checkReadBounds(reader, length);
  if (length <= SHORT_STRING_LENGTH) {
    const view = reader.view;
    let text2 = "";
    for (let i2 = 0, offset = reader.offset; i2 < length; i2++, offset++) {
      text2 += String.fromCharCode(view.getUint8(offset));
    }
    reader.offset += length;
    return text2;
  }
  const text = bytesToString(new Uint8Array(reader.view.buffer, reader.view.byteOffset + reader.offset, length));
  reader.offset += length;
  return text;
}
function skipBytes(reader, count) {
  reader.offset += count;
}
function checkSignature(reader, a, b) {
  const offset = reader.offset;
  const signature = readSignature(reader);
  if (signature !== a && signature !== b) {
    throw new Error(`Invalid signature: '${signature}' at 0x${offset.toString(16)}`);
  }
}
function readShortString(reader, length) {
  const bytes = readBytes(reader, length);
  if (length > SHORT_STRING_LENGTH) return bytesToString(bytes);
  let text = "";
  for (let i2 = 0; i2 < bytes.length; i2++) {
    text += String.fromCharCode(bytes[i2]);
  }
  return text;
}
function isValidSignature(sig) {
  return sig === "8BIM" || sig === "MeSa" || sig === "AgHg" || sig === "PHUT" || sig === "DCSR";
}
function readPsd(reader, readOptions = {}) {
  checkSignature(reader, "8BPS");
  const version = readUint16(reader);
  if (version !== 1 && version !== 2) throw new Error(`Invalid PSD file version: ${version}`);
  skipBytes(reader, 6);
  const channels2 = readUint16(reader);
  const height = readUint32(reader);
  const width = readUint32(reader);
  const bitsPerChannel = readUint16(reader);
  const colorMode = readUint16(reader);
  const maxSize = version === 1 ? 3e4 : 3e5;
  if (width > maxSize || height > maxSize) throw new Error(`Invalid size: ${width}x${height}`);
  if (channels2 < 1 || channels2 > maxChannelCount) throw new Error(`Invalid channel count: ${channels2}`);
  if (![1, 8, 16, 32].includes(bitsPerChannel)) throw new Error(`Invalid bitsPerChannel: ${bitsPerChannel}`);
  if (supportedColorModes.indexOf(colorMode) === -1) throw new Error(`Color mode not supported: ${colorModes[colorMode] ?? colorMode}`);
  const psd = { width, height, channels: channels2, bitsPerChannel, colorMode };
  Object.assign(reader, readOptions);
  reader.large = version === 2;
  reader.globalAlpha = false;
  reader.layersInGlobalInfo = false;
  const whitelist = reader.imageResourcesWhitelist;
  reader.imageResourcesWhitelistSet = whitelist ? whitelist instanceof Set ? whitelist : new Set(whitelist) : void 0;
  if (!("totalMemoryLimit" in reader)) {
    reader.totalMemoryLimit = 2 * 1024 * 1024 * 1024;
  }
  readSection(reader, 1, (left) => {
    if (!left()) return;
    if (colorMode === 2 /* Indexed */) {
      if (left() != 768) throw new Error("Invalid color palette size");
      psd.palette = [];
      for (let i2 = 0; i2 < 256; i2++) psd.palette.push({ r: readUint8(reader), g: 0, b: 0 });
      for (let i2 = 0; i2 < 256; i2++) psd.palette[i2].g = readUint8(reader);
      for (let i2 = 0; i2 < 256; i2++) psd.palette[i2].b = readUint8(reader);
    } else {
    }
    skipBytes(reader, left());
  });
  const imageResources = {};
  let unreadResourceBytes = 0;
  readSection(reader, 1, (left) => {
    while (left() >= 12) {
      const signature = realignWithSignature(reader, isValidSignature);
      const id = readUint16(reader);
      const nameLength = readUint8(reader);
      const name = readBytes(reader, nameLength);
      skipBytes(reader, (nameLength + 1) % 2);
      readSection(reader, 2, (left2) => {
        const handler = resourceHandlersMap[id];
        if (handler) {
          const skip = id === 1036 && !!reader.skipThumbnail || !shouldReadResource(handler, reader.imageResourcesWhitelistSet);
          if (skip) {
            skipBytes(reader, left2());
          } else {
            try {
              readWithinSection(reader, () => handler.read(reader, imageResources, left2, { signature, id, name, width, height }));
            } catch (e) {
              if (reader.throwForMissingFeatures) throw e;
              skipBytes(reader, left2());
            }
          }
        } else {
          reader.logMissingFeatures && reader.log(`Unhandled image resource: ${id} (${left2()})`);
          skipBytes(reader, left2());
        }
      });
    }
    unreadResourceBytes = left();
    skipBytes(reader, left());
  });
  if (unreadResourceBytes && !sectionFits(reader, reader.offset) && sectionFits(reader, reader.offset - unreadResourceBytes)) {
    reader.offset -= unreadResourceBytes;
  }
  const { layersGroup, layerGroupsEnabledId, savedPathsOrigination, ...rest } = imageResources;
  if (Object.keys(rest).length) {
    psd.imageResources = rest;
  }
  readSection(reader, 1, (left) => {
    readSection(reader, 2, (left2) => {
      readLayerInfo(reader, psd, imageResources);
      skipBytes(reader, left2());
    }, void 0, reader.large);
    if (left() > 0) {
      const globalLayerMaskInfo = readGlobalLayerMaskInfo(reader);
      if (globalLayerMaskInfo) psd.globalLayerMaskInfo = globalLayerMaskInfo;
    } else {
      skipBytes(reader, left());
    }
    while (left() > 0) {
      while (left() && peekUint8(reader) === 0) {
        skipBytes(reader, 1);
      }
      if (left() >= 12) {
        readAdditionalLayerInfo(reader, psd, psd, imageResources);
      } else {
        skipBytes(reader, left());
      }
    }
  }, void 0, reader.large);
  const hasChildren = psd.children && psd.children.length;
  const skipComposite = reader.skipCompositeImageData && (reader.skipLayerImageData || hasChildren);
  if (!skipComposite) {
    if (reader.useRawData) {
      const rawOffset = Math.min(reader.offset, reader.view.byteLength);
      const rawCompositeData = new Uint8Array(reader.view.buffer, reader.view.byteOffset + rawOffset, reader.view.byteLength - rawOffset);
      psd.rawCompositeData = rawCompositeData;
      psd.rawCompositeDataInfo = { large: reader.large, globalAlpha: reader.globalAlpha };
      if (reader.layersInGlobalInfo) psd.rawCompositeDataInfo.layersInGlobalInfo = true;
    } else {
      const imageData = readImageData(reader, psd);
      if (reader.useImageData) {
        psd.imageData = imageData;
      } else {
        psd.canvas = imageDataToCanvas(imageData);
      }
    }
  }
  return psd;
}
function readLayerInfo(reader, psd, imageResources) {
  const { layersGroup = [], layerGroupsEnabledId = [] } = imageResources;
  let layerCount = readInt16(reader);
  if (layerCount < 0) {
    reader.globalAlpha = true;
    layerCount = -layerCount;
  }
  const layers = [];
  const layerChannels = [];
  for (let i2 = 0; i2 < layerCount; i2++) {
    const { layer, channels: channels2 } = readLayerRecord(reader, psd, imageResources);
    if (layersGroup[i2] !== void 0) layer.linkGroup = layersGroup[i2];
    if (layerGroupsEnabledId[i2] !== void 0) layer.linkGroupEnabled = !!layerGroupsEnabledId[i2];
    layers.push(layer);
    layerChannels.push(channels2);
  }
  for (let i2 = 0; i2 < layerCount; i2++) {
    readLayerChannelImageData(reader, psd, layers[i2], layerChannels[i2]);
  }
  if (!psd.children) psd.children = [];
  const stack = [psd];
  for (let i2 = layers.length - 1; i2 >= 0; i2--) {
    const l = layers[i2];
    const type = l.sectionDivider ? l.sectionDivider.type : 0 /* Other */;
    if (type === 1 /* OpenFolder */ || type === 2 /* ClosedFolder */) {
      l.opened = type === 1 /* OpenFolder */;
      l.children = [];
      delete l.canvas;
      delete l.imageData;
      if (l.sectionDivider?.key) {
        l.blendMode = toBlendMode[l.sectionDivider.key] ?? l.blendMode;
      }
      stack[stack.length - 1].children.unshift(l);
      stack.push(l);
    } else if (type === 3 /* BoundingSectionDivider */) {
      if (stack.length > 1) stack.pop();
    } else {
      stack[stack.length - 1].children.unshift(l);
    }
  }
}
var maxChannelCount = 57;
function readLayerRecord(reader, psd, imageResources) {
  const layer = {};
  layer.top = readInt32(reader);
  layer.left = readInt32(reader);
  layer.bottom = readInt32(reader);
  layer.right = readInt32(reader);
  if (!isValidBoxSize(layer, reader)) throw new Error("Invalid layer size");
  const channelCount = readUint16(reader);
  if (channelCount > maxChannelCount) throw new Error(`Invalid layer channel count: ${channelCount}`);
  const channels2 = [];
  for (let i2 = 0; i2 < channelCount; i2++) {
    let id = readInt16(reader);
    let length = readUint32(reader);
    if (reader.large) {
      if (length !== 0) throw new Error("Sizes larger than 4GB are not supported");
      length = readUint32(reader);
    }
    channels2.push({ id, length });
  }
  checkSignature(reader, "8BIM");
  const blendMode = readSignature(reader);
  if (!toBlendMode[blendMode]) {
    if (reader.throwForMissingFeatures) throw new Error(`Invalid blend mode: '${blendMode}'`);
    reader.logMissingFeatures && reader.log(`Unknown blend mode: '${blendMode}', using normal blend mode`);
  }
  layer.blendMode = toBlendMode[blendMode] || "normal";
  layer.opacity = readUint8(reader) / 255;
  layer.clipping = readUint8(reader) === 1;
  const flags = readUint8(reader);
  layer.transparencyProtected = (flags & 1) !== 0;
  layer.hidden = (flags & 2) !== 0;
  if (flags & 32) layer.effectsOpen = true;
  skipBytes(reader, 1);
  readSection(reader, 1, (left) => {
    readLayerMaskData(reader, layer);
    const blendingRanges = readLayerBlendingRanges(reader);
    if (blendingRanges) layer.blendingRanges = blendingRanges;
    layer.name = readPascalString(reader, 1);
    while (left() > 4 && !validSignatureAt(reader, reader.offset)) reader.offset++;
    while (left() >= 12) readAdditionalLayerInfo(reader, layer, psd, imageResources);
    skipBytes(reader, left());
  });
  return { layer, channels: channels2 };
}
function sectionFits(reader, offset) {
  const lengthSize = reader.large ? 8 : 4;
  if (offset < 0 || offset + lengthSize > reader.view.byteLength) return false;
  const length = reader.large ? reader.view.getUint32(offset) * 4294967296 + reader.view.getUint32(offset + 4) : reader.view.getUint32(offset);
  return offset + lengthSize + length <= reader.view.byteLength;
}
function isValidBoxSize(box, reader) {
  const width = (box.right || 0) - (box.left || 0);
  const height = (box.bottom || 0) - (box.top || 0);
  const maxSize = reader.large ? 3e5 : 3e4;
  return width <= maxSize && height <= maxSize;
}
function readLayerMaskData(reader, layer) {
  return readSection(reader, 1, (left) => {
    if (!left()) return void 0;
    const mask = {};
    layer.mask = mask;
    mask.top = readInt32(reader);
    mask.left = readInt32(reader);
    mask.bottom = readInt32(reader);
    mask.right = readInt32(reader);
    if (!isValidBoxSize(mask, reader)) throw new Error("Invalid mask size");
    mask.defaultColor = readUint8(reader);
    const flags = readUint8(reader);
    mask.positionRelativeToLayer = (flags & 1 /* PositionRelativeToLayer */) !== 0;
    mask.disabled = (flags & 2 /* LayerMaskDisabled */) !== 0;
    mask.fromVectorData = (flags & 8 /* LayerMaskFromRenderingOtherData */) !== 0;
    if (hasRealMaskData(reader, flags, left())) {
      const realMask = {};
      layer.realMask = realMask;
      const realFlags = readUint8(reader);
      realMask.positionRelativeToLayer = (realFlags & 1 /* PositionRelativeToLayer */) !== 0;
      realMask.disabled = (realFlags & 2 /* LayerMaskDisabled */) !== 0;
      realMask.fromVectorData = (realFlags & 8 /* LayerMaskFromRenderingOtherData */) !== 0;
      realMask.defaultColor = readUint8(reader);
      realMask.top = readInt32(reader);
      realMask.left = readInt32(reader);
      realMask.bottom = readInt32(reader);
      realMask.right = readInt32(reader);
      if (!isValidBoxSize(realMask, reader)) throw new Error("Invalid realMask size");
    }
    if (flags & 16 /* MaskHasParametersAppliedToIt */) {
      const params = readUint8(reader);
      if (params & 1 /* UserMaskDensity */) mask.userMaskDensity = readUint8(reader) / 255;
      if (params & 2 /* UserMaskFeather */) mask.userMaskFeather = readFloat64(reader);
      if (params & 4 /* VectorMaskDensity */) mask.vectorMaskDensity = readUint8(reader) / 255;
      if (params & 8 /* VectorMaskFeather */) mask.vectorMaskFeather = readFloat64(reader);
    }
    skipBytes(reader, left());
  });
}
function maskParamsSize(params) {
  return 1 + (params & 1 /* UserMaskDensity */ ? 1 : 0) + (params & 2 /* UserMaskFeather */ ? 8 : 0) + (params & 4 /* VectorMaskDensity */ ? 1 : 0) + (params & 8 /* VectorMaskFeather */ ? 8 : 0);
}
function isMaskParamsLayout(view, offset, left) {
  if (left < 1) return false;
  const params = view.getUint8(offset);
  if (params === 0 || params & ~15) return false;
  const size = maskParamsSize(params);
  if (left < size || left - size > 3) return false;
  for (let i2 = size; i2 < left; i2++) {
    if (view.getUint8(offset + i2) !== 0) return false;
  }
  return true;
}
function hasRealMaskData(reader, flags, left) {
  if (left < 18) return false;
  if (!(flags & 16 /* MaskHasParametersAppliedToIt */)) return true;
  const { view, offset } = reader;
  if (isMaskParamsLayout(view, offset, left)) return false;
  if (isMaskParamsLayout(view, offset + 18, left - 18)) return true;
  return left === 18 || left - 18 >= maskParamsSize(view.getUint8(offset + 18));
}
function readBlendingRange(reader) {
  return [readUint8(reader), readUint8(reader), readUint8(reader), readUint8(reader)];
}
function readLayerBlendingRanges(reader) {
  return readSection(reader, 1, (left) => {
    const compositeGrayBlendSource = readBlendingRange(reader);
    const compositeGraphBlendDestinationRange = readBlendingRange(reader);
    const ranges = [];
    while (left() > 0) {
      const sourceRange = readBlendingRange(reader);
      const destRange = readBlendingRange(reader);
      ranges.push({ sourceRange, destRange });
    }
    return { compositeGrayBlendSource, compositeGraphBlendDestinationRange, ranges };
  });
}
function readLayerChannelImageData(reader, psd, layer, channels2) {
  if (reader.skipLayerImageData) return;
  const { colorMode = 3 /* RGB */, bitsPerChannel = 8 } = psd;
  layer.rawData = { colorMode, bitsPerChannel, channels: [], large: reader.large };
  for (const channel of channels2) {
    const start = reader.offset;
    let compression = 0 /* RawData */;
    let data = void 0;
    if (channel.length >= 2) {
      compression = readUint16(reader);
      if (compression > 3) {
        reader.offset -= 1;
        compression = readUint16(reader);
      }
      if (compression > 3) {
        reader.offset -= 4;
        compression = readUint16(reader);
      }
      if (compression > 3) throw new Error(`Invalid compression: ${compression}`);
      if (channel.length > 2) {
        data = readBytes(reader, channel.length - 2);
      }
    }
    reader.offset = start + channel.length;
    layer.rawData.channels.push({ id: channel.id, compression, data });
  }
  if (!reader.useRawData) {
    try {
      decodeLayerImageData(layer, reader);
    } catch (e) {
      if (reader.throwForMissingFeatures || e.message === "Exceeded memory limit") throw e;
      reader.logMissingFeatures && reader.log(`Failed to decode layer image data: ${e.message}`);
      delete layer.rawData;
    }
  }
}
function resetAlpha({ data }, cmyk) {
  const alpha = data instanceof Float32Array ? 1 : data instanceof Uint16Array ? 65535 : 255;
  const offset = (cmyk ? 4 : 3) | 0;
  const length = data.length | 0;
  const step = (cmyk ? 5 : 4) | 0;
  for (let p = offset; p < length; p = p + step | 0) {
    data[p] = alpha;
  }
}
function getCompositeImageData(psd) {
  const data = psd.rawCompositeData;
  if (!data) return void 0;
  const reader = createReader(data.buffer, data.byteOffset, data.byteLength);
  const info = psd.rawCompositeDataInfo;
  if (info) {
    reader.large = info.large;
    reader.globalAlpha = info.globalAlpha;
    reader.layersInGlobalInfo = !!info.layersInGlobalInfo;
  }
  return readImageData(reader, psd);
}
function getLayerImageData(layer) {
  return getDataFromLayer(layer, 0 /* Layer */, false, void 0);
}
function setImageDataOrCanvas(obj, imageData, useImageData) {
  if (!imageData) return;
  if (useImageData) {
    obj.imageData = imageData;
  } else {
    obj.canvas = imageDataToCanvas(imageData);
  }
}
function decodeLayerImageData(layer, options) {
  const { throwForMissingFeatures, useImageData } = options;
  function decode(obj, type) {
    let size = 0;
    try {
      const imageData = getDataFromLayer(layer, type, throwForMissingFeatures, options.totalMemoryLimit, options);
      size = imageData?.data.byteLength ?? 0;
      setImageDataOrCanvas(obj, imageData, useImageData);
    } catch (e) {
      const width = Math.max(0, (obj.right || 0) - (obj.left || 0));
      const height = Math.max(0, (obj.bottom || 0) - (obj.top || 0));
      size = width * height * 4 * Math.max(1, layer.rawData.bitsPerChannel / 8);
      throw e;
    } finally {
      if (options.totalMemoryLimit !== void 0) options.totalMemoryLimit = Math.max(0, options.totalMemoryLimit - size);
    }
  }
  decode(layer, 0 /* Layer */);
  if (layer.mask) decode(layer.mask, 1 /* Mask */);
  if (layer.realMask) decode(layer.realMask, 2 /* RealMask */);
  delete layer.rawData;
}
function getDataFromLayer(layer, read, throwForMissingFeatures, memoryLimit, logOptions) {
  if (!layer.rawData) return void 0;
  const { colorMode, bitsPerChannel, channels: channels2, large } = layer.rawData;
  const layerWidth = Math.max(0, (layer.right || 0) - (layer.left || 0));
  const layerHeight = Math.max(0, (layer.bottom || 0) - (layer.top || 0));
  const cmyk = colorMode === 4 /* CMYK */;
  let imageData;
  let maskData;
  let initializedAlpha = false;
  if (layerWidth && layerHeight && read === 0 /* Layer */) {
    if (cmyk) {
      if (bitsPerChannel !== 8 && bitsPerChannel !== 16) throw new Error("bitsPerChannel not supported");
      imageData = createImageDataBitDepth(layerWidth, layerHeight, bitsPerChannel, 5, memoryLimit);
    } else {
      imageData = createImageDataBitDepth(layerWidth, layerHeight, bitsPerChannel, 4, memoryLimit);
    }
  }
  const decodedChannels = /* @__PURE__ */ new Set();
  for (const { id, compression, data } of channels2) {
    if (!data || decodedChannels.has(id)) continue;
    decodedChannels.add(id);
    const dataReader = createReader(data.buffer, data.byteOffset, data.byteLength);
    dataReader.debug = !!logOptions?.debug;
    if (logOptions?.log) dataReader.log = logOptions.log;
    if (memoryLimit !== void 0) dataReader.totalMemoryLimit = Math.max(0, memoryLimit - (imageData?.data.byteLength ?? 0));
    if (id === -2 /* UserMask */ || id === -3 /* RealUserMask */) {
      if (id === -2 /* UserMask */ && read !== 1 /* Mask */) continue;
      if (id === -3 /* RealUserMask */ && read !== 2 /* RealMask */) continue;
      const mask = id === -2 /* UserMask */ ? layer.mask : layer.realMask;
      if (!mask) throw new Error(`Missing layer ${id === -2 /* UserMask */ ? "mask" : "real mask"} data`);
      const maskWidth = Math.max(0, (mask.right || 0) - (mask.left || 0));
      const maskHeight = Math.max(0, (mask.bottom || 0) - (mask.top || 0));
      if (maskWidth && maskHeight) {
        maskData = createImageDataBitDepth(maskWidth, maskHeight, bitsPerChannel, 4, memoryLimit);
        if (memoryLimit !== void 0) dataReader.totalMemoryLimit = Math.max(0, dataReader.totalMemoryLimit - maskData.data.byteLength);
        readData(dataReader, data.byteLength, maskData, compression, maskWidth, maskHeight, bitsPerChannel, 0, large, 4);
        setupGrayscale(maskData);
        resetAlpha(maskData, false);
      }
    } else {
      if (read !== 0 /* Layer */) continue;
      const offset = offsetForChannel(id, cmyk);
      let targetData = imageData;
      if (offset < 0) {
        targetData = void 0;
        if (throwForMissingFeatures) {
          throw new Error(`Channel not supported: ${id}`);
        }
      }
      readData(dataReader, data.byteLength, targetData, compression, layerWidth, layerHeight, bitsPerChannel, offset, large, cmyk ? 5 : 4);
    }
    if (id === -1 /* Transparency */) {
      initializedAlpha = true;
    }
  }
  if (imageData) {
    if (colorMode === 1 /* Grayscale */) setupGrayscale(imageData);
    if (!initializedAlpha) resetAlpha(imageData, cmyk);
    if (cmyk) {
      const cmykData = imageData;
      const rgbMemoryLimit = memoryLimit === void 0 ? void 0 : Math.max(0, memoryLimit - cmykData.data.byteLength);
      imageData = createImageDataBitDepth(cmykData.width, cmykData.height, bitsPerChannel, 4, rgbMemoryLimit);
      cmykToRgb(cmykData, imageData, false);
    }
  }
  return read === 0 /* Layer */ ? imageData : maskData;
}
function readData(reader, length, pixels, compression, width, height, bitDepth, offset, large, step) {
  if (!length) return;
  if (compression === 0 /* RawData */) {
    if (length !== width * height * Math.floor(bitDepth / 8)) {
      warnOrThrow(reader, `Invalid length (${length}, ${width * height * Math.floor(bitDepth / 8)})`);
    }
    const data = readBytes(reader, length);
    readDataRaw(data, pixels, bitDepth, step, offset);
  } else if (compression === 1 /* RleCompressed */) {
    readDataRLE(reader, pixels, width, height, bitDepth, step, [offset], large);
  } else if (compression === 2 /* ZipWithoutPrediction */) {
    const data = readBytes(reader, length);
    readDataZip(data, pixels, width, height, bitDepth, step, offset, false, reader);
  } else if (compression === 3 /* ZipWithPrediction */) {
    const data = readBytes(reader, length);
    readDataZip(data, pixels, width, height, bitDepth, step, offset, true, reader);
  } else {
    throw new Error(`Invalid Compression type: ${compression}`);
  }
}
function readGlobalLayerMaskInfo(reader) {
  return readSection(reader, 1, (left) => {
    if (!left()) return void 0;
    const overlayColorSpace = readUint16(reader);
    const colorSpace1 = readUint16(reader);
    const colorSpace2 = readUint16(reader);
    const colorSpace3 = readUint16(reader);
    const colorSpace4 = readUint16(reader);
    const opacity = Math.min(readUint16(reader), 100) / 100;
    const kind = readUint8(reader);
    skipBytes(reader, left());
    return { overlayColorSpace, colorSpace1, colorSpace2, colorSpace3, colorSpace4, opacity, kind };
  });
}
var fixOffsets = [0, 1, -1, 2, -2, 3, -3, 4, -4];
function realignWithSignature(reader, isValid) {
  const sigOffset = reader.offset;
  let sig = "";
  for (const offset of fixOffsets) {
    try {
      reader.offset = sigOffset + offset;
      sig = readSignature(reader);
    } catch {
    }
    if (isValid(sig)) break;
  }
  if (!isValid(sig)) {
    throw new Error(`Invalid signature: '${sig}' at 0x${sigOffset.toString(16)}`);
  }
  return sig;
}
function isValidAdditionalInfoSignature(sig) {
  return sig === "8BIM" || sig === "8B64";
}
function readAdditionalLayerInfo(reader, target, psd, imageResources) {
  const sig = realignWithSignature(reader, isValidAdditionalInfoSignature);
  const key = readSignature(reader);
  let u64 = sig === "8B64" || reader.large && largeAdditionalInfoKeys.indexOf(key) !== -1;
  if (reader.large && sig === "8BIM" && largeAdditionalInfoKeysObserved.indexOf(key) !== -1) {
    const next = reader.offset + 8 <= reader.view.byteLength ? reader.view.getUint32(reader.offset + 4) : 0;
    const nextIsSignature = next === 943868237 || next === 943863348;
    u64 = reader.view.getUint32(reader.offset) === 0 && !nextIsSignature;
  }
  readSection(reader, 2, (left) => {
    const handler = infoHandlersMap[key];
    if (handler) {
      readWithinSection(reader, () => handler.read(reader, target, left, psd, imageResources));
    } else {
      reader.logMissingFeatures && key !== "GenI" && key !== "OCIO" && key !== "CAI " && reader.log(`Unhandled additional info: ${key}`);
      skipBytes(reader, left());
    }
    if (left()) {
      reader.logMissingFeatures && reader.log(`Unread ${left()} bytes left for additional info: ${key}`);
      skipBytes(reader, left());
    }
  }, false, u64);
}
function createImageDataBitDepth(width, height, bitDepth, channels2, memoryLimit) {
  const sizeInBytes = width * height * channels2 * Math.max(1, bitDepth / 8);
  if (memoryLimit !== void 0 && sizeInBytes > memoryLimit) throw new Error("Exceeded memory limit");
  if (bitDepth === 1 || bitDepth === 8) {
    if (channels2 === 4) {
      return createImageData(width, height);
    } else {
      return { width, height, data: new Uint8ClampedArray(width * height * channels2) };
    }
  } else if (bitDepth === 16) {
    return { width, height, data: new Uint16Array(width * height * channels2) };
  } else if (bitDepth === 32) {
    return { width, height, data: new Float32Array(width * height * channels2) };
  } else {
    throw new Error(`Invalid bitDepth (${bitDepth})`);
  }
}
function readImageData(reader, psd) {
  const compression = readUint16(reader);
  const bitsPerChannel = psd.bitsPerChannel ?? 8;
  const { width, height } = psd;
  if (supportedColorModes.indexOf(psd.colorMode) === -1)
    throw new Error(`Color mode not supported: ${psd.colorMode}`);
  if (compression !== 0 /* RawData */ && compression !== 1 /* RleCompressed */ && compression !== 2 /* ZipWithoutPrediction */ && compression !== 3 /* ZipWithPrediction */)
    throw new Error(`Compression type not supported: ${compression}`);
  const imageData = createImageDataBitDepth(width, height, bitsPerChannel, 4, reader.totalMemoryLimit);
  if (reader.totalMemoryLimit !== void 0) reader.totalMemoryLimit -= imageData.data.byteLength;
  resetImageData(imageData);
  switch (psd.colorMode) {
    case 0 /* Bitmap */: {
      if (bitsPerChannel !== 1) throw new Error("Invalid bitsPerChannel for bitmap color mode");
      const rowBytes = Math.ceil(width / 8);
      let bytes;
      if (compression === 0 /* RawData */) {
        bytes = readBytes(reader, rowBytes * height);
      } else {
        bytes = new Uint8Array(rowBytes * height);
        readCompositeChannels(reader, compression, { data: bytes, width: rowBytes, height }, 8, 1, [0]);
      }
      decodeBitmap(bytes, imageData.data, width, height);
      break;
    }
    case 3 /* RGB */:
    case 1 /* Grayscale */: {
      const colorChannels = psd.colorMode === 1 /* Grayscale */ ? 1 : 3;
      const offsets = compositeChannelOffsets(reader, psd, colorChannels, 3);
      readCompositeChannels(reader, compression, imageData, bitsPerChannel, 4, offsets);
      if (psd.colorMode === 1 /* Grayscale */) {
        setupGrayscale(imageData);
      }
      break;
    }
    case 2 /* Indexed */: {
      if (bitsPerChannel !== 8) throw new Error("bitsPerChannel not supported");
      if (!psd.palette) throw new Error("Missing color palette");
      const offsets = compositeChannelOffsets(reader, psd, 1, -1);
      const indexedImageData = { width, height, data: new Uint8Array(width * height) };
      readCompositeChannels(reader, compression, indexedImageData, 8, 1, offsets);
      indexedToRgb(indexedImageData, imageData, psd.palette, psd.imageResources?.transparencyIndex ?? -1);
      break;
    }
    case 4 /* CMYK */: {
      if (bitsPerChannel !== 8 && bitsPerChannel !== 16) throw new Error("bitsPerChannel not supported");
      const offsets = compositeChannelOffsets(reader, psd, 4, 4);
      const cmykImageData = createImageDataBitDepth(width, height, bitsPerChannel, 5, reader.totalMemoryLimit);
      resetAlpha(cmykImageData, true);
      readCompositeChannels(reader, compression, cmykImageData, bitsPerChannel, 5, offsets);
      cmykToRgb(cmykImageData, imageData, !!reader.globalAlpha);
      break;
    }
    default:
      throw new Error(`Color mode not supported: ${psd.colorMode}`);
  }
  if (reader.globalAlpha && psd.colorMode !== 4 /* CMYK */) {
    removeWhiteMatte(imageData);
  }
  return imageData;
}
function compositeChannelOffsets(reader, psd, colorChannels, alphaOffset) {
  const channelCount = psd.channels ?? colorChannels + (reader.globalAlpha ? 1 : 0);
  if (channelCount < colorChannels) throw new Error(`Invalid channel count: ${channelCount}`);
  const alphaNames = psd.imageResources?.alphaChannelNames ?? [];
  const namedChannels = alphaNames.length;
  const namedTransparency = !!reader.layersInGlobalInfo && alphaNames[0] === "Transparency" && namedChannels === channelCount - colorChannels;
  const hasTransparency = reader.globalAlpha || namedTransparency || channelCount - colorChannels > namedChannels;
  const offsets = [];
  for (let i2 = 0; i2 < channelCount; i2++) {
    if (i2 < colorChannels) {
      offsets.push(i2);
    } else if (i2 === colorChannels && hasTransparency && alphaOffset >= 0) {
      offsets.push(alphaOffset);
    } else {
      offsets.push(-1);
    }
  }
  return offsets;
}
function readCompositeChannels(reader, compression, pixelData, bitsPerChannel, step, offsets) {
  if (compression === 0 /* RawData */) {
    const channelSize = pixelData.width * pixelData.height * bytesPerValue(bitsPerChannel);
    for (const offset of offsets) {
      if (offset < 0) {
        skipBytes(reader, channelSize);
      } else {
        readDataRaw(readBytes(reader, channelSize), pixelData, bitsPerChannel, step, offset);
      }
    }
  } else if (compression === 1 /* RleCompressed */) {
    readDataRLE(reader, pixelData, pixelData.width, pixelData.height, bitsPerChannel, step, offsets, reader.large);
  } else if (compression === 2 /* ZipWithoutPrediction */ || compression === 3 /* ZipWithPrediction */) {
    readCompositeChannelsZip(reader, pixelData, bitsPerChannel, step, offsets, compression === 3 /* ZipWithPrediction */);
  } else {
    throw new Error(`Compression not supported: ${compression}`);
  }
}
function readCompositeChannelsZip(reader, pixelData, bitsPerChannel, step, offsets, prediction) {
  const { width, height } = pixelData;
  const bpv = bytesPerValue(bitsPerChannel);
  const channelSize = width * height * bpv;
  verifyArrayType(pixelData.data, bpv);
  const input = readBytes(reader, Math.max(0, reader.view.byteLength - reader.offset));
  consumeMemory(reader, channelSize);
  try {
    const channel = new Uint8Array(channelSize);
    for (let i2 = 0, position = 0; i2 < offsets.length && position < input.length; i2++) {
      if (i2) channel.fill(0);
      const stream = inflateZlibStream(input.subarray(position), channel);
      if (i2 === 0 && stream.overflow) {
        readCompositeChannelsZipSingleStream(reader, input, pixelData, bpv, step, offsets, prediction);
        return;
      }
      if (stream.overflow) {
        warnOrThrow(reader, zipOverflow.message);
      } else if (!stream.complete) {
        warnOrThrow(reader, "Invalid zip data: unexpected end of data");
      }
      if (offsets[i2] >= 0) writeZipChannel(channel, pixelData, width, height, bpv, step, offsets[i2], prediction);
      position += stream.length;
    }
  } finally {
    recoverMemory(reader, channelSize);
  }
}
function readCompositeChannelsZipSingleStream(reader, input, pixelData, bpv, step, offsets, prediction) {
  const { width, height } = pixelData;
  const channelSize = width * height * bpv;
  const size = channelSize * offsets.length;
  consumeMemory(reader, size);
  try {
    const channels2 = new Uint8Array(size);
    const stream = inflateZlibStream(input, channels2);
    if (stream.overflow) {
      warnOrThrow(reader, zipOverflow.message);
    } else if (!stream.complete) {
      warnOrThrow(reader, "Invalid zip data: unexpected end of data");
    }
    for (let i2 = 0; i2 < offsets.length; i2++) {
      if (offsets[i2] < 0) continue;
      const channel = channels2.subarray(i2 * channelSize, (i2 + 1) * channelSize);
      writeZipChannel(channel, pixelData, width, height, bpv, step, offsets[i2], prediction);
    }
  } finally {
    recoverMemory(reader, size);
  }
}
function removeWhiteMatte({ data, width, height }) {
  const size = width * height * 4;
  if (data instanceof Float32Array) {
    for (let i2 = 0; i2 < size; i2 += 4) {
      const a = data[i2 + 3];
      if (a > 0 && a < 1) {
        const ra = 1 / a;
        const invA = 1 - ra;
        for (let j = 0; j < 3; j++) {
          const v = data[i2 + j] * ra + invA;
          data[i2 + j] = v < 0 ? 0 : v;
        }
      }
    }
  } else if (data instanceof Uint16Array) {
    for (let i2 = 0; i2 < size; i2 += 4) {
      const pa = data[i2 + 3];
      if (pa !== 0 && pa !== 65535) {
        const ra = 65535 / pa;
        const invA = 65535 * (1 - ra);
        for (let j = 0; j < 3; j++) {
          const v = Math.round(data[i2 + j] * ra + invA);
          data[i2 + j] = v < 0 ? 0 : v > 65535 ? 65535 : v;
        }
      }
    }
  } else {
    for (let i2 = 0; i2 < size; i2 += 4) {
      const pa = data[i2 + 3];
      if (pa != 0 && pa != 255) {
        const a = pa / 255;
        const ra = 1 / a;
        const invA = 255 * (1 - ra);
        data[i2 + 0] = data[i2 + 0] * ra + invA;
        data[i2 + 1] = data[i2 + 1] * ra + invA;
        data[i2 + 2] = data[i2 + 2] * ra + invA;
      }
    }
  }
}
function toRange(value, max2) {
  value = Math.round(value * (max2 / 255));
  return value <= 0 ? 0 : value >= max2 ? max2 : value;
}
function cmykToRgb(cmyk, rgb, removeMatte) {
  const size = rgb.width * rgb.height * 4;
  const srcData = cmyk.data;
  const dstData = rgb.data;
  const srcMax = srcData instanceof Uint16Array ? 65535 : 255;
  const dstMax = dstData instanceof Uint16Array ? 65535 : 255;
  const out = [0, 0, 0];
  for (let src = 0, dst = 0; dst < size; src += 5, dst += 4) {
    const a = srcData[src + 4];
    let c = 1 - srcData[src] / srcMax;
    let m = 1 - srcData[src + 1] / srcMax;
    let y = 1 - srcData[src + 2] / srcMax;
    let k = 1 - srcData[src + 3] / srcMax;
    if (removeMatte && a > 0 && a < srcMax) {
      const ra = srcMax / a;
      c = Math.min(1, c * ra);
      m = Math.min(1, m * ra);
      y = Math.min(1, y * ra);
      k = Math.min(1, k * ra);
    }
    cmykToRgbValues(c, m, y, k, out);
    dstData[dst] = toRange(out[0], dstMax);
    dstData[dst + 1] = toRange(out[1], dstMax);
    dstData[dst + 2] = toRange(out[2], dstMax);
    dstData[dst + 3] = srcMax === dstMax ? a : Math.round(a * dstMax / srcMax);
  }
}
function indexedToRgb(indexed, rgb, palette, transparencyIndex) {
  const size = indexed.width * indexed.height;
  const srcData = indexed.data;
  const dstData = rgb.data;
  for (let src = 0, dst = 0; src < size; src++, dst += 4) {
    const index = srcData[src];
    const c = palette[index];
    dstData[dst + 0] = c.r;
    dstData[dst + 1] = c.g;
    dstData[dst + 2] = c.b;
    dstData[dst + 3] = index === transparencyIndex ? 0 : 255;
  }
}
function bytesPerValue(bitDepth) {
  switch (bitDepth) {
    case 1:
    case 8:
      return 1;
    case 16:
      return 2;
    case 32:
      return 4;
    default:
      throw new Error(`Invalid bitDepth (${bitDepth})`);
  }
}
function verifyArrayType(data, bytesPerValue2) {
  if (data.BYTES_PER_ELEMENT !== bytesPerValue2) {
    throw new Error("Invalid array types");
  }
}
function readDataRaw(buffer, pixelData, bitDepth, step, offset) {
  const bpv = bytesPerValue(bitDepth);
  if (!pixelData || offset < 0 || offset >= step) return;
  const data = pixelData.data;
  verifyArrayType(data, bpv);
  const size = Math.min(pixelData.width * pixelData.height, Math.floor(buffer.byteLength / bpv)) | 0;
  if (bpv === 1) {
    for (let i2 = 0, p = offset | 0; i2 < size; i2++, p = p + step | 0) {
      data[p] = buffer[i2];
    }
  } else if (bpv === 2) {
    for (let i2 = 0, j = 0, p = offset | 0; i2 < size; i2++, j += 2, p = p + step | 0) {
      data[p] = buffer[j] << 8 | buffer[j + 1];
    }
  } else {
    const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
    for (let i2 = 0, j = 0, p = offset | 0; i2 < size; i2++, j += 4, p = p + step | 0) {
      data[p] = view.getFloat32(j, false);
    }
  }
}
function decodePredicted(data, width, height) {
  for (let y = 0; y < height; y++) {
    const offset = y * width;
    for (let x2 = 1, o = offset + 1; x2 < width; x2++, o++) {
      data[o] = data[o - 1] + data[o];
    }
  }
}
var zipOverflow = new Error("Decompressed data exceeds expected size");
function inflateLimited(compressed, expectedSize, reader, raw = false) {
  const output = new Uint8Array(expectedSize);
  let position = 0;
  let overflow = false;
  const inflator = new Inflate2({ chunkSize: Math.max(1024, Math.min(expectedSize, 65536)), raw });
  inflator.onData = (chunk) => {
    const data = chunk;
    const count = Math.min(data.length, expectedSize - position);
    if (count > 0) output.set(count === data.length ? data : data.subarray(0, count), position);
    position += count;
    if (count < data.length) {
      overflow = true;
      throw zipOverflow;
    }
  };
  inflator.onEnd = (status) => {
    inflator.err = status;
    inflator.msg = inflator.strm?.msg || "";
  };
  try {
    inflator.push(compressed, true);
  } catch (e) {
    if (e !== zipOverflow) throw e;
  }
  if (overflow) {
    if (reader) warnOrThrow(reader, zipOverflow.message);
  } else if (inflator.err && inflator.msg === "incorrect data check" && !raw) {
    if (reader) warnOrThrow(reader, `Invalid zip data: ${inflator.msg}`);
    return inflateLimited(compressed.subarray(2), expectedSize, reader, true);
  } else if (inflator.err) {
    throw new Error(`Invalid zip data: ${inflator.msg}`);
  }
  return output;
}
function inflateZlibStream(input, output) {
  const cmf = input[0], flg = input[1];
  if (input.length < 2 || (cmf & 15) !== 8 || (cmf << 8 | flg) % 31 !== 0 || (flg & 32) !== 0) {
    throw new Error("Invalid zip data: incorrect header check");
  }
  let written = 0;
  let overflow = false;
  let ended = false;
  let deflateLength = 0;
  const inflator = new Inflate2({ chunkSize: Math.max(1024, Math.min(output.length, 65536)), raw: true });
  inflator.onData = (chunk) => {
    const data = chunk;
    const count = Math.min(data.length, output.length - written);
    if (count > 0) output.set(count === data.length ? data : data.subarray(0, count), written);
    written += count;
    if (count < data.length) {
      overflow = true;
      throw zipOverflow;
    }
  };
  inflator.onEnd = (status) => {
    inflator.err = status;
    inflator.msg = inflator.strm?.msg || "";
    ended = true;
    deflateLength = inflator.strm?.next_in ?? 0;
  };
  try {
    inflator.push(input.subarray(2), true);
  } catch (e) {
    if (e !== zipOverflow) throw e;
  }
  if (overflow) return { length: input.length, complete: false, overflow };
  if (inflator.err) throw new Error(`Invalid zip data: ${inflator.msg}`);
  if (!ended) return { length: input.length, complete: false, overflow };
  return { length: Math.min(input.length, 2 + deflateLength + 4), complete: true, overflow };
}
function readDataZip(compressed, pixelData, width, height, bitDepth, step, offset, prediction, reader) {
  const bpv = bytesPerValue(bitDepth);
  if (!pixelData || offset < 0 || offset >= step) return;
  verifyArrayType(pixelData.data, bpv);
  const expectedSize = width * height * bpv;
  if (reader) consumeMemory(reader, expectedSize);
  try {
    writeZipChannel(inflateLimited(compressed, expectedSize, reader), pixelData, width, height, bpv, step, offset, prediction);
  } finally {
    if (reader) recoverMemory(reader, expectedSize);
  }
}
function writeZipChannel(decompressed, pixelData, width, height, bpv, step, offset, prediction) {
  const data = pixelData.data;
  if (bpv === 1) {
    for (let y = 0, i2 = 0; y < height; y++) {
      let prev = 0;
      for (let x2 = 0, p = offset + y * width * step; x2 < width; x2++, i2++, p += step) {
        let v = decompressed[i2];
        if (prediction) v = prev = prev + v & 255;
        data[p] = v;
      }
    }
  } else if (bpv === 2) {
    for (let y = 0, i2 = 0; y < height; y++) {
      let prev = 0;
      for (let x2 = 0, p = offset + y * width * step; x2 < width; x2++, i2 += 2, p += step) {
        let v = decompressed[i2] << 8 | decompressed[i2 + 1];
        if (prediction) v = prev = prev + v & 65535;
        data[p] = v;
      }
    }
  } else {
    const dst = new Uint32Array(data.buffer, data.byteOffset, data.length);
    if (prediction) {
      decodePredicted(decompressed, width * 4, height);
      for (let y = 0, di = offset; y < height; y++) {
        let a = width * 4 * y;
        for (let x2 = 0; x2 < width; x2++, a++, di += step) {
          const b = a + width;
          const c = b + width;
          const d = c + width;
          dst[di] = (decompressed[a] << 24 | decompressed[b] << 16 | decompressed[c] << 8 | decompressed[d]) >>> 0;
        }
      }
    } else {
      const view = new DataView(decompressed.buffer, decompressed.byteOffset, decompressed.byteLength);
      for (let i2 = 0, j = 0, di = offset, size = width * height; i2 < size; i2++, j += 4, di += step) {
        dst[di] = view.getUint32(j, false);
      }
    }
  }
}
function decodeRLERow(src, i2, end, dst, count) {
  let x2 = 0;
  while (i2 < end && x2 < count) {
    const header = src[i2++];
    if (header > 128) {
      if (i2 >= end) break;
      const value = src[i2++];
      let n = 257 - header;
      if (n > count - x2) n = count - x2;
      dst.fill(value, x2, x2 + n);
      x2 += n;
    } else if (header < 128) {
      let n = header + 1;
      if (n > count - x2) n = count - x2;
      if (n > end - i2) n = end - i2;
      for (; n > 0; n--) {
        dst[x2++] = src[i2++];
      }
    } else {
    }
  }
  return x2;
}
function decodeRLEChannel8(src, lengths, li, pos, width, height, data, offset, step) {
  const srcEnd = src.length | 0;
  for (let y = 0; y < height; y++, li++) {
    let i2 = (pos < srcEnd ? pos : srcEnd) | 0;
    pos += lengths[li];
    const end = (pos < srcEnd ? pos : srcEnd) | 0;
    let p = offset + y * width * step | 0;
    let x2 = 0;
    while (i2 < end && x2 < width) {
      const header = src[i2++] | 0;
      if (header > 128) {
        if (i2 >= end) break;
        const value = src[i2++] | 0;
        let n = 257 - header | 0;
        if (n > width - x2) n = width - x2 | 0;
        x2 = x2 + n | 0;
        for (const pe = p + n * step | 0; p < pe; p = p + step | 0) {
          data[p] = value;
        }
      } else if (header < 128) {
        let n = header + 1 | 0;
        if (n > width - x2) n = width - x2 | 0;
        if (n > end - i2) n = end - i2 | 0;
        x2 = x2 + n | 0;
        for (const ie = i2 + n | 0; i2 < ie; i2 = i2 + 1 | 0, p = p + step | 0) {
          data[p] = src[i2];
        }
      } else {
      }
    }
  }
}
function scatterValues(bytes, count, bpv, data, p, step) {
  if (bpv === 2) {
    for (let x2 = 0, i2 = 0; x2 < count; x2++, i2 += 2, p += step) {
      data[p] = bytes[i2] << 8 | bytes[i2 + 1];
    }
  } else {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let x2 = 0, i2 = 0; x2 < count; x2++, i2 += 4, p += step) {
      data[p] = view.getFloat32(i2, false);
    }
  }
}
function decodeRLEChannelWide(src, lengths, li, pos, width, height, data, offset, step, bpv, row) {
  const srcEnd = src.length;
  const rowSize = width * bpv;
  for (let y = 0; y < height; y++, li++) {
    const rowStart = pos < srcEnd ? pos : srcEnd;
    pos += lengths[li];
    const rowEnd = pos < srcEnd ? pos : srcEnd;
    if (rowStart >= rowEnd) continue;
    const decoded = decodeRLERow(src, rowStart, rowEnd, row, rowSize);
    scatterValues(row, Math.floor(decoded / bpv), bpv, data, offset + y * width * step, step);
  }
}
function readDataRLE(reader, pixelData, width, height, bitDepth, step, offsets, large) {
  const data = pixelData && pixelData.data;
  const rows = offsets.length * height;
  const lengthSize = large ? 4 : 2;
  const lengthsMemory = rows * lengthSize;
  const srcEnd = reader.view.byteLength;
  const bpv = bytesPerValue(bitDepth);
  let lengths;
  consumeMemory(reader, lengthsMemory);
  try {
    if (reader.offset + lengthsMemory > srcEnd) {
      throw new Error("RLE row lengths exceed buffer length");
    }
    lengths = large ? new Uint32Array(rows) : new Uint16Array(rows);
    let total = 0;
    if (large) {
      for (let i2 = 0; i2 < rows; i2++) total += lengths[i2] = readUint32(reader);
    } else {
      for (let i2 = 0; i2 < rows; i2++) total += lengths[i2] = readUint16(reader);
    }
    if (total > srcEnd - reader.offset) {
      warnOrThrow(reader, "RLE data exceeds buffer length");
    }
    if (data) verifyArrayType(data, bpv);
  } catch (e) {
    recoverMemory(reader, lengthsMemory);
    throw e;
  }
  const src = new Uint8Array(reader.view.buffer, reader.view.byteOffset, srcEnd);
  const row = data && bpv > 1 ? new Uint8Array(width * bpv) : void 0;
  let pos = reader.offset;
  for (let c = 0, li = 0; c < offsets.length; c++, li += height) {
    const offset = offsets[c] | 0;
    const channelStart = pos;
    for (let y = 0; y < height; y++) pos += lengths[li + y];
    if (data && offset >= 0 && offset < step) {
      if (bpv === 1) {
        decodeRLEChannel8(src, lengths, li, channelStart, width, height, data, offset, step);
      } else {
        decodeRLEChannelWide(src, lengths, li, channelStart, width, height, data, offset, step, bpv, row);
      }
    }
  }
  reader.offset = pos;
  recoverMemory(reader, lengthsMemory);
}
function readSection(reader, round, func, skipEmpty = true, eightBytes = false) {
  let length = readUint32(reader);
  if (eightBytes) {
    if (length !== 0) throw new Error("Sizes larger than 4GB are not supported");
    length = readUint32(reader);
  }
  if (length <= 0 && skipEmpty) return void 0;
  let end = reader.offset + length;
  if (end > reader.view.byteLength) throw new Error("Section exceeds file size");
  const parentSectionEnd = reader.sectionEnd;
  reader.sectionEnd = end;
  let result;
  try {
    result = func(() => end - reader.offset);
  } finally {
    reader.sectionEnd = parentSectionEnd;
  }
  if (reader.offset !== end) {
    if (reader.offset > end) {
      warnOrThrow(reader, "Exceeded section limits");
    } else {
      warnOrThrow(reader, `Unread section data`);
    }
  }
  while (length % round) {
    length++;
    end++;
  }
  reader.offset = end;
  return result;
}
function readWithinSection(reader, func, end = reader.sectionEnd) {
  const view = reader.view;
  if (end === void 0 || end >= view.byteLength) return func();
  const parentSectionEnd = reader.sectionEnd;
  reader.view = new DataView(view.buffer, view.byteOffset, end);
  reader.sectionEnd = end;
  try {
    return func();
  } finally {
    reader.view = view;
    reader.sectionEnd = parentSectionEnd;
  }
}
function readColor(reader) {
  const colorSpace = readUint16(reader);
  switch (colorSpace) {
    case 0 /* RGB */: {
      const r = readUint16(reader) / 257;
      const g = readUint16(reader) / 257;
      const b = readUint16(reader) / 257;
      skipBytes(reader, 2);
      return { r, g, b };
    }
    case 1 /* HSB */: {
      const h = readUint16(reader) / 65535;
      const s = readUint16(reader) / 65535;
      const b = readUint16(reader) / 65535;
      skipBytes(reader, 2);
      return { h, s, b };
    }
    case 2 /* CMYK */: {
      const c = (65535 - readUint16(reader)) / 257;
      const m = (65535 - readUint16(reader)) / 257;
      const y = (65535 - readUint16(reader)) / 257;
      const k = (65535 - readUint16(reader)) / 257;
      return { c, m, y, k };
    }
    case 7 /* Lab */: {
      const l = readInt16(reader) / 1e4;
      const ta = readInt16(reader);
      const tb = readInt16(reader);
      const a = normalizeLabAB(ta, 100);
      const b = normalizeLabAB(tb, 100);
      skipBytes(reader, 2);
      return { l, a, b };
    }
    case 8 /* Grayscale */: {
      const k = readUint16(reader) * 255 / 1e4;
      skipBytes(reader, 6);
      return { k };
    }
    default:
      throw new Error("Invalid color space");
  }
}
var MAX_PATTERN_SIZE = 3e4;
function readPatternSafe(reader) {
  let length = reader.view.getUint32(reader.offset);
  while (length % 4) length++;
  const end = reader.offset + 4 + length;
  try {
    return readPattern(reader);
  } catch (e) {
    if (reader.throwForMissingFeatures) throw e;
    reader.logMissingFeatures && reader.log(`Skipped pattern: ${e.message}`);
    reader.offset = end;
    return void 0;
  }
}
function readPattern(reader) {
  let length = readUint32(reader);
  while (length % 4) length++;
  const end = reader.offset + length;
  return readWithinSection(reader, () => {
    const version = readUint32(reader);
    if (version !== 1) throw new Error(`Invalid pattern version: ${version}`);
    const colorMode = readUint32(reader);
    const x2 = readInt16(reader);
    const y = readInt16(reader);
    if (colorMode !== 3 /* RGB */ && colorMode !== 1 /* Grayscale */ && colorMode !== 2 /* Indexed */ && colorMode !== 4 /* CMYK */) {
      throw new Error(`Unsupported pattern color mode: ${colorMode}`);
    }
    let name = readUnicodeString(reader);
    const id = readPascalString(reader, 1);
    const palette = [];
    if (colorMode === 2 /* Indexed */) {
      for (let i2 = 0; i2 < 256; i2++) {
        palette.push({
          r: readUint8(reader),
          g: readUint8(reader),
          b: readUint8(reader)
        });
      }
      if (reader.view.getUint32(reader.offset) !== 3) skipBytes(reader, 4);
    }
    const version2 = readUint32(reader);
    if (version2 !== 3) throw new Error(`Invalid pattern VMAL version: ${version2}`);
    readUint32(reader);
    const top = readUint32(reader);
    const left = readUint32(reader);
    const bottom = readUint32(reader);
    const right = readUint32(reader);
    const channelsCount = readUint32(reader);
    const width = right - left;
    const height = bottom - top;
    if (width < 0 || height < 0) throw new Error("Invalid pattern bounds");
    if (width > MAX_PATTERN_SIZE || height > MAX_PATTERN_SIZE) throw new Error(`Pattern too large (${width}x${height})`);
    if (channelsCount > 64) throw new Error(`Invalid pattern channel count: ${channelsCount}`);
    if (width * height > (reader.view.byteLength - reader.offset) * 64) throw new Error("Pattern data out of bounds");
    const colorChannels = colorMode === 3 /* RGB */ ? 3 : colorMode === 4 /* CMYK */ ? 4 : 1;
    const isCmyk = colorMode === 4 /* CMYK */;
    const alphaTarget = isCmyk ? 4 : 3;
    const channels2 = [];
    let maxDecodeSize = 0;
    for (let i2 = 0, ch = 0; i2 < channelsCount + 2 && reader.offset + 4 <= reader.view.byteLength; i2++) {
      const has = readUint32(reader);
      if (!has) continue;
      const length2 = readUint32(reader);
      if (!length2) continue;
      if (length2 < 23) throw new Error("Invalid pattern channel length");
      const pixelDepth = readUint32(reader);
      const ctop = readUint32(reader);
      const cleft = readUint32(reader);
      const cbottom = readUint32(reader);
      const cright = readUint32(reader);
      const pixelDepth2 = readUint16(reader);
      const compressionMode = readUint8(reader);
      if (length2 - 23 > reader.view.byteLength - reader.offset) throw new Error("Pattern channel data out of bounds");
      const cdata = readBytes(reader, length2 - 23);
      const depth = pixelDepth2 === 8 || pixelDepth2 === 16 || pixelDepth2 === 32 ? pixelDepth2 : pixelDepth;
      if (depth !== 8 && depth !== 16 && depth !== 32) throw new Error(`Unsupported pattern pixel depth: ${depth}`);
      if (ctop < top || cleft < left || cbottom > bottom || cright > right || cbottom < ctop || cright < cleft) {
        throw new Error("Pattern channel bounds outside of pattern bounds");
      }
      const target = ch < colorChannels ? ch : ch === colorChannels ? alphaTarget : -1;
      ch++;
      if (target === -1) continue;
      const w = cright - cleft;
      const h = cbottom - ctop;
      const rowBytes = w * (depth / 8);
      const channelSize = rowBytes * h;
      if (compressionMode === 0) {
        if (cdata.byteLength < channelSize) throw new Error("Pattern channel data out of bounds");
      } else if (compressionMode === 1) {
        if (channelSize > cdata.byteLength * 64) throw new Error("Pattern channel data out of bounds");
        maxDecodeSize = Math.max(maxDecodeSize, channelSize);
      } else {
        throw new Error("Invalid pattern compression mode");
      }
      channels2.push({ target, depth, compressionMode, cdata, ctop, cleft, w, h, rowBytes, channelSize });
    }
    const stringsSize = name.length * 2 + id.length;
    const size = width * height * 4;
    const cmykSize = isCmyk ? width * height * 5 : 0;
    consumeMemory(reader, stringsSize + size + cmykSize + maxDecodeSize);
    recoverMemory(reader, stringsSize + size + cmykSize + maxDecodeSize);
    const data = new Uint8Array(size);
    for (let i2 = 3; i2 < data.byteLength; i2 += 4) {
      data[i2] = 255;
    }
    const cmyk = isCmyk ? new Uint8Array(cmykSize).fill(255) : void 0;
    for (const { target, depth, compressionMode, cdata, ctop, cleft, w, h, rowBytes, channelSize } of channels2) {
      let bytes = cdata;
      if (compressionMode === 1) {
        bytes = new Uint8Array(channelSize);
        const cdataReader = createReader(cdata.buffer, cdata.byteOffset, cdata.byteLength);
        readDataRLE(cdataReader, { data: bytes, width: rowBytes, height: h }, rowBytes, h, 8, 1, [0], false);
      }
      if (depth !== 8) bytes = patternChannelTo8bit(bytes, w * h, depth);
      const ox = cleft - left;
      const oy = ctop - top;
      if (cmyk) {
        copyPatternChannel(bytes, cmyk, w, h, (ox + oy * width) * 5 + target, width * 5, 5);
      } else if (target === 3 || colorMode === 3 /* RGB */) {
        copyPatternChannel(bytes, data, w, h, (ox + oy * width) * 4 + target, width * 4, 4);
      } else if (colorMode === 2 /* Indexed */) {
        const colors = new Uint8Array(256 * 3);
        for (let i2 = 0; i2 < 256; i2++) {
          colors[i2 * 3 + 0] = palette[i2].r;
          colors[i2 * 3 + 1] = palette[i2].g;
          colors[i2 * 3 + 2] = palette[i2].b;
        }
        for (let y2 = 0; y2 < h; y2++) {
          for (let x3 = 0, src = y2 * w, dst = (ox + (y2 + oy) * width) * 4; x3 < w; x3++, src++, dst += 4) {
            const index = bytes[src] * 3;
            data[dst + 0] = colors[index + 0];
            data[dst + 1] = colors[index + 1];
            data[dst + 2] = colors[index + 2];
          }
        }
      } else {
        for (let y2 = 0; y2 < h; y2++) {
          for (let x3 = 0, src = y2 * w, dst = (ox + (y2 + oy) * width) * 4; x3 < w; x3++, src++, dst += 4) {
            const value = bytes[src];
            data[dst + 0] = value;
            data[dst + 1] = value;
            data[dst + 2] = value;
          }
        }
      }
    }
    if (cmyk) {
      cmykToRgb({ width, height, data: cmyk }, { width, height, data }, false);
    }
    consumeMemory(reader, stringsSize + size);
    reader.offset = end;
    return { id, name, x: x2, y, bounds: { x: left, y: top, w: width, h: height }, data };
  }, end);
}
function patternChannelTo8bit(bytes, count, depth) {
  const result = new Uint8Array(count);
  if (depth === 16) {
    for (let i2 = 0; i2 < count; i2++) {
      result[i2] = Math.round((bytes[i2 * 2] << 8 | bytes[i2 * 2 + 1]) / 257);
    }
  } else {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let i2 = 0; i2 < count; i2++) {
      const value = view.getFloat32(i2 * 4, false);
      result[i2] = value > 0 ? value < 1 ? Math.round(value * 255) : 255 : 0;
    }
  }
  return result;
}
function copyPatternChannel(bytes, data, w, h, offset, stride, step) {
  for (let y = 0, src = 0; y < h; y++) {
    for (let x2 = 0, dst = offset + y * stride; x2 < w; x2++, src++, dst += step) {
      data[dst] = bytes[src];
    }
  }
}
var NODE_COST = 64;
function consumeMemory(reader, size) {
  if (!(size >= 0)) throw new Error("Invalid size");
  if (reader.totalMemoryLimit !== void 0) {
    if (reader.totalMemoryLimit < size) throw new Error("Exceeded memory limit");
    reader.totalMemoryLimit -= size;
  }
}
function recoverMemory(reader, size) {
  if (reader.totalMemoryLimit !== void 0) {
    reader.totalMemoryLimit += size;
  }
}
export {
  Inflate2 as Inflate,
  createReader,
  getCompositeImageData,
  getLayerImageData,
  initializeCanvas,
  readPsd
};
