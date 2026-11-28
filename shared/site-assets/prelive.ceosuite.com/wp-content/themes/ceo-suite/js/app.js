/******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ({

/***/ "./resources/js/02_vanillajs-datepicker.min.js":
/*!*****************************************************!*\
  !*** ./resources/js/02_vanillajs-datepicker.min.js ***!
  \*****************************************************/
/***/ (() => {

function _get() { if (typeof Reflect !== "undefined" && Reflect.get) { _get = Reflect.get.bind(); } else { _get = function _get(target, property, receiver) { var base = _superPropBase(target, property); if (!base) return; var desc = Object.getOwnPropertyDescriptor(base, property); if (desc.get) { return desc.get.call(arguments.length < 3 ? target : receiver); } return desc.value; }; } return _get.apply(this, arguments); }
function _superPropBase(object, property) { while (!Object.prototype.hasOwnProperty.call(object, property)) { object = _getPrototypeOf(object); if (object === null) break; } return object; }
function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function"); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, writable: true, configurable: true } }); Object.defineProperty(subClass, "prototype", { writable: false }); if (superClass) _setPrototypeOf(subClass, superClass); }
function _setPrototypeOf(o, p) { _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function _setPrototypeOf(o, p) { o.__proto__ = p; return o; }; return _setPrototypeOf(o, p); }
function _createSuper(Derived) { var hasNativeReflectConstruct = _isNativeReflectConstruct(); return function _createSuperInternal() { var Super = _getPrototypeOf(Derived), result; if (hasNativeReflectConstruct) { var NewTarget = _getPrototypeOf(this).constructor; result = Reflect.construct(Super, arguments, NewTarget); } else { result = Super.apply(this, arguments); } return _possibleConstructorReturn(this, result); }; }
function _possibleConstructorReturn(self, call) { if (call && (_typeof(call) === "object" || typeof call === "function")) { return call; } else if (call !== void 0) { throw new TypeError("Derived constructors may only return object or undefined"); } return _assertThisInitialized(self); }
function _assertThisInitialized(self) { if (self === void 0) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return self; }
function _isNativeReflectConstruct() { if (typeof Reflect === "undefined" || !Reflect.construct) return false; if (Reflect.construct.sham) return false; if (typeof Proxy === "function") return true; try { Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); return true; } catch (e) { return false; } }
function _getPrototypeOf(o) { _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function _getPrototypeOf(o) { return o.__proto__ || Object.getPrototypeOf(o); }; return _getPrototypeOf(o); }
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }
function _defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, _toPropertyKey(descriptor.key), descriptor); } }
function _createClass(Constructor, protoProps, staticProps) { if (protoProps) _defineProperties(Constructor.prototype, protoProps); if (staticProps) _defineProperties(Constructor, staticProps); Object.defineProperty(Constructor, "prototype", { writable: false }); return Constructor; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : String(i); }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _toArray(arr) { return _arrayWithHoles(arr) || _iterableToArray(arr) || _unsupportedIterableToArray(arr) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }
function _toConsumableArray(arr) { return _arrayWithoutHoles(arr) || _iterableToArray(arr) || _unsupportedIterableToArray(arr) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _iterableToArray(iter) { if (typeof Symbol !== "undefined" && iter[Symbol.iterator] != null || iter["@@iterator"] != null) return Array.from(iter); }
function _arrayWithoutHoles(arr) { if (Array.isArray(arr)) return _arrayLikeToArray(arr); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) arr2[i] = arr[i]; return arr2; }
!function () {
  "use strict";

  function e(e) {
    return e[e.length - 1];
  }
  function t(e) {
    for (var _len = arguments.length, t = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
      t[_key - 1] = arguments[_key];
    }
    return t.forEach(function (t) {
      e.includes(t) || e.push(t);
    }), e;
  }
  function i(e, t) {
    return e ? e.split(t) : [];
  }
  function s(e, t, i) {
    return (void 0 === t || e >= t) && (void 0 === i || e <= i);
  }
  function n(e, t, i) {
    return e < t ? t : e > i ? i : e;
  }
  function a(e, t) {
    var i = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
    var s = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : 0;
    var n = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : "";
    n += "<".concat(Object.keys(i).reduce(function (e, t) {
      var n = i[t];
      return "function" == typeof n && (n = n(s)), "".concat(e, " ").concat(t, "=\"").concat(n, "\"");
    }, e), "></").concat(e, ">");
    var r = s + 1;
    return r < t ? a(e, t, i, r, n) : n;
  }
  function r(e) {
    return e.replace(/>\s+/g, ">").replace(/\s+</, "<");
  }
  function o(e) {
    return new Date(e).setHours(0, 0, 0, 0);
  }
  function d() {
    return new Date().setHours(0, 0, 0, 0);
  }
  function c() {
    switch (arguments.length) {
      case 0:
        return d();
      case 1:
        return o(arguments.length <= 0 ? undefined : arguments[0]);
    }
    var t = new Date(0);
    return t.setFullYear.apply(t, arguments), t.setHours(0, 0, 0, 0);
  }
  function l(e, t) {
    var i = new Date(e);
    return i.setDate(i.getDate() + t);
  }
  function h(e, t) {
    var i = new Date(e),
      s = i.getMonth() + t;
    var n = s % 12;
    n < 0 && (n += 12);
    var a = i.setMonth(s);
    return i.getMonth() !== n ? i.setDate(0) : a;
  }
  function u(e, t) {
    var i = new Date(e),
      s = i.getMonth(),
      n = i.setFullYear(i.getFullYear() + t);
    return 1 === s && 2 === i.getMonth() ? i.setDate(0) : n;
  }
  function f(e, t) {
    return (e - t + 7) % 7;
  }
  function p(e, t) {
    var i = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 0;
    var s = new Date(e).getDay();
    return l(e, f(t, i) - f(s, i));
  }
  function m(e, t) {
    return Math.round((e - t) / 6048e5) + 1;
  }
  function w(e) {
    var t = p(e, 4, 1);
    return m(t, p(new Date(t).setMonth(0, 4), 4, 1));
  }
  function g(e, t) {
    var i = p(new Date(e).setMonth(0, 1), t, t),
      s = p(e, t, t),
      n = m(s, i);
    if (n < 53) return n;
    return s === p(new Date(e).setDate(32), t, t) ? 1 : n;
  }
  function y(e) {
    return g(e, 0);
  }
  function D(e) {
    return g(e, 6);
  }
  function k(e, t) {
    var i = new Date(e).getFullYear();
    return Math.floor(i / t) * t;
  }
  function b(e, t, i) {
    if (1 !== t && 2 !== t) return e;
    var s = new Date(e);
    return 1 === t ? i ? s.setMonth(s.getMonth() + 1, 0) : s.setDate(1) : i ? s.setFullYear(s.getFullYear() + 1, 0, 0) : s.setMonth(0, 1), s.setHours(0, 0, 0, 0);
  }
  var v = /dd?|DD?|mm?|MM?|yy?(?:yy)?/,
    x = /[\s!-/:-@[-`{-~年月日]+/;
  var M = {};
  var O = {
      y: function y(e, t) {
        return new Date(e).setFullYear(parseInt(t, 10));
      },
      m: function m(e, t, i) {
        var s = new Date(e);
        var n = parseInt(t, 10) - 1;
        if (isNaN(n)) {
          if (!t) return NaN;
          var _e2 = t.toLowerCase(),
            _s = function _s(t) {
              return t.toLowerCase().startsWith(_e2);
            };
          if (n = i.monthsShort.findIndex(_s), n < 0 && (n = i.months.findIndex(_s)), n < 0) return NaN;
        }
        return s.setMonth(n), s.getMonth() !== N(n) ? s.setDate(0) : s.getTime();
      },
      d: function d(e, t) {
        return new Date(e).setDate(parseInt(t, 10));
      }
    },
    S = {
      d: function d(e) {
        return e.getDate();
      },
      dd: function dd(e) {
        return C(e.getDate(), 2);
      },
      D: function D(e, t) {
        return t.daysShort[e.getDay()];
      },
      DD: function DD(e, t) {
        return t.days[e.getDay()];
      },
      m: function m(e) {
        return e.getMonth() + 1;
      },
      mm: function mm(e) {
        return C(e.getMonth() + 1, 2);
      },
      M: function M(e, t) {
        return t.monthsShort[e.getMonth()];
      },
      MM: function MM(e, t) {
        return t.months[e.getMonth()];
      },
      y: function y(e) {
        return e.getFullYear();
      },
      yy: function yy(e) {
        return C(e.getFullYear(), 2).slice(-2);
      },
      yyyy: function yyyy(e) {
        return C(e.getFullYear(), 4);
      }
    };
  function N(e) {
    return e > -1 ? e % 12 : N(e + 12);
  }
  function C(e, t) {
    return e.toString().padStart(t, "0");
  }
  function F(t) {
    if ("string" != typeof t) throw new Error("Invalid date format.");
    if (t in M) return M[t];
    var i = t.split(v),
      s = t.match(new RegExp(v, "g"));
    if (0 === i.length || !s) throw new Error("Invalid date format.");
    var n = s.map(function (e) {
        return S[e];
      }),
      a = Object.keys(O).reduce(function (e, t) {
        return s.find(function (e) {
          return "D" !== e[0] && e[0].toLowerCase() === t;
        }) && e.push(t), e;
      }, []);
    return M[t] = {
      parser: function parser(e, t) {
        var i = e.split(x).reduce(function (e, t, i) {
          if (t.length > 0 && s[i]) {
            var _n = s[i][0];
            "M" === _n ? e.m = t : "D" !== _n && (e[_n] = t);
          }
          return e;
        }, {});
        return a.reduce(function (e, s) {
          var n = O[s](e, i[s], t);
          return isNaN(n) ? e : n;
        }, d());
      },
      formatter: function formatter(t, s) {
        return n.reduce(function (e, n, a) {
          return e + "".concat(i[a]).concat(n(t, s));
        }, "") + e(i);
      }
    };
  }
  function V(e, t, i) {
    if (e instanceof Date || "number" == typeof e) {
      var _t = o(e);
      return isNaN(_t) ? void 0 : _t;
    }
    if (e) {
      if ("today" === e) return d();
      if (t && t.toValue) {
        var _s2 = t.toValue(e, t, i);
        return isNaN(_s2) ? void 0 : o(_s2);
      }
      return F(t).parser(e, i);
    }
  }
  function B(e, t, i) {
    if (isNaN(e) || !e && 0 !== e) return "";
    var s = "number" == typeof e ? new Date(e) : e;
    return t.toDisplay ? t.toDisplay(s, t, i) : F(t).formatter(s, i);
  }
  var E = document.createRange();
  function A(e) {
    return E.createContextualFragment(e);
  }
  function L(e) {
    return e.parentElement || (e.parentNode instanceof ShadowRoot ? e.parentNode.host : void 0);
  }
  function Y(e) {
    return e.getRootNode().activeElement === e;
  }
  function W(e) {
    "none" !== e.style.display && (e.style.display && (e.dataset.styleDisplay = e.style.display), e.style.display = "none");
  }
  function _(e) {
    "none" === e.style.display && (e.dataset.styleDisplay ? (e.style.display = e.dataset.styleDisplay, delete e.dataset.styleDisplay) : e.style.display = "");
  }
  function K(e) {
    e.firstChild && (e.removeChild(e.firstChild), K(e));
  }
  var R = new WeakMap(),
    _EventTarget$prototyp = EventTarget.prototype,
    j = _EventTarget$prototyp.addEventListener,
    T = _EventTarget$prototyp.removeEventListener;
  function H(e, t) {
    var i = R.get(e);
    i || (i = [], R.set(e, i)), t.forEach(function (e) {
      j.call.apply(j, _toConsumableArray(e)), i.push(e);
    });
  }
  function $(e) {
    var t = R.get(e);
    t && (t.forEach(function (e) {
      T.call.apply(T, _toConsumableArray(e));
    }), R["delete"](e));
  }
  if (!Event.prototype.composedPath) {
    var _e3 = function _e3(t) {
      var i = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : [];
      var s;
      return i.push(t), t.parentNode ? s = t.parentNode : t.host ? s = t.host : t.defaultView && (s = t.defaultView), s ? _e3(s, i) : i;
    };
    Event.prototype.composedPath = function () {
      return _e3(this.target);
    };
  }
  function I(e, t, i) {
    var _e4 = _toArray(e),
      s = _e4[0],
      n = _e4.slice(1);
    return t(s) ? s : s !== i && "HTML" !== s.tagName && 0 !== n.length ? I(n, t, i) : void 0;
  }
  function P(e, t) {
    var i = "function" == typeof t ? t : function (e) {
      return e instanceof Element && e.matches(t);
    };
    return I(e.composedPath(), i, e.currentTarget);
  }
  var J = {
      en: {
        days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        daysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        daysMin: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
        months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
        monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        today: "Today",
        clear: "Clear",
        titleFormat: "MM y"
      }
    },
    U = {
      autohide: !1,
      beforeShowDay: null,
      beforeShowDecade: null,
      beforeShowMonth: null,
      beforeShowYear: null,
      clearButton: !1,
      dateDelimiter: ",",
      datesDisabled: [],
      daysOfWeekDisabled: [],
      daysOfWeekHighlighted: [],
      defaultViewDate: void 0,
      disableTouchKeyboard: !1,
      enableOnReadonly: !0,
      format: "mm/dd/yyyy",
      language: "en",
      maxDate: null,
      maxNumberOfDates: 1,
      maxView: 3,
      minDate: null,
      nextArrow: "»",
      orientation: "auto",
      pickLevel: 0,
      prevArrow: "«",
      showDaysOfWeek: !0,
      showOnClick: !0,
      showOnFocus: !0,
      startView: 0,
      title: "",
      todayButton: !1,
      todayButtonMode: 0,
      todayHighlight: !1,
      updateOnBlur: !0,
      weekNumbers: 0,
      weekStart: 0
    },
    q = U.language,
    z = U.format,
    X = U.weekStart;
  function G(e, i) {
    return e.length < 6 && i >= 0 && i < 7 ? t(e, i) : e;
  }
  function Q(e, t) {
    switch (4 === e ? 6 === t ? 3 : !t + 1 : e) {
      case 1:
        return w;
      case 2:
        return y;
      case 3:
        return D;
    }
  }
  function Z(e, t, i) {
    return t.weekStart = e, t.weekEnd = (e + 6) % 7, 4 === i && (t.getWeekNumber = Q(4, e)), e;
  }
  function ee(e, t, i, s) {
    var n = V(e, t, i);
    return void 0 !== n ? n : s;
  }
  function te(e, t) {
    var i = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 3;
    var s = parseInt(e, 10);
    return s >= 0 && s <= i ? s : t;
  }
  function ie(e, t, i) {
    var s = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : void 0;
    t in e && (i in e || (e[i] = s ? s(e[t]) : e[t]), delete e[t]);
  }
  function se(e, i) {
    var s = Object.assign({}, e),
      n = {},
      a = i.constructor.locales,
      r = !!i.rangeSideIndex;
    var _ref = i.config || {},
      o = _ref.datesDisabled,
      d = _ref.format,
      l = _ref.language,
      h = _ref.locale,
      u = _ref.maxDate,
      f = _ref.maxView,
      p = _ref.minDate,
      m = _ref.pickLevel,
      w = _ref.startView,
      g = _ref.weekNumbers,
      y = _ref.weekStart;
    if (ie(s, "calendarWeeks", "weekNumbers", function (e) {
      return e ? 1 : 0;
    }), ie(s, "clearBtn", "clearButton"), ie(s, "todayBtn", "todayButton"), ie(s, "todayBtnMode", "todayButtonMode"), s.language) {
      var _e5;
      if (s.language !== l && (a[s.language] ? _e5 = s.language : (_e5 = s.language.split("-")[0], a[_e5] || (_e5 = !1))), delete s.language, _e5) {
        l = n.language = _e5;
        var _t2 = h || a[q];
        h = Object.assign({
          format: z,
          weekStart: X
        }, a[q]), l !== q && Object.assign(h, a[l]), n.locale = h, d === _t2.format && (d = n.format = h.format), y === _t2.weekStart && (y = Z(h.weekStart, n, g));
      }
    }
    if (s.format) {
      var _e6 = "function" == typeof s.format.toDisplay,
        _t3 = "function" == typeof s.format.toValue,
        _i = v.test(s.format);
      (_e6 && _t3 || _i) && (d = n.format = s.format), delete s.format;
    }
    var D = m;
    "pickLevel" in s && (D = te(s.pickLevel, m, 2), delete s.pickLevel), D !== m && (D > m && ("minDate" in s || (s.minDate = p), "maxDate" in s || (s.maxDate = u)), o && !s.datesDisabled && (s.datesDisabled = []), m = n.pickLevel = D);
    var k = p,
      x = u;
    if ("minDate" in s) {
      var _e7 = c(0, 0, 1);
      k = null === s.minDate ? _e7 : ee(s.minDate, d, h, k), k !== _e7 && (k = b(k, m, !1)), delete s.minDate;
    }
    if ("maxDate" in s && (x = null === s.maxDate ? void 0 : ee(s.maxDate, d, h, x), void 0 !== x && (x = b(x, m, !0)), delete s.maxDate), x < k ? (p = n.minDate = x, u = n.maxDate = k) : (p !== k && (p = n.minDate = k), u !== x && (u = n.maxDate = x)), s.datesDisabled) {
      var _e8 = s.datesDisabled;
      if ("function" == typeof _e8) n.datesDisabled = null, n.checkDisabled = function (t, i) {
        return _e8(new Date(t), i, r);
      };else {
        var _i2 = n.datesDisabled = _e8.reduce(function (e, i) {
          var s = V(i, d, h);
          return void 0 !== s ? t(e, b(s, m, r)) : e;
        }, []);
        n.checkDisabled = function (e) {
          return _i2.includes(e);
        };
      }
      delete s.datesDisabled;
    }
    if ("defaultViewDate" in s) {
      var _e9 = V(s.defaultViewDate, d, h);
      void 0 !== _e9 && (n.defaultViewDate = _e9), delete s.defaultViewDate;
    }
    if ("weekStart" in s) {
      var _e10 = Number(s.weekStart) % 7;
      isNaN(_e10) || (y = Z(_e10, n, g)), delete s.weekStart;
    }
    if (s.daysOfWeekDisabled && (n.daysOfWeekDisabled = s.daysOfWeekDisabled.reduce(G, []), delete s.daysOfWeekDisabled), s.daysOfWeekHighlighted && (n.daysOfWeekHighlighted = s.daysOfWeekHighlighted.reduce(G, []), delete s.daysOfWeekHighlighted), "weekNumbers" in s) {
      var _e11 = s.weekNumbers;
      if (_e11) {
        var _t4 = "function" == typeof _e11 ? function (t, i) {
          return _e11(new Date(t), i);
        } : Q(_e11 = parseInt(_e11, 10), y);
        _t4 && (g = n.weekNumbers = _e11, n.getWeekNumber = _t4);
      } else g = n.weekNumbers = 0, n.getWeekNumber = null;
      delete s.weekNumbers;
    }
    if ("maxNumberOfDates" in s) {
      var _e12 = parseInt(s.maxNumberOfDates, 10);
      _e12 >= 0 && (n.maxNumberOfDates = _e12, n.multidate = 1 !== _e12), delete s.maxNumberOfDates;
    }
    s.dateDelimiter && (n.dateDelimiter = String(s.dateDelimiter), delete s.dateDelimiter);
    var M = f;
    "maxView" in s && (M = te(s.maxView, f), delete s.maxView), M = m > M ? m : M, M !== f && (f = n.maxView = M);
    var O = w;
    if ("startView" in s && (O = te(s.startView, O), delete s.startView), O < m ? O = m : O > f && (O = f), O !== w && (n.startView = O), s.prevArrow) {
      var _e13 = A(s.prevArrow);
      _e13.childNodes.length > 0 && (n.prevArrow = _e13.childNodes), delete s.prevArrow;
    }
    if (s.nextArrow) {
      var _e14 = A(s.nextArrow);
      _e14.childNodes.length > 0 && (n.nextArrow = _e14.childNodes), delete s.nextArrow;
    }
    if ("disableTouchKeyboard" in s && (n.disableTouchKeyboard = "ontouchstart" in document && !!s.disableTouchKeyboard, delete s.disableTouchKeyboard), s.orientation) {
      var _e15 = s.orientation.toLowerCase().split(/\s+/g);
      n.orientation = {
        x: _e15.find(function (e) {
          return "left" === e || "right" === e;
        }) || "auto",
        y: _e15.find(function (e) {
          return "top" === e || "bottom" === e;
        }) || "auto"
      }, delete s.orientation;
    }
    if ("todayButtonMode" in s) {
      switch (s.todayButtonMode) {
        case 0:
        case 1:
          n.todayButtonMode = s.todayButtonMode;
      }
      delete s.todayButtonMode;
    }
    return Object.entries(s).forEach(function (_ref2) {
      var _ref3 = _slicedToArray(_ref2, 2),
        e = _ref3[0],
        t = _ref3[1];
      void 0 !== t && e in U && (n[e] = t);
    }), n;
  }
  var ne = {
    show: {
      key: "ArrowDown"
    },
    hide: null,
    toggle: {
      key: "Escape"
    },
    prevButton: {
      key: "ArrowLeft",
      ctrlOrMetaKey: !0
    },
    nextButton: {
      key: "ArrowRight",
      ctrlOrMetaKey: !0
    },
    viewSwitch: {
      key: "ArrowUp",
      ctrlOrMetaKey: !0
    },
    clearButton: {
      key: "Backspace",
      ctrlOrMetaKey: !0
    },
    todayButton: {
      key: ".",
      ctrlOrMetaKey: !0
    },
    exitEditMode: {
      key: "ArrowDown",
      ctrlOrMetaKey: !0
    }
  };
  var ae = function ae(e) {
      return e.map(function (e) {
        return "<button type=\"button\" class=\"%buttonClass% ".concat(e, "\" tabindex=\"-1\"></button>");
      }).join("");
    },
    re = r("<div class=\"datepicker\">\n  <div class=\"datepicker-picker\">\n    <div class=\"datepicker-header\">\n      <div class=\"datepicker-title\"></div>\n      <div class=\"datepicker-controls\">\n        ".concat(ae(["prev-button prev-btn", "view-switch", "next-button next-btn"]), "\n      </div>\n    </div>\n    <div class=\"datepicker-main\"></div>\n    <div class=\"datepicker-footer\">\n      <div class=\"datepicker-controls\">\n        ").concat(ae(["today-button today-btn", "clear-button clear-btn"]), "\n      </div>\n    </div>\n  </div>\n</div>")),
    oe = r("<div class=\"days\">\n  <div class=\"days-of-week\">".concat(a("span", 7, {
      "class": "dow"
    }), "</div>\n  <div class=\"datepicker-grid\">").concat(a("span", 42), "</div>\n</div>")),
    de = r("<div class=\"week-numbers calendar-weeks\">\n  <div class=\"days-of-week\"><span class=\"dow\"></span></div>\n  <div class=\"weeks\">".concat(a("span", 6, {
      "class": "week"
    }), "</div>\n</div>"));
  var ce = /*#__PURE__*/function () {
    function ce(e, t) {
      _classCallCheck(this, ce);
      Object.assign(this, t, {
        picker: e,
        element: A('<div class="datepicker-view"></div>').firstChild,
        selected: [],
        isRangeEnd: !!e.datepicker.rangeSideIndex
      }), this.init(this.picker.datepicker.config);
    }
    _createClass(ce, [{
      key: "init",
      value: function init(e) {
        "pickLevel" in e && (this.isMinView = this.id === e.pickLevel), this.setOptions(e), this.updateFocus(), this.updateSelection();
      }
    }, {
      key: "prepareForRender",
      value: function prepareForRender(e, t, i) {
        this.disabled = [];
        var s = this.picker;
        s.setViewSwitchLabel(e), s.setPrevButtonDisabled(t), s.setNextButtonDisabled(i);
      }
    }, {
      key: "setDisabled",
      value: function setDisabled(e, i) {
        i.add("disabled"), t(this.disabled, e);
      }
    }, {
      key: "performBeforeHook",
      value: function performBeforeHook(e, t) {
        var i = this.beforeShow(new Date(t));
        switch (_typeof(i)) {
          case "boolean":
            i = {
              enabled: i
            };
            break;
          case "string":
            i = {
              classes: i
            };
        }
        if (i) {
          var _s3 = e.classList;
          if (!1 === i.enabled && this.setDisabled(t, _s3), i.classes) {
            var _e16 = i.classes.split(/\s+/);
            _s3.add.apply(_s3, _toConsumableArray(_e16)), _e16.includes("disabled") && this.setDisabled(t, _s3);
          }
          i.content && function (e, t) {
            K(e), t instanceof DocumentFragment ? e.appendChild(t) : "string" == typeof t ? e.appendChild(A(t)) : "function" == typeof t.forEach && t.forEach(function (t) {
              e.appendChild(t);
            });
          }(e, i.content);
        }
      }
    }, {
      key: "renderCell",
      value: function renderCell(e, t, i, s, _ref4, r) {
        var n = _ref4.selected,
          a = _ref4.range;
        var o = arguments.length > 6 && arguments[6] !== undefined ? arguments[6] : [];
        e.textContent = t, this.isMinView && (e.dataset.date = s);
        var d = e.classList;
        if (e.className = "datepicker-cell ".concat(this.cellClass), i < this.first ? d.add("prev") : i > this.last && d.add("next"), d.add.apply(d, _toConsumableArray(o)), (r || this.checkDisabled(s, this.id)) && this.setDisabled(s, d), a) {
          var _a = _slicedToArray(a, 2),
            _e17 = _a[0],
            _t5 = _a[1];
          i > _e17 && i < _t5 && d.add("range"), i === _e17 && d.add("range-start"), i === _t5 && d.add("range-end");
        }
        n.includes(i) && d.add("selected"), i === this.focused && d.add("focused"), this.beforeShow && this.performBeforeHook(e, s);
      }
    }, {
      key: "refreshCell",
      value: function refreshCell(e, t, i, _ref5) {
        var _ref6 = _slicedToArray(_ref5, 2),
          s = _ref6[0],
          n = _ref6[1];
        var a = e.classList;
        a.remove("range", "range-start", "range-end", "selected", "focused"), t > s && t < n && a.add("range"), t === s && a.add("range-start"), t === n && a.add("range-end"), i.includes(t) && a.add("selected"), t === this.focused && a.add("focused");
      }
    }, {
      key: "changeFocusedCell",
      value: function changeFocusedCell(e) {
        this.grid.querySelectorAll(".focused").forEach(function (e) {
          e.classList.remove("focused");
        }), this.grid.children[e].classList.add("focused");
      }
    }]);
    return ce;
  }();
  var le = /*#__PURE__*/function (_ce) {
    _inherits(le, _ce);
    var _super = _createSuper(le);
    function le(e) {
      _classCallCheck(this, le);
      return _super.call(this, e, {
        id: 0,
        name: "days",
        cellClass: "day"
      });
    }
    _createClass(le, [{
      key: "init",
      value: function init(e) {
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : !0;
        if (t) {
          var _e18 = A(oe).firstChild;
          this.dow = _e18.firstChild, this.grid = _e18.lastChild, this.element.appendChild(_e18);
        }
        _get(_getPrototypeOf(le.prototype), "init", this).call(this, e);
      }
    }, {
      key: "setOptions",
      value: function setOptions(e) {
        var _this = this;
        var t;
        if ("minDate" in e && (this.minDate = e.minDate), "maxDate" in e && (this.maxDate = e.maxDate), e.checkDisabled && (this.checkDisabled = e.checkDisabled), e.daysOfWeekDisabled && (this.daysOfWeekDisabled = e.daysOfWeekDisabled, t = !0), e.daysOfWeekHighlighted && (this.daysOfWeekHighlighted = e.daysOfWeekHighlighted), "todayHighlight" in e && (this.todayHighlight = e.todayHighlight), "weekStart" in e && (this.weekStart = e.weekStart, this.weekEnd = e.weekEnd, t = !0), e.locale) {
          var _i3 = this.locale = e.locale;
          this.dayNames = _i3.daysMin, this.switchLabelFormat = _i3.titleFormat, t = !0;
        }
        if ("beforeShowDay" in e && (this.beforeShow = "function" == typeof e.beforeShowDay ? e.beforeShowDay : void 0), "weekNumbers" in e) if (e.weekNumbers && !this.weekNumbers) {
          var _e19 = A(de).firstChild;
          this.weekNumbers = {
            element: _e19,
            dow: _e19.firstChild,
            weeks: _e19.lastChild
          }, this.element.insertBefore(_e19, this.element.firstChild);
        } else this.weekNumbers && !e.weekNumbers && (this.element.removeChild(this.weekNumbers.element), this.weekNumbers = null);
        "getWeekNumber" in e && (this.getWeekNumber = e.getWeekNumber), "showDaysOfWeek" in e && (e.showDaysOfWeek ? (_(this.dow), this.weekNumbers && _(this.weekNumbers.dow)) : (W(this.dow), this.weekNumbers && W(this.weekNumbers.dow))), t && Array.from(this.dow.children).forEach(function (e, t) {
          var i = (_this.weekStart + t) % 7;
          e.textContent = _this.dayNames[i], e.className = _this.daysOfWeekDisabled.includes(i) ? "dow disabled" : "dow";
        });
      }
    }, {
      key: "updateFocus",
      value: function updateFocus() {
        var e = new Date(this.picker.viewDate),
          t = e.getFullYear(),
          i = e.getMonth(),
          s = c(t, i, 1),
          n = p(s, this.weekStart, this.weekStart);
        this.first = s, this.last = c(t, i + 1, 0), this.start = n, this.focused = this.picker.viewDate;
      }
    }, {
      key: "updateSelection",
      value: function updateSelection() {
        var _this$picker$datepick = this.picker.datepicker,
          e = _this$picker$datepick.dates,
          t = _this$picker$datepick.rangepicker;
        this.selected = e, t && (this.range = t.dates);
      }
    }, {
      key: "render",
      value: function render() {
        var _this2 = this;
        if (this.today = this.todayHighlight ? d() : void 0, this.prepareForRender(B(this.focused, this.switchLabelFormat, this.locale), this.first <= this.minDate, this.last >= this.maxDate), this.weekNumbers) {
          var _e20 = this.weekStart,
            _t6 = p(this.first, _e20, _e20);
          Array.from(this.weekNumbers.weeks.children).forEach(function (i, s) {
            var n = l(_t6, 7 * s);
            i.textContent = _this2.getWeekNumber(n, _e20), s > 3 && i.classList[n > _this2.last ? "add" : "remove"]("next");
          });
        }
        Array.from(this.grid.children).forEach(function (e, t) {
          var i = l(_this2.start, t),
            s = new Date(i),
            n = s.getDay(),
            a = [];
          _this2.today === i && a.push("today"), _this2.daysOfWeekHighlighted.includes(n) && a.push("highlighted"), _this2.renderCell(e, s.getDate(), i, i, _this2, i < _this2.minDate || i > _this2.maxDate || _this2.daysOfWeekDisabled.includes(n), a);
        });
      }
    }, {
      key: "refresh",
      value: function refresh() {
        var _this3 = this;
        var e = this.range || [];
        Array.from(this.grid.children).forEach(function (t) {
          _this3.refreshCell(t, Number(t.dataset.date), _this3.selected, e);
        });
      }
    }, {
      key: "refreshFocus",
      value: function refreshFocus() {
        this.changeFocusedCell(Math.round((this.focused - this.start) / 864e5));
      }
    }]);
    return le;
  }(ce);
  function he(e, t) {
    if (!e || !e[0] || !e[1]) return;
    var _e21 = _slicedToArray(e, 2),
      _e21$ = _slicedToArray(_e21[0], 2),
      i = _e21$[0],
      s = _e21$[1],
      _e21$2 = _slicedToArray(_e21[1], 2),
      n = _e21$2[0],
      a = _e21$2[1];
    return i > t || n < t ? void 0 : [i === t ? s : -1, n === t ? a : 12];
  }
  var ue = /*#__PURE__*/function (_ce2) {
    _inherits(ue, _ce2);
    var _super2 = _createSuper(ue);
    function ue(e) {
      _classCallCheck(this, ue);
      return _super2.call(this, e, {
        id: 1,
        name: "months",
        cellClass: "month"
      });
    }
    _createClass(ue, [{
      key: "init",
      value: function init(e) {
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : !0;
        t && (this.grid = this.element, this.element.classList.add("months", "datepicker-grid"), this.grid.appendChild(A(a("span", 12, {
          "data-month": function dataMonth(e) {
            return e;
          }
        }))), this.first = 0, this.last = 11), _get(_getPrototypeOf(ue.prototype), "init", this).call(this, e);
      }
    }, {
      key: "setOptions",
      value: function setOptions(e) {
        if (e.locale && (this.monthNames = e.locale.monthsShort), "minDate" in e) if (void 0 === e.minDate) this.minYear = this.minMonth = this.minDate = void 0;else {
          var _t7 = new Date(e.minDate);
          this.minYear = _t7.getFullYear(), this.minMonth = _t7.getMonth(), this.minDate = _t7.setDate(1);
        }
        if ("maxDate" in e) if (void 0 === e.maxDate) this.maxYear = this.maxMonth = this.maxDate = void 0;else {
          var _t8 = new Date(e.maxDate);
          this.maxYear = _t8.getFullYear(), this.maxMonth = _t8.getMonth(), this.maxDate = c(this.maxYear, this.maxMonth + 1, 0);
        }
        e.checkDisabled && (this.checkDisabled = this.isMinView || null === e.datesDisabled ? e.checkDisabled : function () {
          return !1;
        }), "beforeShowMonth" in e && (this.beforeShow = "function" == typeof e.beforeShowMonth ? e.beforeShowMonth : void 0);
      }
    }, {
      key: "updateFocus",
      value: function updateFocus() {
        var e = new Date(this.picker.viewDate);
        this.year = e.getFullYear(), this.focused = e.getMonth();
      }
    }, {
      key: "updateSelection",
      value: function updateSelection() {
        var _this$picker$datepick2 = this.picker.datepicker,
          e = _this$picker$datepick2.dates,
          i = _this$picker$datepick2.rangepicker;
        this.selected = e.reduce(function (e, i) {
          var s = new Date(i),
            n = s.getFullYear(),
            a = s.getMonth();
          return void 0 === e[n] ? e[n] = [a] : t(e[n], a), e;
        }, {}), i && i.dates && (this.range = i.dates.map(function (e) {
          var t = new Date(e);
          return isNaN(t) ? void 0 : [t.getFullYear(), t.getMonth()];
        }));
      }
    }, {
      key: "render",
      value: function render() {
        var _this4 = this;
        this.prepareForRender(this.year, this.year <= this.minYear, this.year >= this.maxYear);
        var e = this.selected[this.year] || [],
          t = this.year < this.minYear || this.year > this.maxYear,
          i = this.year === this.minYear,
          s = this.year === this.maxYear,
          n = he(this.range, this.year);
        Array.from(this.grid.children).forEach(function (a, r) {
          var o = b(new Date(_this4.year, r, 1), 1, _this4.isRangeEnd);
          _this4.renderCell(a, _this4.monthNames[r], r, o, {
            selected: e,
            range: n
          }, t || i && r < _this4.minMonth || s && r > _this4.maxMonth);
        });
      }
    }, {
      key: "refresh",
      value: function refresh() {
        var _this5 = this;
        var e = this.selected[this.year] || [],
          t = he(this.range, this.year) || [];
        Array.from(this.grid.children).forEach(function (i, s) {
          _this5.refreshCell(i, s, e, t);
        });
      }
    }, {
      key: "refreshFocus",
      value: function refreshFocus() {
        this.changeFocusedCell(this.focused);
      }
    }]);
    return ue;
  }(ce);
  var fe = /*#__PURE__*/function (_ce3) {
    _inherits(fe, _ce3);
    var _super3 = _createSuper(fe);
    function fe(e, t) {
      _classCallCheck(this, fe);
      return _super3.call(this, e, t);
    }
    _createClass(fe, [{
      key: "init",
      value: function init(e) {
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : !0;
        var i;
        t && (this.navStep = 10 * this.step, this.beforeShowOption = "beforeShow".concat((i = this.cellClass, _toConsumableArray(i).reduce(function (e, t, i) {
          return e + (i ? t : t.toUpperCase());
        }, ""))), this.grid = this.element, this.element.classList.add(this.name, "datepicker-grid"), this.grid.appendChild(A(a("span", 12)))), _get(_getPrototypeOf(fe.prototype), "init", this).call(this, e);
      }
    }, {
      key: "setOptions",
      value: function setOptions(e) {
        if ("minDate" in e && (void 0 === e.minDate ? this.minYear = this.minDate = void 0 : (this.minYear = k(e.minDate, this.step), this.minDate = c(this.minYear, 0, 1))), "maxDate" in e && (void 0 === e.maxDate ? this.maxYear = this.maxDate = void 0 : (this.maxYear = k(e.maxDate, this.step), this.maxDate = c(this.maxYear, 11, 31))), e.checkDisabled && (this.checkDisabled = this.isMinView || null === e.datesDisabled ? e.checkDisabled : function () {
          return !1;
        }), this.beforeShowOption in e) {
          var _t9 = e[this.beforeShowOption];
          this.beforeShow = "function" == typeof _t9 ? _t9 : void 0;
        }
      }
    }, {
      key: "updateFocus",
      value: function updateFocus() {
        var e = new Date(this.picker.viewDate),
          t = k(e, this.navStep),
          i = t + 9 * this.step;
        this.first = t, this.last = i, this.start = t - this.step, this.focused = k(e, this.step);
      }
    }, {
      key: "updateSelection",
      value: function updateSelection() {
        var _this6 = this;
        var _this$picker$datepick3 = this.picker.datepicker,
          e = _this$picker$datepick3.dates,
          i = _this$picker$datepick3.rangepicker;
        this.selected = e.reduce(function (e, i) {
          return t(e, k(i, _this6.step));
        }, []), i && i.dates && (this.range = i.dates.map(function (e) {
          if (void 0 !== e) return k(e, _this6.step);
        }));
      }
    }, {
      key: "render",
      value: function render() {
        var _this7 = this;
        this.prepareForRender("".concat(this.first, "-").concat(this.last), this.first <= this.minYear, this.last >= this.maxYear), Array.from(this.grid.children).forEach(function (e, t) {
          var i = _this7.start + t * _this7.step,
            s = b(new Date(i, 0, 1), 2, _this7.isRangeEnd);
          e.dataset.year = i, _this7.renderCell(e, i, i, s, _this7, i < _this7.minYear || i > _this7.maxYear);
        });
      }
    }, {
      key: "refresh",
      value: function refresh() {
        var _this8 = this;
        var e = this.range || [];
        Array.from(this.grid.children).forEach(function (t) {
          _this8.refreshCell(t, Number(t.textContent), _this8.selected, e);
        });
      }
    }, {
      key: "refreshFocus",
      value: function refreshFocus() {
        this.changeFocusedCell(Math.round((this.focused - this.start) / this.step));
      }
    }]);
    return fe;
  }(ce);
  function pe(e, t) {
    var i = {
      bubbles: !0,
      cancelable: !0,
      detail: {
        date: e.getDate(),
        viewDate: new Date(e.picker.viewDate),
        viewId: e.picker.currentView.id,
        datepicker: e
      }
    };
    e.element.dispatchEvent(new CustomEvent(t, i));
  }
  function me(e, t) {
    var i = e.config,
      s = e.picker,
      a = s.currentView,
      r = s.viewDate;
    var o;
    switch (a.id) {
      case 0:
        o = h(r, t);
        break;
      case 1:
        o = u(r, t);
        break;
      default:
        o = u(r, t * a.navStep);
    }
    o = n(o, i.minDate, i.maxDate), s.changeFocus(o).render();
  }
  function we(e) {
    var t = e.picker.currentView.id;
    t !== e.config.maxView && e.picker.changeView(t + 1).render();
  }
  function ge(e) {
    e.setDate({
      clear: !0
    });
  }
  function ye(e) {
    var t = d();
    1 === e.config.todayButtonMode ? e.setDate(t, {
      forceRefresh: !0,
      viewDate: t
    }) : e.setFocusedDate(t, !0);
  }
  function De(e) {
    var t = function t() {
        e.config.updateOnBlur ? e.update({
          revert: !0
        }) : e.refresh("input"), e.hide();
      },
      i = e.element;
    Y(i) ? i.addEventListener("blur", t, {
      once: !0
    }) : t();
  }
  function ke(e, t) {
    var i = e.picker,
      s = new Date(i.viewDate),
      n = i.currentView.id,
      a = 1 === n ? h(s, t - s.getMonth()) : u(s, t - s.getFullYear());
    i.changeFocus(a).changeView(n - 1).render();
  }
  function be(e) {
    we(e);
  }
  function ve(e) {
    me(e, -1);
  }
  function xe(e) {
    me(e, 1);
  }
  function Me(e, t) {
    var i = P(t, ".datepicker-cell");
    if (!i || i.classList.contains("disabled")) return;
    var _e$picker$currentView = e.picker.currentView,
      s = _e$picker$currentView.id,
      n = _e$picker$currentView.isMinView,
      a = i.dataset;
    n ? e.setDate(Number(a.date)) : ke(e, Number(1 === s ? a.month : a.year));
  }
  function Oe(e) {
    e.preventDefault();
  }
  var Se = ["left", "top", "right", "bottom"].reduce(function (e, t) {
      return e[t] = "datepicker-orient-".concat(t), e;
    }, {}),
    Ne = function Ne(e) {
      return e ? "".concat(e, "px") : e;
    };
  function Ce(e, t) {
    if ("title" in t && (t.title ? (e.controls.title.textContent = t.title, _(e.controls.title)) : (e.controls.title.textContent = "", W(e.controls.title))), t.prevArrow) {
      var _i4 = e.controls.prevButton;
      K(_i4), t.prevArrow.forEach(function (e) {
        _i4.appendChild(e.cloneNode(!0));
      });
    }
    if (t.nextArrow) {
      var _i5 = e.controls.nextButton;
      K(_i5), t.nextArrow.forEach(function (e) {
        _i5.appendChild(e.cloneNode(!0));
      });
    }
    if (t.locale && (e.controls.todayButton.textContent = t.locale.today, e.controls.clearButton.textContent = t.locale.clear), "todayButton" in t && (t.todayButton ? _(e.controls.todayButton) : W(e.controls.todayButton)), "minDate" in t || "maxDate" in t) {
      var _e$datepicker$config = e.datepicker.config,
        _t10 = _e$datepicker$config.minDate,
        _i6 = _e$datepicker$config.maxDate;
      e.controls.todayButton.disabled = !s(d(), _t10, _i6);
    }
    "clearButton" in t && (t.clearButton ? _(e.controls.clearButton) : W(e.controls.clearButton));
  }
  function Fe(t) {
    var i = t.dates,
      s = t.config,
      a = t.rangeSideIndex;
    return n(i.length > 0 ? e(i) : b(s.defaultViewDate, s.pickLevel, a), s.minDate, s.maxDate);
  }
  function Ve(e, t) {
    "_oldViewDate" in e || t === e.viewDate || (e._oldViewDate = e.viewDate), e.viewDate = t;
    var _e$currentView = e.currentView,
      i = _e$currentView.id,
      s = _e$currentView.year,
      n = _e$currentView.first,
      a = _e$currentView.last,
      r = new Date(t).getFullYear();
    switch (i) {
      case 0:
        return t < n || t > a;
      case 1:
        return r !== s;
      default:
        return r < n || r > a;
    }
  }
  function Be(e) {
    return window.getComputedStyle(e).direction;
  }
  function Ee(e) {
    var t = L(e);
    if (t !== document.body && t) return "visible" !== window.getComputedStyle(t).overflow ? t : Ee(t);
  }
  var Ae = /*#__PURE__*/function () {
    function Ae(e) {
      _classCallCheck(this, Ae);
      var _this$datepicker = this.datepicker = e,
        t = _this$datepicker.config,
        i = _this$datepicker.inputField,
        s = re.replace(/%buttonClass%/g, t.buttonClass),
        n = this.element = A(s).firstChild,
        _n$firstChild$childre = _slicedToArray(n.firstChild.children, 3),
        a = _n$firstChild$childre[0],
        r = _n$firstChild$childre[1],
        o = _n$firstChild$childre[2],
        d = a.firstElementChild,
        _a$lastElementChild$c = _slicedToArray(a.lastElementChild.children, 3),
        c = _a$lastElementChild$c[0],
        l = _a$lastElementChild$c[1],
        h = _a$lastElementChild$c[2],
        _o$firstChild$childre = _slicedToArray(o.firstChild.children, 2),
        u = _o$firstChild$childre[0],
        f = _o$firstChild$childre[1],
        p = {
          title: d,
          prevButton: c,
          viewSwitch: l,
          nextButton: h,
          todayButton: u,
          clearButton: f
        };
      this.main = r, this.controls = p;
      var m = i ? "dropdown" : "inline";
      n.classList.add("datepicker-".concat(m)), Ce(this, t), this.viewDate = Fe(e), H(e, [[n, "mousedown", Oe], [r, "click", Me.bind(null, e)], [p.viewSwitch, "click", be.bind(null, e)], [p.prevButton, "click", ve.bind(null, e)], [p.nextButton, "click", xe.bind(null, e)], [p.todayButton, "click", ye.bind(null, e)], [p.clearButton, "click", ge.bind(null, e)]]), this.views = [new le(this), new ue(this), new fe(this, {
        id: 2,
        name: "years",
        cellClass: "year",
        step: 1
      }), new fe(this, {
        id: 3,
        name: "decades",
        cellClass: "decade",
        step: 10
      })], this.currentView = this.views[t.startView], this.currentView.render(), this.main.appendChild(this.currentView.element), t.container ? t.container.appendChild(this.element) : i.after(this.element);
    }
    _createClass(Ae, [{
      key: "setOptions",
      value: function setOptions(e) {
        Ce(this, e), this.views.forEach(function (t) {
          t.init(e, !1);
        }), this.currentView.render();
      }
    }, {
      key: "detach",
      value: function detach() {
        this.element.remove();
      }
    }, {
      key: "show",
      value: function show() {
        if (this.active) return;
        var e = this.datepicker,
          t = this.element,
          i = e.inputField;
        if (i) {
          var _s4 = Be(i);
          _s4 !== Be(L(t)) ? t.dir = _s4 : t.dir && t.removeAttribute("dir"), this.place(), t.classList.add("active"), e.config.disableTouchKeyboard && i.blur();
        } else t.classList.add("active");
        this.active = !0, pe(e, "show");
      }
    }, {
      key: "hide",
      value: function hide() {
        this.active && (this.datepicker.exitEditMode(), this.element.classList.remove("active"), this.active = !1, pe(this.datepicker, "hide"));
      }
    }, {
      key: "place",
      value: function place() {
        var _this$element = this.element,
          e = _this$element.classList,
          t = _this$element.style;
        t.display = "block";
        var _this$element$getBoun = this.element.getBoundingClientRect(),
          i = _this$element$getBoun.width,
          s = _this$element$getBoun.height,
          n = this.element.offsetParent;
        t.display = "";
        var _this$datepicker2 = this.datepicker,
          a = _this$datepicker2.config,
          r = _this$datepicker2.inputField,
          _r$getBoundingClientR = r.getBoundingClientRect(),
          o = _r$getBoundingClientR.left,
          d = _r$getBoundingClientR.top,
          c = _r$getBoundingClientR.right,
          l = _r$getBoundingClientR.bottom,
          h = _r$getBoundingClientR.width,
          u = _r$getBoundingClientR.height;
        var _a$orientation = a.orientation,
          f = _a$orientation.x,
          p = _a$orientation.y,
          m = o,
          w = d;
        if (n !== document.body && n) {
          var _e22 = n.getBoundingClientRect();
          m -= _e22.left - n.scrollLeft, w -= _e22.top - n.scrollTop;
        } else m += window.scrollX, w += window.scrollY;
        var g = Ee(r);
        var y = 0,
          D = 0,
          _document$documentEle = document.documentElement,
          k = _document$documentEle.clientWidth,
          b = _document$documentEle.clientHeight;
        if (g) {
          var _e23 = g.getBoundingClientRect();
          _e23.top > 0 && (D = _e23.top), _e23.left > 0 && (y = _e23.left), _e23.right < k && (k = _e23.right), _e23.bottom < b && (b = _e23.bottom);
        }
        var v = 0;
        "auto" === f && (o < y ? (f = "left", v = y - o) : o + i > k ? (f = "right", k < c && (v = k - c)) : f = "rtl" === Be(r) ? c - i < y ? "left" : "right" : "left"), "right" === f && (m += h - i), m += v, "auto" === p && (p = d - s > D && l + s > b ? "top" : "bottom"), "top" === p ? w -= s : w += u, e.remove.apply(e, _toConsumableArray(Object.values(Se))), e.add(Se[f], Se[p]), t.left = Ne(m), t.top = Ne(w);
      }
    }, {
      key: "setViewSwitchLabel",
      value: function setViewSwitchLabel(e) {
        this.controls.viewSwitch.textContent = e;
      }
    }, {
      key: "setPrevButtonDisabled",
      value: function setPrevButtonDisabled(e) {
        this.controls.prevButton.disabled = e;
      }
    }, {
      key: "setNextButtonDisabled",
      value: function setNextButtonDisabled(e) {
        this.controls.nextButton.disabled = e;
      }
    }, {
      key: "changeView",
      value: function changeView(e) {
        var t = this.currentView;
        return e !== t.id && (this._oldView || (this._oldView = t), this.currentView = this.views[e], this._renderMethod = "render"), this;
      }
    }, {
      key: "changeFocus",
      value: function changeFocus(e) {
        return this._renderMethod = Ve(this, e) ? "render" : "refreshFocus", this.views.forEach(function (e) {
          e.updateFocus();
        }), this;
      }
    }, {
      key: "update",
      value: function update() {
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : void 0;
        var t = void 0 === e ? Fe(this.datepicker) : e;
        return this._renderMethod = Ve(this, t) ? "render" : "refresh", this.views.forEach(function (e) {
          e.updateFocus(), e.updateSelection();
        }), this;
      }
    }, {
      key: "render",
      value: function render() {
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : !0;
        var t = this.currentView,
          i = this.datepicker,
          s = this._oldView,
          n = new Date(this._oldViewDate),
          a = e && this._renderMethod || "render";
        if (delete this._oldView, delete this._oldViewDate, delete this._renderMethod, t[a](), s && (this.main.replaceChild(t.element, s.element), pe(i, "changeView")), !isNaN(n)) {
          var _e24 = new Date(this.viewDate);
          _e24.getFullYear() !== n.getFullYear() && pe(i, "changeYear"), _e24.getMonth() !== n.getMonth() && pe(i, "changeMonth");
        }
      }
    }]);
    return Ae;
  }();
  function Le(e, t, i, n, a, r) {
    if (s(e, a, r)) {
      if (n(e)) {
        return Le(t(e, i), t, i, n, a, r);
      }
      return e;
    }
  }
  function Ye(e, t, i) {
    var s = e.picker,
      n = s.currentView,
      a = n.step || 1;
    var r,
      o = s.viewDate;
    switch (n.id) {
      case 0:
        o = l(o, i ? 7 * t : t), r = l;
        break;
      case 1:
        o = h(o, i ? 4 * t : t), r = h;
        break;
      default:
        o = u(o, t * (i ? 4 : 1) * a), r = u;
    }
    o = Le(o, r, t < 0 ? -a : a, function (e) {
      return n.disabled.includes(e);
    }, n.minDate, n.maxDate), void 0 !== o && s.changeFocus(o).render();
  }
  function We(e, t) {
    var i = e.config,
      s = e.picker,
      n = e.editMode,
      a = s.active,
      r = t.key,
      o = t.altKey,
      d = t.shiftKey,
      c = t.ctrlKey || t.metaKey,
      l = function l() {
        t.preventDefault(), t.stopPropagation();
      };
    if ("Tab" === r) return void De(e);
    if ("Enter" === r) {
      if (a) {
        if (n) e.exitEditMode({
          update: !0,
          autohide: i.autohide
        });else {
          var _t11 = s.currentView;
          _t11.isMinView ? e.setDate(s.viewDate) : (s.changeView(_t11.id - 1).render(), l());
        }
      } else e.update();
      return;
    }
    var h = i.shortcutKeys,
      u = {
        key: r,
        ctrlOrMetaKey: c,
        altKey: o,
        shiftKey: d
      },
      f = Object.keys(h).find(function (e) {
        var t = h[e];
        return !Object.keys(t).find(function (e) {
          return t[e] !== u[e];
        });
      });
    if (f) {
      var _t12;
      if ("toggle" === f ? _t12 = f : n ? "exitEditMode" === f && (_t12 = f) : a ? "hide" === f ? _t12 = f : "prevButton" === f ? _t12 = [me, [e, -1]] : "nextButton" === f ? _t12 = [me, [e, 1]] : "viewSwitch" === f ? _t12 = [we, [e]] : i.clearButton && "clearButton" === f ? _t12 = [ge, [e]] : i.todayButton && "todayButton" === f && (_t12 = [ye, [e]]) : "show" === f && (_t12 = f), _t12) return Array.isArray(_t12) ? _t12[0].apply(null, _t12[1]) : e[_t12](), void l();
    }
    if (!a || n) return;
    var p = function p(i, s) {
      d || c || o ? e.enterEditMode() : (Ye(e, i, s), t.preventDefault());
    };
    "ArrowLeft" === r ? p(-1, !1) : "ArrowRight" === r ? p(1, !1) : "ArrowUp" === r ? p(-1, !0) : "ArrowDown" === r ? p(1, !0) : ("Backspace" === r || "Delete" === r || r && 1 === r.length && !c) && e.enterEditMode();
  }
  function _e(e) {
    e.config.showOnFocus && !e._showing && e.show();
  }
  function Ke(e, t) {
    var i = t.target;
    (e.picker.active || e.config.showOnClick) && (i._active = Y(i), i._clicking = setTimeout(function () {
      delete i._active, delete i._clicking;
    }, 2e3));
  }
  function Re(e, t) {
    var i = t.target;
    i._clicking && (clearTimeout(i._clicking), delete i._clicking, i._active && e.enterEditMode(), delete i._active, e.config.showOnClick && e.show());
  }
  function je(e, t) {
    t.clipboardData.types.includes("text/plain") && e.enterEditMode();
  }
  function Te(e, t) {
    var i = e.element,
      s = e.picker;
    if (!s.active && !Y(i)) return;
    var n = s.element;
    P(t, function (e) {
      return e === i || e === n;
    }) || De(e);
  }
  function He(e, t) {
    return e.map(function (e) {
      return B(e, t.format, t.locale);
    }).join(t.dateDelimiter);
  }
  function $e(e, t) {
    var i = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : !1;
    if (0 === t.length) return i ? [] : void 0;
    var n = e.config,
      a = e.dates,
      r = e.rangeSideIndex,
      o = n.pickLevel,
      d = n.maxNumberOfDates;
    var c = t.reduce(function (e, t) {
      var i = V(t, n.format, n.locale);
      return void 0 === i || (i = b(i, o, r), !s(i, n.minDate, n.maxDate) || e.includes(i) || n.checkDisabled(i, o) || !(o > 0) && n.daysOfWeekDisabled.includes(new Date(i).getDay()) || e.push(i)), e;
    }, []);
    return 0 !== c.length ? (n.multidate && !i && (c = c.reduce(function (e, t) {
      return a.includes(t) || e.push(t), e;
    }, a.filter(function (e) {
      return !c.includes(e);
    }))), d && c.length > d ? c.slice(-1 * d) : c) : void 0;
  }
  function Ie(e) {
    var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 3;
    var i = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : !0;
    var s = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : void 0;
    var n = e.config,
      a = e.picker,
      r = e.inputField;
    if (2 & t) {
      var _e25 = a.active ? n.pickLevel : n.startView;
      a.update(s).changeView(_e25).render(i);
    }
    1 & t && r && (r.value = He(e.dates, n));
  }
  function Pe(e, t, i) {
    var s = e.config;
    var n = i.clear,
      a = i.render,
      r = i.autohide,
      o = i.revert,
      d = i.forceRefresh,
      c = i.viewDate;
    void 0 === a && (a = !0), a ? void 0 === r && (r = s.autohide) : r = d = !1, c = V(c, s.format, s.locale);
    var l = $e(e, t, n);
    (l || o) && (l && l.toString() !== e.dates.toString() ? (e.dates = l, Ie(e, a ? 3 : 1, !0, c), pe(e, "changeDate")) : Ie(e, d ? 3 : 1, !0, c), r && e.hide());
  }
  function Je(e, t) {
    return t ? function (i) {
      return B(i, t, e.config.locale);
    } : function (e) {
      return new Date(e);
    };
  }
  var Ue = /*#__PURE__*/function () {
    function Ue(e) {
      var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
      var s = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : void 0;
      _classCallCheck(this, Ue);
      e.datepicker = this, this.element = e, this.dates = [];
      var n = this.config = Object.assign({
        buttonClass: t.buttonClass && String(t.buttonClass) || "button",
        container: null,
        defaultViewDate: d(),
        maxDate: void 0,
        minDate: void 0
      }, se(U, this));
      var a;
      if ("INPUT" === e.tagName ? (a = this.inputField = e, a.classList.add("datepicker-input"), t.container && (n.container = t.container instanceof HTMLElement ? t.container : document.querySelector(t.container))) : n.container = e, s) {
        var _e26 = s.inputs.indexOf(a),
          _t13 = s.datepickers;
        if (_e26 < 0 || _e26 > 1 || !Array.isArray(_t13)) throw Error("Invalid rangepicker object.");
        _t13[_e26] = this, this.rangepicker = s, this.rangeSideIndex = _e26;
      }
      this._options = t, Object.assign(n, se(t, this)), n.shortcutKeys = function (e) {
        return Object.keys(ne).reduce(function (t, i) {
          var s = void 0 === e[i] ? ne[i] : e[i],
            n = s && s.key;
          if (!n || "string" != typeof n) return t;
          var a = {
            key: n,
            ctrlOrMetaKey: !!(s.ctrlOrMetaKey || s.ctrlKey || s.metaKey)
          };
          return n.length > 1 && (a.altKey = !!s.altKey, a.shiftKey = !!s.shiftKey), t[i] = a, t;
        }, {});
      }(t.shortcutKeys || {});
      var r = i(e.value || e.dataset.date, n.dateDelimiter);
      delete e.dataset.date;
      var o = $e(this, r);
      o && o.length > 0 && (this.dates = o), a && (a.value = He(this.dates, n));
      var c = this.picker = new Ae(this),
        l = [e, "keydown", We.bind(null, this)];
      a ? H(this, [l, [a, "focus", _e.bind(null, this)], [a, "mousedown", Ke.bind(null, this)], [a, "click", Re.bind(null, this)], [a, "paste", je.bind(null, this)], [document, "mousedown", Te.bind(null, this)], [window, "resize", c.place.bind(c)]]) : (H(this, [l]), this.show());
    }
    _createClass(Ue, [{
      key: "active",
      get: function get() {
        return !(!this.picker || !this.picker.active);
      }
    }, {
      key: "pickerElement",
      get: function get() {
        return this.picker ? this.picker.element : void 0;
      }
    }, {
      key: "setOptions",
      value: function setOptions(e) {
        var t = se(e, this);
        Object.assign(this._options, e), Object.assign(this.config, t), this.picker.setOptions(t), Ie(this, 3);
      }
    }, {
      key: "show",
      value: function show() {
        if (this.inputField) {
          var _e27 = this.config,
            _t14 = this.inputField;
          if (_t14.disabled || _t14.readOnly && !_e27.enableOnReadonly) return;
          Y(_t14) || _e27.disableTouchKeyboard || (this._showing = !0, _t14.focus(), delete this._showing);
        }
        this.picker.show();
      }
    }, {
      key: "hide",
      value: function hide() {
        this.inputField && (this.picker.hide(), this.picker.update().changeView(this.config.startView).render());
      }
    }, {
      key: "toggle",
      value: function toggle() {
        this.picker.active ? this.inputField && this.picker.hide() : this.show();
      }
    }, {
      key: "destroy",
      value: function destroy() {
        this.hide(), $(this), this.picker.detach();
        var e = this.element;
        return e.classList.remove("datepicker-input"), delete e.datepicker, this;
      }
    }, {
      key: "getDate",
      value: function getDate() {
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : void 0;
        var t = Je(this, e);
        return this.config.multidate ? this.dates.map(t) : this.dates.length > 0 ? t(this.dates[0]) : void 0;
      }
    }, {
      key: "setDate",
      value: function setDate() {
        for (var _len2 = arguments.length, t = new Array(_len2), _key2 = 0; _key2 < _len2; _key2++) {
          t[_key2] = arguments[_key2];
        }
        var i = [].concat(t),
          s = {},
          n = e(t);
        !n || "object" != _typeof(n) || Array.isArray(n) || n instanceof Date || Object.assign(s, i.pop());
        Pe(this, Array.isArray(i[0]) ? i[0] : i, s);
      }
    }, {
      key: "update",
      value: function update() {
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : void 0;
        if (!this.inputField) return;
        var t = Object.assign(e || {}, {
          clear: !0,
          render: !0,
          viewDate: void 0
        });
        Pe(this, i(this.inputField.value, this.config.dateDelimiter), t);
      }
    }, {
      key: "getFocusedDate",
      value: function getFocusedDate() {
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : void 0;
        return Je(this, e)(this.picker.viewDate);
      }
    }, {
      key: "setFocusedDate",
      value: function setFocusedDate(e) {
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : !1;
        var i = this.config,
          s = this.picker,
          n = this.active,
          a = this.rangeSideIndex,
          r = i.pickLevel,
          o = V(e, i.format, i.locale);
        void 0 !== o && (s.changeFocus(b(o, r, a)), n && t && s.changeView(r), s.render());
      }
    }, {
      key: "refresh",
      value: function refresh() {
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : void 0;
        var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : !1;
        var i;
        e && "string" != typeof e && (t = e, e = void 0), i = "picker" === e ? 2 : "input" === e ? 1 : 3, Ie(this, i, !t);
      }
    }, {
      key: "enterEditMode",
      value: function enterEditMode() {
        var e = this.inputField;
        e && !e.readOnly && this.picker.active && !this.editMode && (this.editMode = !0, e.classList.add("in-edit"));
      }
    }, {
      key: "exitEditMode",
      value: function exitEditMode() {
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : void 0;
        if (!this.inputField || !this.editMode) return;
        var t = Object.assign({
          update: !1
        }, e);
        delete this.editMode, this.inputField.classList.remove("in-edit"), t.update && this.update(t);
      }
    }], [{
      key: "formatDate",
      value: function formatDate(e, t, i) {
        return B(e, t, i && J[i] || J.en);
      }
    }, {
      key: "parseDate",
      value: function parseDate(e, t, i) {
        return V(e, t, i && J[i] || J.en);
      }
    }, {
      key: "locales",
      get: function get() {
        return J;
      }
    }]);
    return Ue;
  }();
  function qe(e) {
    var t = Object.assign({}, e);
    return delete t.inputs, delete t.allowOneSidedRange, delete t.maxNumberOfDates, t;
  }
  function ze(e, t) {
    if (e._updating) return;
    e._updating = !0;
    var i = t.target;
    if (void 0 === i.datepicker) return;
    var s = e.datepickers,
      _s5 = _slicedToArray(s, 2),
      n = _s5[0],
      a = _s5[1],
      r = {
        render: !1
      },
      o = e.inputs.indexOf(i),
      d = 0 === o ? 1 : 0,
      c = s[o].dates[0],
      l = s[d].dates[0];
    void 0 !== c && void 0 !== l ? 0 === o && c > l ? (n.setDate(l, r), a.setDate(c, r)) : 1 === o && c < l && (n.setDate(c, r), a.setDate(l, r)) : e.allowOneSidedRange || void 0 === c && void 0 === l || (r.clear = !0, s[d].setDate(s[o].dates, r)), s.forEach(function (e) {
      e.picker.update().render();
    }), delete e._updating;
  }
  window.Datepicker = Ue, window.DateRangePicker = /*#__PURE__*/function () {
    function _class(e) {
      var _this9 = this;
      var t = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
      _classCallCheck(this, _class);
      var i = Array.isArray(t.inputs) ? t.inputs : Array.from(e.querySelectorAll("input"));
      if (i.length < 2) return;
      e.rangepicker = this, this.element = e, this.inputs = i = i.slice(0, 2), Object.freeze(i), this.allowOneSidedRange = !!t.allowOneSidedRange;
      var s = ze.bind(null, this),
        n = qe(t),
        a = this.datepickers = [];
      i.forEach(function (e) {
        !function (e, t, i, s) {
          H(e, [[i, "changeDate", t]]), new Ue(i, s, e);
        }(_this9, s, e, n);
      }), Object.freeze(a), Object.defineProperty(this, "dates", {
        get: function get() {
          return a.map(function (e) {
            return e.dates[0];
          });
        }
      }), a[0].dates.length > 0 ? ze(this, {
        target: i[0]
      }) : a[1].dates.length > 0 && ze(this, {
        target: i[1]
      });
    }
    _createClass(_class, [{
      key: "setOptions",
      value: function setOptions(e) {
        this.allowOneSidedRange = !!e.allowOneSidedRange;
        var t = qe(e);
        this.datepickers.forEach(function (e) {
          e.setOptions(t);
        });
      }
    }, {
      key: "destroy",
      value: function destroy() {
        this.datepickers.forEach(function (e) {
          e.destroy();
        }), $(this), delete this.element.rangepicker;
      }
    }, {
      key: "getDates",
      value: function getDates() {
        var _this10 = this;
        var e = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : void 0;
        var t = e ? function (t) {
          return B(t, e, _this10.datepickers[0].config.locale);
        } : function (e) {
          return new Date(e);
        };
        return this.dates.map(function (e) {
          return void 0 === e ? e : t(e);
        });
      }
    }, {
      key: "setDates",
      value: function setDates(e, t) {
        var _this$datepickers = _slicedToArray(this.datepickers, 2),
          i = _this$datepickers[0],
          s = _this$datepickers[1],
          _this$inputs = _slicedToArray(this.inputs, 2),
          n = _this$inputs[0],
          a = _this$inputs[1],
          _this$dates = _slicedToArray(this.dates, 2),
          r = _this$dates[0],
          o = _this$dates[1];
        this._updating = !0, i.setDate(e), s.setDate(t), delete this._updating, s.dates[0] !== o ? ze(this, {
          target: a
        }) : i.dates[0] !== r && ze(this, {
          target: n
        });
      }
    }]);
    return _class;
  }();
}();

/***/ }),

/***/ "./resources/js/_swiper-bundle.min.js":
/*!********************************************!*\
  !*** ./resources/js/_swiper-bundle.min.js ***!
  \********************************************/
/***/ (() => {
/* BEGIN PINNED SWIPER */
/**
 * Swiper 14.4.0
 * Most modern mobile touch slider and framework with hardware accelerated transitions
 * https://swiperjs.com
 *
 * Copyright 2014-2026 Vladimir Kharlampidi
 *
 * Released under the MIT License
 *
 * Released on: October 30, 2026
 */

var Swiper = (function () {
    'use strict';

    function classesToTokens(classes = '') {
        return classes
            .trim()
            .split(' ')
            .filter((c) => !!c.trim());
    }

    function deleteProps(obj) {
        Object.keys(obj).forEach((key) => {
            try {
                obj[key] = null;
            }
            catch {
                // no getter for object
            }
            try {
                delete obj[key];
            }
            catch {
                // something got wrong
            }
        });
    }
    function nextTick(callback, delay = 0) {
        return setTimeout(callback, delay);
    }
    function now() {
        return Date.now();
    }
    function getComputedStyle$1(el) {
        return window.getComputedStyle(el, null);
    }
    function getTranslate(el, axis = 'x') {
        const style = getComputedStyle$1(el);
        const transform = style.transform || style.webkitTransform;
        if (!transform || transform === 'none')
            return 0;
        const matrix = new DOMMatrixReadOnly(transform);
        return axis === 'x' ? matrix.m41 : matrix.m42;
    }
    function isObject(o) {
        // `constructor === Object` would be false for a plain object created in another realm
        // (params built in the parent page, Swiper running inside an iframe), which makes extend()
        // replace a nested defaults object instead of merging into it.
        return (typeof o === 'object' &&
            o !== null &&
            !!o.constructor &&
            Object.prototype.toString.call(o).slice(8, -1) === 'Object');
    }
    function isHTMLElement(el) {
        // A bare `instanceof HTMLElement` is false for an element from another window (same-origin
        // iframe, e.g. the WordPress block editor canvas), so check against the element's own realm.
        if (!el || typeof el !== 'object')
            return false;
        const view = el.ownerDocument?.defaultView;
        const Ctor = view?.HTMLElement ?? (typeof HTMLElement !== 'undefined' ? HTMLElement : undefined);
        return !!Ctor && el instanceof Ctor;
    }
    function isNode(node) {
        if (typeof HTMLElement !== 'undefined' && node instanceof HTMLElement)
            return true;
        return (!!node &&
            typeof node === 'object' &&
            (node.nodeType === 1 || node.nodeType === 11));
    }
    function extend(target, ...sources) {
        const to = Object(target);
        for (let i = 0; i < sources.length; i += 1) {
            const nextSource = sources[i];
            if (nextSource === undefined || nextSource === null || isNode(nextSource))
                continue;
            const sourceObj = nextSource;
            const keysArray = Object.keys(Object(sourceObj));
            for (let nextIndex = 0, len = keysArray.length; nextIndex < len; nextIndex += 1) {
                const nextKey = keysArray[nextIndex];
                if (nextKey === '__proto__' || nextKey === 'constructor' || nextKey === 'prototype') {
                    continue;
                }
                const desc = Object.getOwnPropertyDescriptor(sourceObj, nextKey);
                if (!desc || !desc.enumerable)
                    continue;
                const sourceVal = sourceObj[nextKey];
                if (isObject(to[nextKey]) && isObject(sourceVal)) {
                    if (sourceVal.__swiper__) {
                        to[nextKey] = sourceVal;
                    }
                    else {
                        extend(to[nextKey], sourceVal);
                    }
                }
                else if (!isObject(to[nextKey]) && isObject(sourceVal)) {
                    to[nextKey] = {};
                    if (sourceVal.__swiper__) {
                        to[nextKey] = sourceVal;
                    }
                    else {
                        extend(to[nextKey], sourceVal);
                    }
                }
                else {
                    to[nextKey] = sourceVal;
                }
            }
        }
        return to;
    }
    function setCSSProperty(el, varName, varValue) {
        el.style.setProperty(varName, varValue);
    }
    function getSlideTransformEl(slideEl) {
        const direct = slideEl.querySelector('.swiper-slide-transform');
        if (direct)
            return direct;
        if (slideEl.shadowRoot) {
            const shadowed = slideEl.shadowRoot.querySelector('.swiper-slide-transform');
            if (shadowed)
                return shadowed;
        }
        return slideEl;
    }
    function elementChildren(element, selector = '') {
        const children = [...element.children];
        if (element instanceof HTMLSlotElement) {
            children.push(...element.assignedElements());
        }
        return selector ? children.filter((el) => el.matches(selector)) : children;
    }
    function elementIsChildOfSlot(el, slot) {
        const queue = [slot];
        while (queue.length > 0) {
            const cur = queue.shift();
            if (el === cur)
                return true;
            queue.push(...cur.children, ...(cur.shadowRoot ? cur.shadowRoot.children : []), ...(cur.assignedElements
                ? cur.assignedElements()
                : []));
        }
        return false;
    }
    function elementIsChildOf(el, parent) {
        let isChild = parent.contains(el);
        if (!isChild && parent instanceof HTMLSlotElement) {
            const children = [...parent.assignedElements()];
            isChild = children.includes(el);
            if (!isChild)
                isChild = elementIsChildOfSlot(el, parent);
        }
        return isChild;
    }
    function showWarning(text) {
        try {
            console.warn(text);
        }
        catch {
            // err
        }
    }
    function createElement(tag, classes = []) {
        const el = document.createElement(tag);
        el.classList.add(...(Array.isArray(classes) ? classes : classesToTokens(classes)));
        return el;
    }
    // Viewport-relative on purpose: every caller either compares against viewport quantities
    // or adds window.scrollX/Y itself, so folding the scroll offset in here double-counts.
    function elementOffset(el) {
        const box = el.getBoundingClientRect();
        return {
            top: box.top - (el.clientTop || 0),
            left: box.left - (el.clientLeft || 0),
        };
    }
    function elementPrevAll(el, selector) {
        const prevEls = [];
        let prev = el.previousElementSibling;
        while (prev) {
            if (!selector || prev.matches(selector))
                prevEls.push(prev);
            prev = prev.previousElementSibling;
        }
        return prevEls;
    }
    function elementNextAll(el, selector) {
        const nextEls = [];
        let next = el.nextElementSibling;
        while (next) {
            if (!selector || next.matches(selector))
                nextEls.push(next);
            next = next.nextElementSibling;
        }
        return nextEls;
    }
    function elementStyle(el, prop) {
        return window.getComputedStyle(el, null).getPropertyValue(prop);
    }
    function elementIndex(el) {
        if (!el || !el.parentNode)
            return undefined;
        return [...el.parentNode.children].indexOf(el);
    }
    function elementParents(el, selector) {
        const parents = [];
        let parent = el.parentElement;
        while (parent) {
            if (!selector || parent.matches(selector))
                parents.push(parent);
            parent = parent.parentElement;
        }
        return parents;
    }
    function elementTransitionEnd(el, callback) {
        if (!callback)
            return;
        el.addEventListener('transitionend', function fireCallBack(e) {
            if (e.target !== el)
                return;
            el.removeEventListener('transitionend', fireCallBack);
            callback.call(el, e);
        });
    }
    function elementOuterSize(el, size, includeMargins) {
        {
            const style = window.getComputedStyle(el, null);
            return (el[size === 'width' ? 'offsetWidth' : 'offsetHeight'] +
                parseFloat(style.getPropertyValue(size === 'width' ? 'margin-right' : 'margin-top')) +
                parseFloat(style.getPropertyValue(size === 'width' ? 'margin-left' : 'margin-bottom')));
        }
    }
    function makeElementsArray(el) {
        return (Array.isArray(el) ? el : [el]).filter((e) => !!e);
    }
    function getRotateFix(swiper) {
        return (v) => {
            if (Math.abs(v) > 0 && swiper.browser && swiper.browser.need3dFix && Math.abs(v) % 90 === 0) {
                return v + 0.001;
            }
            return v;
        };
    }
    function setInnerHTML(el, html = '') {
        const tt = globalThis.trustedTypes;
        if (typeof tt !== 'undefined') {
            el.innerHTML = tt.createPolicy('html', { createHTML: (s) => s }).createHTML(html);
        }
        else {
            el.innerHTML = html;
        }
    }

    let supportCached;
    function calcSupport() {
        if (typeof window === 'undefined')
            return { touch: false };
        return {
            touch: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
        };
    }
    function getSupport() {
        if (!supportCached)
            supportCached = calcSupport();
        return supportCached;
    }

    let deviceCached;
    function calcDevice({ userAgent } = {}) {
        if (typeof window === 'undefined')
            return { ios: false, android: false };
        const support = getSupport();
        const platform = navigator.platform;
        const ua = userAgent || navigator.userAgent;
        const device = { ios: false, android: false };
        const isAndroid = /(Android);?[\s/]+([\d.]+)?/.test(ua);
        const isIPhoneOrIPod = /(iPhone\sOS|iOS|iPod)/.test(ua);
        const isIPadDirect = /iPad/.test(ua);
        // iPad on iPadOS 13+ reports as MacIntel; distinguish from a real Mac by touch capability.
        const isIPadMasquerade = platform === 'MacIntel' && support.touch && navigator.maxTouchPoints > 1;
        const isIPad = isIPadDirect || isIPadMasquerade;
        const isWindows = platform === 'Win32';
        if (isAndroid && !isWindows) {
            device.os = 'android';
            device.android = true;
        }
        if (isIPad || isIPhoneOrIPod) {
            device.os = 'ios';
            device.ios = true;
        }
        return device;
    }
    function getDevice(overrides = {}) {
        if (!deviceCached)
            deviceCached = calcDevice(overrides);
        return deviceCached;
    }

    let browserCached;
    function calcBrowser() {
        if (typeof window === 'undefined') {
            return { isSafari: false, isWebView: false, need3dFix: false };
        }
        const device = getDevice();
        const ua = navigator.userAgent;
        const uaLower = ua.toLowerCase();
        const isSafari = uaLower.includes('safari') && !uaLower.includes('chrome') && !uaLower.includes('android');
        const isWebView = /(iPhone|iPod|iPad).*AppleWebKit(?!.*Safari)/i.test(ua);
        // 3D transform glitches still affect iOS WebView and Safari at the baseline (16.4+).
        const need3dFix = isSafari || (isWebView && device.ios);
        return { isSafari, isWebView, need3dFix };
    }
    function getBrowser() {
        if (!browserCached)
            browserCached = calcBrowser();
        return browserCached;
    }

    const processLazyPreloader = (swiper, imageEl) => {
        if (!swiper || swiper.destroyed || !swiper.params || !swiper.params.lazyPreload)
            return;
        const slideSelector = () => (swiper.isElement ? 'swiper-slide' : `.${swiper.params.slideClass}`);
        const slideEl = imageEl.closest(slideSelector());
        if (slideEl) {
            let lazyEl = slideEl.querySelector(`.${swiper.params.lazyPreloaderClass}`);
            if (!lazyEl && swiper.isElement) {
                if (slideEl.shadowRoot) {
                    lazyEl = slideEl.shadowRoot.querySelector(`.${swiper.params.lazyPreloaderClass}`);
                }
                else {
                    requestAnimationFrame(() => {
                        if (slideEl.shadowRoot) {
                            const innerLazy = slideEl.shadowRoot.querySelector(`.${swiper.params.lazyPreloaderClass}`);
                            if (innerLazy && !innerLazy.lazyPreloaderManaged)
                                innerLazy.remove();
                        }
                    });
                }
            }
            if (lazyEl && !lazyEl.lazyPreloaderManaged)
                lazyEl.remove();
        }
    };
    const unlazy = (swiper, index) => {
        if (!swiper.slides[index])
            return;
        const imageEl = swiper.slides[index].querySelector('[loading="lazy"]');
        if (imageEl)
            imageEl.removeAttribute('loading');
    };
    const preload = (swiper) => {
        if (!swiper || swiper.destroyed || !swiper.params || !swiper.params.lazyPreload)
            return;
        let amount = swiper.params.lazyPreloadPrevNext;
        const len = swiper.slides.length;
        if (!len || !amount || amount < 0)
            return;
        amount = Math.min(amount, len);
        const slidesPerView = swiper.params.slidesPerView === 'auto'
            ? swiper.slidesPerViewDynamic()
            : Math.ceil(swiper.params.slidesPerView);
        const activeIndex = swiper.activeIndex;
        if (swiper.params.grid && (swiper.params.grid.rows ?? 1) > 1) {
            const activeColumn = activeIndex;
            const preloadColumns = [activeColumn - amount];
            preloadColumns.push(...Array.from({ length: amount }).map((_, i) => activeColumn + slidesPerView + i));
            swiper.slides.forEach((slideEl, i) => {
                if (slideEl.column !== undefined && preloadColumns.includes(slideEl.column))
                    unlazy(swiper, i);
            });
            return;
        }
        const slideIndexLastInView = activeIndex + slidesPerView - 1;
        if (swiper.params.rewind || swiper.params.loop) {
            for (let i = activeIndex - amount; i <= slideIndexLastInView + amount; i += 1) {
                const realIndex = ((i % len) + len) % len;
                if (realIndex < activeIndex || realIndex > slideIndexLastInView)
                    unlazy(swiper, realIndex);
            }
        }
        else {
            for (let i = Math.max(activeIndex - amount, 0); i <= Math.min(slideIndexLastInView + amount, len - 1); i += 1) {
                if (i !== activeIndex && (i > slideIndexLastInView || i < activeIndex)) {
                    unlazy(swiper, i);
                }
            }
        }
    };

    function getBreakpoint(breakpoints, base = 'window', containerEl) {
        if (!breakpoints || (base === 'container' && !containerEl))
            return undefined;
        let breakpoint = false;
        const currentHeight = base === 'window' ? window.innerHeight : containerEl.clientHeight;
        const points = Object.keys(breakpoints).map((point) => {
            if (typeof point === 'string' && point.indexOf('@') === 0) {
                const minRatio = parseFloat(point.substr(1));
                const value = currentHeight * minRatio;
                return { value, point };
            }
            return { value: point, point };
        });
        points.sort((a, b) => parseInt(String(a.value), 10) - parseInt(String(b.value), 10));
        for (let i = 0; i < points.length; i += 1) {
            const { point, value } = points[i];
            if (base === 'window') {
                if (window.matchMedia(`(min-width: ${value}px)`).matches) {
                    breakpoint = point;
                }
            }
            else if (value <= containerEl.clientWidth) {
                breakpoint = point;
            }
        }
        return breakpoint || 'max';
    }

    const isGridEnabled = (swiper, params) => {
        return !!(swiper.grid && params.grid && params.grid.rows > 1);
    };
    function setBreakpoint() {
        const swiper = this;
        const { realIndex, initialized, params, el } = swiper;
        const breakpoints = params.breakpoints;
        if (!breakpoints || (breakpoints && Object.keys(breakpoints).length === 0))
            return;
        // Get breakpoint for window/container width and update parameters
        const breakpointsBase = params.breakpointsBase === 'window' || !params.breakpointsBase
            ? params.breakpointsBase
            : 'container';
        const breakpointContainer = ['window', 'container'].includes(params.breakpointsBase) || !params.breakpointsBase
            ? swiper.el
            : document.querySelector(params.breakpointsBase);
        const breakpoint = swiper.getBreakpoint(breakpoints, breakpointsBase, breakpointContainer);
        if (!breakpoint || swiper.currentBreakpoint === breakpoint)
            return;
        const breakpointsRecord = breakpoints;
        const breakpointOnlyParams = breakpoint in breakpointsRecord ? breakpointsRecord[breakpoint] : undefined;
        const breakpointParams = breakpointOnlyParams || swiper.originalParams;
        const wasMultiRow = isGridEnabled(swiper, params);
        const isMultiRow = isGridEnabled(swiper, breakpointParams);
        const wasGrabCursor = swiper.params.grabCursor;
        const isGrabCursor = breakpointParams.grabCursor;
        const wasEnabled = params.enabled;
        if (wasMultiRow && !isMultiRow) {
            el.classList.remove(`${params.containerModifierClass}grid`, `${params.containerModifierClass}grid-column`);
            swiper.emitContainerClasses();
        }
        else if (!wasMultiRow && isMultiRow) {
            el.classList.add(`${params.containerModifierClass}grid`);
            if ((breakpointParams.grid.fill && breakpointParams.grid.fill === 'column') ||
                (!breakpointParams.grid.fill && params.grid.fill === 'column')) {
                el.classList.add(`${params.containerModifierClass}grid-column`);
            }
            swiper.emitContainerClasses();
        }
        if (wasGrabCursor && !isGrabCursor) {
            swiper.unsetGrabCursor();
        }
        else if (!wasGrabCursor && isGrabCursor) {
            swiper.setGrabCursor();
        }
        const moduleOpt = (opts, prop) => opts[prop];
        ['navigation', 'pagination', 'scrollbar'].forEach((prop) => {
            const bpOpts = moduleOpt(breakpointParams, prop);
            if (typeof bpOpts === 'undefined')
                return;
            const paramsOpts = moduleOpt(params, prop);
            const wasModuleEnabled = typeof paramsOpts === 'object' && paramsOpts !== null && paramsOpts.enabled;
            const isModuleEnabled = typeof bpOpts === 'object' && bpOpts !== null && bpOpts.enabled;
            const moduleApi = swiper[prop];
            if (wasModuleEnabled && !isModuleEnabled)
                moduleApi?.disable?.();
            if (!wasModuleEnabled && isModuleEnabled)
                moduleApi?.enable?.();
        });
        const directionChanged = breakpointParams.direction && breakpointParams.direction !== params.direction;
        const needsReLoop = params.loop && (breakpointParams.slidesPerView !== params.slidesPerView || directionChanged);
        const wasLoop = params.loop;
        if (directionChanged && initialized) {
            swiper.changeDirection();
        }
        extend(swiper.params, breakpointParams);
        const isEnabled = swiper.params.enabled;
        const hasLoop = swiper.params.loop;
        Object.assign(swiper, {
            allowTouchMove: swiper.params.allowTouchMove,
            allowSlideNext: swiper.params.allowSlideNext,
            allowSlidePrev: swiper.params.allowSlidePrev,
        });
        if (wasEnabled && !isEnabled) {
            swiper.disable();
        }
        else if (!wasEnabled && isEnabled) {
            swiper.enable();
        }
        swiper.currentBreakpoint = breakpoint;
        swiper.emit('_beforeBreakpoint', breakpointParams);
        if (initialized) {
            // Lay out with the new params before loopCreate(), so loopFix() sees current sizes and
            // isLocked state (a slider locked by watchOverflow skips loop entirely, #8228)
            if (needsReLoop) {
                swiper.loopDestroy();
                swiper.updateSlides();
                swiper.loopCreate(realIndex);
            }
            else if (!wasLoop && hasLoop) {
                swiper.updateSlides();
                swiper.loopCreate(realIndex);
            }
            else if (wasLoop && !hasLoop) {
                swiper.loopDestroy();
            }
        }
        swiper.emit('breakpoint', breakpointParams);
    }

    var breakpoints = { setBreakpoint, getBreakpoint };

    function checkOverflow() {
        const swiper = this;
        const { isLocked: wasLocked, params } = swiper;
        const { slidesOffsetBefore } = params;
        if (slidesOffsetBefore) {
            const lastSlideIndex = swiper.slides.length - 1;
            const lastSlideRightEdge = swiper.slidesGrid[lastSlideIndex] +
                swiper.slidesSizesGrid[lastSlideIndex] +
                slidesOffsetBefore * 2;
            swiper.isLocked = swiper.size > lastSlideRightEdge;
        }
        else {
            swiper.isLocked = swiper.snapGrid.length === 1;
        }
        if (params.allowSlideNext === true) {
            swiper.allowSlideNext = !swiper.isLocked;
        }
        if (params.allowSlidePrev === true) {
            swiper.allowSlidePrev = !swiper.isLocked;
        }
        if (wasLocked && wasLocked !== swiper.isLocked) {
            swiper.isEnd = false;
        }
        if (wasLocked !== swiper.isLocked) {
            swiper.emit(swiper.isLocked ? 'lock' : 'unlock');
        }
    }
    var checkOverflow$1 = { checkOverflow };

    function prepareClasses(entries, prefix) {
        const resultClasses = [];
        entries.forEach((item) => {
            if (typeof item === 'object') {
                Object.keys(item).forEach((classNames) => {
                    if (item[classNames]) {
                        resultClasses.push(prefix + classNames);
                    }
                });
            }
            else if (typeof item === 'string') {
                resultClasses.push(prefix + item);
            }
        });
        return resultClasses;
    }
    function addClasses() {
        const swiper = this;
        const { classNames, params, rtl, el, device } = swiper;
        // oxfmt-ignore
        const suffixes = prepareClasses([
            'initialized',
            params.direction,
            { 'free-mode': swiper.params.freeMode && params.freeMode.enabled },
            { 'autoheight': params.autoHeight },
            { 'rtl': rtl },
            { 'grid': params.grid && params.grid.rows > 1 },
            { 'grid-column': params.grid && params.grid.rows > 1 && params.grid.fill === 'column' },
            { 'android': device.android },
            { 'ios': device.ios },
            { 'css-mode': params.cssMode },
            { 'centered': params.cssMode && params.centeredSlides },
            { 'watch-progress': params.watchSlidesProgress },
        ], params.containerModifierClass);
        classNames.push(...suffixes);
        el.classList.add(...classNames);
        swiper.emitContainerClasses();
    }

    function removeClasses() {
        const swiper = this;
        const { el, classNames } = swiper;
        if (!el || typeof el === 'string')
            return;
        el.classList.remove(...classNames);
        swiper.emitContainerClasses();
    }

    var classes = { addClasses, removeClasses };

    const defaults = {
        init: true,
        direction: 'horizontal',
        oneWayMovement: false,
        swiperElementNodeName: 'SWIPER-CONTAINER',
        touchEventsTarget: 'wrapper',
        initialSlide: 0,
        speed: 300,
        cssMode: false,
        updateOnWindowResize: true,
        resizeObserver: true,
        nested: false,
        createElements: false,
        eventsPrefix: 'swiper',
        enabled: true,
        focusableElements: 'input, select, option, textarea, button, video, label',
        // Overrides
        width: null,
        height: null,
        //
        preventInteractionOnTransition: false,
        // ssr
        userAgent: null,
        url: null,
        // To support iOS's swipe-to-go-back gesture (when being used in-app).
        edgeSwipeDetection: false,
        edgeSwipeThreshold: 20,
        // Autoheight
        autoHeight: false,
        // Set wrapper width
        setWrapperSize: false,
        // Virtual Translate
        virtualTranslate: false,
        // Effects
        effect: 'slide',
        // Breakpoints
        breakpoints: undefined,
        breakpointsBase: 'window',
        // Slides grid
        spaceBetween: 0,
        slidesPerView: 1,
        slidesPerGroup: 1,
        slidesPerGroupSkip: 0,
        slidesPerGroupAuto: false,
        centeredSlides: false,
        centeredSlidesBounds: false,
        slidesOffsetBefore: 0,
        slidesOffsetAfter: 0,
        normalizeSlideIndex: true,
        centerInsufficientSlides: false,
        snapToSlideEdge: false,
        // Disable swiper and hide navigation when container not overflow
        watchOverflow: true,
        // Round length
        roundLengths: false,
        // Touches
        touchRatio: 1,
        touchAngle: 45,
        simulateTouch: true,
        shortSwipes: true,
        longSwipes: true,
        longSwipesRatio: 0.5,
        longSwipesMs: 300,
        followFinger: true,
        allowTouchMove: true,
        threshold: 5,
        touchMoveStopPropagation: false,
        touchStartPreventDefault: true,
        touchStartForcePreventDefault: false,
        touchReleaseOnEdges: false,
        // Unique Navigation Elements
        uniqueNavElements: true,
        // Resistance
        resistance: true,
        resistanceRatio: 0.85,
        // Progress
        watchSlidesProgress: false,
        // Cursor
        grabCursor: false,
        // Clicks
        preventClicks: true,
        preventClicksPropagation: true,
        slideToClickedSlide: false,
        // loop
        loop: false,
        loopAddBlankSlides: true,
        loopAdditionalSlides: 0,
        loopPreventsSliding: true,
        // rewind
        rewind: false,
        // Swiping/no swiping
        allowSlidePrev: true,
        allowSlideNext: true,
        swipeHandler: null,
        noSwiping: true,
        noSwipingClass: 'swiper-no-swiping',
        noSwipingSelector: null,
        // Passive Listeners
        passiveListeners: true,
        maxBackfaceHiddenSlides: 10,
        // NS
        containerModifierClass: 'swiper-',
        slideClass: 'swiper-slide',
        slideBlankClass: 'swiper-slide-blank',
        slideActiveClass: 'swiper-slide-active',
        slideVisibleClass: 'swiper-slide-visible',
        slideFullyVisibleClass: 'swiper-slide-fully-visible',
        slideNextClass: 'swiper-slide-next',
        slidePrevClass: 'swiper-slide-prev',
        wrapperClass: 'swiper-wrapper',
        lazyPreload: true,
        lazyPreloaderClass: 'swiper-lazy-preloader',
        lazyPreloadPrevNext: 0,
        // Callbacks
        runCallbacksOnInit: true,
        // Internals
        _emitClasses: false,
    };

    var eventsEmitter = {
        on(events, handler, priority) {
            const self = this;
            if (!self.eventsListeners || self.destroyed)
                return self;
            if (typeof handler !== 'function')
                return self;
            const method = priority ? 'unshift' : 'push';
            events.split(' ').forEach((event) => {
                if (!self.eventsListeners[event])
                    self.eventsListeners[event] = [];
                self.eventsListeners[event][method](handler);
            });
            return self;
        },
        once(events, handler, priority) {
            const self = this;
            if (!self.eventsListeners || self.destroyed)
                return self;
            if (typeof handler !== 'function')
                return self;
            const onceHandler = function onceHandlerFn(...args) {
                self.off(events, onceHandler);
                if (onceHandler.__emitterProxy) {
                    delete onceHandler.__emitterProxy;
                }
                handler.apply(self, args);
            };
            onceHandler.__emitterProxy = handler;
            return self.on(events, onceHandler, priority);
        },
        onAny(handler, priority) {
            const self = this;
            if (!self.eventsListeners || self.destroyed)
                return self;
            if (typeof handler !== 'function')
                return self;
            const method = priority ? 'unshift' : 'push';
            if (self.eventsAnyListeners.indexOf(handler) < 0) {
                self.eventsAnyListeners[method](handler);
            }
            return self;
        },
        offAny(handler) {
            const self = this;
            if (!self.eventsListeners || self.destroyed)
                return self;
            if (!self.eventsAnyListeners)
                return self;
            const index = self.eventsAnyListeners.indexOf(handler);
            if (index >= 0) {
                self.eventsAnyListeners.splice(index, 1);
            }
            return self;
        },
        off(events, handler) {
            const self = this;
            if (!self.eventsListeners || self.destroyed)
                return self;
            if (!self.eventsListeners)
                return self;
            events.split(' ').forEach((event) => {
                if (typeof handler === 'undefined') {
                    self.eventsListeners[event] = [];
                }
                else if (self.eventsListeners[event]) {
                    self.eventsListeners[event].forEach((eventHandler, index) => {
                        if (eventHandler === handler ||
                            (eventHandler.__emitterProxy && eventHandler.__emitterProxy === handler)) {
                            self.eventsListeners[event].splice(index, 1);
                        }
                    });
                }
            });
            return self;
        },
        emit(...args) {
            const self = this;
            if (!self.eventsListeners || self.destroyed)
                return self;
            if (!self.eventsListeners)
                return self;
            let events;
            let data;
            let context;
            if (typeof args[0] === 'string' || Array.isArray(args[0])) {
                events = args[0];
                data = args.slice(1, args.length);
                context = self;
            }
            else {
                const opts = args[0];
                events = opts.events;
                data = opts.data ?? [];
                context = opts.context || self;
            }
            data.unshift(context);
            const eventsArray = Array.isArray(events) ? events : events.split(' ');
            eventsArray.forEach((event) => {
                if (self.eventsAnyListeners && self.eventsAnyListeners.length) {
                    self.eventsAnyListeners.forEach((eventHandler) => {
                        eventHandler.apply(context, [event, ...data]);
                    });
                }
                if (self.eventsListeners && self.eventsListeners[event]) {
                    self.eventsListeners[event].forEach((eventHandler) => {
                        eventHandler.apply(context, data);
                    });
                }
            });
            return self;
        },
    };

    function onClick(e) {
        const swiper = this;
        if (swiper.destroyed)
            return;
        if (!swiper.enabled)
            return;
        if (!swiper.allowClick) {
            if (swiper.params.preventClicks)
                e.preventDefault();
            if (swiper.params.preventClicksPropagation && swiper.animating) {
                e.stopPropagation();
                e.stopImmediatePropagation();
            }
        }
    }

    function onDocumentTouchStart() {
        const swiper = this;
        if (swiper.destroyed)
            return;
        if (swiper.documentTouchHandlerProceeded)
            return;
        swiper.documentTouchHandlerProceeded = true;
        if (swiper.params.touchReleaseOnEdges) {
            swiper.el.style.touchAction = 'auto';
        }
    }

    function onLoad(e) {
        const swiper = this;
        if (swiper.destroyed)
            return;
        processLazyPreloader(swiper, e.target);
        if (e.type === 'error' ||
            swiper.params.cssMode ||
            (swiper.params.slidesPerView !== 'auto' && !swiper.params.autoHeight)) {
            return;
        }
        swiper.update();
    }

    function onResize() {
        const swiper = this;
        const { params, el } = swiper;
        if (el && el.offsetWidth === 0)
            return;
        // updateSlides() measures slides with their margins reset, and WebKit re-snaps the wrapper after
        // that layout - applying it after the re-seat below, short of the slide by the margins before it.
        // Keep snapping off until the next frame, as slideTo() does for virtual slides.
        const { wrapperEl } = swiper;
        const snapType = params.cssMode && wrapperEl ? wrapperEl.style.scrollSnapType : 'none';
        if (snapType !== 'none') {
            wrapperEl.style.scrollSnapType = 'none';
            requestAnimationFrame(() => {
                if (!swiper.destroyed)
                    wrapperEl.style.scrollSnapType = snapType;
            });
        }
        // Breakpoints
        if (params.breakpoints) {
            swiper.setBreakpoint();
        }
        // Save locks
        const { allowSlideNext, allowSlidePrev, snapGrid } = swiper;
        const isVirtual = swiper.virtual && swiper.params.virtual?.enabled;
        // Disable locks on resize
        swiper.allowSlideNext = true;
        swiper.allowSlidePrev = true;
        swiper.updateSize();
        swiper.updateSlides();
        swiper.updateSlidesClasses();
        const isVirtualLoop = isVirtual && params.loop;
        if ((params.slidesPerView === 'auto' || params.slidesPerView > 1) &&
            swiper.isEnd &&
            !swiper.isBeginning &&
            !swiper.params.centeredSlides &&
            !isVirtualLoop) {
            const slidesLength = isVirtual ? swiper.virtual.slides.length : swiper.slides.length;
            swiper.slideTo(slidesLength - 1, 0, false, true);
        }
        else {
            if (swiper.params.loop && !isVirtual) {
                swiper.slideToLoop(swiper.realIndex, 0, false, true);
            }
            else {
                swiper.slideTo(swiper.activeIndex, 0, false, true);
            }
        }
        // In cssMode the re-seat only writes the scroll position, and where the browser had already put
        // the wrapper there no scroll event follows to bring translate and progress up to date.
        if (params.cssMode && swiper.onScroll)
            swiper.onScroll();
        if (swiper.autoplay && swiper.autoplay.running && swiper.autoplay.paused) {
            const autoplay = swiper.autoplay;
            clearTimeout(autoplay.resizeTimeout);
            autoplay.resizeTimeout = setTimeout(() => {
                if (swiper.autoplay && swiper.autoplay.running && swiper.autoplay.paused) {
                    swiper.autoplay.resume();
                }
            }, 500);
        }
        // Return locks after resize
        swiper.allowSlidePrev = allowSlidePrev;
        swiper.allowSlideNext = allowSlideNext;
        if (swiper.params.watchOverflow && snapGrid !== swiper.snapGrid) {
            swiper.checkOverflow();
        }
    }

    function measureSize(swiper) {
        let width;
        let height;
        const el = swiper.el;
        if (typeof swiper.params.width !== 'undefined' && swiper.params.width !== null) {
            width = swiper.params.width;
        }
        else {
            width = el.clientWidth;
        }
        if (typeof swiper.params.height !== 'undefined' && swiper.params.height !== null) {
            height = swiper.params.height;
        }
        else {
            height = el.clientHeight;
        }
        if ((width === 0 && swiper.isHorizontal()) || (height === 0 && swiper.isVertical())) {
            return null;
        }
        // Subtract paddings
        width =
            width -
                parseInt(elementStyle(el, 'padding-left') || '0', 10) -
                parseInt(elementStyle(el, 'padding-right') || '0', 10);
        height =
            height -
                parseInt(elementStyle(el, 'padding-top') || '0', 10) -
                parseInt(elementStyle(el, 'padding-bottom') || '0', 10);
        if (Number.isNaN(width))
            width = 0;
        if (Number.isNaN(height))
            height = 0;
        return { width, height };
    }
    // Whether the container changed size along the slider since updateSize(), with the ResizeObserver
    // still to hand the change to onResize() on the next animation frame.
    function isResizePending(swiper) {
        const { params, el } = swiper;
        if (!params.updateOnWindowResize ||
            !params.resizeObserver ||
            typeof window.ResizeObserver === 'undefined') {
            return false;
        }
        const isH = swiper.isHorizontal();
        const clientSize = isH ? el.clientWidth : el.clientHeight;
        if (clientSize === swiper._clientSize)
            return false;
        // clientWidth includes the padding, the ResizeObserver only sees the content box: a padding
        // change alone leaves the slide grid as it was, and no onResize() follows to measure it.
        const measured = measureSize(swiper);
        if (!measured || (isH ? measured.width : measured.height) !== swiper.size)
            return true;
        swiper._clientSize = clientSize;
        return false;
    }
    function updateSize() {
        const swiper = this;
        const el = swiper.el;
        const measured = measureSize(swiper);
        if (!measured)
            return;
        const { width, height } = measured;
        Object.assign(swiper, {
            width,
            height,
            size: swiper.isHorizontal() ? width : height,
            _clientSize: swiper.isHorizontal() ? el.clientWidth : el.clientHeight,
        });
    }

    function onScroll() {
        const swiper = this;
        if (swiper.destroyed)
            return;
        const { wrapperEl, rtlTranslate, enabled } = swiper;
        if (!enabled)
            return;
        // A resize moves the scroll position (re-snap, clamp) before onResize() measures the new layout;
        // read against the old slide grid it names another slide. Leave it to onResize(), which keeps
        // the slider on its slide. Browsers fire it before or after the ResizeObserver, so check the size.
        if (isResizePending(swiper))
            return;
        swiper.previousTranslate = swiper.translate;
        if (swiper.isHorizontal()) {
            swiper.translate = -wrapperEl.scrollLeft;
        }
        else {
            swiper.translate = -wrapperEl.scrollTop;
        }
        if (swiper.translate === 0)
            swiper.translate = 0;
        swiper.updateActiveIndex();
        swiper.updateSlidesClasses();
        let newProgress;
        const translatesDiff = swiper.maxTranslate() - swiper.minTranslate();
        if (translatesDiff === 0) {
            newProgress = 0;
        }
        else {
            newProgress = (swiper.translate - swiper.minTranslate()) / translatesDiff;
        }
        if (newProgress !== swiper.progress) {
            swiper.updateProgress(rtlTranslate ? -swiper.translate : swiper.translate);
        }
        swiper.emit('setTranslate', swiper.translate, false);
    }

    function onTouchEnd(event) {
        const swiper = this;
        if (swiper.destroyed)
            return;
        const data = swiper.touchEventsData;
        let e = event.originalEvent ?? event;
        const isTouchEvent = e.type === 'touchend' || e.type === 'touchcancel';
        if (!isTouchEvent) {
            if (data.touchId !== null)
                return; // return from pointer if we use touch
            const pe = e;
            if (pe.pointerId !== data.pointerId)
                return;
        }
        else {
            const te = e;
            const found = [...te.changedTouches].find((t) => t.identifier === data.touchId);
            if (!found || found.identifier !== data.touchId)
                return;
        }
        if (['pointercancel', 'pointerout', 'pointerleave', 'contextmenu'].includes(e.type)) {
            const proceed = ['pointercancel', 'contextmenu'].includes(e.type) &&
                (swiper.browser.isSafari || swiper.browser.isWebView);
            if (!proceed) {
                return;
            }
        }
        data.pointerId = null;
        data.touchId = null;
        data.startEventPath = undefined;
        data.lastMoveEvent = undefined;
        const { params, touches, rtlTranslate: rtl, slidesGrid, enabled } = swiper;
        if (!enabled)
            return;
        if (!params.simulateTouch && e.pointerType === 'mouse')
            return;
        if (data.allowTouchCallbacks) {
            swiper.emit('touchEnd', e);
        }
        data.allowTouchCallbacks = false;
        if (!data.isTouched) {
            if (data.isMoved && params.grabCursor) {
                swiper.setGrabCursor(false);
            }
            data.isMoved = false;
            data.startMoving = false;
            return;
        }
        // Return Grab Cursor
        if (params.grabCursor &&
            data.isMoved &&
            data.isTouched &&
            (swiper.allowSlideNext === true || swiper.allowSlidePrev === true)) {
            swiper.setGrabCursor(false);
        }
        // Time diff
        const touchEndTime = now();
        const timeDiff = touchEndTime - data.touchStartTime;
        // Tap, doubleTap, Click
        if (swiper.allowClick) {
            // Legacy `e.path` was a non-standard Chrome extension; `composedPath()` is the modern API.
            const pathTree = e.path ?? (e.composedPath && e.composedPath());
            swiper.updateClickedSlide((pathTree && pathTree[0]), pathTree);
            swiper.emit('tap click', e);
            if (timeDiff < 300 && touchEndTime - data.lastClickTime < 300) {
                swiper.emit('doubleTap doubleClick', e);
            }
        }
        data.lastClickTime = now();
        nextTick(() => {
            if (!swiper.destroyed)
                swiper.allowClick = true;
        });
        if (!data.isTouched ||
            !data.isMoved ||
            !swiper.swipeDirection ||
            (touches.diff === 0 && !data.loopSwapReset) ||
            (data.currentTranslate === data.startTranslate && !data.loopSwapReset)) {
            data.isTouched = false;
            data.isMoved = false;
            data.startMoving = false;
            return;
        }
        data.isTouched = false;
        data.isMoved = false;
        data.startMoving = false;
        let currentPos;
        if (params.followFinger) {
            currentPos = rtl ? swiper.translate : -swiper.translate;
        }
        else {
            currentPos = -(data.currentTranslate ?? 0);
        }
        if (params.cssMode) {
            return;
        }
        if (params.freeMode && params.freeMode.enabled) {
            swiper.freeMode.onTouchEnd({ currentPos });
            return;
        }
        // Find current slide
        const swipeToLast = currentPos >= -swiper.maxTranslate() && !swiper.params.loop;
        let stopIndex = 0;
        let groupSize = swiper.slidesSizesGrid[0];
        for (let i = 0; i < slidesGrid.length; i += i < params.slidesPerGroupSkip ? 1 : params.slidesPerGroup) {
            const increment = i < params.slidesPerGroupSkip - 1 ? 1 : params.slidesPerGroup;
            if (typeof slidesGrid[i + increment] !== 'undefined') {
                if (swipeToLast ||
                    (currentPos >= slidesGrid[i] && currentPos < slidesGrid[i + increment])) {
                    stopIndex = i;
                    groupSize = slidesGrid[i + increment] - slidesGrid[i];
                }
            }
            else if (swipeToLast || currentPos >= slidesGrid[i]) {
                stopIndex = i;
                groupSize = slidesGrid[slidesGrid.length - 1] - slidesGrid[slidesGrid.length - 2];
            }
        }
        let rewindFirstIndex = null;
        let rewindLastIndex = null;
        if (params.rewind) {
            if (swiper.isBeginning) {
                rewindLastIndex =
                    params.virtual?.enabled && swiper.virtual
                        ? swiper.virtual.slides.length - 1
                        : swiper.slides.length - 1;
            }
            else if (swiper.isEnd) {
                rewindFirstIndex = 0;
            }
        }
        // Find current slide size
        const ratio = (currentPos - slidesGrid[stopIndex]) / groupSize;
        const increment = stopIndex < params.slidesPerGroupSkip - 1 ? 1 : params.slidesPerGroup;
        if (timeDiff > params.longSwipesMs) {
            // Long touches
            if (!params.longSwipes) {
                swiper.slideTo(swiper.activeIndex);
                return;
            }
            if (swiper.swipeDirection === 'next') {
                if (ratio >= params.longSwipesRatio)
                    swiper.slideTo(params.rewind && swiper.isEnd ? rewindFirstIndex : stopIndex + increment);
                else
                    swiper.slideTo(stopIndex);
            }
            if (swiper.swipeDirection === 'prev') {
                if (ratio > 1 - params.longSwipesRatio) {
                    swiper.slideTo(stopIndex + increment);
                }
                else if (rewindLastIndex !== null &&
                    ratio < 0 &&
                    Math.abs(ratio) > params.longSwipesRatio) {
                    swiper.slideTo(rewindLastIndex);
                }
                else {
                    swiper.slideTo(stopIndex);
                }
            }
        }
        else {
            // Short swipes
            if (!params.shortSwipes) {
                swiper.slideTo(swiper.activeIndex);
                return;
            }
            const isNavButtonTarget = swiper.navigation &&
                (e.target === swiper.navigation.nextEl || e.target === swiper.navigation.prevEl);
            if (!isNavButtonTarget) {
                if (swiper.swipeDirection === 'next') {
                    swiper.slideTo(rewindFirstIndex !== null ? rewindFirstIndex : stopIndex + increment);
                }
                if (swiper.swipeDirection === 'prev') {
                    swiper.slideTo(rewindLastIndex !== null ? rewindLastIndex : stopIndex);
                }
            }
            else if (e.target === swiper.navigation.nextEl) {
                swiper.slideTo(stopIndex + increment);
            }
            else {
                swiper.slideTo(stopIndex);
            }
        }
    }

    function onTouchMove(event) {
        const swiper = this;
        if (swiper.destroyed)
            return;
        const data = swiper.touchEventsData;
        const { params, touches, rtlTranslate: rtl, enabled } = swiper;
        if (!enabled)
            return;
        if (!params.simulateTouch && event.pointerType === 'mouse')
            return;
        // Legacy event wrappers nest the native event under .originalEvent.
        const wrapped = event;
        const e = wrapped.originalEvent ?? wrapped;
        if (e.type === 'pointermove') {
            if (data.touchId !== null)
                return; // return from pointer if we use touch
            const pe = e;
            if (pe.pointerId !== data.pointerId)
                return;
        }
        let targetTouch;
        if (e.type === 'touchmove') {
            const te = e;
            const found = [...te.changedTouches].find((t) => t.identifier === data.touchId);
            if (!found || found.identifier !== data.touchId)
                return;
            targetTouch = found;
        }
        else {
            targetTouch = e;
        }
        if (!data.isTouched) {
            if (data.startMoving && data.isScrolling) {
                swiper.emit('touchMoveOpposite', e);
            }
            return;
        }
        // Nested swipers listen on document in capture phase, so they run in registration order and
        // an ancestor initialized first would move before its descendant can set
        // preventedByNestedSwiper. Run touched nested descendants first, innermost to outermost.
        if (data.lastMoveEvent === e)
            return;
        data.lastMoveEvent = e;
        for (const node of data.startEventPath ?? []) {
            if (node === swiper.el)
                break;
            const child = node.swiper;
            if (child &&
                child !== swiper &&
                !child.destroyed &&
                child.params.nested &&
                child.touchEventsData.isTouched) {
                child.onTouchMove(event);
            }
        }
        const pageX = targetTouch.pageX;
        const pageY = targetTouch.pageY;
        if (e.preventedByNestedSwiper) {
            touches.startX = pageX;
            touches.startY = pageY;
            return;
        }
        if (!swiper.allowTouchMove) {
            if (!e.target.matches(data.focusableElements)) {
                swiper.allowClick = false;
            }
            if (data.isTouched) {
                Object.assign(touches, {
                    startX: pageX,
                    startY: pageY,
                    currentX: pageX,
                    currentY: pageY,
                });
                data.touchStartTime = now();
            }
            return;
        }
        if (params.touchReleaseOnEdges && !params.loop) {
            if (swiper.isVertical()) {
                // Vertical
                if ((pageY < touches.startY && swiper.translate <= swiper.maxTranslate()) ||
                    (pageY > touches.startY && swiper.translate >= swiper.minTranslate())) {
                    data.isTouched = false;
                    data.isMoved = false;
                    return;
                }
            }
            else if (rtl &&
                ((pageX > touches.startX && -swiper.translate <= swiper.maxTranslate()) ||
                    (pageX < touches.startX && -swiper.translate >= swiper.minTranslate()))) {
                return;
            }
            else if (!rtl &&
                ((pageX < touches.startX && swiper.translate <= swiper.maxTranslate()) ||
                    (pageX > touches.startX && swiper.translate >= swiper.minTranslate()))) {
                return;
            }
        }
        if (document.activeElement &&
            document.activeElement.matches(data.focusableElements) &&
            document.activeElement !== e.target &&
            e.pointerType !== 'mouse') {
            document.activeElement.blur();
        }
        if (document.activeElement) {
            if (e.target === document.activeElement &&
                e.target.matches(data.focusableElements)) {
                data.isMoved = true;
                swiper.allowClick = false;
                return;
            }
        }
        if (data.allowTouchCallbacks) {
            swiper.emit('touchMove', e);
        }
        touches.previousX = touches.currentX;
        touches.previousY = touches.currentY;
        touches.currentX = pageX;
        touches.currentY = pageY;
        const diffX = touches.currentX - touches.startX;
        const diffY = touches.currentY - touches.startY;
        if (swiper.params.threshold && Math.sqrt(diffX ** 2 + diffY ** 2) < swiper.params.threshold)
            return;
        if (typeof data.isScrolling === 'undefined') {
            let touchAngle;
            if ((swiper.isHorizontal() && touches.currentY === touches.startY) ||
                (swiper.isVertical() && touches.currentX === touches.startX)) {
                data.isScrolling = false;
            }
            else {
                if (diffX * diffX + diffY * diffY >= 25) {
                    touchAngle = (Math.atan2(Math.abs(diffY), Math.abs(diffX)) * 180) / Math.PI;
                    data.isScrolling = swiper.isHorizontal()
                        ? touchAngle > params.touchAngle
                        : 90 - touchAngle > params.touchAngle;
                }
            }
        }
        if (data.isScrolling) {
            swiper.emit('touchMoveOpposite', e);
        }
        if (typeof data.startMoving === 'undefined') {
            if (touches.currentX !== touches.startX || touches.currentY !== touches.startY) {
                data.startMoving = true;
            }
        }
        if (data.isScrolling || (e.type === 'touchmove' && data.preventTouchMoveFromPointerMove)) {
            data.isTouched = false;
            return;
        }
        if (!data.startMoving) {
            return;
        }
        swiper.allowClick = false;
        if (!params.cssMode && e.cancelable) {
            e.preventDefault();
        }
        if (params.touchMoveStopPropagation && !params.nested) {
            e.stopPropagation();
        }
        let diff = swiper.isHorizontal() ? diffX : diffY;
        let touchesDiff = swiper.isHorizontal()
            ? touches.currentX - touches.previousX
            : touches.currentY - touches.previousY;
        if (params.oneWayMovement) {
            diff = Math.abs(diff) * (rtl ? 1 : -1);
            touchesDiff = Math.abs(touchesDiff) * (rtl ? 1 : -1);
        }
        touches.diff = diff;
        diff *= params.touchRatio;
        if (rtl) {
            diff = -diff;
            touchesDiff = -touchesDiff;
        }
        const prevTouchesDirection = swiper.touchesDirection;
        swiper.swipeDirection = diff > 0 ? 'prev' : 'next';
        swiper.touchesDirection = touchesDiff > 0 ? 'prev' : 'next';
        const isLoop = swiper.params.loop && !params.cssMode;
        const allowLoopFix = (swiper.touchesDirection === 'next' && swiper.allowSlideNext) ||
            (swiper.touchesDirection === 'prev' && swiper.allowSlidePrev);
        if (!data.isMoved) {
            if (isLoop && allowLoopFix) {
                swiper.loopFix({ direction: swiper.swipeDirection });
            }
            data.startTranslate = swiper.getTranslate();
            swiper.setTransition(0);
            if (swiper.animating) {
                const evt = new window.CustomEvent('transitionend', {
                    bubbles: true,
                    cancelable: true,
                    detail: {
                        bySwiperTouchMove: true,
                    },
                });
                swiper.wrapperEl.dispatchEvent(evt);
            }
            data.allowMomentumBounce = false;
            // Grab Cursor
            if (params.grabCursor && (swiper.allowSlideNext === true || swiper.allowSlidePrev === true)) {
                swiper.setGrabCursor(true);
            }
            swiper.emit('sliderFirstMove', e);
        }
        new Date().getTime();
        if (params._loopSwapReset !== false &&
            data.isMoved &&
            data.allowThresholdMove &&
            prevTouchesDirection !== swiper.touchesDirection &&
            isLoop &&
            allowLoopFix &&
            Math.abs(diff) >= 1) {
            Object.assign(touches, {
                startX: pageX,
                startY: pageY,
                currentX: pageX,
                currentY: pageY,
                startTranslate: data.currentTranslate,
            });
            data.loopSwapReset = true;
            data.startTranslate = data.currentTranslate;
            return;
        }
        swiper.emit('sliderMove', e);
        data.isMoved = true;
        // startTranslate is guaranteed to be set by this point (set in onTouchStart-side init).
        const startTranslate = data.startTranslate ?? 0;
        data.currentTranslate = diff + startTranslate;
        let disableParentSwiper = true;
        let resistanceRatio = params.resistanceRatio;
        if (params.touchReleaseOnEdges) {
            resistanceRatio = 0;
        }
        if (diff > 0) {
            if (isLoop &&
                allowLoopFix &&
                true &&
                data.allowThresholdMove &&
                data.currentTranslate >
                    (params.centeredSlides
                        ? swiper.minTranslate() -
                            swiper.slidesSizesGrid[swiper.activeIndex + 1] -
                            (params.slidesPerView !== 'auto' &&
                                swiper.slides.length - params.slidesPerView >= 2
                                ? swiper.slidesSizesGrid[swiper.activeIndex + 1] +
                                    swiper.params.spaceBetween
                                : 0) -
                            swiper.params.spaceBetween
                        : swiper.minTranslate())) {
                swiper.loopFix({ direction: 'prev', setTranslate: true, activeSlideIndex: 0 });
            }
            if (data.currentTranslate > swiper.minTranslate()) {
                disableParentSwiper = false;
                if (params.resistance) {
                    data.currentTranslate =
                        swiper.minTranslate() -
                            1 +
                            (-swiper.minTranslate() + startTranslate + diff) ** resistanceRatio;
                }
            }
        }
        else if (diff < 0) {
            if (isLoop &&
                allowLoopFix &&
                true &&
                data.allowThresholdMove &&
                data.currentTranslate <
                    (params.centeredSlides
                        ? swiper.maxTranslate() +
                            swiper.slidesSizesGrid[swiper.slidesSizesGrid.length - 1] +
                            swiper.params.spaceBetween +
                            (params.slidesPerView !== 'auto' &&
                                swiper.slides.length - params.slidesPerView >= 2
                                ? swiper.slidesSizesGrid[swiper.slidesSizesGrid.length - 1] +
                                    swiper.params.spaceBetween
                                : 0)
                        : swiper.maxTranslate())) {
                swiper.loopFix({
                    direction: 'next',
                    setTranslate: true,
                    activeSlideIndex: swiper.slides.length -
                        (params.slidesPerView === 'auto'
                            ? swiper.slidesPerViewDynamic()
                            : Math.ceil(parseFloat(String(params.slidesPerView)))),
                });
            }
            if (data.currentTranslate < swiper.maxTranslate()) {
                disableParentSwiper = false;
                if (params.resistance) {
                    data.currentTranslate =
                        swiper.maxTranslate() +
                            1 -
                            (swiper.maxTranslate() - startTranslate - diff) ** resistanceRatio;
                }
            }
        }
        if (disableParentSwiper) {
            e.preventedByNestedSwiper = true;
        }
        // Directions locks
        if (!swiper.allowSlideNext &&
            swiper.swipeDirection === 'next' &&
            (data.currentTranslate ?? 0) < startTranslate) {
            data.currentTranslate = startTranslate;
        }
        if (!swiper.allowSlidePrev &&
            swiper.swipeDirection === 'prev' &&
            (data.currentTranslate ?? 0) > startTranslate) {
            data.currentTranslate = startTranslate;
        }
        if (!swiper.allowSlidePrev && !swiper.allowSlideNext) {
            data.currentTranslate = startTranslate;
        }
        // Threshold
        if (params.threshold > 0) {
            if (Math.abs(diff) > params.threshold || data.allowThresholdMove) {
                if (!data.allowThresholdMove) {
                    data.allowThresholdMove = true;
                    touches.startX = touches.currentX;
                    touches.startY = touches.currentY;
                    data.currentTranslate = data.startTranslate;
                    touches.diff = swiper.isHorizontal()
                        ? touches.currentX - touches.startX
                        : touches.currentY - touches.startY;
                    return;
                }
            }
            else {
                data.currentTranslate = data.startTranslate;
                return;
            }
        }
        if (!params.followFinger || params.cssMode)
            return;
        // Update active index in free mode
        if ((params.freeMode && params.freeMode.enabled && swiper.freeMode) ||
            params.watchSlidesProgress) {
            swiper.updateActiveIndex();
            swiper.updateSlidesClasses();
        }
        if (params.freeMode && params.freeMode.enabled && swiper.freeMode) {
            swiper.freeMode.onTouchMove();
        }
        // Update progress
        swiper.updateProgress(data.currentTranslate);
        // Update translate
        swiper.setTranslate(data.currentTranslate ?? 0);
    }

    // Modified from https://stackoverflow.com/questions/54520554/custom-element-getrootnode-closest-function-crossing-multiple-parent-shadowd
    function closestElement(selector, base) {
        function __closestFrom(el) {
            if (!el || el === document || el === window)
                return null;
            let cur = el;
            if (cur.assignedSlot)
                cur = cur.assignedSlot;
            const found = cur.closest(selector);
            if (!found && !cur.getRootNode) {
                return null;
            }
            const root = cur.getRootNode();
            return found || __closestFrom(root.host);
        }
        return __closestFrom(base);
    }
    function preventEdgeSwipe(swiper, event, startX) {
        const { params } = swiper;
        const edgeSwipeDetection = params.edgeSwipeDetection;
        const edgeSwipeThreshold = params.edgeSwipeThreshold;
        if (edgeSwipeDetection &&
            (startX <= edgeSwipeThreshold || startX >= window.innerWidth - edgeSwipeThreshold)) {
            if (edgeSwipeDetection === 'prevent') {
                event.preventDefault();
                return true;
            }
            return false;
        }
        return true;
    }
    function onTouchStart(event) {
        const swiper = this;
        if (swiper.destroyed)
            return;
        const e = event.originalEvent ?? event;
        const data = swiper.touchEventsData;
        if (e.type === 'pointerdown') {
            const pe = e;
            if (data.pointerId !== null && data.pointerId !== pe.pointerId) {
                return;
            }
            data.pointerId = pe.pointerId;
        }
        else if (e.type === 'touchstart' && e.targetTouches.length === 1) {
            data.touchId = e.targetTouches[0].identifier;
        }
        if (e.type === 'touchstart') {
            // don't proceed touch event
            preventEdgeSwipe(swiper, e, e.targetTouches[0].pageX);
            return;
        }
        const { params, touches, enabled } = swiper;
        if (!enabled)
            return;
        if (!params.simulateTouch && e.pointerType === 'mouse')
            return;
        if (swiper.animating && params.preventInteractionOnTransition) {
            return;
        }
        if (!swiper.animating && params.cssMode && params.loop) {
            swiper.loopFix();
        }
        let targetEl = e.target;
        if (params.touchEventsTarget === 'wrapper') {
            if (!elementIsChildOf(targetEl, swiper.wrapperEl))
                return;
        }
        // Secondary mouse buttons (right-click / middle-click) shouldn't start a swipe.
        const mouseLike = e;
        if (typeof mouseLike.which === 'number' && mouseLike.which === 3)
            return;
        if (typeof mouseLike.button === 'number' && mouseLike.button > 0)
            return;
        if (data.isTouched && data.isMoved)
            return;
        // change target el for shadow root component
        const swipingClassHasValue = !!params.noSwipingClass && params.noSwipingClass !== '';
        // `path` is a non-standard Chrome extension; `composedPath()` is the modern API.
        const eventPath = e.composedPath
            ? e.composedPath()
            : e.path;
        if (swipingClassHasValue &&
            e.target &&
            e.target.shadowRoot &&
            eventPath) {
            targetEl = eventPath[0];
        }
        const noSwipingSelector = params.noSwipingSelector
            ? params.noSwipingSelector
            : `.${params.noSwipingClass}`;
        const isTargetShadow = !!(e.target && e.target.shadowRoot);
        // use closestElement for shadow root element to get the actual closest for nested shadow root element
        if (params.noSwiping &&
            (isTargetShadow
                ? closestElement(noSwipingSelector, targetEl)
                : targetEl.closest(noSwipingSelector))) {
            swiper.allowClick = true;
            return;
        }
        if (params.swipeHandler) {
            if (typeof params.swipeHandler === 'string' && !targetEl.closest(params.swipeHandler))
                return;
        }
        // At this point `e` is a PointerEvent or MouseEvent (touchstart returned earlier).
        const pe = e;
        touches.currentX = pe.pageX;
        touches.currentY = pe.pageY;
        const startX = touches.currentX;
        const startY = touches.currentY;
        // Do NOT start if iOS edge swipe is detected. Otherwise iOS app cannot swipe-to-go-back anymore
        if (!preventEdgeSwipe(swiper, e, startX)) {
            return;
        }
        Object.assign(data, {
            isTouched: true,
            isMoved: false,
            allowTouchCallbacks: true,
            isScrolling: undefined,
            startMoving: undefined,
        });
        touches.startX = startX;
        touches.startY = startY;
        data.touchStartTime = now();
        data.startEventPath = eventPath;
        swiper.allowClick = true;
        swiper.updateSize();
        swiper.swipeDirection = undefined;
        if (params.threshold > 0)
            data.allowThresholdMove = false;
        let preventDefault = true;
        if (targetEl.matches(data.focusableElements)) {
            preventDefault = false;
            if (targetEl.nodeName === 'SELECT') {
                data.isTouched = false;
            }
        }
        if (document.activeElement &&
            document.activeElement.matches(data.focusableElements) &&
            document.activeElement !== targetEl &&
            (pe.pointerType === 'mouse' ||
                (pe.pointerType !== 'mouse' && !targetEl.matches(data.focusableElements)))) {
            document.activeElement.blur();
        }
        const shouldPreventDefault = preventDefault && swiper.allowTouchMove && params.touchStartPreventDefault;
        if ((params.touchStartForcePreventDefault || shouldPreventDefault) &&
            !targetEl.isContentEditable) {
            e.preventDefault();
        }
        if (params.freeMode &&
            params.freeMode.enabled &&
            swiper.freeMode &&
            swiper.animating &&
            !params.cssMode) {
            swiper.freeMode.onTouchStart();
        }
        swiper.emit('touchStart', e);
    }

    const events = (swiper, method) => {
        const { params, el, wrapperEl, device } = swiper;
        const capture = !!params.nested;
        const domMethod = method === 'on' ? 'addEventListener' : 'removeEventListener';
        const swiperMethod = method;
        if (!el || typeof el === 'string')
            return;
        // Touch Events
        document[domMethod]('touchstart', swiper.onDocumentTouchStart, {
            passive: false,
            capture,
        });
        el[domMethod]('touchstart', swiper.onTouchStart, { passive: false });
        el[domMethod]('pointerdown', swiper.onTouchStart, { passive: false });
        document[domMethod]('touchmove', swiper.onTouchMove, {
            passive: false,
            capture,
        });
        document[domMethod]('pointermove', swiper.onTouchMove, {
            passive: false,
            capture,
        });
        document[domMethod]('touchend', swiper.onTouchEnd, { passive: true });
        document[domMethod]('pointerup', swiper.onTouchEnd, { passive: true });
        document[domMethod]('pointercancel', swiper.onTouchEnd, { passive: true });
        document[domMethod]('touchcancel', swiper.onTouchEnd, { passive: true });
        document[domMethod]('pointerout', swiper.onTouchEnd, { passive: true });
        document[domMethod]('pointerleave', swiper.onTouchEnd, { passive: true });
        document[domMethod]('contextmenu', swiper.onTouchEnd, { passive: true });
        // Prevent Links Clicks
        if (params.preventClicks || params.preventClicksPropagation) {
            el[domMethod]('click', swiper.onClick, true);
        }
        if (params.cssMode) {
            wrapperEl[domMethod]('scroll', swiper.onScroll);
        }
        // Resize handler
        const subscribe = (events) => {
            swiper[swiperMethod](events, onResize, true);
        };
        if (params.updateOnWindowResize) {
            subscribe(device.ios || device.android
                ? 'resize orientationchange observerUpdate'
                : 'resize observerUpdate');
        }
        else {
            subscribe('observerUpdate');
        }
        // Images loader
        if (params.lazyPreload) {
            el[domMethod]('load', swiper.onLoad, { capture: true });
            el[domMethod]('error', swiper.onLoad, { capture: true });
        }
    };
    function attachEvents() {
        const swiper = this;
        const { params } = swiper;
        swiper.onTouchStart = onTouchStart.bind(swiper);
        swiper.onTouchMove = onTouchMove.bind(swiper);
        swiper.onTouchEnd = onTouchEnd.bind(swiper);
        swiper.onDocumentTouchStart = onDocumentTouchStart.bind(swiper);
        if (params.cssMode) {
            swiper.onScroll = onScroll.bind(swiper);
        }
        swiper.onClick = onClick.bind(swiper);
        swiper.onLoad = onLoad.bind(swiper);
        events(swiper, 'on');
    }
    function detachEvents() {
        const swiper = this;
        events(swiper, 'off');
    }
    var events$1 = {
        attachEvents,
        detachEvents,
    };

    function setGrabCursor(moving) {
        const swiper = this;
        if (!swiper.params.simulateTouch ||
            (swiper.params.watchOverflow && swiper.isLocked) ||
            swiper.params.cssMode)
            return;
        const el = swiper.params.touchEventsTarget === 'container' ? swiper.el : swiper.wrapperEl;
        if (swiper.isElement) {
            swiper.__preventObserver__ = true;
        }
        el.style.cursor = 'move';
        el.style.cursor = moving ? 'grabbing' : 'grab';
        if (swiper.isElement) {
            requestAnimationFrame(() => {
                swiper.__preventObserver__ = false;
            });
        }
    }

    function unsetGrabCursor() {
        const swiper = this;
        if ((swiper.params.watchOverflow && swiper.isLocked) || swiper.params.cssMode) {
            return;
        }
        if (swiper.isElement) {
            swiper.__preventObserver__ = true;
        }
        swiper[swiper.params.touchEventsTarget === 'container' ? 'el' : 'wrapperEl'].style.cursor = '';
        if (swiper.isElement) {
            requestAnimationFrame(() => {
                swiper.__preventObserver__ = false;
            });
        }
    }

    var grabCursor = {
        setGrabCursor,
        unsetGrabCursor,
    };

    function loopCreate(slideRealIndex, initial) {
        const swiper = this;
        const { params, slidesEl } = swiper;
        if (!params.loop || (swiper.virtual && swiper.params.virtual?.enabled))
            return;
        const initSlides = () => {
            const slides = elementChildren(slidesEl, `.${params.slideClass}, swiper-slide`);
            slides.forEach((el, index) => {
                el.setAttribute('data-swiper-slide-index', String(index));
            });
        };
        const clearBlankSlides = () => {
            const slides = elementChildren(slidesEl, `.${params.slideBlankClass}`);
            slides.forEach((el) => {
                el.remove();
            });
            if (slides.length > 0) {
                swiper.recalcSlides();
                swiper.updateSlides();
            }
        };
        const gridEnabled = swiper.grid && params.grid && params.grid.rows > 1;
        if (params.loopAddBlankSlides && (params.slidesPerGroup > 1 || gridEnabled)) {
            clearBlankSlides();
        }
        const slidesPerGroup = params.slidesPerGroup * (gridEnabled ? params.grid.rows : 1);
        const shouldFillGroup = swiper.slides.length % slidesPerGroup !== 0;
        const shouldFillGrid = gridEnabled && swiper.slides.length % params.grid.rows !== 0;
        const addBlankSlides = (amountOfSlides) => {
            for (let i = 0; i < amountOfSlides; i += 1) {
                const slideEl = swiper.isElement
                    ? createElement('swiper-slide', [params.slideBlankClass])
                    : createElement('div', [params.slideClass, params.slideBlankClass]);
                swiper.slidesEl.append(slideEl);
            }
        };
        if (shouldFillGroup) {
            if (params.loopAddBlankSlides) {
                const slidesToAdd = slidesPerGroup - (swiper.slides.length % slidesPerGroup);
                addBlankSlides(slidesToAdd);
                swiper.recalcSlides();
                swiper.updateSlides();
            }
            else {
                showWarning('Swiper Loop Warning: The number of slides is not even to slidesPerGroup, loop mode may not function properly. You need to add more slides (or make duplicates, or empty slides)');
            }
            initSlides();
        }
        else if (shouldFillGrid) {
            if (params.loopAddBlankSlides) {
                const slidesToAdd = params.grid.rows - (swiper.slides.length % params.grid.rows);
                addBlankSlides(slidesToAdd);
                swiper.recalcSlides();
                swiper.updateSlides();
            }
            else {
                showWarning('Swiper Loop Warning: The number of slides is not even to grid.rows, loop mode may not function properly. You need to add more slides (or make duplicates, or empty slides)');
            }
            initSlides();
        }
        else {
            initSlides();
        }
        const bothDirections = params.centeredSlides || !!params.slidesOffsetBefore || !!params.slidesOffsetAfter;
        swiper.loopFix({
            slideRealIndex,
            direction: bothDirections ? undefined : 'next',
            initial,
        });
    }

    function loopDestroy() {
        const swiper = this;
        const { params, slidesEl } = swiper;
        if (!params.loop || !slidesEl || (swiper.virtual && swiper.params.virtual?.enabled))
            return;
        swiper.recalcSlides();
        const newSlidesOrder = [];
        swiper.slides.forEach((slideEl) => {
            const loopSlideEl = slideEl;
            const index = typeof loopSlideEl.swiperSlideIndex === 'undefined'
                ? Number(slideEl.getAttribute('data-swiper-slide-index'))
                : loopSlideEl.swiperSlideIndex;
            newSlidesOrder[index] = slideEl;
        });
        swiper.slides.forEach((slideEl) => {
            slideEl.removeAttribute('data-swiper-slide-index');
        });
        newSlidesOrder.forEach((slideEl) => {
            slidesEl.append(slideEl);
        });
        swiper.recalcSlides();
        swiper.slideTo(swiper.realIndex, 0);
    }

    function loopFix(options = {}) {
        const { slideRealIndex, slideTo = true, direction, setTranslate, activeSlideIndex: activeSlideIndexParam, initial, byController, byMousewheel, } = options;
        let activeSlideIndex = activeSlideIndexParam;
        const swiper = this;
        if (!swiper.params.loop)
            return;
        // A locked slider (watchOverflow, all slides fit) can't move, so there is nothing to loop:
        // keep the original slide order and don't warn about too few slides (#8228)
        if (swiper.params.watchOverflow && swiper.isLocked)
            return;
        swiper.emit('beforeLoopFix');
        // The compensating slideTo() teleports below change indexes/translate without any
        // observable slide change, so updateActiveIndex() must not emit index-change events
        // while this flag is set (otherwise pagination flickers mid-drag, see #8015)
        swiper.__loopFixInProgress__ = true;
        const { slides, allowSlidePrev, allowSlideNext, slidesEl, params } = swiper;
        const { centeredSlides, slidesOffsetBefore, slidesOffsetAfter, initialSlide } = params;
        const bothDirections = centeredSlides || !!slidesOffsetBefore || !!slidesOffsetAfter;
        swiper.allowSlidePrev = true;
        swiper.allowSlideNext = true;
        if (swiper.virtual && params.virtual?.enabled) {
            if (slideTo) {
                const virtualSlidesLength = swiper.virtual.slides.length;
                const virtualSlidesBefore = swiper.virtual.slidesBefore ?? 0;
                if (!bothDirections && swiper.snapIndex === 0) {
                    swiper.slideTo(virtualSlidesLength, 0, false, true);
                }
                else if (bothDirections && swiper.snapIndex < params.slidesPerView) {
                    swiper.slideTo(virtualSlidesLength + swiper.snapIndex, 0, false, true);
                }
                else if (swiper.snapIndex === swiper.snapGrid.length - 1) {
                    swiper.slideTo(virtualSlidesBefore, 0, false, true);
                }
            }
            swiper.allowSlidePrev = allowSlidePrev;
            swiper.allowSlideNext = allowSlideNext;
            swiper.__loopFixInProgress__ = false;
            swiper.emit('loopFix');
            return;
        }
        let slidesPerView = params.slidesPerView;
        if (slidesPerView === 'auto') {
            slidesPerView = swiper.slidesPerViewDynamic();
        }
        else {
            slidesPerView = Math.ceil(parseFloat(String(params.slidesPerView)));
            if (bothDirections && slidesPerView % 2 === 0) {
                slidesPerView = slidesPerView + 1;
            }
        }
        const slidesPerGroup = params.slidesPerGroupAuto
            ? slidesPerView
            : params.slidesPerGroup;
        // How many slides the before/after offsets are worth. Unlike centeredSlides
        // (which hides ~slidesPerView / 2 slides on each side), an offset hides only
        // offset / slideSize slides, so sizing the loop buffer from slidesPerView / 2
        // would teleport further than the snapGrid allows with few slides (#8203).
        // Offsets accept a legacy function form at runtime (see updateSlides), so
        // narrow before doing math on them.
        const resolveOffset = (value) => (typeof value === 'function' ? value.call(swiper) : value) || 0;
        const slidesGridStep = swiper.slidesGrid.length > 1
            ? (swiper.slidesGrid[swiper.slidesGrid.length - 1] - swiper.slidesGrid[0]) /
                (swiper.slidesGrid.length - 1)
            : swiper.size;
        const offsetSlidesBefore = slidesGridStep > 0 ? resolveOffset(slidesOffsetBefore) / slidesGridStep : 0;
        const offsetSlidesAfter = slidesGridStep > 0 ? resolveOffset(slidesOffsetAfter) / slidesGridStep : 0;
        let loopedSlides = bothDirections
            ? Math.max(slidesPerGroup, (centeredSlides ? Math.ceil(slidesPerView / 2) : 0) +
                Math.ceil(Math.max(offsetSlidesBefore, offsetSlidesAfter)))
            : slidesPerGroup;
        if (loopedSlides % slidesPerGroup !== 0) {
            loopedSlides += slidesPerGroup - (loopedSlides % slidesPerGroup);
        }
        loopedSlides += params.loopAdditionalSlides;
        swiper.loopedSlides = loopedSlides;
        const gridEnabled = swiper.grid && params.grid && params.grid.rows > 1;
        if (slides.length < slidesPerView + loopedSlides ||
            (swiper.params.effect === 'cards' && slides.length < slidesPerView + loopedSlides * 2)) {
            showWarning('Swiper Loop Warning: The number of slides is not enough for loop mode, it will be disabled or not function properly. You need to add more slides (or make duplicates) or lower the values of slidesPerView and slidesPerGroup parameters');
        }
        else if (gridEnabled && params.grid.fill === 'row') {
            showWarning('Swiper Loop Warning: Loop mode is not compatible with grid.fill = `row`');
        }
        const prependSlidesIndexes = [];
        const appendSlidesIndexes = [];
        const cols = gridEnabled ? Math.ceil(slides.length / params.grid.rows) : slides.length;
        // The active slide must be able to sit between loopedSlides on each side; when there are
        // too few slides for that (e.g. loopAdditionalSlides, which the cards effect sets to 2-3),
        // every index falls into the prepend branch and nothing is ever appended, so forward
        // navigation gets stuck (#8008). Shrink the buffer to what the slides can hold, keeping
        // it a whole number of groups and leaving one slide to spare: with none, the forward
        // loopFix in onTouchMove fires right at drag start and appends the active slide itself.
        if (loopedSlides > (cols - slidesPerView) / 2) {
            loopedSlides = Math.max(slidesPerGroup, Math.floor((cols - slidesPerView - 1) / 2 / slidesPerGroup) * slidesPerGroup);
            swiper.loopedSlides = loopedSlides;
        }
        const isInitialOverflow = initial && cols - initialSlide < slidesPerView && !bothDirections;
        let activeIndex = isInitialOverflow ? initialSlide : swiper.activeIndex;
        if (typeof activeSlideIndex === 'undefined') {
            activeSlideIndex = swiper.getSlideIndex(slides.find((el) => el.classList.contains(params.slideActiveClass)));
        }
        else {
            activeIndex = activeSlideIndex;
        }
        const isNext = direction === 'next' || !direction;
        const isPrev = direction === 'prev' || !direction;
        let slidesPrepended = 0;
        let slidesAppended = 0;
        const activeColIndex = gridEnabled
            ? (slides[activeSlideIndex].column ?? 0)
            : activeSlideIndex;
        const activeColIndexWithShift = activeColIndex +
            (bothDirections && typeof setTranslate === 'undefined'
                ? (centeredSlides ? -slidesPerView / 2 + 0.5 : 0) - offsetSlidesBefore
                : 0);
        // prepend last slides before start
        if (activeColIndexWithShift < loopedSlides) {
            slidesPrepended = Math.max(loopedSlides - activeColIndexWithShift, slidesPerGroup);
            // prepend exactly what the compensating slideTo() below shifts by (like the append branch)
            for (let i = 0; i < slidesPrepended; i += 1) {
                const index = i - Math.floor(i / cols) * cols;
                if (gridEnabled) {
                    const colIndexToPrepend = cols - index - 1;
                    for (let j = slides.length - 1; j >= 0; j -= 1) {
                        if (slides[j].column === colIndexToPrepend)
                            prependSlidesIndexes.push(j);
                    }
                }
                else {
                    prependSlidesIndexes.push(cols - index - 1);
                }
            }
        }
        else if (activeColIndexWithShift + slidesPerView > cols - loopedSlides) {
            slidesAppended = Math.max(activeColIndexWithShift - (cols - loopedSlides * 2), slidesPerGroup);
            if (isInitialOverflow) {
                slidesAppended = Math.max(slidesAppended, slidesPerView - cols + initialSlide + 1);
            }
            // The view must still fit inside the slides afterwards. With a forced activeSlideIndex far
            // to the right (slideToLoop) and a buffer shrunk by the cap above, the formula above can
            // come up short and leave the end of the view empty (#8253)
            slidesAppended = Math.max(slidesAppended, Math.ceil(activeColIndexWithShift + slidesPerView - cols));
            for (let i = 0; i < slidesAppended; i += 1) {
                const index = i - Math.floor(i / cols) * cols;
                if (gridEnabled) {
                    slides.forEach((slide, slideIndex) => {
                        if (slide.column === index)
                            appendSlidesIndexes.push(slideIndex);
                    });
                }
                else {
                    appendSlidesIndexes.push(index);
                }
            }
        }
        swiper.__preventObserver__ = true;
        requestAnimationFrame(() => {
            swiper.__preventObserver__ = false;
        });
        if (swiper.params.effect === 'cards' && slides.length < slidesPerView + loopedSlides * 2) {
            if (appendSlidesIndexes.includes(activeSlideIndex)) {
                appendSlidesIndexes.splice(appendSlidesIndexes.indexOf(activeSlideIndex), 1);
            }
            if (prependSlidesIndexes.includes(activeSlideIndex)) {
                prependSlidesIndexes.splice(prependSlidesIndexes.indexOf(activeSlideIndex), 1);
            }
        }
        if (isPrev) {
            prependSlidesIndexes.forEach((index) => {
                const slideEl = slides[index];
                slideEl.swiperLoopMoveDOM = true;
                slidesEl.prepend(slideEl);
                slideEl.swiperLoopMoveDOM = false;
            });
        }
        if (isNext) {
            appendSlidesIndexes.forEach((index) => {
                const slideEl = slides[index];
                slideEl.swiperLoopMoveDOM = true;
                slidesEl.append(slideEl);
                slideEl.swiperLoopMoveDOM = false;
            });
        }
        swiper.recalcSlides();
        if (params.slidesPerView === 'auto') {
            swiper.updateSlides();
        }
        else if (gridEnabled &&
            ((prependSlidesIndexes.length > 0 && isPrev) || (appendSlidesIndexes.length > 0 && isNext))) {
            swiper.slides.forEach((slide, slideIndex) => {
                swiper.grid.updateSlide(slideIndex, slide, swiper.slides);
            });
        }
        if (params.watchSlidesProgress) {
            swiper.updateSlidesOffset();
        }
        if (slideTo) {
            if (prependSlidesIndexes.length > 0 && isPrev) {
                if (typeof slideRealIndex === 'undefined') {
                    const currentSlideTranslate = swiper.slidesGrid[activeIndex];
                    const newSlideTranslate = swiper.slidesGrid[activeIndex + slidesPrepended];
                    const diff = newSlideTranslate - currentSlideTranslate;
                    if (byMousewheel) {
                        swiper.setTranslate(swiper.translate - diff);
                    }
                    else {
                        swiper.slideTo(activeIndex + Math.ceil(slidesPrepended), 0, false, true);
                        if (setTranslate) {
                            swiper.touchEventsData.startTranslate =
                                swiper.touchEventsData.startTranslate - diff;
                            swiper.touchEventsData.currentTranslate =
                                swiper.touchEventsData.currentTranslate - diff;
                        }
                    }
                }
                else {
                    if (setTranslate) {
                        const shift = gridEnabled
                            ? prependSlidesIndexes.length / params.grid.rows
                            : prependSlidesIndexes.length;
                        swiper.slideTo(swiper.activeIndex + shift, 0, false, true);
                        swiper.touchEventsData.currentTranslate = swiper.translate;
                    }
                }
            }
            else if (appendSlidesIndexes.length > 0 && isNext) {
                if (typeof slideRealIndex === 'undefined') {
                    const currentSlideTranslate = swiper.slidesGrid[activeIndex];
                    const newSlideTranslate = swiper.slidesGrid[activeIndex - slidesAppended];
                    const diff = newSlideTranslate - currentSlideTranslate;
                    if (byMousewheel) {
                        swiper.setTranslate(swiper.translate - diff);
                    }
                    else {
                        swiper.slideTo(activeIndex - slidesAppended, 0, false, true);
                        if (setTranslate) {
                            swiper.touchEventsData.startTranslate =
                                swiper.touchEventsData.startTranslate - diff;
                            swiper.touchEventsData.currentTranslate =
                                swiper.touchEventsData.currentTranslate - diff;
                        }
                    }
                }
                else {
                    const shift = gridEnabled
                        ? appendSlidesIndexes.length / params.grid.rows
                        : appendSlidesIndexes.length;
                    swiper.slideTo(swiper.activeIndex - shift, 0, false, true);
                }
            }
        }
        swiper.allowSlidePrev = allowSlidePrev;
        swiper.allowSlideNext = allowSlideNext;
        const controlled = swiper.controller?.control;
        if (controlled && !byController) {
            const loopParams = {
                slideRealIndex,
                direction,
                setTranslate,
                activeSlideIndex,
                byController: true,
            };
            if (Array.isArray(controlled)) {
                controlled.forEach((c) => {
                    if (!c.destroyed && c.params.loop)
                        c.loopFix({
                            ...loopParams,
                            slideTo: c.params.slidesPerView === params.slidesPerView ? slideTo : false,
                        });
                });
            }
            else if (controlled instanceof swiper.constructor &&
                controlled.params.loop) {
                controlled.loopFix({
                    ...loopParams,
                    slideTo: controlled.params.slidesPerView === params.slidesPerView ? slideTo : false,
                });
            }
        }
        swiper.__loopFixInProgress__ = false;
        swiper.emit('loopFix');
    }

    var loop = {
        loopCreate,
        loopFix,
        loopDestroy,
    };

    function moduleExtendParams(params, allModulesParams) {
        return function extendParams(obj = {}) {
            const moduleParamName = Object.keys(obj)[0];
            const moduleParams = obj[moduleParamName];
            if (typeof moduleParams !== 'object' || moduleParams === null) {
                extend(allModulesParams, obj);
                return;
            }
            if (params[moduleParamName] === true) {
                params[moduleParamName] = { enabled: true };
            }
            if (moduleParamName === 'navigation' &&
                params[moduleParamName] &&
                params[moduleParamName].enabled &&
                !params[moduleParamName].prevEl &&
                !params[moduleParamName].nextEl) {
                params[moduleParamName].auto = true;
            }
            if (['pagination', 'scrollbar'].indexOf(moduleParamName) >= 0 &&
                params[moduleParamName] &&
                params[moduleParamName].enabled &&
                !params[moduleParamName].el) {
                params[moduleParamName].auto = true;
            }
            if (!(moduleParamName in params && 'enabled' in moduleParams)) {
                extend(allModulesParams, obj);
                return;
            }
            if (typeof params[moduleParamName] === 'object' && !('enabled' in params[moduleParamName])) {
                params[moduleParamName].enabled = true;
            }
            if (!params[moduleParamName])
                params[moduleParamName] = { enabled: false };
            extend(allModulesParams, obj);
        };
    }

    const Observer = ({ swiper, extendParams, on }) => {
        const observers = [];
        const attach = (target, options = {}) => {
            const ObserverFunc = window.MutationObserver ||
                window
                    .WebkitMutationObserver;
            if (!ObserverFunc)
                return;
            const observer = new ObserverFunc((mutations) => {
                // The observerUpdate event should only be triggered
                // once despite the number of mutations.  Additional
                // triggers are redundant and are very costly
                if (swiper.__preventObserver__)
                    return;
                if (mutations.length === 1) {
                    swiper.emit('observerUpdate', mutations[0]);
                    return;
                }
                const observerUpdate = function observerUpdate() {
                    swiper.emit('observerUpdate', mutations[0]);
                };
                if (window.requestAnimationFrame) {
                    window.requestAnimationFrame(observerUpdate);
                }
                else {
                    window.setTimeout(observerUpdate, 0);
                }
            });
            observer.observe(target, {
                attributes: typeof options.attributes === 'undefined' ? true : options.attributes,
                childList: swiper.isElement || (typeof options.childList === 'undefined' ? true : options.childList),
                characterData: typeof options.characterData === 'undefined' ? true : options.characterData,
            });
            observers.push(observer);
        };
        const init = () => {
            if (!swiper.params.observer)
                return;
            if (swiper.params.observeParents) {
                const containerParents = elementParents(swiper.hostEl);
                for (let i = 0; i < containerParents.length; i += 1) {
                    attach(containerParents[i]);
                }
            }
            // Observe container
            attach(swiper.hostEl, {
                childList: swiper.params.observeSlideChildren,
            });
            // Observe wrapper
            attach(swiper.wrapperEl, { attributes: false });
        };
        const destroy = () => {
            observers.forEach((observer) => {
                observer.disconnect();
            });
            observers.splice(0, observers.length);
        };
        extendParams({
            observer: false,
            observeParents: false,
            observeSlideChildren: false,
        });
        on('init', init);
        on('destroy', destroy);
    };

    const Resize = ({ swiper, on, emit }) => {
        let observer = null;
        let animationFrame = null;
        const resizeHandler = () => {
            if (!swiper || swiper.destroyed || !swiper.initialized)
                return;
            emit('beforeResize');
            emit('resize');
        };
        const createObserver = () => {
            if (!swiper || swiper.destroyed || !swiper.initialized)
                return;
            // Entry sizes come from the layout before the rAF, while onResize() stores the live size in
            // swiper.width/height. Comparing entries against swiper.width therefore skipped every other
            // frame of a continuous resize, painting those frames with a stale translate (#8230), so
            // compare against the last handled entry size instead.
            let observedWidth = swiper.width;
            let observedHeight = swiper.height;
            observer = new ResizeObserver((entries) => {
                animationFrame = window.requestAnimationFrame(() => {
                    let newWidth = observedWidth;
                    let newHeight = observedHeight;
                    entries.forEach(({ contentBoxSize, contentRect, target }) => {
                        if (target && target !== swiper.el)
                            return;
                        // Older Safari (≤15) exposed `contentBoxSize` as a single object instead of an array.
                        const box = Array.isArray(contentBoxSize)
                            ? contentBoxSize[0]
                            : contentBoxSize;
                        newWidth = contentRect ? contentRect.width : box.inlineSize;
                        newHeight = contentRect ? contentRect.height : box.blockSize;
                    });
                    if (newWidth !== observedWidth || newHeight !== observedHeight) {
                        observedWidth = newWidth;
                        observedHeight = newHeight;
                        resizeHandler();
                    }
                });
            });
            observer.observe(swiper.el);
        };
        const removeObserver = () => {
            if (animationFrame) {
                window.cancelAnimationFrame(animationFrame);
            }
            if (observer && observer.unobserve && swiper.el) {
                observer.unobserve(swiper.el);
                observer = null;
            }
        };
        const orientationChangeHandler = () => {
            if (!swiper || swiper.destroyed || !swiper.initialized)
                return;
            emit('orientationchange');
        };
        on('init', () => {
            if (swiper.params.resizeObserver && typeof window.ResizeObserver !== 'undefined') {
                createObserver();
                return;
            }
            window.addEventListener('resize', resizeHandler);
            window.addEventListener('orientationchange', orientationChangeHandler);
        });
        on('destroy', () => {
            removeObserver();
            window.removeEventListener('resize', resizeHandler);
            window.removeEventListener('orientationchange', orientationChangeHandler);
        });
    };

    function slideNext(speed, runCallbacks = true, internal) {
        const swiper = this;
        const { enabled, params, animating } = swiper;
        if (!enabled || swiper.destroyed)
            return swiper;
        if (typeof speed === 'undefined') {
            speed = swiper.params.speed;
        }
        let perGroup = params.slidesPerGroup;
        if (params.slidesPerView === 'auto' && params.slidesPerGroup === 1 && params.slidesPerGroupAuto) {
            perGroup = Math.max(swiper.slidesPerViewDynamic('current', true), 1);
        }
        const increment = swiper.activeIndex < params.slidesPerGroupSkip ? 1 : perGroup;
        const isVirtual = swiper.virtual && params.virtual?.enabled;
        if (params.loop) {
            if (animating && !isVirtual && params.loopPreventsSliding)
                return false;
            swiper.loopFix({ direction: 'next' });
            swiper._clientLeft = swiper.wrapperEl.clientLeft;
            if (swiper.activeIndex === swiper.slides.length - 1 && params.cssMode) {
                requestAnimationFrame(() => {
                    swiper.slideTo(swiper.activeIndex + increment, speed, runCallbacks, internal);
                });
                return true;
            }
        }
        if (params.rewind && swiper.isEnd) {
            return swiper.slideTo(0, speed, runCallbacks, internal);
        }
        return swiper.slideTo(swiper.activeIndex + increment, speed, runCallbacks, internal);
    }

    function slidePrev(speed, runCallbacks = true, internal) {
        const swiper = this;
        const { params, snapGrid, slidesGrid, rtlTranslate, enabled, animating } = swiper;
        if (!enabled || swiper.destroyed)
            return swiper;
        if (typeof speed === 'undefined') {
            speed = swiper.params.speed;
        }
        const isVirtual = swiper.virtual && params.virtual?.enabled;
        if (params.loop) {
            if (animating && !isVirtual && params.loopPreventsSliding)
                return false;
            swiper.loopFix({ direction: 'prev' });
            swiper._clientLeft = swiper.wrapperEl.clientLeft;
        }
        const translate = rtlTranslate ? swiper.translate : -swiper.translate;
        function normalize(val) {
            if (val < 0)
                return -Math.floor(Math.abs(val));
            return Math.floor(val);
        }
        const normalizedTranslate = normalize(translate);
        const normalizedSnapGrid = snapGrid.map((val) => normalize(val));
        const isFreeMode = params.freeMode && params.freeMode.enabled;
        let prevSnap = snapGrid[normalizedSnapGrid.indexOf(normalizedTranslate) - 1];
        if (typeof prevSnap === 'undefined' && (params.cssMode || isFreeMode)) {
            let prevSnapIndex;
            snapGrid.forEach((snap, snapIndex) => {
                if (normalizedTranslate >= snap) {
                    prevSnapIndex = snapIndex;
                }
            });
            if (typeof prevSnapIndex !== 'undefined') {
                prevSnap = isFreeMode
                    ? snapGrid[prevSnapIndex]
                    : snapGrid[prevSnapIndex > 0 ? prevSnapIndex - 1 : prevSnapIndex];
            }
        }
        let prevIndex = 0;
        if (typeof prevSnap !== 'undefined') {
            prevIndex = slidesGrid.indexOf(prevSnap);
            if (prevIndex < 0)
                prevIndex = swiper.activeIndex - 1;
            if (params.slidesPerView === 'auto' &&
                params.slidesPerGroup === 1 &&
                params.slidesPerGroupAuto) {
                // slidesPerViewDynamic('previous') counts from activeIndex, so step from there (stepping
                // from prevSnap's index overshoots by one); always move back at least one slide (#8235)
                const prevSlidesInView = swiper.slidesPerViewDynamic('previous', true) - 1;
                prevIndex = Math.max(swiper.activeIndex - Math.max(prevSlidesInView, 1), 0);
            }
        }
        if (params.rewind && swiper.isBeginning) {
            const lastIndex = swiper.params.virtual?.enabled && swiper.virtual
                ? swiper.virtual.slides.length - 1
                : swiper.slides.length - 1;
            return swiper.slideTo(lastIndex, speed, runCallbacks, internal);
        }
        else if (params.loop && swiper.activeIndex === 0 && params.cssMode) {
            requestAnimationFrame(() => {
                swiper.slideTo(prevIndex, speed, runCallbacks, internal);
            });
            return true;
        }
        return swiper.slideTo(prevIndex, speed, runCallbacks, internal);
    }

    function slideReset(speed, runCallbacks = true, internal) {
        const swiper = this;
        if (swiper.destroyed)
            return;
        if (typeof speed === 'undefined') {
            speed = swiper.params.speed;
        }
        return swiper.slideTo(swiper.activeIndex, speed, runCallbacks, internal);
    }

    function slideTo(index = 0, speed, runCallbacks = true, internal, initial) {
        if (typeof index === 'string') {
            index = parseInt(index, 10);
        }
        const swiper = this;
        let slideIndex = index;
        if (slideIndex < 0)
            slideIndex = 0;
        const { params, snapGrid, slidesGrid, previousIndex, activeIndex, rtlTranslate: rtl, wrapperEl, enabled, } = swiper;
        if ((!enabled && !internal && !initial) ||
            swiper.destroyed ||
            (swiper.animating && params.preventInteractionOnTransition)) {
            return false;
        }
        if (typeof speed === 'undefined') {
            speed = swiper.params.speed;
        }
        const skip = Math.min(swiper.params.slidesPerGroupSkip, slideIndex);
        let snapIndex = skip + Math.floor((slideIndex - skip) / swiper.params.slidesPerGroup);
        if (snapIndex >= snapGrid.length)
            snapIndex = snapGrid.length - 1;
        const translate = -snapGrid[snapIndex];
        // Normalize slideIndex
        if (params.normalizeSlideIndex) {
            for (let i = 0; i < slidesGrid.length; i += 1) {
                const normalizedTranslate = -Math.floor(translate * 100);
                const normalizedGrid = Math.floor(slidesGrid[i] * 100);
                const normalizedGridNext = Math.floor(slidesGrid[i + 1] * 100);
                if (typeof slidesGrid[i + 1] !== 'undefined') {
                    if (normalizedTranslate >= normalizedGrid &&
                        normalizedTranslate < normalizedGridNext - (normalizedGridNext - normalizedGrid) / 2) {
                        slideIndex = i;
                    }
                    else if (normalizedTranslate >= normalizedGrid &&
                        normalizedTranslate < normalizedGridNext) {
                        slideIndex = i + 1;
                    }
                }
                else if (normalizedTranslate >= normalizedGrid) {
                    slideIndex = i;
                }
            }
        }
        // Directions locks
        if (swiper.initialized && slideIndex !== activeIndex) {
            if (!swiper.allowSlideNext &&
                (rtl
                    ? translate > swiper.translate && translate > swiper.minTranslate()
                    : translate < swiper.translate && translate < swiper.minTranslate())) {
                return false;
            }
            if (!swiper.allowSlidePrev &&
                translate > swiper.translate &&
                translate > swiper.maxTranslate()) {
                if ((activeIndex || 0) !== slideIndex) {
                    return false;
                }
            }
        }
        if (slideIndex !== (previousIndex || 0) && runCallbacks) {
            swiper.emit('beforeSlideChangeStart');
        }
        // Update progress
        swiper.updateProgress(translate);
        let direction;
        if (slideIndex > activeIndex)
            direction = 'next';
        else if (slideIndex < activeIndex)
            direction = 'prev';
        else
            direction = 'reset';
        // initial virtual
        const isVirtual = swiper.virtual && swiper.params.virtual?.enabled;
        const isInitialVirtual = isVirtual && initial;
        // Update Index
        if (!isInitialVirtual &&
            ((rtl && -translate === swiper.translate) || (!rtl && translate === swiper.translate))) {
            swiper.updateActiveIndex(slideIndex);
            // Update Height
            if (params.autoHeight) {
                swiper.updateAutoHeight();
            }
            swiper.updateSlidesClasses();
            if (params.effect !== 'slide') {
                swiper.setTranslate(translate);
            }
            if (direction !== 'reset') {
                swiper.transitionStart(runCallbacks, direction);
                swiper.transitionEnd(runCallbacks, direction);
            }
            return false;
        }
        if (params.cssMode) {
            // onScroll() leaves the scroll this causes to onResize() while a resize is pending, and
            // onResize() re-seats the slider onto activeIndex - so it has to name this slide already.
            if (isResizePending(swiper))
                swiper.updateActiveIndex(slideIndex);
            const isH = swiper.isHorizontal();
            const t = rtl ? translate : -translate;
            if (speed === 0) {
                if (isVirtual) {
                    swiper.wrapperEl.style.scrollSnapType = 'none';
                    swiper._immediateVirtual = true;
                }
                if (isVirtual && !swiper._cssModeVirtualInitialSet && (swiper.params.initialSlide ?? 0) > 0) {
                    swiper._cssModeVirtualInitialSet = true;
                    requestAnimationFrame(() => {
                        wrapperEl[isH ? 'scrollLeft' : 'scrollTop'] = t;
                    });
                }
                else {
                    wrapperEl[isH ? 'scrollLeft' : 'scrollTop'] = t;
                }
                if (isVirtual) {
                    requestAnimationFrame(() => {
                        swiper.wrapperEl.style.scrollSnapType = '';
                        swiper._immediateVirtual = false;
                    });
                }
            }
            else {
                wrapperEl.scrollTo({
                    [isH ? 'left' : 'top']: t,
                    behavior: 'smooth',
                });
            }
            return true;
        }
        const browser = getBrowser();
        const isSafari = browser.isSafari;
        if (isVirtual && !initial && isSafari && swiper.isElement) {
            swiper.virtual.update(false, false, slideIndex);
        }
        swiper.setTransition(speed);
        swiper.setTranslate(translate);
        swiper.updateActiveIndex(slideIndex);
        swiper.updateSlidesClasses();
        swiper.emit('beforeTransitionStart', speed, internal);
        swiper.transitionStart(runCallbacks, direction);
        if (speed === 0) {
            swiper.transitionEnd(runCallbacks, direction);
        }
        else if (!swiper.animating) {
            swiper.animating = true;
            if (!swiper.onSlideToWrapperTransitionEnd) {
                swiper.onSlideToWrapperTransitionEnd = function transitionEnd(e) {
                    if (!swiper || swiper.destroyed)
                        return;
                    if (e.target !== this)
                        return;
                    swiper.wrapperEl.removeEventListener('transitionend', swiper.onSlideToWrapperTransitionEnd);
                    swiper.onSlideToWrapperTransitionEnd = null;
                    delete swiper.onSlideToWrapperTransitionEnd;
                    swiper.transitionEnd(runCallbacks, direction);
                };
            }
            swiper.wrapperEl.addEventListener('transitionend', swiper.onSlideToWrapperTransitionEnd);
        }
        return true;
    }

    function slideToClickedSlide() {
        const swiper = this;
        if (swiper.destroyed)
            return;
        const { params, slidesEl, clickedSlide, clickedIndex } = swiper;
        if (clickedSlide === undefined || clickedIndex === undefined)
            return;
        const slidesPerView = params.slidesPerView === 'auto'
            ? swiper.slidesPerViewDynamic()
            : params.slidesPerView;
        let slideToIndex = swiper.getSlideIndexWhenGrid(clickedIndex);
        let realIndex;
        const slideSelector = swiper.isElement ? `swiper-slide` : `.${params.slideClass}`;
        const isGrid = swiper.grid && swiper.params.grid && swiper.params.grid.rows > 1;
        if (params.loop) {
            if (swiper.animating)
                return;
            realIndex = parseInt(clickedSlide.getAttribute('data-swiper-slide-index'), 10);
            if (params.centeredSlides) {
                swiper.slideToLoop(realIndex);
            }
            else if (slideToIndex >
                (isGrid
                    ? (swiper.slides.length - slidesPerView) / 2 - (swiper.params.grid.rows - 1)
                    : swiper.slides.length - slidesPerView)) {
                swiper.loopFix();
                slideToIndex = swiper.getSlideIndex(elementChildren(slidesEl, `${slideSelector}[data-swiper-slide-index="${realIndex}"]`)[0]);
                nextTick(() => {
                    swiper.slideTo(slideToIndex);
                });
            }
            else {
                swiper.slideTo(slideToIndex);
            }
        }
        else {
            swiper.slideTo(slideToIndex);
        }
    }

    function slideToClosest(speed, runCallbacks = true, internal, threshold = 0.5) {
        const swiper = this;
        if (swiper.destroyed)
            return;
        if (typeof speed === 'undefined') {
            speed = swiper.params.speed;
        }
        let index = swiper.activeIndex;
        const skip = Math.min(swiper.params.slidesPerGroupSkip, index);
        const snapIndex = skip + Math.floor((index - skip) / swiper.params.slidesPerGroup);
        const translate = swiper.rtlTranslate ? swiper.translate : -swiper.translate;
        if (translate >= swiper.snapGrid[snapIndex]) {
            // The current translate is on or after the current snap index, so the choice
            // is between the current index and the one after it.
            const currentSnap = swiper.snapGrid[snapIndex];
            const nextSnap = swiper.snapGrid[snapIndex + 1];
            if (translate - currentSnap > (nextSnap - currentSnap) * threshold) {
                index += swiper.params.slidesPerGroup;
            }
        }
        else {
            // The current translate is before the current snap index, so the choice
            // is between the current index and the one before it.
            const prevSnap = swiper.snapGrid[snapIndex - 1];
            const currentSnap = swiper.snapGrid[snapIndex];
            if (translate - prevSnap <= (currentSnap - prevSnap) * threshold) {
                index -= swiper.params.slidesPerGroup;
            }
        }
        index = Math.max(index, 0);
        index = Math.min(index, swiper.slidesGrid.length - 1);
        return swiper.slideTo(index, speed, runCallbacks, internal);
    }

    function slideToLoop(index = 0, speed, runCallbacks = true, internal) {
        if (typeof index === 'string') {
            const indexAsNumber = parseInt(index, 10);
            index = indexAsNumber;
        }
        const swiper = this;
        if (swiper.destroyed)
            return;
        if (typeof speed === 'undefined') {
            speed = swiper.params.speed;
        }
        const gridEnabled = swiper.grid && swiper.params.grid && swiper.params.grid.rows > 1;
        let newIndex = index;
        if (swiper.params.loop) {
            if (swiper.virtual && swiper.params.virtual?.enabled) {
                newIndex = newIndex + (swiper.virtual.slidesBefore ?? 0);
            }
            else {
                let targetSlideIndex;
                if (gridEnabled) {
                    const slideIndex = newIndex * swiper.params.grid.rows;
                    const targetSlideEl = swiper.slides.find((slideEl) => Number(slideEl.getAttribute('data-swiper-slide-index')) === slideIndex);
                    targetSlideIndex = targetSlideEl?.column ?? 0;
                }
                else {
                    targetSlideIndex = swiper.getSlideIndexByData(newIndex);
                }
                const cols = gridEnabled
                    ? Math.ceil(swiper.slides.length / swiper.params.grid.rows)
                    : swiper.slides.length;
                const { centeredSlides, slidesOffsetBefore, slidesOffsetAfter } = swiper.params;
                const bothDirections = centeredSlides || !!slidesOffsetBefore || !!slidesOffsetAfter;
                let slidesPerView;
                if (swiper.params.slidesPerView === 'auto') {
                    slidesPerView = swiper.slidesPerViewDynamic();
                }
                else {
                    slidesPerView = Math.ceil(parseFloat(String(swiper.params.slidesPerView)));
                    if (bothDirections && slidesPerView % 2 === 0) {
                        slidesPerView = slidesPerView + 1;
                    }
                }
                let needLoopFix = cols - targetSlideIndex < slidesPerView;
                if (centeredSlides) {
                    // A centered target only needs half a view of slides on each side. Asking for a whole
                    // view after it makes loopFix rearrange slides that already fit, which with only one
                    // slide to spare moves a slide away from the target's side and leaves a gap (#8253)
                    const halfView = Math.floor(slidesPerView / 2);
                    needLoopFix = targetSlideIndex < halfView || cols - 1 - targetSlideIndex < halfView;
                }
                else if (bothDirections) {
                    needLoopFix = needLoopFix || targetSlideIndex < Math.ceil(slidesPerView / 2);
                }
                if (internal && bothDirections && swiper.params.slidesPerView !== 'auto' && !gridEnabled) {
                    needLoopFix = false;
                }
                if (needLoopFix) {
                    const direction = bothDirections
                        ? targetSlideIndex < swiper.activeIndex
                            ? 'prev'
                            : 'next'
                        : targetSlideIndex - swiper.activeIndex - 1 < swiper.params.slidesPerView
                            ? 'next'
                            : 'prev';
                    swiper.loopFix({
                        direction,
                        slideTo: true,
                        activeSlideIndex: direction === 'next' ? targetSlideIndex + 1 : targetSlideIndex - cols + 1,
                        slideRealIndex: direction === 'next' ? swiper.realIndex : undefined,
                    });
                }
                if (gridEnabled) {
                    const slideIndex = newIndex * swiper.params.grid.rows;
                    const targetSlideEl = swiper.slides.find((slideEl) => Number(slideEl.getAttribute('data-swiper-slide-index')) === slideIndex);
                    newIndex = targetSlideEl?.column ?? 0;
                }
                else {
                    newIndex = swiper.getSlideIndexByData(newIndex);
                }
            }
        }
        requestAnimationFrame(() => {
            swiper.slideTo(newIndex, speed, runCallbacks, internal);
        });
        return swiper;
    }

    var slide = {
        slideTo,
        slideToLoop,
        slideNext,
        slidePrev,
        slideReset,
        slideToClosest,
        slideToClickedSlide,
    };

    function setTransition(duration, byController) {
        const swiper = this;
        if (!swiper.params.cssMode) {
            swiper.wrapperEl.style.transitionDuration = `${duration}ms`;
            swiper.wrapperEl.style.transitionDelay = duration === 0 ? `0ms` : '';
        }
        swiper.emit('setTransition', duration, byController);
    }

    function transitionEmit({ swiper, runCallbacks, direction, step, }) {
        const { activeIndex, previousIndex } = swiper;
        let dir = direction;
        if (!dir) {
            if (activeIndex > previousIndex)
                dir = 'next';
            else if (activeIndex < previousIndex)
                dir = 'prev';
            else
                dir = 'reset';
        }
        swiper.emit(`transition${step}`);
        if (runCallbacks && dir === 'reset') {
            swiper.emit(`slideResetTransition${step}`);
        }
        else if (runCallbacks && activeIndex !== previousIndex) {
            swiper.emit(`slideChangeTransition${step}`);
            if (dir === 'next') {
                swiper.emit(`slideNextTransition${step}`);
            }
            else {
                swiper.emit(`slidePrevTransition${step}`);
            }
        }
    }

    function transitionEnd(runCallbacks = true, direction) {
        const swiper = this;
        const { params } = swiper;
        swiper.animating = false;
        if (params.cssMode)
            return;
        swiper.setTransition(0);
        transitionEmit({ swiper, runCallbacks, direction, step: 'End' });
    }

    function transitionStart(runCallbacks = true, direction) {
        const swiper = this;
        const { params } = swiper;
        if (params.cssMode)
            return;
        if (params.autoHeight) {
            swiper.updateAutoHeight();
        }
        transitionEmit({ swiper, runCallbacks, direction, step: 'Start' });
    }

    var transition = {
        setTransition,
        transitionStart,
        transitionEnd,
    };

    function getSwiperTranslate(axis = this.isHorizontal() ? 'x' : 'y') {
        const swiper = this;
        const { params, rtlTranslate: rtl, translate, wrapperEl } = swiper;
        if (params.virtualTranslate) {
            return rtl ? -translate : translate;
        }
        if (params.cssMode) {
            return translate;
        }
        let currentTranslate = getTranslate(wrapperEl, axis);
        currentTranslate += swiper.cssOverflowAdjustment();
        if (rtl)
            currentTranslate = -currentTranslate;
        return currentTranslate || 0;
    }

    function maxTranslate() {
        return -this.snapGrid[this.snapGrid.length - 1];
    }

    function minTranslate() {
        return -this.snapGrid[0];
    }

    function setTranslate(translate, byController) {
        const swiper = this;
        const { rtlTranslate: rtl, params, wrapperEl, progress } = swiper;
        let x = 0;
        let y = 0;
        const z = 0;
        if (swiper.isHorizontal()) {
            x = rtl ? -translate : translate;
        }
        else {
            y = translate;
        }
        if (params.roundLengths) {
            x = Math.floor(x);
            y = Math.floor(y);
        }
        swiper.previousTranslate = swiper.translate;
        swiper.translate = swiper.isHorizontal() ? x : y;
        if (params.cssMode) {
            wrapperEl[swiper.isHorizontal() ? 'scrollLeft' : 'scrollTop'] = swiper.isHorizontal() ? -x : -y;
        }
        else if (!params.virtualTranslate) {
            if (swiper.isHorizontal()) {
                x -= swiper.cssOverflowAdjustment();
            }
            else {
                y -= swiper.cssOverflowAdjustment();
            }
            wrapperEl.style.transform = `translate3d(${x}px, ${y}px, ${z}px)`;
        }
        // Check if we need to update progress
        let newProgress;
        const translatesDiff = swiper.maxTranslate() - swiper.minTranslate();
        if (translatesDiff === 0) {
            newProgress = 0;
        }
        else {
            newProgress = (translate - swiper.minTranslate()) / translatesDiff;
        }
        if (newProgress !== progress) {
            swiper.updateProgress(translate);
        }
        swiper.emit('setTranslate', swiper.translate, byController);
    }

    function translateTo(translate = 0, speed = this.params.speed, runCallbacks = true, translateBounds = true, internal) {
        const swiper = this;
        const { params, wrapperEl } = swiper;
        if (swiper.animating && params.preventInteractionOnTransition) {
            return false;
        }
        const minTranslate = swiper.minTranslate();
        const maxTranslate = swiper.maxTranslate();
        let newTranslate;
        if (translateBounds && translate > minTranslate)
            newTranslate = minTranslate;
        else if (translateBounds && translate < maxTranslate)
            newTranslate = maxTranslate;
        else
            newTranslate = translate;
        // Update progress
        swiper.updateProgress(newTranslate);
        if (params.cssMode) {
            const isH = swiper.isHorizontal();
            if (speed === 0) {
                wrapperEl[isH ? 'scrollLeft' : 'scrollTop'] = -newTranslate;
            }
            else {
                wrapperEl.scrollTo({
                    [isH ? 'left' : 'top']: -newTranslate,
                    behavior: 'smooth',
                });
            }
            return true;
        }
        if (speed === 0) {
            swiper.setTransition(0);
            swiper.setTranslate(newTranslate);
            if (runCallbacks) {
                swiper.emit('beforeTransitionStart', speed, internal);
                swiper.emit('transitionEnd');
            }
        }
        else {
            swiper.setTransition(speed);
            swiper.setTranslate(newTranslate);
            if (runCallbacks) {
                swiper.emit('beforeTransitionStart', speed, internal);
                swiper.emit('transitionStart');
            }
            if (!swiper.animating) {
                swiper.animating = true;
                if (!swiper.onTranslateToWrapperTransitionEnd) {
                    swiper.onTranslateToWrapperTransitionEnd = function transitionEnd(e) {
                        if (!swiper || swiper.destroyed)
                            return;
                        if (e.target !== this)
                            return;
                        swiper.wrapperEl.removeEventListener('transitionend', swiper.onTranslateToWrapperTransitionEnd);
                        swiper.onTranslateToWrapperTransitionEnd = null;
                        delete swiper.onTranslateToWrapperTransitionEnd;
                        swiper.animating = false;
                        if (runCallbacks) {
                            swiper.emit('transitionEnd');
                        }
                    };
                }
                swiper.wrapperEl.addEventListener('transitionend', swiper.onTranslateToWrapperTransitionEnd);
            }
        }
        return true;
    }

    var translate = {
        getTranslate: getSwiperTranslate,
        setTranslate,
        minTranslate,
        maxTranslate,
        translateTo,
    };

    function getActiveIndexByTranslate(swiper) {
        const { slidesGrid, params } = swiper;
        const translate = swiper.rtlTranslate ? swiper.translate : -swiper.translate;
        let activeIndex;
        for (let i = 0; i < slidesGrid.length; i += 1) {
            if (typeof slidesGrid[i + 1] !== 'undefined') {
                if (translate >= slidesGrid[i] &&
                    translate < slidesGrid[i + 1] - (slidesGrid[i + 1] - slidesGrid[i]) / 2) {
                    activeIndex = i;
                }
                else if (translate >= slidesGrid[i] && translate < slidesGrid[i + 1]) {
                    activeIndex = i + 1;
                }
            }
            else if (translate >= slidesGrid[i]) {
                activeIndex = i;
            }
        }
        // Normalize slideIndex
        if (params.normalizeSlideIndex) {
            if (activeIndex < 0 || typeof activeIndex === 'undefined')
                activeIndex = 0;
        }
        return activeIndex;
    }
    function updateActiveIndex(newActiveIndex) {
        const swiper = this;
        const translate = swiper.rtlTranslate ? swiper.translate : -swiper.translate;
        const { snapGrid, params, activeIndex: previousIndex, realIndex: previousRealIndex, snapIndex: previousSnapIndex, } = swiper;
        let activeIndex = newActiveIndex;
        let snapIndex;
        const getVirtualRealIndex = (aIndex) => {
            const virtualSlides = swiper.virtual.slides;
            let realIndex = aIndex - (swiper.virtual.slidesBefore ?? 0);
            if (realIndex < 0) {
                realIndex = virtualSlides.length + realIndex;
            }
            if (realIndex >= virtualSlides.length) {
                realIndex -= virtualSlides.length;
            }
            return realIndex;
        };
        if (typeof activeIndex === 'undefined') {
            activeIndex = getActiveIndexByTranslate(swiper);
        }
        if (snapGrid.indexOf(translate) >= 0) {
            snapIndex = snapGrid.indexOf(translate);
        }
        else {
            const skip = Math.min(params.slidesPerGroupSkip, activeIndex);
            snapIndex = skip + Math.floor((activeIndex - skip) / params.slidesPerGroup);
        }
        if (snapIndex >= snapGrid.length)
            snapIndex = snapGrid.length - 1;
        if (activeIndex === previousIndex && !swiper.params.loop) {
            if (snapIndex !== previousSnapIndex) {
                swiper.snapIndex = snapIndex;
                swiper.emit('snapIndexChange');
            }
            return;
        }
        if (activeIndex === previousIndex &&
            swiper.params.loop &&
            swiper.virtual &&
            swiper.params.virtual?.enabled) {
            swiper.realIndex = getVirtualRealIndex(activeIndex);
            return;
        }
        const gridEnabled = swiper.grid && params.grid && params.grid.rows > 1;
        // Get real index
        let realIndex;
        if (swiper.virtual && params.virtual?.enabled) {
            if (params.loop) {
                realIndex = getVirtualRealIndex(activeIndex);
            }
            else {
                realIndex = activeIndex;
            }
        }
        else if (gridEnabled) {
            const firstSlideInColumn = swiper.slides.find((slideEl) => slideEl.column === activeIndex);
            let activeSlideIndex = parseInt(firstSlideInColumn.getAttribute('data-swiper-slide-index'), 10);
            if (Number.isNaN(activeSlideIndex)) {
                activeSlideIndex = Math.max(swiper.slides.indexOf(firstSlideInColumn), 0);
            }
            realIndex = Math.floor(activeSlideIndex / params.grid.rows);
        }
        else if (swiper.slides[activeIndex]) {
            const slideIndex = swiper.slides[activeIndex].getAttribute('data-swiper-slide-index');
            if (slideIndex) {
                realIndex = parseInt(slideIndex, 10);
            }
            else {
                realIndex = activeIndex;
            }
        }
        else {
            realIndex = activeIndex;
        }
        Object.assign(swiper, {
            previousSnapIndex,
            snapIndex,
            previousRealIndex,
            realIndex,
            previousIndex,
            activeIndex,
        });
        if (swiper.initialized) {
            preload(swiper);
        }
        // Loop-fix teleports change indexes without any observable slide change —
        // emitting here would make pagination and other listeners react to transient
        // wrong indexes (#8015). The enclosing slide action emits the final events.
        if (swiper.__loopFixInProgress__)
            return;
        swiper.emit('activeIndexChange');
        swiper.emit('snapIndexChange');
        if (swiper.initialized || swiper.params.runCallbacksOnInit) {
            // Compare to the realIndex listeners last heard, not to the previous call's
            // value — a suppressed loop-fix call in between would otherwise advance the
            // baseline and swallow (or duplicate) a realIndexChange
            if ((swiper.__lastEmittedRealIndex__ ?? previousRealIndex) !== realIndex) {
                swiper.emit('realIndexChange');
            }
            swiper.emit('slideChange');
        }
        swiper.__lastEmittedRealIndex__ = realIndex;
    }

    function updateAutoHeight(speed) {
        const swiper = this;
        const activeSlides = [];
        const isVirtual = swiper.virtual && swiper.params.virtual?.enabled;
        let newHeight = 0;
        let i;
        if (typeof speed === 'number') {
            swiper.setTransition(speed);
        }
        else if (speed === true) {
            swiper.setTransition(swiper.params.speed);
        }
        const getSlideByIndex = (index) => {
            if (isVirtual) {
                return swiper.slides[swiper.getSlideIndexByData(index)];
            }
            return swiper.slides[index];
        };
        // Find slides currently in view
        if (swiper.params.slidesPerView !== 'auto' && swiper.params.slidesPerView > 1) {
            if (swiper.params.centeredSlides) {
                (swiper.visibleSlides || []).forEach((slide) => {
                    activeSlides.push(slide);
                });
            }
            else {
                for (i = 0; i < Math.ceil(swiper.params.slidesPerView); i += 1) {
                    const index = swiper.activeIndex + i;
                    if (index > swiper.slides.length && !isVirtual)
                        break;
                    const slide = getSlideByIndex(index);
                    if (slide)
                        activeSlides.push(slide);
                }
            }
        }
        else {
            const slide = getSlideByIndex(swiper.activeIndex);
            if (slide)
                activeSlides.push(slide);
        }
        // Find new height from highest slide in view
        for (i = 0; i < activeSlides.length; i += 1) {
            if (typeof activeSlides[i] !== 'undefined') {
                const height = activeSlides[i].offsetHeight;
                newHeight = height > newHeight ? height : newHeight;
            }
        }
        // Update Height
        if (newHeight || newHeight === 0)
            swiper.wrapperEl.style.height = `${newHeight}px`;
    }

    function updateClickedSlide(el, path) {
        const swiper = this;
        const params = swiper.params;
        let slide = el.closest(`.${params.slideClass}, swiper-slide`);
        if (!slide && swiper.isElement && path && path.length > 1 && path.includes(el)) {
            [...path.slice(path.indexOf(el) + 1, path.length)].forEach((pathEl) => {
                if (!slide &&
                    pathEl.matches &&
                    pathEl.matches(`.${params.slideClass}, swiper-slide`)) {
                    slide = pathEl;
                }
            });
        }
        let slideFound = false;
        let slideIndex;
        if (slide) {
            for (let i = 0; i < swiper.slides.length; i += 1) {
                if (swiper.slides[i] === slide) {
                    slideFound = true;
                    slideIndex = i;
                    break;
                }
            }
        }
        if (slide && slideFound) {
            swiper.clickedSlide = slide;
            if (swiper.virtual && swiper.params.virtual?.enabled) {
                swiper.clickedIndex = parseInt(slide.getAttribute('data-swiper-slide-index'), 10);
            }
            else {
                swiper.clickedIndex = slideIndex;
            }
        }
        else {
            swiper.clickedSlide = undefined;
            swiper.clickedIndex = undefined;
            return;
        }
        if (params.slideToClickedSlide &&
            swiper.clickedIndex !== undefined &&
            swiper.clickedIndex !== swiper.activeIndex) {
            swiper.slideToClickedSlide();
        }
    }

    function updateProgress(translate) {
        const swiper = this;
        if (typeof translate === 'undefined') {
            const multiplier = swiper.rtlTranslate ? -1 : 1;
            translate = (swiper && swiper.translate && swiper.translate * multiplier) || 0;
        }
        const params = swiper.params;
        const translatesDiff = swiper.maxTranslate() - swiper.minTranslate();
        let { progress, isBeginning, isEnd } = swiper;
        let progressLoop = swiper.progressLoop;
        const wasBeginning = isBeginning;
        const wasEnd = isEnd;
        if (translatesDiff === 0) {
            progress = 0;
            isBeginning = true;
            isEnd = true;
        }
        else {
            progress = (translate - swiper.minTranslate()) / translatesDiff;
            const isBeginningRounded = Math.abs(translate - swiper.minTranslate()) < 1;
            const isEndRounded = Math.abs(translate - swiper.maxTranslate()) < 1;
            isBeginning = isBeginningRounded || progress <= 0;
            isEnd = isEndRounded || progress >= 1;
            if (isBeginningRounded)
                progress = 0;
            if (isEndRounded)
                progress = 1;
        }
        if (params.loop) {
            const firstSlideIndex = swiper.getSlideIndexByData(0);
            const lastSlideIndex = swiper.getSlideIndexByData(swiper.slides.length - 1);
            const firstSlideTranslate = swiper.slidesGrid[firstSlideIndex];
            const lastSlideTranslate = swiper.slidesGrid[lastSlideIndex];
            const translateMax = swiper.slidesGrid[swiper.slidesGrid.length - 1];
            const translateAbs = Math.abs(translate);
            if (translateAbs >= firstSlideTranslate) {
                progressLoop = (translateAbs - firstSlideTranslate) / translateMax;
            }
            else {
                progressLoop = (translateAbs + translateMax - lastSlideTranslate) / translateMax;
            }
            if (progressLoop > 1)
                progressLoop -= 1;
        }
        Object.assign(swiper, {
            progress,
            progressLoop,
            isBeginning,
            isEnd,
        });
        if (params.watchSlidesProgress || (params.centeredSlides && params.autoHeight))
            swiper.updateSlidesProgress(translate);
        if (isBeginning && !wasBeginning) {
            swiper.emit('reachBeginning toEdge');
        }
        if (isEnd && !wasEnd) {
            swiper.emit('reachEnd toEdge');
        }
        if ((wasBeginning && !isBeginning) || (wasEnd && !isEnd)) {
            swiper.emit('fromEdge');
        }
        swiper.emit('progress', progress);
    }

    function updateSlides() {
        const swiper = this;
        function getDirectionPropertyValue(node, label) {
            return parseFloat(node.getPropertyValue(swiper.getDirectionLabel(label)) || '0');
        }
        const params = swiper.params;
        const { wrapperEl, slidesEl, rtlTranslate: rtl, wrongRTL } = swiper;
        const isVirtual = !!(swiper.virtual && params.virtual?.enabled);
        const previousSlidesLength = isVirtual ? swiper.virtual.slides.length : swiper.slides.length;
        const slides = elementChildren(slidesEl, `.${swiper.params.slideClass}, swiper-slide`);
        const slidesLength = isVirtual ? swiper.virtual.slides.length : slides.length;
        let snapGrid = [];
        const slidesGrid = [];
        const slidesSizesGrid = [];
        const resolveOffset = (value) => typeof value === 'function' ? value.call(swiper) : value;
        const offsetBefore = resolveOffset(params.slidesOffsetBefore);
        const offsetAfter = resolveOffset(params.slidesOffsetAfter);
        const previousSnapGridLength = swiper.snapGrid.length;
        const previousSlidesGridLength = swiper.slidesGrid.length;
        const swiperSize = swiper.size - offsetBefore - offsetAfter;
        let spaceBetween = params.spaceBetween;
        let slidePosition = -offsetBefore;
        let prevSlideSize = 0;
        let index = 0;
        if (typeof swiperSize === 'undefined') {
            return;
        }
        if (typeof spaceBetween === 'string' && spaceBetween.indexOf('%') >= 0) {
            spaceBetween = (parseFloat(spaceBetween.replace('%', '')) / 100) * swiperSize;
        }
        else if (typeof spaceBetween === 'string') {
            spaceBetween = parseFloat(spaceBetween);
        }
        swiper.virtualSize =
            -spaceBetween - offsetBefore - offsetAfter;
        // reset margins
        slides.forEach((slideEl) => {
            if (rtl) {
                slideEl.style.marginLeft = '';
            }
            else {
                slideEl.style.marginRight = '';
            }
            slideEl.style.marginBottom = '';
            slideEl.style.marginTop = '';
        });
        // reset cssMode offsets
        if (params.centeredSlides && params.cssMode) {
            setCSSProperty(wrapperEl, '--swiper-centered-offset-before', '');
            setCSSProperty(wrapperEl, '--swiper-centered-offset-after', '');
        }
        // set cssMode offsets
        if (params.cssMode) {
            setCSSProperty(wrapperEl, '--swiper-slides-offset-before', `${offsetBefore}px`);
            setCSSProperty(wrapperEl, '--swiper-slides-offset-after', `${offsetAfter}px`);
        }
        const gridEnabled = params.grid && params.grid.rows > 1 && swiper.grid;
        if (gridEnabled) {
            swiper.grid.initSlides(slides);
        }
        else if (swiper.grid) {
            swiper.grid.unsetSlides();
        }
        // Calc slides
        let slideSize = 0;
        const shouldResetSlideSize = params.slidesPerView === 'auto' &&
            params.breakpoints &&
            Object.keys(params.breakpoints).filter((key) => {
                const bp = params.breakpoints[key];
                return typeof bp?.slidesPerView !== 'undefined';
            }).length > 0;
        for (let i = 0; i < slidesLength; i += 1) {
            slideSize = 0;
            const slide = slides[i];
            if (slide) {
                if (gridEnabled) {
                    swiper.grid.updateSlide(i, slide, slides);
                }
                if (elementStyle(slide, 'display') === 'none')
                    continue;
            }
            if (isVirtual && params.slidesPerView === 'auto') {
                if (params.virtual?.slidesPerViewAutoSlideSize) {
                    slideSize = params.virtual.slidesPerViewAutoSlideSize;
                }
                if (slideSize && slide) {
                    if (params.roundLengths)
                        slideSize = Math.floor(slideSize);
                    slide.style[swiper.getDirectionLabel('width')] =
                        `${slideSize}px`;
                }
            }
            else if (params.slidesPerView === 'auto') {
                if (shouldResetSlideSize) {
                    slide.style[swiper.getDirectionLabel('width')] = ``;
                }
                const slideStyles = getComputedStyle(slide);
                const currentTransform = slide.style.transform;
                const currentWebKitTransform = slide.style.webkitTransform;
                if (currentTransform) {
                    slide.style.transform = 'none';
                }
                if (currentWebKitTransform) {
                    slide.style.webkitTransform =
                        'none';
                }
                if (params.roundLengths) {
                    slideSize = swiper.isHorizontal()
                        ? elementOuterSize(slide, 'width')
                        : elementOuterSize(slide, 'height');
                }
                else {
                    const width = getDirectionPropertyValue(slideStyles, 'width');
                    const paddingLeft = getDirectionPropertyValue(slideStyles, 'padding-left');
                    const paddingRight = getDirectionPropertyValue(slideStyles, 'padding-right');
                    const marginLeft = getDirectionPropertyValue(slideStyles, 'margin-left');
                    const marginRight = getDirectionPropertyValue(slideStyles, 'margin-right');
                    const boxSizing = slideStyles.getPropertyValue('box-sizing');
                    if (boxSizing && boxSizing === 'border-box') {
                        slideSize = width + marginLeft + marginRight;
                    }
                    else {
                        const { clientWidth, offsetWidth } = slide;
                        slideSize =
                            width +
                                paddingLeft +
                                paddingRight +
                                marginLeft +
                                marginRight +
                                (offsetWidth - clientWidth);
                    }
                }
                if (currentTransform) {
                    slide.style.transform = currentTransform;
                }
                if (currentWebKitTransform) {
                    slide.style.webkitTransform =
                        currentWebKitTransform;
                }
                if (params.roundLengths)
                    slideSize = Math.floor(slideSize);
            }
            else {
                slideSize =
                    (swiperSize - (params.slidesPerView - 1) * spaceBetween) /
                        params.slidesPerView;
                if (params.roundLengths)
                    slideSize = Math.floor(slideSize);
                if (slide) {
                    slide.style[swiper.getDirectionLabel('width')] =
                        `${slideSize}px`;
                }
            }
            if (slide) {
                slide.swiperSlideSize = slideSize;
            }
            slidesSizesGrid.push(slideSize);
            if (params.centeredSlides) {
                slidePosition = slidePosition + slideSize / 2 + prevSlideSize / 2 + spaceBetween;
                if (prevSlideSize === 0 && i !== 0)
                    slidePosition = slidePosition - swiperSize / 2 - spaceBetween;
                if (i === 0)
                    slidePosition = slidePosition - swiperSize / 2 - spaceBetween;
                if (Math.abs(slidePosition) < 1 / 1000)
                    slidePosition = 0;
                if (params.roundLengths)
                    slidePosition = Math.floor(slidePosition);
                if (index % params.slidesPerGroup === 0)
                    snapGrid.push(slidePosition);
                slidesGrid.push(slidePosition);
            }
            else {
                if (params.roundLengths)
                    slidePosition = Math.floor(slidePosition);
                if ((index - Math.min(swiper.params.slidesPerGroupSkip, index)) %
                    swiper.params.slidesPerGroup ===
                    0)
                    snapGrid.push(slidePosition);
                slidesGrid.push(slidePosition);
                slidePosition = slidePosition + slideSize + spaceBetween;
            }
            swiper.virtualSize += slideSize + spaceBetween;
            prevSlideSize = slideSize;
            index += 1;
        }
        swiper.virtualSize = Math.max(swiper.virtualSize, swiperSize) + offsetAfter;
        if (rtl && wrongRTL && (params.effect === 'slide' || params.effect === 'coverflow')) {
            wrapperEl.style.width = `${swiper.virtualSize + spaceBetween}px`;
        }
        if (params.setWrapperSize) {
            wrapperEl.style[swiper.getDirectionLabel('width')] = `${swiper.virtualSize + spaceBetween}px`;
        }
        if (gridEnabled) {
            swiper.grid.updateWrapperSize(slideSize, snapGrid);
        }
        // Remove last grid elements depending on width
        if (!params.centeredSlides) {
            // Check if snapToSlideEdge should be applied
            const isFractionalSlidesPerView = params.slidesPerView !== 'auto' && params.slidesPerView % 1 !== 0;
            const shouldSnapToSlideEdge = params.snapToSlideEdge &&
                !params.loop &&
                (params.slidesPerView === 'auto' || isFractionalSlidesPerView);
            // Calculate the last allowed snap index when snapToSlideEdge is enabled
            // This ensures minimum slides are visible at the end
            let lastAllowedSnapIndex = snapGrid.length;
            if (shouldSnapToSlideEdge) {
                let minVisibleSlides;
                if (params.slidesPerView === 'auto') {
                    // For 'auto' mode, calculate how many slides fit based on actual sizes
                    minVisibleSlides = 1;
                    let accumulatedSize = 0;
                    for (let i = slidesSizesGrid.length - 1; i >= 0; i -= 1) {
                        accumulatedSize +=
                            slidesSizesGrid[i] + (i < slidesSizesGrid.length - 1 ? spaceBetween : 0);
                        if (accumulatedSize <= swiperSize) {
                            minVisibleSlides = slidesSizesGrid.length - i;
                        }
                        else {
                            break;
                        }
                    }
                }
                else {
                    minVisibleSlides = Math.floor(params.slidesPerView);
                }
                lastAllowedSnapIndex = Math.max(slidesLength - minVisibleSlides, 0);
            }
            const newSlidesGrid = [];
            for (let i = 0; i < snapGrid.length; i += 1) {
                let slidesGridItem = snapGrid[i];
                if (params.roundLengths)
                    slidesGridItem = Math.floor(slidesGridItem);
                if (shouldSnapToSlideEdge) {
                    // When snapToSlideEdge is enabled, only keep snaps up to lastAllowedSnapIndex
                    if (i <= lastAllowedSnapIndex) {
                        newSlidesGrid.push(slidesGridItem);
                    }
                }
                else if (snapGrid[i] <= swiper.virtualSize - swiperSize) {
                    // When snapToSlideEdge is disabled, keep snaps that fit within scrollable area
                    newSlidesGrid.push(slidesGridItem);
                }
            }
            snapGrid = newSlidesGrid;
            if (Math.floor(swiper.virtualSize - swiperSize) - Math.floor(snapGrid[snapGrid.length - 1]) >
                1) {
                // Only add edge-aligned snap if snapToSlideEdge is not enabled
                if (!shouldSnapToSlideEdge) {
                    snapGrid.push(swiper.virtualSize - swiperSize);
                }
            }
        }
        if (isVirtual && params.loop) {
            const size = slidesSizesGrid[0] + spaceBetween;
            const slidesBefore = swiper.virtual.slidesBefore ?? 0;
            const slidesAfter = swiper.virtual.slidesAfter ?? 0;
            const virtualLoopCount = slidesBefore + slidesAfter;
            if (params.slidesPerGroup > 1) {
                const groups = Math.ceil(virtualLoopCount / params.slidesPerGroup);
                const groupSize = size * params.slidesPerGroup;
                for (let i = 0; i < groups; i += 1) {
                    snapGrid.push(snapGrid[snapGrid.length - 1] + groupSize);
                }
            }
            for (let i = 0; i < virtualLoopCount; i += 1) {
                if (params.slidesPerGroup === 1) {
                    snapGrid.push(snapGrid[snapGrid.length - 1] + size);
                }
                slidesGrid.push(slidesGrid[slidesGrid.length - 1] + size);
                swiper.virtualSize += size;
            }
        }
        if (snapGrid.length === 0)
            snapGrid = [0];
        if (spaceBetween !== 0) {
            const key = swiper.isHorizontal() && rtl ? 'marginLeft' : swiper.getDirectionLabel('marginRight');
            slides
                .filter((_, slideIndex) => {
                if (!params.cssMode || params.loop)
                    return true;
                if (slideIndex === slides.length - 1) {
                    return false;
                }
                return true;
            })
                .forEach((slideEl) => {
                slideEl.style[key] = `${spaceBetween}px`;
            });
        }
        if (params.centeredSlides && params.centeredSlidesBounds) {
            let allSlidesSize = 0;
            slidesSizesGrid.forEach((slideSizeValue) => {
                allSlidesSize += slideSizeValue + (spaceBetween || 0);
            });
            allSlidesSize -= spaceBetween;
            const maxSnap = allSlidesSize > swiperSize ? allSlidesSize - swiperSize : 0;
            snapGrid = snapGrid.map((snap) => {
                if (snap <= 0)
                    return -offsetBefore;
                if (snap > maxSnap)
                    return maxSnap + offsetAfter;
                return snap;
            });
        }
        if (params.centerInsufficientSlides) {
            let allSlidesSize = 0;
            slidesSizesGrid.forEach((slideSizeValue) => {
                allSlidesSize += slideSizeValue + (spaceBetween || 0);
            });
            allSlidesSize -= spaceBetween;
            if (allSlidesSize < swiperSize) {
                const allSlidesOffset = (swiperSize - allSlidesSize) / 2;
                snapGrid.forEach((snap, snapIndex) => {
                    snapGrid[snapIndex] = snap - allSlidesOffset;
                });
                slidesGrid.forEach((snap, snapIndex) => {
                    slidesGrid[snapIndex] = snap + allSlidesOffset;
                });
            }
        }
        Object.assign(swiper, {
            slides,
            snapGrid,
            slidesGrid,
            slidesSizesGrid,
        });
        if (params.centeredSlides && params.cssMode && !params.centeredSlidesBounds) {
            setCSSProperty(wrapperEl, '--swiper-centered-offset-before', `${-snapGrid[0]}px`);
            setCSSProperty(wrapperEl, '--swiper-centered-offset-after', `${swiper.size / 2 - slidesSizesGrid[slidesSizesGrid.length - 1] / 2}px`);
            const addToSnapGrid = -swiper.snapGrid[0];
            const addToSlidesGrid = -swiper.slidesGrid[0];
            swiper.snapGrid = swiper.snapGrid.map((v) => v + addToSnapGrid);
            swiper.slidesGrid = swiper.slidesGrid.map((v) => v + addToSlidesGrid);
        }
        if (slidesLength !== previousSlidesLength) {
            swiper.emit('slidesLengthChange');
        }
        if (snapGrid.length !== previousSnapGridLength) {
            if (swiper.params.watchOverflow)
                swiper.checkOverflow();
            swiper.emit('snapGridLengthChange');
        }
        if (slidesGrid.length !== previousSlidesGridLength) {
            swiper.emit('slidesGridLengthChange');
        }
        if (params.watchSlidesProgress) {
            swiper.updateSlidesOffset();
        }
        swiper.emit('slidesUpdated');
        if (!isVirtual && !params.cssMode && (params.effect === 'slide' || params.effect === 'fade')) {
            const backFaceHiddenClass = `${params.containerModifierClass}backface-hidden`;
            const hasClassBackfaceClassAdded = swiper.el.classList.contains(backFaceHiddenClass);
            if (slidesLength <= params.maxBackfaceHiddenSlides) {
                if (!hasClassBackfaceClassAdded)
                    swiper.el.classList.add(backFaceHiddenClass);
            }
            else if (hasClassBackfaceClassAdded) {
                swiper.el.classList.remove(backFaceHiddenClass);
            }
        }
    }

    const toggleSlideClasses$1 = (slideEl, condition, className) => {
        if (condition && !slideEl.classList.contains(className)) {
            slideEl.classList.add(className);
        }
        else if (!condition && slideEl.classList.contains(className)) {
            slideEl.classList.remove(className);
        }
    };
    function updateSlidesClasses() {
        const swiper = this;
        const { slides, params, slidesEl, activeIndex } = swiper;
        const isVirtual = !!(swiper.virtual && params.virtual?.enabled);
        const gridEnabled = swiper.grid && params.grid && params.grid.rows > 1;
        const getFilteredSlide = (selector) => {
            return elementChildren(slidesEl, `.${params.slideClass}${selector}, swiper-slide${selector}`)[0];
        };
        let activeSlide;
        let prevSlide;
        let nextSlide;
        if (isVirtual) {
            if (params.loop) {
                const virtualSlides = swiper.virtual.slides;
                let slideIndex = activeIndex - (swiper.virtual.slidesBefore ?? 0);
                if (slideIndex < 0)
                    slideIndex = virtualSlides.length + slideIndex;
                if (slideIndex >= virtualSlides.length)
                    slideIndex -= virtualSlides.length;
                activeSlide = getFilteredSlide(`[data-swiper-slide-index="${slideIndex}"]`);
            }
            else {
                activeSlide = getFilteredSlide(`[data-swiper-slide-index="${activeIndex}"]`);
            }
        }
        else if (gridEnabled) {
            activeSlide = slides.find((slideEl) => slideEl.column === activeIndex);
            nextSlide = slides.find((slideEl) => slideEl.column === activeIndex + 1);
            prevSlide = slides.find((slideEl) => slideEl.column === activeIndex - 1);
        }
        else {
            activeSlide = slides[activeIndex];
        }
        if (activeSlide) {
            if (!gridEnabled) {
                // Next Slide
                nextSlide = elementNextAll(activeSlide, `.${params.slideClass}, swiper-slide`)[0];
                if (params.loop && !nextSlide) {
                    nextSlide = slides[0];
                }
                // Prev Slide
                prevSlide = elementPrevAll(activeSlide, `.${params.slideClass}, swiper-slide`)[0];
                // NOTE: legacy guard from v9; `(!prevSlide) === 0` is always false, but we preserve
                // the original behaviour (no-op) to avoid runtime changes in v14. Audit candidate.
                if (params.loop && !prevSlide === 0) {
                    prevSlide = slides[slides.length - 1];
                }
            }
        }
        slides.forEach((slideEl) => {
            toggleSlideClasses$1(slideEl, slideEl === activeSlide, params.slideActiveClass);
            toggleSlideClasses$1(slideEl, slideEl === nextSlide, params.slideNextClass);
            toggleSlideClasses$1(slideEl, slideEl === prevSlide, params.slidePrevClass);
        });
        swiper.emitSlidesClasses();
    }

    function updateSlidesOffset() {
        const swiper = this;
        const slides = swiper.slides;
        const minusOffset = swiper.isElement
            ? swiper.isHorizontal()
                ? swiper.wrapperEl.offsetLeft
                : swiper.wrapperEl.offsetTop
            : 0;
        for (let i = 0; i < slides.length; i += 1) {
            slides[i].swiperSlideOffset =
                (swiper.isHorizontal() ? slides[i].offsetLeft : slides[i].offsetTop) -
                    minusOffset -
                    swiper.cssOverflowAdjustment();
        }
    }

    const toggleSlideClasses = (slideEl, condition, className) => {
        if (condition && !slideEl.classList.contains(className)) {
            slideEl.classList.add(className);
        }
        else if (!condition && slideEl.classList.contains(className)) {
            slideEl.classList.remove(className);
        }
    };
    function updateSlidesProgress(translate = (this && this.translate) || 0) {
        const swiper = this;
        const params = swiper.params;
        const { slides, rtlTranslate: rtl, snapGrid } = swiper;
        if (slides.length === 0)
            return;
        if (typeof slides[0].swiperSlideOffset === 'undefined')
            swiper.updateSlidesOffset();
        let offsetCenter = -translate;
        if (rtl)
            offsetCenter = translate;
        swiper.visibleSlidesIndexes = [];
        swiper.visibleSlides = [];
        let spaceBetween = params.spaceBetween;
        if (typeof spaceBetween === 'string' && spaceBetween.indexOf('%') >= 0) {
            spaceBetween = (parseFloat(spaceBetween.replace('%', '')) / 100) * swiper.size;
        }
        else if (typeof spaceBetween === 'string') {
            spaceBetween = parseFloat(spaceBetween);
        }
        for (let i = 0; i < slides.length; i += 1) {
            const slide = slides[i];
            let slideOffset = slide.swiperSlideOffset ?? 0;
            if (params.cssMode && params.centeredSlides) {
                slideOffset -= slides[0].swiperSlideOffset ?? 0;
            }
            const slideSize = slide.swiperSlideSize ?? 0;
            const slideProgress = (offsetCenter + (params.centeredSlides ? swiper.minTranslate() : 0) - slideOffset) /
                (slideSize + spaceBetween);
            const originalSlideProgress = (offsetCenter -
                snapGrid[0] +
                (params.centeredSlides ? swiper.minTranslate() : 0) -
                slideOffset) /
                (slideSize + spaceBetween);
            const slideBefore = -(offsetCenter - slideOffset);
            const slideAfter = slideBefore + swiper.slidesSizesGrid[i];
            const isFullyVisible = slideBefore >= 0 && slideBefore <= swiper.size - swiper.slidesSizesGrid[i];
            const isVisible = (slideBefore >= 0 && slideBefore < swiper.size - 1) ||
                (slideAfter > 1 && slideAfter <= swiper.size) ||
                (slideBefore <= 0 && slideAfter >= swiper.size);
            if (isVisible) {
                swiper.visibleSlides.push(slide);
                swiper.visibleSlidesIndexes.push(i);
            }
            toggleSlideClasses(slide, isVisible, params.slideVisibleClass);
            toggleSlideClasses(slide, isFullyVisible, params.slideFullyVisibleClass);
            slide.progress = rtl ? -slideProgress : slideProgress;
            slide.originalProgress = rtl ? -originalSlideProgress : originalSlideProgress;
        }
    }

    var update = {
        updateSize,
        updateSlides,
        updateAutoHeight,
        updateSlidesOffset,
        updateSlidesProgress,
        updateProgress,
        updateSlidesClasses,
        updateActiveIndex,
        updateClickedSlide,
    };

    const prototypes = {
        eventsEmitter,
        update,
        translate,
        transition,
        slide,
        loop,
        grabCursor,
        events: events$1,
        breakpoints,
        checkOverflow: checkOverflow$1,
        classes,
    };
    const extendedDefaults = {};
    class Swiper {
        static extendedDefaults;
        static defaults;
        constructor(...args) {
            let el;
            let params;
            if (args.length === 1 &&
                args[0] !== null &&
                typeof args[0] === 'object' &&
                Object.prototype.toString.call(args[0]).slice(8, -1) === 'Object') {
                params = args[0];
            }
            else {
                [el, params] = args;
            }
            if (!params)
                params = {};
            params = extend({}, params);
            if (el && !params.el)
                params.el = el;
            if (params.el &&
                typeof params.el === 'string' &&
                typeof document !== 'undefined' &&
                document.querySelectorAll(params.el).length > 1) {
                const swipers = [];
                document.querySelectorAll(params.el).forEach((containerEl) => {
                    const newParams = extend({}, params, { el: containerEl });
                    swipers.push(new Swiper(newParams));
                });
                return swipers;
            }
            // Swiper Instance
            const swiper = this;
            swiper.__swiper__ = true;
            swiper.support = getSupport();
            swiper.device = getDevice({ userAgent: params.userAgent ?? undefined });
            swiper.browser = getBrowser();
            swiper.eventsListeners = {};
            swiper.eventsAnyListeners = [];
            swiper.modules = [...(swiper.__modules__ || [])];
            if (params.modules && Array.isArray(params.modules)) {
                params.modules.forEach((mod) => {
                    const fn = mod;
                    if (typeof fn === 'function' && swiper.modules.indexOf(fn) < 0) {
                        swiper.modules.push(fn);
                    }
                });
            }
            const allModulesParams = {};
            swiper.modules.forEach((mod) => {
                mod({
                    params: params,
                    swiper,
                    extendParams: moduleExtendParams(params, allModulesParams),
                    on: swiper.on.bind(swiper),
                    once: swiper.once.bind(swiper),
                    off: swiper.off.bind(swiper),
                    emit: swiper.emit.bind(swiper),
                });
            });
            // Extend defaults with modules params
            const swiperParams = extend({}, defaults, allModulesParams);
            // Extend defaults with passed params
            swiper.params = extend({}, swiperParams, extendedDefaults, params);
            swiper.originalParams = extend({}, swiper.params);
            swiper.passedParams = extend({}, params);
            // add event listeners
            if (swiper.params && swiper.params.on) {
                const onHandlers = swiper.params.on;
                Object.keys(onHandlers).forEach((eventName) => {
                    const handler = onHandlers[eventName];
                    if (handler)
                        swiper.on(eventName, handler);
                });
            }
            if (swiper.params && swiper.params.onAny) {
                swiper.onAny(swiper.params.onAny);
            }
            // Extend Swiper
            Object.assign(swiper, {
                enabled: swiper.params.enabled,
                el,
                // Classes
                classNames: [],
                // Slides
                slides: [],
                slidesGrid: [],
                snapGrid: [],
                slidesSizesGrid: [],
                // isDirection
                isHorizontal() {
                    return swiper.params.direction === 'horizontal';
                },
                isVertical() {
                    return swiper.params.direction === 'vertical';
                },
                // Indexes
                activeIndex: 0,
                realIndex: 0,
                //
                isBeginning: true,
                isEnd: false,
                // Props
                translate: 0,
                previousTranslate: 0,
                progress: 0,
                velocity: 0,
                animating: false,
                cssOverflowAdjustment() {
                    // Returns 0 unless `translate` is > 2**23
                    // Should be subtracted from css values to prevent overflow
                    return Math.trunc(this.translate / 2 ** 23) * 2 ** 23;
                },
                // Locks
                allowSlideNext: swiper.params.allowSlideNext,
                allowSlidePrev: swiper.params.allowSlidePrev,
                // Touch Events
                touchEventsData: {
                    isTouched: undefined,
                    isMoved: undefined,
                    allowTouchCallbacks: undefined,
                    touchStartTime: undefined,
                    isScrolling: undefined,
                    currentTranslate: undefined,
                    startTranslate: undefined,
                    allowThresholdMove: undefined,
                    // Form elements to match
                    focusableElements: swiper.params.focusableElements,
                    // Last click time
                    lastClickTime: 0,
                    clickTimeout: undefined,
                    // Velocities
                    velocities: [],
                    allowMomentumBounce: undefined,
                    startMoving: undefined,
                    pointerId: null,
                    touchId: null,
                },
                // Clicks
                allowClick: true,
                // Touches
                allowTouchMove: swiper.params.allowTouchMove,
                touches: {
                    startX: 0,
                    startY: 0,
                    currentX: 0,
                    currentY: 0,
                    diff: 0,
                },
                // Images
                imagesToLoad: [],
                imagesLoaded: 0,
            });
            swiper.emit('_swiper');
            // Init
            if (swiper.params.init) {
                swiper.init();
            }
            // Return app instance
            return swiper;
        }
        getDirectionLabel(property) {
            if (this.isHorizontal()) {
                return property;
            }
            // oxfmt-ignore
            return {
                'width': 'height',
                'margin-top': 'margin-left',
                'margin-bottom ': 'margin-right',
                'margin-left': 'margin-top',
                'margin-right': 'margin-bottom',
                'padding-left': 'padding-top',
                'padding-right': 'padding-bottom',
                'marginRight': 'marginBottom',
            }[property];
        }
        /**
         * !INTERNAL
         */
        isHorizontal() {
            return this.params.direction === 'horizontal';
        }
        isVertical() {
            return this.params.direction === 'vertical';
        }
        cssOverflowAdjustment() {
            return Math.trunc(this.translate / 2 ** 23) * 2 ** 23;
        }
        getSlideIndex(slideEl) {
            const { slidesEl, params } = this;
            const slides = elementChildren(slidesEl, `.${params.slideClass}, swiper-slide`);
            const firstSlideIndex = elementIndex(slides[0]);
            return elementIndex(slideEl) - (firstSlideIndex ?? 0);
        }
        getSlideIndexByData(index) {
            return this.getSlideIndex(this.slides.find((slideEl) => Number(slideEl.getAttribute('data-swiper-slide-index')) === index));
        }
        getSlideIndexWhenGrid(index) {
            if (this.grid && this.params.grid && this.params.grid.rows > 1) {
                if (this.params.grid.fill === 'column') {
                    index = Math.floor(index / this.params.grid.rows);
                }
                else if (this.params.grid.fill === 'row') {
                    index = index % Math.ceil(this.slides.length / this.params.grid.rows);
                }
            }
            return index;
        }
        recalcSlides() {
            const { slidesEl, params } = this;
            this.slides = elementChildren(slidesEl, `.${params.slideClass}, swiper-slide`);
        }
        /**
         * Enable Swiper (if it was disabled)
         */
        enable() {
            if (this.enabled)
                return;
            this.enabled = true;
            if (this.params.grabCursor) {
                this.setGrabCursor();
            }
            this.emit('enable');
        }
        /**
         * Disable Swiper (if it was enabled). When Swiper is disabled, it will hide all navigation elements and won't respond to any events and interactions
         */
        disable() {
            if (!this.enabled)
                return;
            this.enabled = false;
            if (this.params.grabCursor) {
                this.unsetGrabCursor();
            }
            this.emit('disable');
        }
        /**
         * Set Swiper translate progress (from 0 to 1). Where 0 - its initial position (offset) on first slide, and 1 - its maximum position (offset) on last slide
         *
         * @param progress Swiper translate progress (from 0 to 1).
         * @param speed Transition duration (in ms).
         */
        setProgress(progress, speed) {
            progress = Math.min(Math.max(progress, 0), 1);
            const min = this.minTranslate();
            const max = this.maxTranslate();
            const current = (max - min) * progress + min;
            this.translateTo(current, typeof speed === 'undefined' ? 0 : speed);
            this.updateActiveIndex();
            this.updateSlidesClasses();
        }
        emitContainerClasses() {
            if (!this.params._emitClasses || !this.el)
                return;
            const cls = this.el.className.split(' ').filter((className) => {
                return (className.indexOf('swiper') === 0 ||
                    className.indexOf(this.params.containerModifierClass) === 0);
            });
            this.emit('_containerClasses', cls.join(' '));
        }
        getSlideClasses(slideEl) {
            if (this.destroyed)
                return '';
            return slideEl.className
                .split(' ')
                .filter((className) => {
                return (className.indexOf('swiper-slide') === 0 ||
                    className.indexOf(this.params.slideClass) === 0);
            })
                .join(' ');
        }
        emitSlidesClasses() {
            if (!this.params._emitClasses || !this.el)
                return;
            const updates = [];
            this.slides.forEach((slideEl) => {
                const classNames = this.getSlideClasses(slideEl);
                updates.push({ slideEl, classNames });
                this.emit('_slideClass', slideEl, classNames);
            });
            this.emit('_slideClasses', updates);
        }
        /**
         * Get dynamically calculated amount of slides per view, useful only when slidesPerView set to `auto`
         */
        slidesPerViewDynamic(view = 'current', exact = false) {
            const { params, slides, slidesGrid, slidesSizesGrid, size: swiperSize, activeIndex } = this;
            let spv = 1;
            if (typeof params.slidesPerView === 'number')
                return params.slidesPerView;
            // container not measured yet — centered branch below would never break and return ~slides.length (#7586)
            if (!swiperSize)
                return spv;
            if (params.centeredSlides) {
                let slideSize = slides[activeIndex] ? Math.ceil(slides[activeIndex].swiperSlideSize ?? 0) : 0;
                let breakLoop = false;
                for (let i = activeIndex + 1; i < slides.length; i += 1) {
                    if (slides[i] && !breakLoop) {
                        slideSize += Math.ceil(slides[i].swiperSlideSize ?? 0);
                        spv += 1;
                        if (slideSize > swiperSize)
                            breakLoop = true;
                    }
                }
                for (let i = activeIndex - 1; i >= 0; i -= 1) {
                    if (slides[i] && !breakLoop) {
                        slideSize += slides[i].swiperSlideSize ?? 0;
                        spv += 1;
                        if (slideSize > swiperSize)
                            breakLoop = true;
                    }
                }
            }
            else if (view === 'current') {
                for (let i = activeIndex + 1; i < slides.length; i += 1) {
                    const slideInView = exact
                        ? slidesGrid[i] + slidesSizesGrid[i] - slidesGrid[activeIndex] < swiperSize
                        : slidesGrid[i] - slidesGrid[activeIndex] < swiperSize;
                    if (slideInView) {
                        spv += 1;
                    }
                }
            }
            else {
                // previous
                for (let i = activeIndex - 1; i >= 0; i -= 1) {
                    const slideInView = slidesGrid[activeIndex] - slidesGrid[i] < swiperSize;
                    if (slideInView) {
                        spv += 1;
                    }
                }
            }
            return spv;
        }
        /**
         * You should call it after you add/remove slides
         * manually, or after you hide/show it, or do any
         * custom DOM modifications with Swiper
         * This method also includes subcall of the following
         * methods which you can use separately:
         */
        update() {
            const swiper = this;
            if (!swiper || swiper.destroyed)
                return;
            const { snapGrid, params } = swiper;
            // Breakpoints
            if (params.breakpoints) {
                swiper.setBreakpoint();
            }
            if (params.lazyPreload) {
                [...swiper.el.querySelectorAll('[loading="lazy"]')].forEach((imageEl) => {
                    if (imageEl.complete) {
                        processLazyPreloader(swiper, imageEl);
                    }
                });
            }
            swiper.updateSize();
            // A hidden container may not have a size yet. Defer layout and index updates
            // until it can be measured (or an explicit width/height is supplied).
            if (typeof swiper.size === 'undefined') {
                swiper.emit('update');
                return;
            }
            swiper.updateSlides();
            swiper.updateProgress();
            swiper.updateSlidesClasses();
            function setTranslate() {
                const translateValue = swiper.rtlTranslate ? swiper.translate * -1 : swiper.translate;
                const newTranslate = Math.min(Math.max(translateValue, swiper.maxTranslate()), swiper.minTranslate());
                swiper.setTranslate(newTranslate);
                swiper.updateActiveIndex();
                swiper.updateSlidesClasses();
            }
            let translated;
            if (params.freeMode?.enabled && !params.cssMode) {
                setTranslate();
                if (params.autoHeight) {
                    swiper.updateAutoHeight();
                }
            }
            else {
                if ((params.slidesPerView === 'auto' || params.slidesPerView > 1) &&
                    swiper.isEnd &&
                    !params.centeredSlides) {
                    const slidesLength = swiper.virtual && params.virtual?.enabled
                        ? swiper.virtual.slides.length
                        : swiper.slides.length;
                    translated = swiper.slideTo(slidesLength - 1, 0, false, true);
                }
                else {
                    translated = swiper.slideTo(swiper.activeIndex, 0, false, true);
                }
                if (!translated) {
                    setTranslate();
                }
            }
            if (params.watchOverflow && snapGrid !== swiper.snapGrid) {
                swiper.checkOverflow();
            }
            swiper.emit('update');
        }
        /**
         * Changes slider direction from horizontal to vertical and back.
         *
         * @param direction New direction. If not specified, then will automatically changed to opposite direction
         * @param needUpdate Will call swiper.update(). Default true
         */
        changeDirection(newDirection, needUpdate = true) {
            const swiper = this;
            const currentDirection = swiper.params.direction;
            if (!newDirection) {
                newDirection = currentDirection === 'horizontal' ? 'vertical' : 'horizontal';
            }
            if (newDirection === currentDirection ||
                (newDirection !== 'horizontal' && newDirection !== 'vertical')) {
                return swiper;
            }
            swiper.el.classList.remove(`${swiper.params.containerModifierClass}${currentDirection}`);
            swiper.el.classList.add(`${swiper.params.containerModifierClass}${newDirection}`);
            swiper.emitContainerClasses();
            swiper.params.direction = newDirection;
            // RTL only inverts the translate axis while horizontal, so recompute the flag here —
            // a stale `true` flips the sign of every translate read on a vertical slider.
            swiper.rtlTranslate = newDirection === 'horizontal' && swiper.rtl;
            swiper.slides.forEach((slideEl) => {
                if (newDirection === 'vertical') {
                    slideEl.style.width = '';
                }
                else {
                    slideEl.style.height = '';
                }
            });
            swiper.emit('changeDirection');
            if (needUpdate)
                swiper.update();
            return swiper;
        }
        /**
         * Changes slider language
         *
         * @param direction New direction. Should be `rtl` or `ltr`
         */
        changeLanguageDirection(direction) {
            const swiper = this;
            if ((swiper.rtl && direction === 'rtl') || (!swiper.rtl && direction === 'ltr'))
                return;
            swiper.rtl = direction === 'rtl';
            swiper.rtlTranslate = swiper.params.direction === 'horizontal' && swiper.rtl;
            if (swiper.rtl) {
                swiper.el.classList.add(`${swiper.params.containerModifierClass}rtl`);
                swiper.el.dir = 'rtl';
            }
            else {
                swiper.el.classList.remove(`${swiper.params.containerModifierClass}rtl`);
                swiper.el.dir = 'ltr';
            }
            swiper.update();
        }
        mount(element) {
            const swiper = this;
            if (swiper.mounted)
                return true;
            // No DOM (SSR / Node) — nothing to mount to.
            if (typeof document === 'undefined')
                return false;
            // Find el (params.el can be a CSSSelector, HTMLElement, or undefined)
            const initialEl = element ?? swiper.params.el;
            let el = null;
            if (typeof initialEl === 'string') {
                el = document.querySelector(initialEl);
            }
            else if (isHTMLElement(initialEl)) {
                el = initialEl;
            }
            if (!el) {
                return false;
            }
            el.swiper = swiper;
            const parent = el.parentNode;
            if (parent &&
                parent.host &&
                parent.host.nodeName === swiper.params.swiperElementNodeName.toUpperCase()) {
                swiper.isElement = true;
            }
            const getWrapperSelector = () => {
                return `.${(swiper.params.wrapperClass || '').trim().split(' ').join('.')}`;
            };
            const getWrapper = () => {
                if (el && el.shadowRoot) {
                    const res = el.shadowRoot.querySelector(getWrapperSelector());
                    // Children needs to return slot items
                    return res;
                }
                return elementChildren(el, getWrapperSelector())[0];
            };
            // Find Wrapper
            let wrapperEl = getWrapper();
            if (!wrapperEl && swiper.params.createElements) {
                wrapperEl = createElement('div', swiper.params.wrapperClass);
                el.append(wrapperEl);
                elementChildren(el, `.${swiper.params.slideClass}`).forEach((slideEl) => {
                    wrapperEl.append(slideEl);
                });
            }
            const host = swiper.isElement ? el.parentNode.host : null;
            Object.assign(swiper, {
                el,
                wrapperEl,
                slidesEl: swiper.isElement && !host.slideSlots ? host : wrapperEl,
                hostEl: swiper.isElement ? host : el,
                mounted: true,
                // RTL
                rtl: el.dir.toLowerCase() === 'rtl' || elementStyle(el, 'direction') === 'rtl',
                rtlTranslate: swiper.params.direction === 'horizontal' &&
                    (el.dir.toLowerCase() === 'rtl' || elementStyle(el, 'direction') === 'rtl'),
                wrongRTL: elementStyle(wrapperEl, 'display') === '-webkit-box',
            });
            return true;
        }
        /**
         * Initialize slider
         */
        init(el) {
            const swiper = this;
            if (swiper.initialized)
                return swiper;
            const mounted = swiper.mount(el);
            if (mounted === false)
                return swiper;
            swiper.emit('beforeInit');
            // Set breakpoint
            if (swiper.params.breakpoints) {
                swiper.setBreakpoint();
            }
            // Add Classes
            swiper.addClasses();
            // Update size
            swiper.updateSize();
            // Update slides
            swiper.updateSlides();
            if (swiper.params.watchOverflow) {
                swiper.checkOverflow();
            }
            // Set Grab Cursor
            if (swiper.params.grabCursor && swiper.enabled) {
                swiper.setGrabCursor();
            }
            // Slide To Initial Slide
            if (swiper.params.loop && swiper.virtual && swiper.params.virtual?.enabled) {
                swiper.slideTo((swiper.params.initialSlide ?? 0) + (swiper.virtual.slidesBefore ?? 0), 0, swiper.params.runCallbacksOnInit, false, true);
            }
            else {
                swiper.slideTo(swiper.params.initialSlide, 0, swiper.params.runCallbacksOnInit, false, true);
            }
            // Create loop
            if (swiper.params.loop) {
                swiper.loopCreate(undefined, true);
            }
            // Attach events
            swiper.attachEvents();
            if (swiper.params.lazyPreload) {
                const lazyElements = [
                    ...swiper.el.querySelectorAll('[loading="lazy"]'),
                ];
                if (swiper.isElement) {
                    lazyElements.push(...swiper.hostEl.querySelectorAll('[loading="lazy"]'));
                }
                lazyElements.forEach((imageEl) => {
                    // Not-yet-complete images are handled by the delegated `load`/`error` listener in attachEvents()
                    if (imageEl.complete)
                        processLazyPreloader(swiper, imageEl);
                });
            }
            // Init Flag
            swiper.initialized = true;
            preload(swiper);
            // Emit
            swiper.emit('init');
            swiper.emit('afterInit');
            return swiper;
        }
        /**
         * Destroy slider instance and detach all events listeners
         *
         * @param deleteInstance Set it to false (by default it is true) to not to delete Swiper instance
         * @param cleanStyles Set it to true (by default it is true) and all custom styles will be removed from slides, wrapper and container.
         * Useful if you need to destroy Swiper and to init again with new options or in different direction
         */
        destroy(deleteInstance = true, cleanStyles = true) {
            const swiper = this;
            const { params, el, wrapperEl, slides } = swiper;
            if (typeof swiper.params === 'undefined' || swiper.destroyed) {
                return null;
            }
            swiper.emit('beforeDestroy');
            // Init Flag
            swiper.initialized = false;
            // Detach events
            swiper.detachEvents();
            // Destroy loop
            if (params.loop) {
                swiper.loopDestroy();
            }
            // Cleanup styles
            if (cleanStyles) {
                swiper.removeClasses();
                if (el && typeof el !== 'string') {
                    el.removeAttribute('style');
                }
                if (wrapperEl) {
                    wrapperEl.removeAttribute('style');
                }
                if (slides && slides.length) {
                    slides.forEach((slideEl) => {
                        slideEl.classList.remove(params.slideVisibleClass, params.slideFullyVisibleClass, params.slideActiveClass, params.slideNextClass, params.slidePrevClass);
                        slideEl.removeAttribute('style');
                        slideEl.removeAttribute('data-swiper-slide-index');
                    });
                }
            }
            swiper.emit('destroy');
            // Detach emitter events
            Object.keys(swiper.eventsListeners).forEach((eventName) => {
                swiper.off(eventName);
            });
            if (deleteInstance !== false) {
                if (swiper.el && typeof swiper.el !== 'string') {
                    swiper.el.swiper = null;
                }
                deleteProps(swiper);
            }
            swiper.destroyed = true;
            return null;
        }
        static extendDefaults(newDefaults) {
            extend(extendedDefaults, newDefaults);
        }
        static installModule(mod) {
            if (!Swiper.prototype.__modules__)
                Swiper.prototype.__modules__ = [];
            const modules = Swiper.prototype.__modules__;
            if (typeof mod === 'function' && modules.indexOf(mod) < 0) {
                modules.push(mod);
            }
        }
        static use(module) {
            if (Array.isArray(module)) {
                module.forEach((m) => Swiper.installModule(m));
                return Swiper;
            }
            Swiper.installModule(module);
            return Swiper;
        }
    }
    Object.defineProperty(Swiper, 'extendedDefaults', {
        get() {
            return extendedDefaults;
        },
    });
    Object.defineProperty(Swiper, 'defaults', {
        get() {
            return defaults;
        },
    });
    // Attach prototype-mixin method groups onto Swiper.prototype. Each group is a
    // plain record of method-name → function; we copy them across as-is.
    const prototypeRecord = prototypes;
    const swiperProto = Swiper.prototype;
    Object.keys(prototypeRecord).forEach((prototypeGroup) => {
        const group = prototypeRecord[prototypeGroup];
        Object.keys(group).forEach((protoMethod) => {
            swiperProto[protoMethod] = group[protoMethod];
        });
    });
    Swiper.use([Resize, Observer]);

    const Virtual = ({ swiper, extendParams, on, emit }) => {
        extendParams({
            virtual: {
                enabled: false,
                slides: [],
                cache: true,
                slidesPerViewAutoSlideSize: 320,
                renderSlide: null,
                renderExternal: null,
                renderExternalUpdate: true,
                addSlidesBefore: 0,
                addSlidesAfter: 0,
            },
        });
        let cssModeTimeout;
        // Methods (appendSlide/prependSlide/removeSlide/removeAllSlides/update) are
        // attached via Object.assign below once they're defined. Cast through
        // Partial<> so the initial state-only literal can be assigned without
        // pretending the methods exist yet.
        swiper.virtual = {
            cache: {},
            from: 0,
            // -1 marks "nothing rendered yet": no real update can produce to < from,
            // so the first update() never mistakes slide 0 for an already-rendered
            // slide and always appends the full [from, to] window (#8202).
            to: -1,
            slides: [],
            offset: 0,
            slidesGrid: [],
        };
        function getParams() {
            return swiper.params.virtual;
        }
        // Created lazily so module init does not touch the DOM (SSR / Node safe).
        let tempDOM;
        const getTempDOM = () => (tempDOM ??= document.createElement('div'));
        function renderSlide(slide, index) {
            const params = getParams();
            if (params.cache && swiper.virtual.cache[index]) {
                return swiper.virtual.cache[index];
            }
            let slideEl;
            if (params.renderSlide) {
                const rendered = params.renderSlide.call(swiper, slide, index);
                if (typeof rendered === 'string') {
                    const el = getTempDOM();
                    setInnerHTML(el, rendered);
                    slideEl = el.children[0];
                }
                else {
                    slideEl = rendered;
                }
            }
            else if (swiper.isElement) {
                slideEl = createElement('swiper-slide');
            }
            else {
                slideEl = createElement('div', swiper.params.slideClass);
            }
            slideEl.setAttribute('data-swiper-slide-index', String(index));
            if (!params.renderSlide) {
                setInnerHTML(slideEl, slide);
            }
            if (params.cache) {
                swiper.virtual.cache[index] = slideEl;
            }
            return slideEl;
        }
        function update(force, beforeInit, forceActiveIndex) {
            const { slidesPerGroup, centeredSlides, slidesPerView, loop: isLoop, initialSlide, } = swiper.params;
            if (beforeInit && !isLoop && (initialSlide ?? 0) > 0) {
                return;
            }
            const { addSlidesBefore, addSlidesAfter, slidesPerViewAutoSlideSize } = getParams();
            const { from: previousFrom, to: previousTo, slides, slidesGrid: previousSlidesGrid, offset: previousOffset, } = swiper.virtual;
            if (!swiper.params.cssMode) {
                swiper.updateActiveIndex();
            }
            const activeIndex = typeof forceActiveIndex === 'undefined' ? swiper.activeIndex || 0 : forceActiveIndex;
            let offsetProp;
            if (swiper.rtlTranslate)
                offsetProp = 'right';
            else
                offsetProp = swiper.isHorizontal() ? 'left' : 'top';
            let slidesPerViewNumeric;
            if (slidesPerView === 'auto') {
                if (slidesPerViewAutoSlideSize) {
                    let swiperSize = swiper.size;
                    if (!swiperSize) {
                        swiperSize = swiper.isHorizontal()
                            ? swiper.el.getBoundingClientRect().width
                            : swiper.el.getBoundingClientRect().height;
                    }
                    slidesPerViewNumeric = Math.max(1, Math.ceil(swiperSize / slidesPerViewAutoSlideSize));
                }
                else {
                    slidesPerViewNumeric = 1;
                }
            }
            else {
                slidesPerViewNumeric = slidesPerView ?? 1;
            }
            const groupSize = slidesPerGroup ?? 1;
            let slidesAfter;
            let slidesBefore;
            if (centeredSlides) {
                slidesAfter = Math.floor(slidesPerViewNumeric / 2) + groupSize + addSlidesAfter;
                slidesBefore = Math.floor(slidesPerViewNumeric / 2) + groupSize + addSlidesBefore;
            }
            else {
                slidesAfter = slidesPerViewNumeric + (groupSize - 1) + addSlidesAfter;
                slidesBefore = (isLoop ? slidesPerViewNumeric : groupSize) + addSlidesBefore;
            }
            let from = activeIndex - slidesBefore;
            let to = activeIndex + slidesAfter;
            if (!isLoop) {
                from = Math.max(from, 0);
                to = Math.min(to, slides.length - 1);
            }
            let offset = (swiper.slidesGrid[from] || 0) - (swiper.slidesGrid[0] || 0);
            if (isLoop && activeIndex >= slidesBefore) {
                from -= slidesBefore;
                if (!centeredSlides)
                    offset += swiper.slidesGrid[0];
            }
            else if (isLoop && activeIndex < slidesBefore) {
                from = -slidesBefore;
                if (centeredSlides)
                    offset += swiper.slidesGrid[0];
            }
            Object.assign(swiper.virtual, {
                from,
                to,
                offset,
                slidesGrid: swiper.slidesGrid,
                slidesBefore,
                slidesAfter,
            });
            function onRendered() {
                swiper.updateSlides();
                swiper.updateProgress();
                swiper.updateSlidesClasses();
                emit('virtualUpdate');
            }
            if (previousFrom === from && previousTo === to && !force) {
                if (swiper.slidesGrid !== previousSlidesGrid && offset !== previousOffset) {
                    swiper.slides.forEach((slideEl) => {
                        slideEl.style.setProperty(offsetProp, `${offset - Math.abs(swiper.cssOverflowAdjustment())}px`);
                    });
                }
                swiper.updateProgress();
                emit('virtualUpdate');
                return;
            }
            const virtualParams = getParams();
            if (virtualParams.renderExternal) {
                const slidesToRender = [];
                for (let i = from; i <= to; i += 1) {
                    slidesToRender.push(slides[i]);
                }
                virtualParams.renderExternal.call(swiper, {
                    offset,
                    from,
                    to,
                    slides: slidesToRender,
                });
                if (virtualParams.renderExternalUpdate) {
                    onRendered();
                }
                else {
                    emit('virtualUpdate');
                }
                return;
            }
            const prependIndexes = [];
            const appendIndexes = [];
            const getSlideIndex = (index) => {
                let slideIndex = index;
                if (index < 0) {
                    slideIndex = slides.length + index;
                }
                else if (slideIndex >= slides.length) {
                    slideIndex = slideIndex - slides.length;
                }
                return slideIndex;
            };
            if (force) {
                swiper.slides
                    .filter((el) => el.matches(`.${swiper.params.slideClass}, swiper-slide`))
                    .forEach((slideEl) => {
                    slideEl.remove();
                });
            }
            else {
                for (let i = previousFrom; i <= previousTo; i += 1) {
                    if (i < from || i > to) {
                        const slideIndex = getSlideIndex(i);
                        swiper.slides
                            .filter((el) => el.matches(`.${swiper.params.slideClass}[data-swiper-slide-index="${slideIndex}"], swiper-slide[data-swiper-slide-index="${slideIndex}"]`))
                            .forEach((slideEl) => {
                            slideEl.remove();
                        });
                    }
                }
            }
            const loopFrom = isLoop ? -slides.length : 0;
            const loopTo = isLoop ? slides.length * 2 : slides.length;
            for (let i = loopFrom; i < loopTo; i += 1) {
                if (i >= from && i <= to) {
                    const slideIndex = getSlideIndex(i);
                    if (typeof previousTo === 'undefined' || force) {
                        appendIndexes.push(slideIndex);
                    }
                    else {
                        if (i > previousTo)
                            appendIndexes.push(slideIndex);
                        if (i < previousFrom)
                            prependIndexes.push(slideIndex);
                    }
                }
            }
            appendIndexes.forEach((index) => {
                swiper.slidesEl.append(renderSlide(slides[index], index));
            });
            if (isLoop) {
                for (let i = prependIndexes.length - 1; i >= 0; i -= 1) {
                    const index = prependIndexes[i];
                    swiper.slidesEl.prepend(renderSlide(slides[index], index));
                }
            }
            else {
                prependIndexes.sort((a, b) => b - a);
                prependIndexes.forEach((index) => {
                    swiper.slidesEl.prepend(renderSlide(slides[index], index));
                });
            }
            elementChildren(swiper.slidesEl, '.swiper-slide, swiper-slide').forEach((slideEl) => {
                slideEl.style.setProperty(offsetProp, `${offset - Math.abs(swiper.cssOverflowAdjustment())}px`);
            });
            onRendered();
        }
        function appendSlide(slides) {
            if (slides !== null &&
                typeof slides === 'object' &&
                'length' in slides) {
                const arr = slides;
                for (let i = 0; i < arr.length; i += 1) {
                    if (arr[i])
                        swiper.virtual.slides.push(arr[i]);
                }
            }
            else {
                swiper.virtual.slides.push(slides);
            }
            update(true);
        }
        function prependSlide(slides) {
            const activeIndex = swiper.activeIndex;
            let newActiveIndex = activeIndex + 1;
            let numberOfNewSlides = 1;
            if (Array.isArray(slides)) {
                for (let i = 0; i < slides.length; i += 1) {
                    if (slides[i])
                        swiper.virtual.slides.unshift(slides[i]);
                }
                newActiveIndex = activeIndex + slides.length;
                numberOfNewSlides = slides.length;
            }
            else {
                swiper.virtual.slides.unshift(slides);
            }
            if (getParams().cache) {
                const cache = swiper.virtual.cache;
                const newCache = {};
                Object.keys(cache).forEach((cachedIndex) => {
                    const cachedEl = cache[Number(cachedIndex)];
                    const cachedElIndex = cachedEl.getAttribute('data-swiper-slide-index');
                    if (cachedElIndex) {
                        cachedEl.setAttribute('data-swiper-slide-index', String(parseInt(cachedElIndex, 10) + numberOfNewSlides));
                    }
                    newCache[parseInt(cachedIndex, 10) + numberOfNewSlides] = cachedEl;
                });
                swiper.virtual.cache = newCache;
            }
            update(true);
            swiper.slideTo(newActiveIndex, 0);
        }
        function removeSlide(slidesIndexes) {
            if (typeof slidesIndexes === 'undefined' || slidesIndexes === null)
                return;
            let activeIndex = swiper.activeIndex;
            const shiftCacheDownFrom = (removedIndex) => {
                Object.keys(swiper.virtual.cache).forEach((key) => {
                    const numericKey = Number(key);
                    if (numericKey > removedIndex) {
                        const shifted = swiper.virtual.cache[numericKey];
                        swiper.virtual.cache[numericKey - 1] = shifted;
                        shifted.setAttribute('data-swiper-slide-index', String(numericKey - 1));
                        delete swiper.virtual.cache[numericKey];
                    }
                });
            };
            if (Array.isArray(slidesIndexes)) {
                for (let i = slidesIndexes.length - 1; i >= 0; i -= 1) {
                    if (getParams().cache) {
                        delete swiper.virtual.cache[slidesIndexes[i]];
                        shiftCacheDownFrom(slidesIndexes[i]);
                    }
                    swiper.virtual.slides.splice(slidesIndexes[i], 1);
                    if (slidesIndexes[i] < activeIndex)
                        activeIndex -= 1;
                    activeIndex = Math.max(activeIndex, 0);
                }
            }
            else {
                if (getParams().cache) {
                    delete swiper.virtual.cache[slidesIndexes];
                    shiftCacheDownFrom(slidesIndexes);
                }
                swiper.virtual.slides.splice(slidesIndexes, 1);
                if (slidesIndexes < activeIndex)
                    activeIndex -= 1;
                activeIndex = Math.max(activeIndex, 0);
            }
            update(true);
            swiper.slideTo(activeIndex, 0);
        }
        function removeAllSlides() {
            swiper.virtual.slides = [];
            if (getParams().cache) {
                swiper.virtual.cache = {};
            }
            update(true);
            swiper.slideTo(0, 0);
        }
        on('beforeInit', () => {
            if (!getParams().enabled)
                return;
            let domSlidesAssigned = false;
            const passedVirtual = swiper.passedParams.virtual;
            const passedSlidesUndefined = !passedVirtual || typeof passedVirtual !== 'object' || passedVirtual.slides === undefined;
            if (passedSlidesUndefined) {
                const slides = [...swiper.slidesEl.children].filter((el) => el.matches(`.${swiper.params.slideClass}, swiper-slide`));
                if (slides && slides.length) {
                    swiper.virtual.slides = [...slides];
                    domSlidesAssigned = true;
                    slides.forEach((slideEl, slideIndex) => {
                        slideEl.setAttribute('data-swiper-slide-index', String(slideIndex));
                        swiper.virtual.cache[slideIndex] = slideEl;
                        slideEl.remove();
                    });
                }
            }
            if (!domSlidesAssigned) {
                swiper.virtual.slides = getParams().slides;
            }
            swiper.classNames.push(`${swiper.params.containerModifierClass}virtual`);
            swiper.params.watchSlidesProgress = true;
            swiper.originalParams.watchSlidesProgress = true;
            update(false, true);
        });
        on('setTranslate', () => {
            if (!getParams().enabled)
                return;
            if (swiper.params.cssMode && !swiper._immediateVirtual) {
                clearTimeout(cssModeTimeout);
                cssModeTimeout = setTimeout(() => {
                    update();
                }, 100);
            }
            else {
                update();
            }
        });
        on('init update resize', () => {
            if (!getParams().enabled)
                return;
            if (swiper.params.cssMode) {
                setCSSProperty(swiper.wrapperEl, '--swiper-virtual-size', `${swiper.virtualSize}px`);
            }
        });
        Object.assign(swiper.virtual, {
            appendSlide,
            prependSlide,
            removeSlide,
            removeAllSlides,
            update,
        });
    };

    const Keyboard = ({ swiper, extendParams, on, emit }) => {
        extendParams({
            keyboard: {
                enabled: false,
                onlyInViewport: true,
                pageUpDown: true,
                speed: undefined,
            },
        });
        function getParams() {
            return swiper.params.keyboard;
        }
        function handle(event) {
            if (!swiper.enabled)
                return;
            const { rtlTranslate: rtl } = swiper;
            const e = 'originalEvent' in event && event.originalEvent ? event.originalEvent : event;
            const kc = e.keyCode || e.charCode;
            const params = getParams();
            const pageUpDown = !!params.pageUpDown;
            const isPageUp = pageUpDown && kc === 33;
            const isPageDown = pageUpDown && kc === 34;
            const isArrowLeft = kc === 37;
            const isArrowRight = kc === 39;
            const isArrowUp = kc === 38;
            const isArrowDown = kc === 40;
            // Directions locks
            if (!swiper.allowSlideNext &&
                ((swiper.isHorizontal() && isArrowRight) ||
                    (swiper.isVertical() && isArrowDown) ||
                    isPageDown)) {
                return false;
            }
            if (!swiper.allowSlidePrev &&
                ((swiper.isHorizontal() && isArrowLeft) || (swiper.isVertical() && isArrowUp) || isPageUp)) {
                return false;
            }
            if (e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) {
                return undefined;
            }
            const activeElement = document.activeElement;
            if (activeElement &&
                (activeElement.isContentEditable ||
                    (activeElement.nodeName &&
                        (activeElement.nodeName.toLowerCase() === 'input' ||
                            activeElement.nodeName.toLowerCase() === 'textarea')))) {
                return undefined;
            }
            if (params.onlyInViewport &&
                (isPageUp || isPageDown || isArrowLeft || isArrowRight || isArrowUp || isArrowDown)) {
                let inView = false;
                // Check that swiper should be inside of visible area of window
                if (elementParents(swiper.el, `.${swiper.params.slideClass}, swiper-slide`).length > 0 &&
                    elementParents(swiper.el, `.${swiper.params.slideActiveClass}`).length === 0) {
                    return undefined;
                }
                const el = swiper.el;
                const swiperWidth = el.clientWidth;
                const swiperHeight = el.clientHeight;
                const windowWidth = window.innerWidth;
                const windowHeight = window.innerHeight;
                const swiperOffset = elementOffset(el);
                if (rtl)
                    swiperOffset.left -= el.scrollLeft;
                const swiperCoord = [
                    [swiperOffset.left, swiperOffset.top],
                    [swiperOffset.left + swiperWidth, swiperOffset.top],
                    [swiperOffset.left, swiperOffset.top + swiperHeight],
                    [swiperOffset.left + swiperWidth, swiperOffset.top + swiperHeight],
                ];
                for (let i = 0; i < swiperCoord.length; i += 1) {
                    const point = swiperCoord[i];
                    if (point[0] >= 0 && point[0] <= windowWidth && point[1] >= 0 && point[1] <= windowHeight) {
                        if (point[0] === 0 && point[1] === 0)
                            continue;
                        inView = true;
                    }
                }
                if (!inView)
                    return undefined;
            }
            const speed = params.speed;
            if (swiper.isHorizontal()) {
                if (isPageUp || isPageDown || isArrowLeft || isArrowRight) {
                    if (e.cancelable)
                        e.preventDefault();
                }
                if (((isPageDown || isArrowRight) && !rtl) || ((isPageUp || isArrowLeft) && rtl))
                    swiper.slideNext(speed);
                if (((isPageUp || isArrowLeft) && !rtl) || ((isPageDown || isArrowRight) && rtl))
                    swiper.slidePrev(speed);
            }
            else {
                if (isPageUp || isPageDown || isArrowUp || isArrowDown) {
                    if (e.cancelable)
                        e.preventDefault();
                }
                if (isPageDown || isArrowDown)
                    swiper.slideNext(speed);
                if (isPageUp || isArrowUp)
                    swiper.slidePrev(speed);
            }
            emit('keyPress', kc);
            return undefined;
        }
        function enable() {
            if (swiper.keyboard.enabled)
                return;
            document.addEventListener('keydown', handle);
            swiper.keyboard.enabled = true;
        }
        function disable() {
            if (!swiper.keyboard.enabled)
                return;
            document.removeEventListener('keydown', handle);
            swiper.keyboard.enabled = false;
        }
        swiper.keyboard = {
            enabled: false,
            enable,
            disable,
        };
        on('init', () => {
            if (getParams().enabled) {
                enable();
            }
        });
        on('destroy', () => {
            if (swiper.keyboard.enabled) {
                disable();
            }
        });
    };

    const Mousewheel = ({ swiper, extendParams, on, emit }) => {
        extendParams({
            mousewheel: {
                enabled: false,
                releaseOnEdges: false,
                invert: false,
                forceToAxis: false,
                sensitivity: 1,
                eventsTarget: 'container',
                thresholdDelta: null,
                thresholdTime: null,
                noMousewheelClass: 'swiper-no-mousewheel',
            },
        });
        let timeout;
        let lastScrollTime = now();
        let lastEventBeforeSnap;
        let mouseEntered = false;
        const recentWheelEvents = [];
        function getParams() {
            return swiper.params.mousewheel;
        }
        function normalize(e) {
            // Reasonable defaults
            const PIXEL_STEP = 10;
            const LINE_HEIGHT = 40;
            const PAGE_HEIGHT = 800;
            const ev = e;
            let sX = 0;
            let sY = 0; // spinX, spinY
            let pX = 0;
            let pY = 0; // pixelX, pixelY
            // Legacy
            if (ev.detail !== undefined) {
                sY = ev.detail;
            }
            if (ev.wheelDelta !== undefined) {
                sY = -ev.wheelDelta / 120;
            }
            if (ev.wheelDeltaY !== undefined) {
                sY = -ev.wheelDeltaY / 120;
            }
            if (ev.wheelDeltaX !== undefined) {
                sX = -ev.wheelDeltaX / 120;
            }
            // side scrolling on FF with DOMMouseScroll
            if (ev.axis !== undefined &&
                ev.HORIZONTAL_AXIS !== undefined &&
                ev.axis === ev.HORIZONTAL_AXIS) {
                sX = sY;
                sY = 0;
            }
            pX = sX * PIXEL_STEP;
            pY = sY * PIXEL_STEP;
            if (ev.deltaY !== undefined) {
                pY = ev.deltaY;
            }
            if (ev.deltaX !== undefined) {
                pX = ev.deltaX;
            }
            if (ev.shiftKey && !pX) {
                // if user scrolls with shift he wants horizontal scroll
                pX = pY;
                pY = 0;
            }
            if ((pX || pY) && ev.deltaMode) {
                if (ev.deltaMode === 1) {
                    // delta in LINE units
                    pX *= LINE_HEIGHT;
                    pY *= LINE_HEIGHT;
                }
                else {
                    // delta in PAGE units
                    pX *= PAGE_HEIGHT;
                    pY *= PAGE_HEIGHT;
                }
            }
            // Fall-back if spin cannot be determined
            if (pX && !sX) {
                sX = pX < 1 ? -1 : 1;
            }
            if (pY && !sY) {
                sY = pY < 1 ? -1 : 1;
            }
            return {
                spinX: sX,
                spinY: sY,
                pixelX: pX,
                pixelY: pY,
            };
        }
        function handleMouseEnter() {
            if (!swiper.enabled)
                return;
            mouseEntered = true;
        }
        function handleMouseLeave() {
            if (!swiper.enabled)
                return;
            mouseEntered = false;
        }
        function animateSlider(newEvent) {
            const params = getParams();
            if (params.thresholdDelta && newEvent.delta < params.thresholdDelta) {
                // Prevent if delta of wheel scroll delta is below configured threshold
                return false;
            }
            if (params.thresholdTime && now() - lastScrollTime < params.thresholdTime) {
                // Prevent if time between scrolls is below configured threshold
                return false;
            }
            // If the movement is NOT big enough and
            // if the last time the user scrolled was too close to the current one (avoid continuously triggering the slider):
            //   Don't go any further (avoid insignificant scroll movement).
            if (newEvent.delta >= 6 && now() - lastScrollTime < 60) {
                // Return false as a default
                return true;
            }
            if (newEvent.direction < 0) {
                if ((!swiper.isEnd || swiper.params.loop) && !swiper.animating) {
                    swiper.slideNext();
                    emit('scroll', newEvent.raw);
                }
            }
            else if ((!swiper.isBeginning || swiper.params.loop) && !swiper.animating) {
                swiper.slidePrev();
                emit('scroll', newEvent.raw);
            }
            // If you got here is because an animation has been triggered so store the current time
            lastScrollTime = new window.Date().getTime();
            // Return false as a default
            return false;
        }
        function releaseScroll(newEvent) {
            const params = getParams();
            if (newEvent.direction < 0) {
                if (swiper.isEnd && !swiper.params.loop && params.releaseOnEdges) {
                    // Return true to animate scroll on edges
                    return true;
                }
            }
            else if (swiper.isBeginning && !swiper.params.loop && params.releaseOnEdges) {
                // Return true to animate scroll on edges
                return true;
            }
            return false;
        }
        function handle(event) {
            let e = 'originalEvent' in event && event.originalEvent ? event.originalEvent : event;
            let disableParentSwiper = true;
            if (!swiper.enabled)
                return false;
            // Ignore event if the target or its parents have the swiper-no-mousewheel class
            const params = getParams();
            if (event.target.closest(`.${params.noMousewheelClass}`))
                return false;
            if (swiper.params.cssMode) {
                e.preventDefault();
            }
            let targetEl = swiper.el;
            if (params.eventsTarget !== 'container') {
                targetEl = document.querySelector(params.eventsTarget);
            }
            const targetElContainsTarget = targetEl && targetEl.contains(e.target);
            if (!mouseEntered && !targetElContainsTarget && !params.releaseOnEdges)
                return true;
            let delta = 0;
            const rtlFactor = swiper.rtlTranslate ? -1 : 1;
            const data = normalize(e);
            if (params.forceToAxis) {
                if (swiper.isHorizontal()) {
                    if (Math.abs(data.pixelX) > Math.abs(data.pixelY))
                        delta = -data.pixelX * rtlFactor;
                    else
                        return true;
                }
                else if (Math.abs(data.pixelY) > Math.abs(data.pixelX))
                    delta = -data.pixelY;
                else
                    return true;
            }
            else {
                delta =
                    Math.abs(data.pixelX) > Math.abs(data.pixelY) ? -data.pixelX * rtlFactor : -data.pixelY;
            }
            if (delta === 0)
                return true;
            if (params.invert)
                delta = -delta;
            // Get the scroll positions
            let positions = swiper.getTranslate() + delta * (params.sensitivity ?? 1);
            if (positions >= swiper.minTranslate())
                positions = swiper.minTranslate();
            if (positions <= swiper.maxTranslate())
                positions = swiper.maxTranslate();
            // When loop is true:
            //     the disableParentSwiper will be true.
            // When loop is false:
            //     if the scroll positions is not on edge,
            //     then the disableParentSwiper will be true.
            //     if the scroll on edge positions,
            //     then the disableParentSwiper will be false.
            disableParentSwiper = swiper.params.loop
                ? true
                : !(positions === swiper.minTranslate() || positions === swiper.maxTranslate());
            if (disableParentSwiper && swiper.params.nested)
                e.stopPropagation();
            const freeModeParams = swiper.params.freeMode;
            if (!swiper.params.freeMode || !freeModeParams?.enabled) {
                // Register the new event in a variable which stores the relevant data
                const newEvent = {
                    time: now(),
                    delta: Math.abs(delta),
                    direction: Math.sign(delta),
                    raw: event,
                };
                // Keep the most recent events
                if (recentWheelEvents.length >= 2) {
                    recentWheelEvents.shift(); // only store the last N events
                }
                const prevEvent = recentWheelEvents.length
                    ? recentWheelEvents[recentWheelEvents.length - 1]
                    : undefined;
                recentWheelEvents.push(newEvent);
                if (prevEvent) {
                    if (newEvent.direction !== prevEvent.direction ||
                        newEvent.delta > prevEvent.delta ||
                        newEvent.time > prevEvent.time + 150) {
                        animateSlider(newEvent);
                    }
                }
                else {
                    animateSlider(newEvent);
                }
                // If it's time to release the scroll:
                //   Return now so you don't hit the preventDefault.
                if (releaseScroll(newEvent)) {
                    return true;
                }
            }
            else {
                // Freemode or scrollContainer:
                const newEvent = {
                    time: now(),
                    delta: Math.abs(delta),
                    direction: Math.sign(delta),
                };
                const ignoreWheelEvents = lastEventBeforeSnap &&
                    newEvent.time < lastEventBeforeSnap.time + 500 &&
                    newEvent.delta <= lastEventBeforeSnap.delta &&
                    newEvent.direction === lastEventBeforeSnap.direction;
                if (!ignoreWheelEvents) {
                    lastEventBeforeSnap = undefined;
                    let position = swiper.getTranslate() + delta * (params.sensitivity ?? 1);
                    const wasBeginning = swiper.isBeginning;
                    const wasEnd = swiper.isEnd;
                    if (position >= swiper.minTranslate())
                        position = swiper.minTranslate();
                    if (position <= swiper.maxTranslate())
                        position = swiper.maxTranslate();
                    swiper.setTransition(0);
                    swiper.setTranslate(position);
                    swiper.updateProgress();
                    swiper.updateActiveIndex();
                    swiper.updateSlidesClasses();
                    if ((!wasBeginning && swiper.isBeginning) || (!wasEnd && swiper.isEnd)) {
                        swiper.updateSlidesClasses();
                    }
                    if (swiper.params.loop) {
                        swiper.loopFix({
                            direction: newEvent.direction < 0 ? 'next' : 'prev',
                            byMousewheel: true,
                        });
                    }
                    if (freeModeParams?.sticky) {
                        clearTimeout(timeout);
                        timeout = undefined;
                        if (recentWheelEvents.length >= 15) {
                            recentWheelEvents.shift(); // only store the last N events
                        }
                        const prevEvent = recentWheelEvents.length
                            ? recentWheelEvents[recentWheelEvents.length - 1]
                            : undefined;
                        const firstEvent = recentWheelEvents[0];
                        recentWheelEvents.push(newEvent);
                        if (prevEvent &&
                            (newEvent.delta > prevEvent.delta || newEvent.direction !== prevEvent.direction)) {
                            // Increasing or reverse-sign delta means the user started scrolling again. Clear the wheel event log.
                            recentWheelEvents.splice(0);
                        }
                        else if (recentWheelEvents.length >= 15 &&
                            firstEvent &&
                            newEvent.time - firstEvent.time < 500 &&
                            firstEvent.delta - newEvent.delta >= 1 &&
                            newEvent.delta <= 6) {
                            const snapToThreshold = delta > 0 ? 0.8 : 0.2;
                            lastEventBeforeSnap = newEvent;
                            recentWheelEvents.splice(0);
                            timeout = nextTick(() => {
                                if (swiper.destroyed || !swiper.params)
                                    return;
                                swiper.slideToClosest(swiper.params.speed, true, undefined, snapToThreshold);
                            }, 0); // no delay; move on next tick
                        }
                        if (!timeout) {
                            timeout = nextTick(() => {
                                if (swiper.destroyed || !swiper.params)
                                    return;
                                const snapToThreshold = 0.5;
                                lastEventBeforeSnap = newEvent;
                                recentWheelEvents.splice(0);
                                swiper.slideToClosest(swiper.params.speed, true, undefined, snapToThreshold);
                            }, 500);
                        }
                    }
                    // Emit event
                    if (!ignoreWheelEvents)
                        emit('scroll', e);
                    // Stop autoplay
                    const autoplayParams = swiper.params.autoplay;
                    if (swiper.params.autoplay && autoplayParams?.disableOnInteraction) {
                        swiper.autoplay.stop();
                    }
                    // Return page scroll on edge positions
                    if (params.releaseOnEdges &&
                        (position === swiper.minTranslate() || position === swiper.maxTranslate())) {
                        return true;
                    }
                }
            }
            if (e.cancelable)
                e.preventDefault();
            return false;
        }
        function events(method) {
            const params = getParams();
            let targetEl = swiper.el;
            if (params.eventsTarget !== 'container') {
                targetEl = document.querySelector(params.eventsTarget);
            }
            targetEl[method]('mouseenter', handleMouseEnter);
            targetEl[method]('mouseleave', handleMouseLeave);
            targetEl[method]('wheel', handle);
        }
        function enable() {
            if (swiper.params.cssMode) {
                swiper.wrapperEl.removeEventListener('wheel', handle);
                return true;
            }
            if (swiper.mousewheel.enabled)
                return false;
            events('addEventListener');
            swiper.mousewheel.enabled = true;
            return true;
        }
        function disable() {
            if (swiper.params.cssMode) {
                swiper.wrapperEl.addEventListener('wheel', handle);
                return true;
            }
            if (!swiper.mousewheel.enabled)
                return false;
            events('removeEventListener');
            swiper.mousewheel.enabled = false;
            return true;
        }
        on('init', () => {
            const params = getParams();
            if (!params.enabled && swiper.params.cssMode) {
                disable();
            }
            if (params.enabled)
                enable();
        });
        swiper.mousewheel = {
            enabled: false,
            enable,
            disable,
        };
        on('destroy', () => {
            if (swiper.params.cssMode) {
                enable();
            }
            if (swiper.mousewheel.enabled)
                disable();
        });
    };

    function createElementIfNotDefined(swiper, originalParams, params, checkProps) {
        const target = (params ?? {});
        const original = (originalParams ?? {});
        if (swiper.params.createElements) {
            Object.keys(checkProps).forEach((key) => {
                if (!target[key] && target.auto === true) {
                    let element = elementChildren(swiper.el, `.${checkProps[key]}`)[0];
                    if (!element) {
                        element = createElement('div', checkProps[key]);
                        element.className = checkProps[key];
                        swiper.el.append(element);
                    }
                    target[key] = element;
                    original[key] = element;
                }
            });
        }
        return target;
    }

    const arrowSvg = `<svg class="swiper-navigation-icon" width="11" height="20" viewBox="0 0.28 11 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0.38296 20.0762C0.111788 19.805 0.111788 19.3654 0.38296 19.0942L9.19758 10.2796L0.38296 1.46497C0.111788 1.19379 0.111788 0.754138 0.38296 0.482966C0.654131 0.211794 1.09379 0.211794 1.36496 0.482966L10.4341 9.55214C10.8359 9.9539 10.8359 10.6053 10.4341 11.007L1.36496 20.0762C1.09379 20.3474 0.654131 20.3474 0.38296 20.0762Z" fill="currentColor"/></svg>`;
    const Navigation = ({ swiper, extendParams, on, emit }) => {
        extendParams({
            navigation: {
                nextEl: null,
                prevEl: null,
                addIcons: true,
                hideOnClick: false,
                disabledClass: 'swiper-button-disabled',
                hiddenClass: 'swiper-button-hidden',
                lockClass: 'swiper-button-lock',
                navigationDisabledClass: 'swiper-navigation-disabled',
            },
        });
        // Initialized as a partial; remaining methods (update, init, destroy,
        // enable, disable) attach after their definitions below.
        swiper.navigation = {
            nextEl: null,
            prevEl: null,
            arrowSvg,
        };
        function getParams() {
            return swiper.params.navigation;
        }
        function getEl(el) {
            let res;
            if (el && typeof el === 'string' && swiper.isElement) {
                res = (swiper.el.querySelector(el) || swiper.hostEl.querySelector(el));
                if (res)
                    return res;
            }
            if (el) {
                if (typeof el === 'string')
                    res = [...document.querySelectorAll(el)];
                if (swiper.params.uniqueNavElements &&
                    typeof el === 'string' &&
                    res &&
                    res.length > 1 &&
                    swiper.el.querySelectorAll(el).length === 1) {
                    res = swiper.el.querySelector(el);
                }
                else if (res && res.length === 1) {
                    res = res[0];
                }
            }
            if (el && !res)
                return el;
            return res;
        }
        function toggleEl(el, disabled) {
            const params = getParams();
            const els = makeElementsArray(el);
            els.forEach((subEl) => {
                if (subEl) {
                    subEl.classList[disabled ? 'add' : 'remove'](...params.disabledClass.split(' '));
                    if (subEl.tagName === 'BUTTON')
                        subEl.disabled = disabled;
                    if (swiper.params.watchOverflow && swiper.enabled) {
                        subEl.classList[swiper.isLocked ? 'add' : 'remove'](params.lockClass);
                    }
                }
            });
        }
        function update() {
            // Update Navigation Buttons
            const { nextEl, prevEl } = swiper.navigation;
            if (swiper.params.loop) {
                toggleEl(prevEl, false);
                toggleEl(nextEl, false);
                return;
            }
            toggleEl(prevEl, swiper.isBeginning && !swiper.params.rewind);
            toggleEl(nextEl, swiper.isEnd && !swiper.params.rewind);
        }
        function onPrevClick(e) {
            e.preventDefault();
            if (swiper.isBeginning && !swiper.params.loop && !swiper.params.rewind)
                return;
            swiper.slidePrev();
            emit('navigationPrev');
        }
        function onNextClick(e) {
            e.preventDefault();
            if (swiper.isEnd && !swiper.params.loop && !swiper.params.rewind)
                return;
            swiper.slideNext();
            emit('navigationNext');
        }
        function init() {
            swiper.params.navigation = createElementIfNotDefined(swiper, swiper.originalParams.navigation, swiper.params.navigation, {
                nextEl: 'swiper-button-next',
                prevEl: 'swiper-button-prev',
            });
            const params = getParams();
            if (!(params.nextEl || params.prevEl))
                return;
            const nextEl = getEl(params.nextEl);
            const prevEl = getEl(params.prevEl);
            Object.assign(swiper.navigation, {
                nextEl,
                prevEl,
            });
            const nextEls = makeElementsArray(nextEl);
            const prevEls = makeElementsArray(prevEl);
            const initButton = (el, dir) => {
                if (el) {
                    if (params.addIcons &&
                        el.matches('.swiper-button-next,.swiper-button-prev') &&
                        !el.querySelector('svg')) {
                        const tempEl = document.createElement('div');
                        setInnerHTML(tempEl, arrowSvg);
                        const svgEl = tempEl.querySelector('svg');
                        if (svgEl)
                            el.appendChild(svgEl);
                        tempEl.remove();
                    }
                    el.addEventListener('click', dir === 'next' ? onNextClick : onPrevClick);
                }
                if (!swiper.enabled && el) {
                    el.classList.add(...params.lockClass.split(' '));
                }
            };
            nextEls.forEach((el) => initButton(el, 'next'));
            prevEls.forEach((el) => initButton(el, 'prev'));
        }
        function destroy() {
            const params = getParams();
            const { nextEl, prevEl } = swiper.navigation;
            const nextEls = makeElementsArray(nextEl);
            const prevEls = makeElementsArray(prevEl);
            const destroyButton = (el, dir) => {
                el.removeEventListener('click', dir === 'next' ? onNextClick : onPrevClick);
                el.classList.remove(...params.disabledClass.split(' '));
            };
            nextEls.forEach((el) => destroyButton(el, 'next'));
            prevEls.forEach((el) => destroyButton(el, 'prev'));
        }
        on('init', () => {
            if (getParams().enabled === false) {
                disable();
            }
            else {
                init();
                update();
            }
        });
        on('toEdge fromEdge lock unlock', () => {
            update();
        });
        on('destroy', () => {
            destroy();
        });
        on('enable disable', () => {
            const params = getParams();
            const { nextEl, prevEl } = swiper.navigation;
            const nextEls = makeElementsArray(nextEl);
            const prevEls = makeElementsArray(prevEl);
            if (swiper.enabled) {
                update();
                return;
            }
            [...nextEls, ...prevEls]
                .filter((el) => !!el)
                .forEach((el) => el.classList.add(params.lockClass));
        });
        on('click', (_s, e) => {
            const params = getParams();
            const { nextEl, prevEl } = swiper.navigation;
            const nextEls = makeElementsArray(nextEl);
            const prevEls = makeElementsArray(prevEl);
            const targetEl = e.target;
            let targetIsButton = prevEls.includes(targetEl) || nextEls.includes(targetEl);
            if (swiper.isElement && !targetIsButton) {
                const path = e.composedPath ? e.composedPath() : [];
                if (path.length) {
                    targetIsButton = path.find((pathEl) => nextEls.includes(pathEl) || prevEls.includes(pathEl));
                }
            }
            if (params.hideOnClick && !targetIsButton) {
                if (swiper.pagination &&
                    swiper.params.pagination &&
                    swiper.params.pagination.clickable &&
                    (swiper.pagination.el === targetEl || swiper.pagination.el.contains(targetEl)))
                    return;
                let isHidden;
                if (nextEls.length) {
                    isHidden = nextEls[0].classList.contains(params.hiddenClass);
                }
                else if (prevEls.length) {
                    isHidden = prevEls[0].classList.contains(params.hiddenClass);
                }
                if (isHidden === true) {
                    emit('navigationShow');
                }
                else {
                    emit('navigationHide');
                }
                [...nextEls, ...prevEls]
                    .filter((el) => !!el)
                    .forEach((el) => el.classList.toggle(params.hiddenClass));
            }
        });
        const enable = () => {
            const params = getParams();
            swiper.el.classList.remove(...params.navigationDisabledClass.split(' '));
            init();
            update();
        };
        const disable = () => {
            const params = getParams();
            swiper.el.classList.add(...params.navigationDisabledClass.split(' '));
            destroy();
        };
        Object.assign(swiper.navigation, {
            enable,
            disable,
            update,
            init,
            destroy,
        });
    };

    function classesToSelector(classes = '') {
        return `.${classes
        .trim()
        .replace(/([.:!+/()[\]#>~*^$|=,'"@{}\\])/g, '\\$1')
        .replace(/ /g, '.')}`;
    }

    const isVirtualEnabled$2 = (swiper) => !!swiper.virtual && !!swiper.params.virtual?.enabled;
    const isFreeModeEnabled = (swiper) => !!swiper.params.freeMode?.enabled;
    // Slides count for bullets/fraction/progressbar totals: with grid rows the
    // slides that share a column collapse into one snap position.
    const getSlidesLength = (swiper) => {
        if (isVirtualEnabled$2(swiper))
            return swiper.virtual.slides.length;
        const gridRows = swiper.params.grid?.rows;
        if (swiper.grid && gridRows && gridRows > 1) {
            return swiper.slides.length / Math.ceil(gridRows);
        }
        return swiper.slides.length;
    };
    const Pagination = ({ swiper, extendParams, on, emit }) => {
        const pfx = 'swiper-pagination';
        extendParams({
            pagination: {
                el: null,
                bulletElement: 'span',
                clickable: false,
                hideOnClick: false,
                renderBullet: null,
                renderProgressbar: null,
                renderFraction: null,
                renderCustom: null,
                progressbarOpposite: false,
                type: 'bullets', // 'bullets' or 'progressbar' or 'fraction' or 'custom'
                dynamicBullets: false,
                dynamicMainBullets: 1,
                formatFractionCurrent: (number) => number,
                formatFractionTotal: (number) => number,
                bulletClass: `${pfx}-bullet`,
                bulletActiveClass: `${pfx}-bullet-active`,
                modifierClass: `${pfx}-`,
                currentClass: `${pfx}-current`,
                totalClass: `${pfx}-total`,
                hiddenClass: `${pfx}-hidden`,
                progressbarFillClass: `${pfx}-progressbar-fill`,
                progressbarOppositeClass: `${pfx}-progressbar-opposite`,
                clickableClass: `${pfx}-clickable`,
                lockClass: `${pfx}-lock`,
                horizontalClass: `${pfx}-horizontal`,
                verticalClass: `${pfx}-vertical`,
                paginationDisabledClass: `${pfx}-disabled`,
            },
        });
        // Initialized as a partial; remaining methods (render, update, init,
        // destroy, enable, disable) attach after their definitions below.
        swiper.pagination = {
            el: null,
            bullets: [],
        };
        let bulletSize;
        let dynamicBulletIndex = 0;
        function getParams() {
            return swiper.params.pagination;
        }
        function isPaginationDisabled() {
            const elParam = getParams().el;
            return (!elParam ||
                !swiper.pagination.el ||
                (Array.isArray(swiper.pagination.el) &&
                    swiper.pagination.el.length === 0));
        }
        function setSideBullets(bulletEl, position) {
            const { bulletActiveClass } = getParams();
            if (!bulletEl)
                return;
            let current = bulletEl[`${position === 'prev' ? 'previous' : 'next'}ElementSibling`];
            if (current) {
                current.classList.add(`${bulletActiveClass}-${position}`);
                current = current[`${position === 'prev' ? 'previous' : 'next'}ElementSibling`];
                if (current) {
                    current.classList.add(`${bulletActiveClass}-${position}-${position}`);
                }
            }
        }
        function getMoveDirection(prevIndex, nextIndex, length) {
            prevIndex = prevIndex % length;
            nextIndex = nextIndex % length;
            if (nextIndex === prevIndex + 1) {
                return 'next';
            }
            else if (nextIndex === prevIndex - 1) {
                return 'previous';
            }
            return undefined;
        }
        function onBulletClick(e) {
            const targetEl = e.target;
            const bulletEl = targetEl.closest(classesToSelector(getParams().bulletClass));
            if (!bulletEl) {
                return;
            }
            e.preventDefault();
            const index = (elementIndex(bulletEl) ?? 0) * (swiper.params.slidesPerGroup ?? 1);
            if (swiper.params.loop) {
                if (swiper.realIndex === index)
                    return;
                const moveDirection = getMoveDirection(swiper.realIndex, index, swiper.slides.length);
                if (moveDirection === 'next') {
                    swiper.slideNext();
                }
                else if (moveDirection === 'previous') {
                    swiper.slidePrev();
                }
                else {
                    swiper.slideToLoop(index);
                }
            }
            else {
                swiper.slideTo(index);
            }
        }
        function update() {
            // Render || Update Pagination bullets/items
            const rtl = swiper.rtl;
            const params = getParams();
            if (isPaginationDisabled())
                return;
            const els = makeElementsArray(swiper.pagination.el);
            // Current/Total
            let current;
            let previousIndex;
            const slidesLength = getSlidesLength(swiper);
            const total = swiper.params.loop
                ? Math.ceil(slidesLength / (swiper.params.slidesPerGroup ?? 1))
                : swiper.snapGrid.length;
            if (swiper.params.loop) {
                previousIndex = swiper.previousRealIndex || 0;
                current =
                    (swiper.params.slidesPerGroup ?? 1) > 1
                        ? Math.floor(swiper.realIndex / (swiper.params.slidesPerGroup ?? 1))
                        : swiper.realIndex;
            }
            else if (typeof swiper.snapIndex !== 'undefined') {
                current = swiper.snapIndex;
                previousIndex = swiper.previousSnapIndex;
            }
            else {
                previousIndex = swiper.previousIndex || 0;
                current = swiper.activeIndex || 0;
            }
            // Types
            if (params.type === 'bullets' &&
                swiper.pagination.bullets &&
                swiper.pagination.bullets.length > 0) {
                const bullets = swiper.pagination.bullets;
                let firstIndex = 0;
                let lastIndex = 0;
                let midIndex = 0;
                if (params.dynamicBullets) {
                    bulletSize = elementOuterSize(bullets[0], swiper.isHorizontal() ? 'width' : 'height');
                    const dim = swiper.isHorizontal() ? 'width' : 'height';
                    els.forEach((subEl) => {
                        subEl.style[dim] = `${(bulletSize ?? 0) * (params.dynamicMainBullets + 4)}px`;
                    });
                    if (params.dynamicMainBullets > 1 && previousIndex !== undefined) {
                        dynamicBulletIndex += current - (previousIndex || 0);
                        if (dynamicBulletIndex > params.dynamicMainBullets - 1) {
                            dynamicBulletIndex = params.dynamicMainBullets - 1;
                        }
                        else if (dynamicBulletIndex < 0) {
                            dynamicBulletIndex = 0;
                        }
                    }
                    firstIndex = Math.max(current - dynamicBulletIndex, 0);
                    lastIndex = firstIndex + (Math.min(bullets.length, params.dynamicMainBullets) - 1);
                    midIndex = (lastIndex + firstIndex) / 2;
                }
                bullets.forEach((bulletEl) => {
                    const classesToRemove = [
                        '',
                        '-next',
                        '-next-next',
                        '-prev',
                        '-prev-prev',
                        '-main',
                    ]
                        .map((suffix) => `${params.bulletActiveClass}${suffix}`)
                        .flatMap((s) => (typeof s === 'string' && s.includes(' ') ? s.split(' ') : [s]));
                    bulletEl.classList.remove(...classesToRemove);
                });
                if (els.length > 1) {
                    bullets.forEach((bullet) => {
                        const bulletIndex = elementIndex(bullet);
                        if (bulletIndex === current) {
                            bullet.classList.add(...params.bulletActiveClass.split(' '));
                        }
                        else if (swiper.isElement) {
                            bullet.setAttribute('part', 'bullet');
                        }
                        if (params.dynamicBullets && bulletIndex !== undefined) {
                            if (bulletIndex >= firstIndex && bulletIndex <= lastIndex) {
                                bullet.classList.add(...`${params.bulletActiveClass}-main`.split(' '));
                            }
                            if (bulletIndex === firstIndex) {
                                setSideBullets(bullet, 'prev');
                            }
                            if (bulletIndex === lastIndex) {
                                setSideBullets(bullet, 'next');
                            }
                        }
                    });
                }
                else {
                    const bullet = bullets[current];
                    if (bullet) {
                        bullet.classList.add(...params.bulletActiveClass.split(' '));
                    }
                    if (swiper.isElement) {
                        bullets.forEach((bulletEl, bulletIndex) => {
                            bulletEl.setAttribute('part', bulletIndex === current ? 'bullet-active' : 'bullet');
                        });
                    }
                    if (params.dynamicBullets) {
                        const firstDisplayedBullet = bullets[firstIndex];
                        const lastDisplayedBullet = bullets[lastIndex];
                        for (let i = firstIndex; i <= lastIndex; i += 1) {
                            if (bullets[i]) {
                                bullets[i].classList.add(...`${params.bulletActiveClass}-main`.split(' '));
                            }
                        }
                        setSideBullets(firstDisplayedBullet, 'prev');
                        setSideBullets(lastDisplayedBullet, 'next');
                    }
                }
                if (params.dynamicBullets) {
                    const dynamicBulletsLength = Math.min(bullets.length, params.dynamicMainBullets + 4);
                    const bulletsOffset = ((bulletSize ?? 0) * dynamicBulletsLength - (bulletSize ?? 0)) / 2 -
                        midIndex * (bulletSize ?? 0);
                    const offsetProp = rtl ? 'right' : 'left';
                    const positionDim = swiper.isHorizontal() ? offsetProp : 'top';
                    bullets.forEach((bullet) => {
                        bullet.style[positionDim] = `${bulletsOffset}px`;
                    });
                }
            }
            els.forEach((subEl, subElIndex) => {
                if (params.type === 'fraction') {
                    subEl.querySelectorAll(classesToSelector(params.currentClass)).forEach((fractionEl) => {
                        fractionEl.textContent = String(params.formatFractionCurrent(current + 1));
                    });
                    subEl.querySelectorAll(classesToSelector(params.totalClass)).forEach((totalEl) => {
                        totalEl.textContent = String(params.formatFractionTotal(total));
                    });
                }
                if (params.type === 'progressbar') {
                    let progressbarDirection;
                    if (params.progressbarOpposite) {
                        progressbarDirection = swiper.isHorizontal() ? 'vertical' : 'horizontal';
                    }
                    else {
                        progressbarDirection = swiper.isHorizontal() ? 'horizontal' : 'vertical';
                    }
                    const scale = (current + 1) / total;
                    let scaleX = 1;
                    let scaleY = 1;
                    if (progressbarDirection === 'horizontal') {
                        scaleX = scale;
                    }
                    else {
                        scaleY = scale;
                    }
                    subEl
                        .querySelectorAll(classesToSelector(params.progressbarFillClass))
                        .forEach((progressEl) => {
                        progressEl.style.transform = `translate3d(0,0,0) scaleX(${scaleX}) scaleY(${scaleY})`;
                        progressEl.style.transitionDuration = `${swiper.params.speed}ms`;
                    });
                }
                if (params.type === 'custom' && params.renderCustom) {
                    setInnerHTML(subEl, params.renderCustom(swiper, current + 1, total));
                    if (subElIndex === 0)
                        emit('paginationRender', subEl);
                }
                else {
                    if (subElIndex === 0)
                        emit('paginationRender', subEl);
                    emit('paginationUpdate', subEl);
                }
                if (swiper.params.watchOverflow && swiper.enabled) {
                    subEl.classList[swiper.isLocked ? 'add' : 'remove'](params.lockClass);
                }
            });
        }
        function render() {
            // Render Container
            const params = getParams();
            if (isPaginationDisabled())
                return;
            const slidesLength = getSlidesLength(swiper);
            const els = makeElementsArray(swiper.pagination.el);
            let paginationHTML = '';
            if (params.type === 'bullets') {
                let numberOfBullets = swiper.params.loop
                    ? Math.ceil(slidesLength / (swiper.params.slidesPerGroup ?? 1))
                    : swiper.snapGrid.length;
                if (swiper.params.freeMode && isFreeModeEnabled(swiper) && numberOfBullets > slidesLength) {
                    numberOfBullets = slidesLength;
                }
                for (let i = 0; i < numberOfBullets; i += 1) {
                    if (params.renderBullet) {
                        paginationHTML += params.renderBullet.call(swiper, i, params.bulletClass);
                    }
                    else {
                        // oxfmt-ignore
                        paginationHTML += `<${params.bulletElement} ${swiper.isElement ? 'part="bullet"' : ''} class="${params.bulletClass}"></${params.bulletElement}>`;
                    }
                }
            }
            if (params.type === 'fraction') {
                if (params.renderFraction) {
                    paginationHTML = params.renderFraction.call(swiper, params.currentClass, params.totalClass);
                }
                else {
                    paginationHTML =
                        `<span class="${params.currentClass}"></span>` +
                            ' / ' +
                            `<span class="${params.totalClass}"></span>`;
                }
            }
            if (params.type === 'progressbar') {
                if (params.renderProgressbar) {
                    paginationHTML = params.renderProgressbar.call(swiper, params.progressbarFillClass);
                }
                else {
                    paginationHTML = `<span class="${params.progressbarFillClass}"></span>`;
                }
            }
            swiper.pagination.bullets = [];
            els.forEach((subEl) => {
                if (params.type !== 'custom') {
                    setInnerHTML(subEl, paginationHTML || '');
                }
                if (params.type === 'bullets') {
                    swiper.pagination.bullets.push(...Array.from(subEl.querySelectorAll(classesToSelector(params.bulletClass))));
                }
            });
            if (params.type !== 'custom') {
                emit('paginationRender', els[0]);
            }
        }
        function init() {
            swiper.params.pagination = createElementIfNotDefined(swiper, swiper.originalParams.pagination, swiper.params.pagination, { el: 'swiper-pagination' });
            const params = getParams();
            if (!params.el)
                return;
            let el;
            if (typeof params.el === 'string' && swiper.isElement) {
                el = swiper.el.querySelector(params.el);
            }
            if (!el && typeof params.el === 'string') {
                el = [...document.querySelectorAll(params.el)];
            }
            if (!el) {
                el = params.el;
            }
            if (!el || (Array.isArray(el) && el.length === 0))
                return;
            if (swiper.params.uniqueNavElements &&
                typeof params.el === 'string' &&
                Array.isArray(el) &&
                el.length > 1) {
                el = [...swiper.el.querySelectorAll(params.el)];
                // check if it belongs to another nested Swiper
                if (el.length > 1) {
                    const found = el.find((subEl) => {
                        if (elementParents(subEl, '.swiper')[0] !== swiper.el)
                            return false;
                        return true;
                    });
                    if (found)
                        el = found;
                }
            }
            if (Array.isArray(el) && el.length === 1)
                el = el[0];
            Object.assign(swiper.pagination, {
                el,
            });
            const els = makeElementsArray(el);
            els.forEach((subEl) => {
                if (params.type === 'bullets' && params.clickable) {
                    subEl.classList.add(...(params.clickableClass || '').split(' '));
                }
                subEl.classList.add(params.modifierClass + params.type);
                subEl.classList.add(swiper.isHorizontal() ? params.horizontalClass : params.verticalClass);
                if (params.type === 'bullets' && params.dynamicBullets) {
                    subEl.classList.add(`${params.modifierClass}${params.type}-dynamic`);
                    dynamicBulletIndex = 0;
                    if (params.dynamicMainBullets < 1) {
                        params.dynamicMainBullets = 1;
                    }
                }
                if (params.type === 'progressbar' && params.progressbarOpposite) {
                    subEl.classList.add(params.progressbarOppositeClass);
                }
                if (params.clickable) {
                    subEl.addEventListener('click', onBulletClick);
                }
                if (!swiper.enabled) {
                    subEl.classList.add(params.lockClass);
                }
            });
        }
        function destroy() {
            const params = getParams();
            if (isPaginationDisabled())
                return;
            const el = swiper.pagination.el;
            if (el) {
                const els = makeElementsArray(el);
                els.forEach((subEl) => {
                    subEl.classList.remove(params.hiddenClass);
                    subEl.classList.remove(params.modifierClass + params.type);
                    subEl.classList.remove(swiper.isHorizontal() ? params.horizontalClass : params.verticalClass);
                    if (params.clickable) {
                        subEl.classList.remove(...(params.clickableClass || '').split(' '));
                        subEl.removeEventListener('click', onBulletClick);
                    }
                });
            }
            if (swiper.pagination.bullets)
                swiper.pagination.bullets.forEach((subEl) => subEl.classList.remove(...params.bulletActiveClass.split(' ')));
        }
        on('changeDirection', () => {
            if (!swiper.pagination || !swiper.pagination.el)
                return;
            const params = getParams();
            const els = makeElementsArray(swiper.pagination.el);
            els.forEach((subEl) => {
                subEl.classList.remove(params.horizontalClass, params.verticalClass);
                subEl.classList.add(swiper.isHorizontal() ? params.horizontalClass : params.verticalClass);
            });
        });
        on('init', () => {
            if (getParams().enabled === false) {
                disable();
            }
            else {
                init();
                render();
                update();
            }
        });
        on('activeIndexChange', () => {
            if (typeof swiper.snapIndex === 'undefined') {
                update();
            }
        });
        on('snapIndexChange', () => {
            update();
        });
        on('snapGridLengthChange', () => {
            render();
            update();
        });
        on('destroy', () => {
            destroy();
        });
        on('enable disable', () => {
            const { el } = swiper.pagination;
            if (el) {
                const params = getParams();
                const els = makeElementsArray(el);
                els.forEach((subEl) => subEl.classList[swiper.enabled ? 'remove' : 'add'](params.lockClass));
            }
        });
        on('lock unlock', () => {
            update();
        });
        on('click', (_s, e) => {
            const targetEl = e.target;
            const els = makeElementsArray(swiper.pagination.el);
            const params = getParams();
            if (params.el &&
                params.hideOnClick &&
                els &&
                els.length > 0 &&
                !targetEl.classList.contains(params.bulletClass)) {
                if (swiper.navigation &&
                    ((swiper.navigation.nextEl && targetEl === swiper.navigation.nextEl) ||
                        (swiper.navigation.prevEl && targetEl === swiper.navigation.prevEl)))
                    return;
                const isHidden = els[0].classList.contains(params.hiddenClass);
                if (isHidden === true) {
                    emit('paginationShow');
                }
                else {
                    emit('paginationHide');
                }
                els.forEach((subEl) => subEl.classList.toggle(params.hiddenClass));
            }
        });
        const enable = () => {
            const params = getParams();
            swiper.el.classList.remove(params.paginationDisabledClass);
            const { el } = swiper.pagination;
            if (el) {
                const els = makeElementsArray(el);
                els.forEach((subEl) => subEl.classList.remove(params.paginationDisabledClass));
            }
            init();
            render();
            update();
        };
        const disable = () => {
            const params = getParams();
            swiper.el.classList.add(params.paginationDisabledClass);
            const { el } = swiper.pagination;
            if (el) {
                const els = makeElementsArray(el);
                els.forEach((subEl) => subEl.classList.add(params.paginationDisabledClass));
            }
            destroy();
        };
        Object.assign(swiper.pagination, {
            enable,
            disable,
            render,
            update,
            init,
            destroy,
        });
    };

    const Scrollbar = ({ swiper, extendParams, on, emit }) => {
        let isTouched = false;
        let timeout = null;
        let dragTimeout = null;
        let dragStartPos = 0;
        let dragSize = 0;
        let trackSize = 0;
        let divider = 0;
        extendParams({
            scrollbar: {
                el: null,
                dragSize: 'auto',
                hide: false,
                draggable: false,
                snapOnRelease: true,
                lockClass: 'swiper-scrollbar-lock',
                dragClass: 'swiper-scrollbar-drag',
                scrollbarDisabledClass: 'swiper-scrollbar-disabled',
                horizontalClass: `swiper-scrollbar-horizontal`,
                verticalClass: `swiper-scrollbar-vertical`,
            },
        });
        // Initialized as a partial; remaining methods (updateSize, setTranslate,
        // init, destroy, enable, disable) attach after their definitions below.
        swiper.scrollbar = {
            el: null,
            dragEl: null,
        };
        function getParams() {
            return swiper.params.scrollbar;
        }
        // Positions the drag element from the current progress and track/drag sizes.
        function updateDragPosition() {
            const { rtlTranslate: rtl } = swiper;
            const { dragEl } = swiper.scrollbar;
            const progress = swiper.params.loop ? (swiper.progressLoop ?? 0) : swiper.progress;
            let newSize = dragSize;
            let newPos = (trackSize - dragSize) * progress;
            if (rtl) {
                newPos = -newPos;
                if (newPos > 0) {
                    newSize = dragSize - newPos;
                    newPos = 0;
                }
                else if (-newPos + dragSize > trackSize) {
                    newSize = trackSize + newPos;
                }
            }
            else if (newPos < 0) {
                newSize = dragSize + newPos;
                newPos = 0;
            }
            else if (newPos + dragSize > trackSize) {
                newSize = trackSize - newPos;
            }
            if (swiper.isHorizontal()) {
                dragEl.style.transform = `translate3d(${newPos}px, 0, 0)`;
                dragEl.style.width = `${newSize}px`;
            }
            else {
                dragEl.style.transform = `translate3d(0px, ${newPos}px, 0)`;
                dragEl.style.height = `${newSize}px`;
            }
        }
        function setTranslate() {
            const params = getParams();
            if (!params.el || !swiper.scrollbar.el)
                return;
            const { el } = swiper.scrollbar;
            updateDragPosition();
            if (params.hide) {
                if (timeout)
                    clearTimeout(timeout);
                el.style.opacity = '1';
                timeout = setTimeout(() => {
                    el.style.opacity = '0';
                    el.style.transitionDuration = '400ms';
                }, 1000);
            }
        }
        function setTransition(duration) {
            if (!getParams().el || !swiper.scrollbar.el)
                return;
            swiper.scrollbar.dragEl.style.transitionDuration = `${duration}ms`;
        }
        function updateSize() {
            const params = getParams();
            if (!params.el || !swiper.scrollbar.el)
                return;
            const { scrollbar } = swiper;
            const { dragEl, el } = scrollbar;
            dragEl.style.width = '';
            dragEl.style.height = '';
            trackSize = swiper.isHorizontal() ? el.offsetWidth : el.offsetHeight;
            divider =
                swiper.size /
                    (swiper.virtualSize +
                        (swiper.params.slidesOffsetBefore ?? 0) -
                        (swiper.params.centeredSlides ? swiper.snapGrid[0] : 0));
            if (params.dragSize === 'auto') {
                dragSize = trackSize * divider;
            }
            else {
                dragSize = parseInt(String(params.dragSize), 10);
            }
            // Size and position the drag for the new sizes without the show/hide side effects of setTranslate().
            updateDragPosition();
            if (divider >= 1) {
                el.style.display = 'none';
            }
            else {
                el.style.display = '';
            }
            if (params.hide) {
                el.style.opacity = '0';
            }
            if (swiper.params.watchOverflow && swiper.enabled) {
                scrollbar.el.classList[swiper.isLocked ? 'add' : 'remove'](params.lockClass);
            }
        }
        function getPointerPosition(e) {
            if (swiper.isHorizontal()) {
                return e.clientX ?? e.touches?.[0]?.clientX ?? 0;
            }
            return e.clientY ?? e.touches?.[0]?.clientY ?? 0;
        }
        function setDragPosition(e) {
            const { scrollbar, rtlTranslate: rtl } = swiper;
            const { el } = scrollbar;
            let positionRatio;
            positionRatio =
                (getPointerPosition(e) -
                    elementOffset(el)[swiper.isHorizontal() ? 'left' : 'top'] -
                    (dragStartPos !== null ? dragStartPos : dragSize / 2)) /
                    (trackSize - dragSize);
            positionRatio = Math.max(Math.min(positionRatio, 1), 0);
            if (rtl) {
                positionRatio = 1 - positionRatio;
            }
            const position = swiper.minTranslate() + (swiper.maxTranslate() - swiper.minTranslate()) * positionRatio;
            swiper.updateProgress(position);
            swiper.setTranslate(position);
            swiper.updateActiveIndex();
            swiper.updateSlidesClasses();
        }
        function onDragStart(e) {
            const params = getParams();
            const { scrollbar, wrapperEl } = swiper;
            const { el, dragEl } = scrollbar;
            isTouched = true;
            dragStartPos =
                e.target === dragEl
                    ? getPointerPosition(e) -
                        e.target.getBoundingClientRect()[swiper.isHorizontal() ? 'left' : 'top']
                    : null;
            e.preventDefault();
            e.stopPropagation();
            wrapperEl.style.transitionDuration = '100ms';
            dragEl.style.transitionDuration = '100ms';
            setDragPosition(e);
            if (dragTimeout)
                clearTimeout(dragTimeout);
            el.style.transitionDuration = '0ms';
            if (params.hide) {
                el.style.opacity = '1';
            }
            if (swiper.params.cssMode) {
                swiper.wrapperEl.style.scrollSnapType = 'none';
            }
            emit('scrollbarDragStart', e);
        }
        function onDragMove(e) {
            const { scrollbar, wrapperEl } = swiper;
            const { el, dragEl } = scrollbar;
            if (!isTouched)
                return;
            if (e.cancelable)
                e.preventDefault();
            setDragPosition(e);
            wrapperEl.style.transitionDuration = '0ms';
            el.style.transitionDuration = '0ms';
            dragEl.style.transitionDuration = '0ms';
            emit('scrollbarDragMove', e);
        }
        function onDragEnd(e) {
            const params = getParams();
            const { scrollbar, wrapperEl } = swiper;
            const { el } = scrollbar;
            if (!isTouched)
                return;
            isTouched = false;
            if (swiper.params.cssMode) {
                swiper.wrapperEl.style.scrollSnapType = '';
                wrapperEl.style.transitionDuration = '';
            }
            if (params.hide) {
                if (dragTimeout)
                    clearTimeout(dragTimeout);
                dragTimeout = nextTick(() => {
                    el.style.opacity = '0';
                    el.style.transitionDuration = '400ms';
                }, 1000);
            }
            emit('scrollbarDragEnd', e);
            if (params.snapOnRelease) {
                swiper.slideToClosest();
            }
        }
        function events(method) {
            const { scrollbar, params } = swiper;
            const el = scrollbar.el;
            if (!el)
                return;
            const activeListener = params.passiveListeners ? { passive: false, capture: false } : false;
            const passiveListener = params.passiveListeners ? { passive: true, capture: false } : false;
            const eventMethod = method === 'on' ? 'addEventListener' : 'removeEventListener';
            el[eventMethod]('pointerdown', onDragStart, activeListener);
            document[eventMethod]('pointermove', onDragMove, activeListener);
            document[eventMethod]('pointerup', onDragEnd, passiveListener);
        }
        function enableDraggable() {
            if (!getParams().el || !swiper.scrollbar.el)
                return;
            events('on');
        }
        function disableDraggable() {
            if (!getParams().el || !swiper.scrollbar.el)
                return;
            events('off');
        }
        function init() {
            const { scrollbar, el: swiperEl } = swiper;
            swiper.params.scrollbar = createElementIfNotDefined(swiper, swiper.originalParams.scrollbar, swiper.params.scrollbar, { el: 'swiper-scrollbar' });
            const params = getParams();
            if (!params.el)
                return;
            let el;
            if (typeof params.el === 'string' && swiper.isElement) {
                el = swiper.el.querySelector(params.el);
            }
            if (!el && typeof params.el === 'string') {
                el = document.querySelectorAll(params.el);
                if (!el.length)
                    return;
            }
            else if (!el) {
                el = params.el;
            }
            if (swiper.params.uniqueNavElements &&
                typeof params.el === 'string' &&
                el.length > 1 &&
                swiperEl.querySelectorAll(params.el).length === 1) {
                el = swiperEl.querySelector(params.el);
            }
            if (el.length > 0) {
                el = el[0];
            }
            const elTyped = el;
            elTyped.classList.add(swiper.isHorizontal() ? params.horizontalClass : params.verticalClass);
            let dragEl = null;
            if (elTyped) {
                dragEl = elTyped.querySelector(classesToSelector(params.dragClass));
                if (!dragEl) {
                    dragEl = createElement('div', params.dragClass);
                    elTyped.append(dragEl);
                }
            }
            Object.assign(scrollbar, {
                el: elTyped,
                dragEl,
            });
            if (params.draggable) {
                enableDraggable();
            }
            if (elTyped) {
                elTyped.classList[swiper.enabled ? 'remove' : 'add'](...classesToTokens(params.lockClass));
            }
        }
        function destroy() {
            const params = getParams();
            const el = swiper.scrollbar.el;
            if (el) {
                el.classList.remove(...classesToTokens(swiper.isHorizontal() ? params.horizontalClass : params.verticalClass));
            }
            disableDraggable();
        }
        on('changeDirection', () => {
            if (!swiper.scrollbar || !swiper.scrollbar.el)
                return;
            const params = getParams();
            const els = makeElementsArray(swiper.scrollbar.el);
            els.forEach((subEl) => {
                subEl.classList.remove(params.horizontalClass, params.verticalClass);
                subEl.classList.add(swiper.isHorizontal() ? params.horizontalClass : params.verticalClass);
            });
        });
        on('init', () => {
            if (getParams().enabled === false) {
                disable();
            }
            else {
                init();
                updateSize();
                setTranslate();
            }
        });
        on('update resize observerUpdate lock unlock changeDirection', () => {
            updateSize();
        });
        on('setTranslate', () => {
            setTranslate();
        });
        on('setTransition', (_s, duration) => {
            setTransition(duration);
        });
        on('enable disable', () => {
            const { el } = swiper.scrollbar;
            if (el) {
                el.classList[swiper.enabled ? 'remove' : 'add'](...classesToTokens(getParams().lockClass));
            }
        });
        on('destroy', () => {
            destroy();
        });
        const enable = () => {
            const params = getParams();
            swiper.el.classList.remove(...classesToTokens(params.scrollbarDisabledClass));
            if (swiper.scrollbar.el) {
                swiper.scrollbar.el.classList.remove(...classesToTokens(params.scrollbarDisabledClass));
            }
            init();
            updateSize();
            setTranslate();
        };
        const disable = () => {
            const params = getParams();
            swiper.el.classList.add(...classesToTokens(params.scrollbarDisabledClass));
            if (swiper.scrollbar.el) {
                swiper.scrollbar.el.classList.add(...classesToTokens(params.scrollbarDisabledClass));
            }
            destroy();
        };
        Object.assign(swiper.scrollbar, {
            enable,
            disable,
            updateSize,
            setTranslate,
            init,
            destroy,
        });
    };

    const Parallax = ({ swiper, extendParams, on }) => {
        extendParams({
            parallax: {
                enabled: false,
            },
        });
        function getParams() {
            return swiper.params.parallax;
        }
        const elementsSelector = '[data-swiper-parallax], [data-swiper-parallax-x], [data-swiper-parallax-y], [data-swiper-parallax-opacity], [data-swiper-parallax-scale]';
        const setTransform = (el, progress) => {
            const { rtl } = swiper;
            const rtlFactor = rtl ? -1 : 1;
            const p = el.getAttribute('data-swiper-parallax') || '0';
            let x = el.getAttribute('data-swiper-parallax-x');
            let y = el.getAttribute('data-swiper-parallax-y');
            const scale = el.getAttribute('data-swiper-parallax-scale');
            const opacity = el.getAttribute('data-swiper-parallax-opacity');
            const rotate = el.getAttribute('data-swiper-parallax-rotate');
            if (x || y) {
                x = x || '0';
                y = y || '0';
            }
            else if (swiper.isHorizontal()) {
                x = p;
                y = '0';
            }
            else {
                y = p;
                x = '0';
            }
            if (x.indexOf('%') >= 0) {
                x = `${parseInt(x, 10) * progress * rtlFactor}%`;
            }
            else {
                x = `${Number(x) * progress * rtlFactor}px`;
            }
            if (y.indexOf('%') >= 0) {
                y = `${parseInt(y, 10) * progress}%`;
            }
            else {
                y = `${Number(y) * progress}px`;
            }
            if (typeof opacity !== 'undefined' && opacity !== null) {
                const opacityNum = Number(opacity);
                const currentOpacity = opacityNum - (opacityNum - 1) * (1 - Math.abs(progress));
                el.style.opacity = String(currentOpacity);
            }
            let transform = `translate3d(${x}, ${y}, 0px)`;
            if (typeof scale !== 'undefined' && scale !== null) {
                const scaleNum = Number(scale);
                const currentScale = scaleNum - (scaleNum - 1) * (1 - Math.abs(progress));
                transform += ` scale(${currentScale})`;
            }
            if (rotate && typeof rotate !== 'undefined' && rotate !== null) {
                const currentRotate = Number(rotate) * progress * -1;
                transform += ` rotate(${currentRotate}deg)`;
            }
            el.style.transform = transform;
        };
        const setTranslate = () => {
            const { el, slides, progress, snapGrid } = swiper;
            const elements = elementChildren(el, elementsSelector);
            if (swiper.isElement) {
                elements.push(...elementChildren(swiper.hostEl, elementsSelector));
            }
            elements.forEach((subEl) => {
                setTransform(subEl, progress);
            });
            slides.forEach((slideEl, slideIndex) => {
                let slideProgress = slideEl.progress ?? 0;
                const slidesPerGroup = swiper.params.slidesPerGroup ?? 1;
                if (slidesPerGroup > 1 && swiper.params.slidesPerView !== 'auto') {
                    slideProgress += Math.ceil(slideIndex / 2) - progress * (snapGrid.length - 1);
                }
                slideProgress = Math.min(Math.max(slideProgress, -1), 1);
                slideEl
                    .querySelectorAll(`${elementsSelector}, [data-swiper-parallax-rotate]`)
                    .forEach((subEl) => {
                    setTransform(subEl, slideProgress);
                });
            });
        };
        const setTransition = (duration = swiper.params.speed ?? 300) => {
            const { el, hostEl } = swiper;
            const elements = [...el.querySelectorAll(elementsSelector)];
            if (swiper.isElement) {
                elements.push(...hostEl.querySelectorAll(elementsSelector));
            }
            elements.forEach((parallaxEl) => {
                const attr = parallaxEl.getAttribute('data-swiper-parallax-duration');
                let parallaxDuration = (attr ? parseInt(attr, 10) : 0) || duration;
                if (duration === 0)
                    parallaxDuration = 0;
                parallaxEl.style.transitionDuration = `${parallaxDuration}ms`;
            });
        };
        on('beforeInit', () => {
            if (!getParams().enabled)
                return;
            swiper.params.watchSlidesProgress = true;
            swiper.originalParams.watchSlidesProgress = true;
        });
        on('init', () => {
            if (!getParams().enabled)
                return;
            setTranslate();
        });
        on('setTranslate', () => {
            if (!getParams().enabled)
                return;
            setTranslate();
        });
        on('setTransition', (_swiper, duration) => {
            if (!getParams().enabled)
                return;
            setTransition(duration);
        });
    };

    const Zoom = ({ swiper, extendParams, on, emit }) => {
        extendParams({
            zoom: {
                enabled: false,
                limitToOriginalSize: false,
                maxRatio: 3,
                minRatio: 1,
                panOnMouseMove: false,
                toggle: true,
                containerClass: 'swiper-zoom-container',
                zoomedSlideClass: 'swiper-slide-zoomed',
            },
        });
        swiper.zoom = {
            enabled: false,
        };
        function getParams() {
            return swiper.params.zoom;
        }
        let currentScale = 1;
        let isScaling = false;
        let isPanningWithMouse = false;
        let mousePanStart = { x: 0, y: 0 };
        const mousePanSensitivity = -3; // Negative to invert pan direction
        let fakeGestureTouched = false;
        let fakeGestureMoved = false;
        const evCache = [];
        const gesture = {
            originX: 0,
            originY: 0,
            slideEl: undefined,
            slideWidth: undefined,
            slideHeight: undefined,
            imageEl: undefined,
            imageWrapEl: undefined,
            maxRatio: 3,
        };
        const image = {
            isTouched: undefined,
            isMoved: undefined,
            currentX: undefined,
            currentY: undefined,
            minX: undefined,
            minY: undefined,
            maxX: undefined,
            maxY: undefined,
            width: undefined,
            height: undefined,
            startX: undefined,
            startY: undefined,
            touchesStart: {},
            touchesCurrent: {},
        };
        const velocity = {
            x: undefined,
            y: undefined,
            prevPositionX: undefined,
            prevPositionY: undefined,
            prevTime: undefined,
        };
        let scale = 1;
        Object.defineProperty(swiper.zoom, 'scale', {
            get() {
                return scale;
            },
            set(value) {
                if (scale !== value) {
                    const imageEl = gesture.imageEl;
                    const slideEl = gesture.slideEl;
                    emit('zoomChange', value, imageEl, slideEl);
                }
                scale = value;
            },
        });
        function getDistanceBetweenTouches() {
            if (evCache.length < 2)
                return 1;
            const x1 = evCache[0].pageX;
            const y1 = evCache[0].pageY;
            const x2 = evCache[1].pageX;
            const y2 = evCache[1].pageY;
            const distance = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
            return distance;
        }
        function getMaxRatio() {
            const params = getParams();
            const attr = gesture.imageWrapEl?.getAttribute('data-swiper-zoom');
            const maxRatio = attr != null ? Number(attr) : params.maxRatio;
            const imageEl = gesture.imageEl;
            if (params.limitToOriginalSize && imageEl && imageEl.naturalWidth) {
                const imageMaxRatio = imageEl.naturalWidth / imageEl.offsetWidth;
                return Math.min(imageMaxRatio, maxRatio);
            }
            return maxRatio;
        }
        function getScaleOrigin() {
            if (evCache.length < 2 || !gesture.imageEl)
                return [null, null];
            const box = gesture.imageEl.getBoundingClientRect();
            return [
                (evCache[0].pageX + (evCache[1].pageX - evCache[0].pageX) / 2 - box.x - window.scrollX) /
                    currentScale,
                (evCache[0].pageY + (evCache[1].pageY - evCache[0].pageY) / 2 - box.y - window.scrollY) /
                    currentScale,
            ];
        }
        function getSlideSelector() {
            return swiper.isElement ? `swiper-slide` : `.${swiper.params.slideClass}`;
        }
        function eventWithinSlide(e) {
            const slideSelector = getSlideSelector();
            const target = e.target;
            if (!target)
                return false;
            if (target.matches(slideSelector))
                return true;
            if (swiper.slides.filter((slideEl) => slideEl.contains(target)).length > 0)
                return true;
            return false;
        }
        function eventWithinZoomContainer(e) {
            const selector = `.${getParams().containerClass}`;
            const target = e.target;
            if (!target)
                return false;
            if (target.matches(selector))
                return true;
            if ([...swiper.hostEl.querySelectorAll(selector)].filter((containerEl) => containerEl.contains(target)).length > 0)
                return true;
            return false;
        }
        // Events
        function onGestureStart(e) {
            if (e.pointerType === 'mouse') {
                evCache.splice(0, evCache.length);
            }
            if (!eventWithinSlide(e))
                return;
            const params = getParams();
            fakeGestureTouched = false;
            fakeGestureMoved = false;
            evCache.push(e);
            if (evCache.length < 2) {
                return;
            }
            fakeGestureTouched = true;
            gesture.scaleStart = getDistanceBetweenTouches();
            if (!gesture.slideEl) {
                const target = e.target;
                gesture.slideEl =
                    target?.closest(`.${swiper.params.slideClass}, swiper-slide`) ??
                        undefined;
                if (!gesture.slideEl)
                    gesture.slideEl = swiper.slides[swiper.activeIndex];
                let imageEl = gesture.slideEl?.querySelector(`.${params.containerClass}`) ?? null;
                if (imageEl) {
                    imageEl =
                        imageEl.querySelectorAll('picture, img, svg, canvas, .swiper-zoom-target')[0] ?? null;
                }
                gesture.imageEl = imageEl ?? undefined;
                if (imageEl) {
                    gesture.imageWrapEl =
                        elementParents(imageEl, `.${params.containerClass}`)[0] ??
                            undefined;
                }
                else {
                    gesture.imageWrapEl = undefined;
                }
                if (!gesture.imageWrapEl) {
                    gesture.imageEl = undefined;
                    return;
                }
                gesture.maxRatio = getMaxRatio();
            }
            if (gesture.imageEl) {
                const [originX, originY] = getScaleOrigin();
                gesture.originX = originX ?? 0;
                gesture.originY = originY ?? 0;
                gesture.imageEl.style.transitionDuration = '0ms';
            }
            isScaling = true;
        }
        function onGestureChange(e) {
            if (!eventWithinSlide(e))
                return;
            const params = getParams();
            const zoom = swiper.zoom;
            const pointerIndex = evCache.findIndex((cachedEv) => cachedEv.pointerId === e.pointerId);
            if (pointerIndex >= 0)
                evCache[pointerIndex] = e;
            if (evCache.length < 2) {
                return;
            }
            fakeGestureMoved = true;
            gesture.scaleMove = getDistanceBetweenTouches();
            if (!gesture.imageEl) {
                return;
            }
            zoom.scale = (gesture.scaleMove / (gesture.scaleStart ?? 1)) * currentScale;
            if (zoom.scale > gesture.maxRatio) {
                zoom.scale = gesture.maxRatio - 1 + (zoom.scale - gesture.maxRatio + 1) ** 0.5;
            }
            if (zoom.scale < params.minRatio) {
                zoom.scale = params.minRatio + 1 - (params.minRatio - zoom.scale + 1) ** 0.5;
            }
            gesture.imageEl.style.transform = `translate3d(0,0,0) scale(${zoom.scale})`;
        }
        function onGestureEnd(e) {
            if (!eventWithinSlide(e))
                return;
            if (e.pointerType === 'mouse' && e.type === 'pointerout')
                return;
            const params = getParams();
            const zoom = swiper.zoom;
            const pointerIndex = evCache.findIndex((cachedEv) => cachedEv.pointerId === e.pointerId);
            if (pointerIndex >= 0)
                evCache.splice(pointerIndex, 1);
            if (!fakeGestureTouched || !fakeGestureMoved) {
                return;
            }
            fakeGestureTouched = false;
            fakeGestureMoved = false;
            if (!gesture.imageEl)
                return;
            zoom.scale = Math.max(Math.min(zoom.scale, gesture.maxRatio), params.minRatio);
            gesture.imageEl.style.transitionDuration = `${swiper.params.speed}ms`;
            gesture.imageEl.style.transform = `translate3d(0,0,0) scale(${zoom.scale})`;
            currentScale = zoom.scale;
            isScaling = false;
            if (zoom.scale > 1 && gesture.slideEl) {
                gesture.slideEl.classList.add(`${params.zoomedSlideClass}`);
            }
            else if (zoom.scale <= 1 && gesture.slideEl) {
                gesture.slideEl.classList.remove(`${params.zoomedSlideClass}`);
            }
            if (zoom.scale === 1) {
                gesture.originX = 0;
                gesture.originY = 0;
                gesture.slideEl = undefined;
            }
        }
        let allowTouchMoveTimeout;
        function allowTouchMove() {
            swiper.touchEventsData.preventTouchMoveFromPointerMove = false;
        }
        function preventTouchMove() {
            if (allowTouchMoveTimeout !== undefined)
                clearTimeout(allowTouchMoveTimeout);
            swiper.touchEventsData.preventTouchMoveFromPointerMove = true;
            allowTouchMoveTimeout = setTimeout(() => {
                if (swiper.destroyed)
                    return;
                allowTouchMove();
            });
        }
        function onTouchStart(e) {
            const device = swiper.device;
            if (image.isTouched)
                return;
            // Record the position before the imageEl guard, it is unset until the first pinch or zoom
            const event = evCache.length > 0 ? evCache[0] : e;
            image.touchesStart.x = event.pageX;
            image.touchesStart.y = event.pageY;
            if (!gesture.imageEl)
                return;
            if (device.android && e.cancelable)
                e.preventDefault();
            image.isTouched = true;
        }
        function onTouchMove(e) {
            const isMouseEvent = e.pointerType === 'mouse';
            const isMousePan = isMouseEvent && getParams().panOnMouseMove;
            if (!eventWithinSlide(e) || !eventWithinZoomContainer(e)) {
                return;
            }
            const zoom = swiper.zoom;
            if (!gesture.imageEl) {
                return;
            }
            if (!image.isTouched || !gesture.slideEl) {
                if (isMousePan)
                    onMouseMove(e);
                return;
            }
            if (isMousePan) {
                onMouseMove(e);
                return;
            }
            if (!image.isMoved) {
                image.width = gesture.imageEl.offsetWidth || gesture.imageEl.clientWidth;
                image.height = gesture.imageEl.offsetHeight || gesture.imageEl.clientHeight;
                image.startX = getTranslate(gesture.imageWrapEl, 'x') || 0;
                image.startY = getTranslate(gesture.imageWrapEl, 'y') || 0;
                gesture.slideWidth = gesture.slideEl.offsetWidth;
                gesture.slideHeight = gesture.slideEl.offsetHeight;
                gesture.imageWrapEl.style.transitionDuration = '0ms';
            }
            // Define if we need image drag
            const scaledWidth = image.width * zoom.scale;
            const scaledHeight = image.height * zoom.scale;
            image.minX = Math.min(gesture.slideWidth / 2 - scaledWidth / 2, 0);
            image.maxX = -image.minX;
            image.minY = Math.min(gesture.slideHeight / 2 - scaledHeight / 2, 0);
            image.maxY = -image.minY;
            image.touchesCurrent.x = evCache.length > 0 ? evCache[0].pageX : e.pageX;
            image.touchesCurrent.y = evCache.length > 0 ? evCache[0].pageY : e.pageY;
            const touchesDiff = Math.max(Math.abs(image.touchesCurrent.x - (image.touchesStart.x ?? 0)), Math.abs(image.touchesCurrent.y - (image.touchesStart.y ?? 0)));
            if (touchesDiff > 5) {
                swiper.allowClick = false;
            }
            const startX = image.startX ?? 0;
            const startY = image.startY ?? 0;
            if (!image.isMoved && !isScaling) {
                if (swiper.isHorizontal() &&
                    ((Math.floor(image.minX) === Math.floor(startX) &&
                        image.touchesCurrent.x < (image.touchesStart.x ?? 0)) ||
                        (Math.floor(image.maxX) === Math.floor(startX) &&
                            image.touchesCurrent.x > (image.touchesStart.x ?? 0)))) {
                    image.isTouched = false;
                    allowTouchMove();
                    return;
                }
                if (!swiper.isHorizontal() &&
                    ((Math.floor(image.minY) === Math.floor(startY) &&
                        image.touchesCurrent.y < (image.touchesStart.y ?? 0)) ||
                        (Math.floor(image.maxY) === Math.floor(startY) &&
                            image.touchesCurrent.y > (image.touchesStart.y ?? 0)))) {
                    image.isTouched = false;
                    allowTouchMove();
                    return;
                }
            }
            if (e.cancelable) {
                e.preventDefault();
            }
            e.stopPropagation();
            preventTouchMove();
            image.isMoved = true;
            const scaleRatio = (zoom.scale - currentScale) / (gesture.maxRatio - getParams().minRatio);
            const { originX, originY } = gesture;
            image.currentX =
                image.touchesCurrent.x -
                    (image.touchesStart.x ?? 0) +
                    startX +
                    scaleRatio * (image.width - originX * 2);
            image.currentY =
                image.touchesCurrent.y -
                    (image.touchesStart.y ?? 0) +
                    startY +
                    scaleRatio * (image.height - originY * 2);
            if (image.currentX < image.minX) {
                image.currentX = image.minX + 1 - (image.minX - image.currentX + 1) ** 0.8;
            }
            if (image.currentX > image.maxX) {
                image.currentX = image.maxX - 1 + (image.currentX - image.maxX + 1) ** 0.8;
            }
            if (image.currentY < image.minY) {
                image.currentY = image.minY + 1 - (image.minY - image.currentY + 1) ** 0.8;
            }
            if (image.currentY > image.maxY) {
                image.currentY = image.maxY - 1 + (image.currentY - image.maxY + 1) ** 0.8;
            }
            // Velocity
            if (!velocity.prevPositionX)
                velocity.prevPositionX = image.touchesCurrent.x;
            if (!velocity.prevPositionY)
                velocity.prevPositionY = image.touchesCurrent.y;
            if (!velocity.prevTime)
                velocity.prevTime = Date.now();
            velocity.x =
                (image.touchesCurrent.x - velocity.prevPositionX) / (Date.now() - velocity.prevTime) / 2;
            velocity.y =
                (image.touchesCurrent.y - velocity.prevPositionY) / (Date.now() - velocity.prevTime) / 2;
            if (Math.abs(image.touchesCurrent.x - velocity.prevPositionX) < 2)
                velocity.x = 0;
            if (Math.abs(image.touchesCurrent.y - velocity.prevPositionY) < 2)
                velocity.y = 0;
            velocity.prevPositionX = image.touchesCurrent.x;
            velocity.prevPositionY = image.touchesCurrent.y;
            velocity.prevTime = Date.now();
            gesture.imageWrapEl.style.transform = `translate3d(${image.currentX}px, ${image.currentY}px,0)`;
        }
        function onTouchEnd() {
            const zoom = swiper.zoom;
            evCache.length = 0;
            if (!gesture.imageEl)
                return;
            if (!image.isTouched || !image.isMoved) {
                image.isTouched = false;
                image.isMoved = false;
                return;
            }
            image.isTouched = false;
            image.isMoved = false;
            let momentumDurationX = 300;
            let momentumDurationY = 300;
            const velocityX = velocity.x ?? 0;
            const velocityY = velocity.y ?? 0;
            const momentumDistanceX = velocityX * momentumDurationX;
            const newPositionX = image.currentX + momentumDistanceX;
            const momentumDistanceY = velocityY * momentumDurationY;
            const newPositionY = image.currentY + momentumDistanceY;
            // Fix duration
            if (velocityX !== 0)
                momentumDurationX = Math.abs((newPositionX - image.currentX) / velocityX);
            if (velocityY !== 0)
                momentumDurationY = Math.abs((newPositionY - image.currentY) / velocityY);
            const momentumDuration = Math.max(momentumDurationX, momentumDurationY);
            image.currentX = newPositionX;
            image.currentY = newPositionY;
            // Define if we need image drag
            const scaledWidth = image.width * zoom.scale;
            const scaledHeight = image.height * zoom.scale;
            image.minX = Math.min(gesture.slideWidth / 2 - scaledWidth / 2, 0);
            image.maxX = -image.minX;
            image.minY = Math.min(gesture.slideHeight / 2 - scaledHeight / 2, 0);
            image.maxY = -image.minY;
            image.currentX = Math.max(Math.min(image.currentX, image.maxX), image.minX);
            image.currentY = Math.max(Math.min(image.currentY, image.maxY), image.minY);
            gesture.imageWrapEl.style.transitionDuration = `${momentumDuration}ms`;
            gesture.imageWrapEl.style.transform = `translate3d(${image.currentX}px, ${image.currentY}px,0)`;
        }
        function onTransitionEnd() {
            const zoom = swiper.zoom;
            if (gesture.slideEl && swiper.activeIndex !== swiper.slides.indexOf(gesture.slideEl)) {
                if (gesture.imageEl) {
                    gesture.imageEl.style.transform = 'translate3d(0,0,0) scale(1)';
                }
                if (gesture.imageWrapEl) {
                    gesture.imageWrapEl.style.transform = 'translate3d(0,0,0)';
                }
                gesture.slideEl.classList.remove(`${getParams().zoomedSlideClass}`);
                zoom.scale = 1;
                currentScale = 1;
                gesture.slideEl = undefined;
                gesture.imageEl = undefined;
                gesture.imageWrapEl = undefined;
                gesture.originX = 0;
                gesture.originY = 0;
            }
        }
        function onMouseMove(e) {
            // Only pan if zoomed in and mouse panning is enabled
            if (currentScale <= 1 || !gesture.imageWrapEl)
                return;
            if (!eventWithinSlide(e) || !eventWithinZoomContainer(e))
                return;
            const currentTransform = window.getComputedStyle(gesture.imageWrapEl).transform;
            const matrix = new window.DOMMatrix(currentTransform);
            if (!isPanningWithMouse) {
                isPanningWithMouse = true;
                mousePanStart.x = e.clientX;
                mousePanStart.y = e.clientY;
                image.startX = matrix.e;
                image.startY = matrix.f;
                image.width = gesture.imageEl.offsetWidth || gesture.imageEl.clientWidth;
                image.height = gesture.imageEl.offsetHeight || gesture.imageEl.clientHeight;
                gesture.slideWidth = gesture.slideEl.offsetWidth;
                gesture.slideHeight = gesture.slideEl.offsetHeight;
                return;
            }
            const deltaX = (e.clientX - mousePanStart.x) * mousePanSensitivity;
            const deltaY = (e.clientY - mousePanStart.y) * mousePanSensitivity;
            const scaledWidth = image.width * currentScale;
            const scaledHeight = image.height * currentScale;
            const slideWidth = gesture.slideWidth;
            const slideHeight = gesture.slideHeight;
            const minX = Math.min(slideWidth / 2 - scaledWidth / 2, 0);
            const maxX = -minX;
            const minY = Math.min(slideHeight / 2 - scaledHeight / 2, 0);
            const maxY = -minY;
            const newX = Math.max(Math.min(image.startX + deltaX, maxX), minX);
            const newY = Math.max(Math.min(image.startY + deltaY, maxY), minY);
            gesture.imageWrapEl.style.transitionDuration = '0ms';
            gesture.imageWrapEl.style.transform = `translate3d(${newX}px, ${newY}px, 0)`;
            mousePanStart.x = e.clientX;
            mousePanStart.y = e.clientY;
            image.startX = newX;
            image.startY = newY;
            image.currentX = newX;
            image.currentY = newY;
        }
        function zoomIn(e) {
            const zoom = swiper.zoom;
            const params = getParams();
            if (!gesture.slideEl) {
                if (e && typeof e !== 'number' && 'target' in e && e.target) {
                    gesture.slideEl =
                        e.target.closest(`.${swiper.params.slideClass}, swiper-slide`) ?? undefined;
                }
                if (!gesture.slideEl) {
                    const virtual = swiper.params.virtual;
                    if (virtual && virtual.enabled && swiper.virtual) {
                        gesture.slideEl =
                            elementChildren(swiper.slidesEl, `.${swiper.params.slideActiveClass}`)[0] ?? undefined;
                    }
                    else {
                        gesture.slideEl = swiper.slides[swiper.activeIndex];
                    }
                }
                let imageEl = gesture.slideEl?.querySelector(`.${params.containerClass}`) ?? null;
                if (imageEl) {
                    imageEl =
                        imageEl.querySelectorAll('picture, img, svg, canvas, .swiper-zoom-target')[0] ?? null;
                }
                gesture.imageEl = imageEl ?? undefined;
                if (imageEl) {
                    gesture.imageWrapEl =
                        elementParents(imageEl, `.${params.containerClass}`)[0] ??
                            undefined;
                }
                else {
                    gesture.imageWrapEl = undefined;
                }
            }
            if (!gesture.imageEl || !gesture.imageWrapEl || !gesture.slideEl)
                return;
            gesture.maxRatio = getMaxRatio();
            if (swiper.params.cssMode) {
                swiper.wrapperEl.style.overflow = 'hidden';
                swiper.wrapperEl.style.touchAction = 'none';
            }
            gesture.slideEl.classList.add(`${params.zoomedSlideClass}`);
            let touchX;
            let touchY;
            let offsetX;
            let offsetY;
            let diffX;
            let diffY;
            let translateX;
            let translateY;
            let imageWidth;
            let imageHeight;
            let scaledWidth;
            let scaledHeight;
            let translateMinX;
            let translateMinY;
            let translateMaxX;
            let translateMaxY;
            let slideWidth;
            let slideHeight;
            const eventIsPointer = e && typeof e !== 'number';
            if (typeof image.touchesStart.x === 'undefined' && eventIsPointer) {
                touchX = e.pageX;
                touchY = e.pageY;
            }
            else {
                touchX = image.touchesStart.x;
                touchY = image.touchesStart.y;
            }
            const prevScale = currentScale;
            const forceZoomRatio = typeof e === 'number' ? e : null;
            if (currentScale === 1 && forceZoomRatio) {
                touchX = undefined;
                touchY = undefined;
                image.touchesStart.x = undefined;
                image.touchesStart.y = undefined;
            }
            const maxRatio = getMaxRatio();
            zoom.scale = forceZoomRatio || maxRatio;
            currentScale = forceZoomRatio || maxRatio;
            if (e && !(currentScale === 1 && forceZoomRatio)) {
                slideWidth = gesture.slideEl.offsetWidth;
                slideHeight = gesture.slideEl.offsetHeight;
                offsetX = elementOffset(gesture.slideEl).left + window.scrollX;
                offsetY = elementOffset(gesture.slideEl).top + window.scrollY;
                diffX = offsetX + slideWidth / 2 - (touchX ?? 0);
                diffY = offsetY + slideHeight / 2 - (touchY ?? 0);
                imageWidth = gesture.imageEl.offsetWidth || gesture.imageEl.clientWidth;
                imageHeight = gesture.imageEl.offsetHeight || gesture.imageEl.clientHeight;
                scaledWidth = imageWidth * zoom.scale;
                scaledHeight = imageHeight * zoom.scale;
                translateMinX = Math.min(slideWidth / 2 - scaledWidth / 2, 0);
                translateMinY = Math.min(slideHeight / 2 - scaledHeight / 2, 0);
                translateMaxX = -translateMinX;
                translateMaxY = -translateMinY;
                if (prevScale > 0 &&
                    forceZoomRatio &&
                    typeof image.currentX === 'number' &&
                    typeof image.currentY === 'number') {
                    translateX = (image.currentX * zoom.scale) / prevScale;
                    translateY = (image.currentY * zoom.scale) / prevScale;
                }
                else {
                    translateX = diffX * zoom.scale;
                    translateY = diffY * zoom.scale;
                }
                if (translateX < translateMinX) {
                    translateX = translateMinX;
                }
                if (translateX > translateMaxX) {
                    translateX = translateMaxX;
                }
                if (translateY < translateMinY) {
                    translateY = translateMinY;
                }
                if (translateY > translateMaxY) {
                    translateY = translateMaxY;
                }
            }
            else {
                translateX = 0;
                translateY = 0;
            }
            if (forceZoomRatio && zoom.scale === 1) {
                gesture.originX = 0;
                gesture.originY = 0;
            }
            image.currentX = translateX;
            image.currentY = translateY;
            gesture.imageWrapEl.style.transitionDuration = '300ms';
            gesture.imageWrapEl.style.transform = `translate3d(${translateX}px, ${translateY}px,0)`;
            gesture.imageEl.style.transitionDuration = '300ms';
            gesture.imageEl.style.transform = `translate3d(0,0,0) scale(${zoom.scale})`;
        }
        function zoomOut() {
            const zoom = swiper.zoom;
            const params = getParams();
            if (!gesture.slideEl) {
                const virtual = swiper.params.virtual;
                if (virtual && virtual.enabled && swiper.virtual) {
                    gesture.slideEl =
                        elementChildren(swiper.slidesEl, `.${swiper.params.slideActiveClass}`)[0] ?? undefined;
                }
                else {
                    gesture.slideEl = swiper.slides[swiper.activeIndex];
                }
                let imageEl = gesture.slideEl?.querySelector(`.${params.containerClass}`) ?? null;
                if (imageEl) {
                    imageEl =
                        imageEl.querySelectorAll('picture, img, svg, canvas, .swiper-zoom-target')[0] ?? null;
                }
                gesture.imageEl = imageEl ?? undefined;
                if (imageEl) {
                    gesture.imageWrapEl =
                        elementParents(imageEl, `.${params.containerClass}`)[0] ??
                            undefined;
                }
                else {
                    gesture.imageWrapEl = undefined;
                }
            }
            if (!gesture.imageEl || !gesture.imageWrapEl || !gesture.slideEl)
                return;
            gesture.maxRatio = getMaxRatio();
            if (swiper.params.cssMode) {
                swiper.wrapperEl.style.overflow = '';
                swiper.wrapperEl.style.touchAction = '';
            }
            zoom.scale = 1;
            currentScale = 1;
            image.currentX = undefined;
            image.currentY = undefined;
            image.touchesStart.x = undefined;
            image.touchesStart.y = undefined;
            gesture.imageWrapEl.style.transitionDuration = '300ms';
            gesture.imageWrapEl.style.transform = 'translate3d(0,0,0)';
            gesture.imageEl.style.transitionDuration = '300ms';
            gesture.imageEl.style.transform = 'translate3d(0,0,0) scale(1)';
            gesture.slideEl.classList.remove(`${params.zoomedSlideClass}`);
            gesture.slideEl = undefined;
            gesture.originX = 0;
            gesture.originY = 0;
            if (params.panOnMouseMove) {
                mousePanStart = { x: 0, y: 0 };
                if (isPanningWithMouse) {
                    isPanningWithMouse = false;
                    image.startX = 0;
                    image.startY = 0;
                }
            }
        }
        // Toggle Zoom
        function zoomToggle(e) {
            const zoom = swiper.zoom;
            if (zoom.scale && zoom.scale !== 1) {
                // Zoom Out
                zoomOut();
            }
            else {
                // Zoom In
                zoomIn(e);
            }
        }
        function getListeners() {
            const passiveListener = swiper.params.passiveListeners
                ? { passive: true, capture: false }
                : false;
            const activeListenerWithCapture = swiper.params.passiveListeners
                ? { passive: false, capture: true }
                : true;
            return { passiveListener, activeListenerWithCapture };
        }
        // Attach/Detach Events
        function enable() {
            const zoom = swiper.zoom;
            if (zoom.enabled)
                return;
            zoom.enabled = true;
            const { passiveListener, activeListenerWithCapture } = getListeners();
            // Scale image
            swiper.wrapperEl.addEventListener('pointerdown', onGestureStart, passiveListener);
            swiper.wrapperEl.addEventListener('pointermove', onGestureChange, activeListenerWithCapture);
            ['pointerup', 'pointercancel', 'pointerout'].forEach((eventName) => {
                swiper.wrapperEl.addEventListener(eventName, onGestureEnd, passiveListener);
            });
            // Move image
            swiper.wrapperEl.addEventListener('pointermove', onTouchMove, activeListenerWithCapture);
        }
        function disable() {
            const zoom = swiper.zoom;
            if (!zoom.enabled)
                return;
            zoom.enabled = false;
            const { passiveListener, activeListenerWithCapture } = getListeners();
            // Scale image
            swiper.wrapperEl.removeEventListener('pointerdown', onGestureStart, passiveListener);
            swiper.wrapperEl.removeEventListener('pointermove', onGestureChange, activeListenerWithCapture);
            ['pointerup', 'pointercancel', 'pointerout'].forEach((eventName) => {
                swiper.wrapperEl.removeEventListener(eventName, onGestureEnd, passiveListener);
            });
            // Move image
            swiper.wrapperEl.removeEventListener('pointermove', onTouchMove, activeListenerWithCapture);
        }
        on('init', () => {
            if (getParams().enabled) {
                enable();
            }
        });
        on('destroy', () => {
            disable();
        });
        on('touchStart', (_s, e) => {
            if (!swiper.zoom.enabled)
                return;
            onTouchStart(e);
        });
        on('touchEnd', () => {
            if (!swiper.zoom.enabled)
                return;
            onTouchEnd();
        });
        on('doubleTap', (_s, e) => {
            if (!swiper.animating && getParams().enabled && swiper.zoom.enabled && getParams().toggle) {
                zoomToggle(e);
            }
        });
        on('transitionEnd', () => {
            if (swiper.zoom.enabled && getParams().enabled) {
                onTransitionEnd();
            }
        });
        on('slideChange', () => {
            if (swiper.zoom.enabled && getParams().enabled && swiper.params.cssMode) {
                onTransitionEnd();
            }
        });
        Object.assign(swiper.zoom, {
            enable,
            disable,
            in: zoomIn,
            out: zoomOut,
            toggle: zoomToggle,
        });
    };

    class LinearSpline {
        x;
        y;
        lastIndex;
        binarySearch;
        constructor(x, y) {
            let maxIndex;
            let minIndex;
            let guess;
            this.binarySearch = (array, val) => {
                minIndex = -1;
                maxIndex = array.length;
                while (maxIndex - minIndex > 1) {
                    guess = (maxIndex + minIndex) >> 1;
                    if (array[guess] <= val) {
                        minIndex = guess;
                    }
                    else {
                        maxIndex = guess;
                    }
                }
                return maxIndex;
            };
            this.x = x;
            this.y = y;
            this.lastIndex = x.length - 1;
        }
        interpolate(x2) {
            if (!x2)
                return 0;
            const i3 = this.binarySearch(this.x, x2);
            const i1 = i3 - 1;
            // Given an x value (x2), return the expected y2 value:
            // (x1,y1) is the known point before given value,
            // (x3,y3) is the known point after given value.
            // y2 := ((x2−x1) × (y3−y1)) ÷ (x3−x1) + y1
            return (((x2 - this.x[i1]) * (this.y[i3] - this.y[i1])) / (this.x[i3] - this.x[i1]) + this.y[i1]);
        }
    }
    const Controller = ({ swiper, extendParams, on }) => {
        extendParams({
            controller: {
                control: undefined,
                inverse: false,
                by: 'slide', // or 'container'
            },
        });
        swiper.controller = {
            control: undefined,
        };
        function getParams() {
            return swiper.params.controller;
        }
        function getInterpolateFunction(c) {
            swiper.controller.spline = swiper.params.loop
                ? new LinearSpline(swiper.slidesGrid, c.slidesGrid)
                : new LinearSpline(swiper.snapGrid, c.snapGrid);
        }
        function setTranslate(_t, byController) {
            const controlled = swiper.controller.control;
            let multiplier;
            let controlledTranslate;
            const SwiperCtor = swiper.constructor;
            function setControlledTranslate(c) {
                if (c.destroyed)
                    return;
                // this will create an Interpolate function based on the snapGrids
                // x is the Grid of the scrolled scroller and y will be the controlled scroller
                // it makes sense to create this only once and recall it for the interpolation
                // the function does a lot of value caching for performance
                const translate = swiper.rtlTranslate ? -swiper.translate : swiper.translate;
                const controllerParams = getParams();
                if (controllerParams.by === 'slide') {
                    getInterpolateFunction(c);
                    // i am not sure why the values have to be multiplicated this way, tried to invert the snapGrid
                    // but it did not work out
                    controlledTranslate = -swiper.controller.spline.interpolate(-translate);
                }
                else {
                    controlledTranslate = 0;
                }
                if (!controlledTranslate || controllerParams.by === 'container') {
                    multiplier =
                        (c.maxTranslate() - c.minTranslate()) / (swiper.maxTranslate() - swiper.minTranslate());
                    if (Number.isNaN(multiplier) || !Number.isFinite(multiplier)) {
                        multiplier = 1;
                    }
                    controlledTranslate = (translate - swiper.minTranslate()) * multiplier + c.minTranslate();
                }
                if (controllerParams.inverse) {
                    controlledTranslate = c.maxTranslate() - controlledTranslate;
                }
                c.updateProgress(controlledTranslate);
                c.setTranslate(controlledTranslate, swiper);
                c.updateActiveIndex();
                c.updateSlidesClasses();
            }
            if (Array.isArray(controlled)) {
                for (let i = 0; i < controlled.length; i += 1) {
                    const target = controlled[i];
                    if (target && target !== byController && target instanceof SwiperCtor) {
                        setControlledTranslate(target);
                    }
                }
            }
            else if (controlled instanceof SwiperCtor && byController !== controlled) {
                setControlledTranslate(controlled);
            }
        }
        function setTransition(duration, byController) {
            const SwiperCtor = swiper.constructor;
            const controlled = swiper.controller.control;
            function setControlledTransition(c) {
                if (c.destroyed)
                    return;
                c.setTransition(duration, swiper);
                if (duration !== 0) {
                    c.transitionStart();
                    if (c.params.autoHeight) {
                        nextTick(() => {
                            c.updateAutoHeight();
                        });
                    }
                    elementTransitionEnd(c.wrapperEl, () => {
                        if (!controlled)
                            return;
                        c.transitionEnd();
                    });
                }
            }
            if (Array.isArray(controlled)) {
                for (let i = 0; i < controlled.length; i += 1) {
                    const target = controlled[i];
                    if (target && target !== byController && target instanceof SwiperCtor) {
                        setControlledTransition(target);
                    }
                }
            }
            else if (controlled instanceof SwiperCtor && byController !== controlled) {
                setControlledTransition(controlled);
            }
        }
        function removeSpline() {
            if (!swiper.controller.control)
                return;
            if (swiper.controller.spline) {
                swiper.controller.spline = undefined;
                delete swiper.controller.spline;
            }
        }
        on('beforeInit', () => {
            const controllerParam = getParams().control;
            if (typeof window !== 'undefined' &&
                (typeof controllerParam === 'string' || isHTMLElement(controllerParam))) {
                const controlElements = typeof controllerParam === 'string'
                    ? [...document.querySelectorAll(controllerParam)]
                    : [controllerParam];
                controlElements.forEach((controlElement) => {
                    if (!swiper.controller.control)
                        swiper.controller.control = [];
                    const list = swiper.controller.control;
                    if (controlElement && controlElement.swiper) {
                        list.push(controlElement.swiper);
                    }
                    else if (controlElement) {
                        const eventName = `${swiper.params.eventsPrefix}init`;
                        const onControllerSwiper = (e) => {
                            const detail = e.detail;
                            if (detail && detail[0])
                                list.push(detail[0]);
                            swiper.update();
                            controlElement.removeEventListener(eventName, onControllerSwiper);
                        };
                        controlElement.addEventListener(eventName, onControllerSwiper);
                    }
                });
                return;
            }
            // After this point control is either Swiper or Swiper[] (or null/undefined),
            // never the string/HTMLElement forms that the public option accepts.
            swiper.controller.control = controllerParam;
        });
        on('update', () => {
            removeSpline();
        });
        on('resize', () => {
            removeSpline();
        });
        on('observerUpdate', () => {
            removeSpline();
        });
        // Event payloads come typed against the legacy public Swiper class
        // (src/types/swiper-class.d.ts) until Phase 5 deletes src/types/; cast the
        // forwarded byController back to the core Swiper so it lines up with the
        // controller-internal signatures.
        on('setTranslate', (_s, translate, byController) => {
            if (!swiper.controller.control)
                return;
            if (!Array.isArray(swiper.controller.control) && swiper.controller.control.destroyed)
                return;
            swiper.controller.setTranslate(translate, byController);
        });
        on('setTransition', (_s, duration, byController) => {
            if (!swiper.controller.control)
                return;
            if (!Array.isArray(swiper.controller.control) && swiper.controller.control.destroyed)
                return;
            swiper.controller.setTransition(duration, byController);
        });
        Object.assign(swiper.controller, {
            setTranslate,
            setTransition,
        });
    };

    const isVirtualEnabled$1 = (swiper) => !!swiper.virtual && !!swiper.params.virtual?.enabled;
    const A11y = ({ swiper, extendParams, on }) => {
        extendParams({
            a11y: {
                enabled: true,
                notificationClass: 'swiper-notification',
                prevSlideMessage: 'Previous slide',
                nextSlideMessage: 'Next slide',
                firstSlideMessage: 'This is the first slide',
                lastSlideMessage: 'This is the last slide',
                paginationBulletMessage: 'Go to slide {{index}}',
                slideLabelMessage: '{{index}} / {{slidesLength}}',
                containerMessage: null,
                containerRoleDescriptionMessage: null,
                containerRole: null,
                itemRoleDescriptionMessage: null,
                slideRole: 'group',
                id: null,
                scrollOnFocus: true,
                wrapperLiveRegion: true,
            },
        });
        swiper.a11y = {
            clicked: false,
        };
        let liveRegion = null;
        let preventFocusHandler = false;
        let focusTargetSlideEl;
        let visibilityChangedTimestamp = new Date().getTime();
        function getParams() {
            return swiper.params.a11y;
        }
        function notify(message) {
            const notification = liveRegion;
            if (!notification || !message)
                return;
            setInnerHTML(notification, message);
        }
        function getRandomNumber(size = 16) {
            const randomChar = () => Math.round(16 * Math.random()).toString(16);
            return 'x'.repeat(size).replace(/x/g, randomChar);
        }
        function makeElFocusable(el) {
            const els = makeElementsArray(el);
            els.forEach((subEl) => {
                subEl.setAttribute('tabIndex', '0');
            });
        }
        function makeElNotFocusable(el) {
            const els = makeElementsArray(el);
            els.forEach((subEl) => {
                subEl.setAttribute('tabIndex', '-1');
            });
        }
        function addElRole(el, role) {
            const els = makeElementsArray(el);
            els.forEach((subEl) => {
                subEl.setAttribute('role', role);
            });
        }
        function addElRoleDescription(el, description) {
            const els = makeElementsArray(el);
            els.forEach((subEl) => {
                subEl.setAttribute('aria-roledescription', description);
            });
        }
        function addElLabel(el, label) {
            const els = makeElementsArray(el);
            els.forEach((subEl) => {
                subEl.setAttribute('aria-label', label);
            });
        }
        function addElId(el, id) {
            const els = makeElementsArray(el);
            els.forEach((subEl) => {
                subEl.setAttribute('id', id);
            });
        }
        function addElLive(el, live) {
            const els = makeElementsArray(el);
            els.forEach((subEl) => {
                subEl.setAttribute('aria-live', live);
            });
        }
        function disableEl(el) {
            const els = makeElementsArray(el);
            els.forEach((subEl) => {
                subEl.setAttribute('aria-disabled', 'true');
            });
        }
        function enableEl(el) {
            const els = makeElementsArray(el);
            els.forEach((subEl) => {
                subEl.removeAttribute('aria-disabled');
            });
        }
        function onEnterOrSpaceKey(e) {
            if (e.keyCode !== 13 && e.keyCode !== 32)
                return;
            const params = getParams();
            const paginationParams = swiper.params.pagination;
            const targetEl = e.target;
            if (swiper.pagination &&
                swiper.pagination.el &&
                (targetEl === swiper.pagination.el || swiper.pagination.el.contains(targetEl))) {
                if (!targetEl.matches(classesToSelector(paginationParams?.bulletClass)))
                    return;
            }
            if (swiper.navigation && swiper.navigation.prevEl && swiper.navigation.nextEl) {
                const prevEls = makeElementsArray(swiper.navigation.prevEl);
                const nextEls = makeElementsArray(swiper.navigation.nextEl);
                if (nextEls.includes(targetEl)) {
                    if (!(swiper.isEnd && !swiper.params.loop)) {
                        swiper.slideNext();
                    }
                    if (swiper.isEnd) {
                        notify(params.lastSlideMessage);
                    }
                    else {
                        notify(params.nextSlideMessage);
                    }
                }
                if (prevEls.includes(targetEl)) {
                    if (!(swiper.isBeginning && !swiper.params.loop)) {
                        swiper.slidePrev();
                    }
                    if (swiper.isBeginning) {
                        notify(params.firstSlideMessage);
                    }
                    else {
                        notify(params.prevSlideMessage);
                    }
                }
            }
            if (swiper.pagination && targetEl.matches(classesToSelector(paginationParams?.bulletClass))) {
                targetEl.click();
            }
        }
        function updateNavigation() {
            if (swiper.params.loop || swiper.params.rewind || !swiper.navigation)
                return;
            const { nextEl, prevEl } = swiper.navigation;
            if (prevEl) {
                if (swiper.isBeginning) {
                    disableEl(prevEl);
                    makeElNotFocusable(prevEl);
                }
                else {
                    enableEl(prevEl);
                    makeElFocusable(prevEl);
                }
            }
            if (nextEl) {
                if (swiper.isEnd) {
                    disableEl(nextEl);
                    makeElNotFocusable(nextEl);
                }
                else {
                    enableEl(nextEl);
                    makeElFocusable(nextEl);
                }
            }
        }
        function hasPagination() {
            return !!(swiper.pagination && swiper.pagination.bullets && swiper.pagination.bullets.length);
        }
        function hasClickablePagination() {
            const paginationParams = swiper.params.pagination;
            return hasPagination() && !!paginationParams?.clickable;
        }
        function updatePagination() {
            const params = getParams();
            if (!hasPagination())
                return;
            const paginationParams = swiper.params.pagination;
            swiper.pagination.bullets.forEach((bulletEl) => {
                if (paginationParams.clickable) {
                    makeElFocusable(bulletEl);
                    if (!paginationParams.renderBullet) {
                        addElRole(bulletEl, 'button');
                        addElLabel(bulletEl, params.paginationBulletMessage.replace(/\{\{index\}\}/, String((elementIndex(bulletEl) ?? 0) + 1)));
                    }
                }
                if (bulletEl.matches(classesToSelector(paginationParams.bulletActiveClass))) {
                    bulletEl.setAttribute('aria-current', 'true');
                }
                else {
                    bulletEl.removeAttribute('aria-current');
                }
            });
        }
        const initNavEl = (el, _wrapperId, message) => {
            makeElFocusable(el);
            if (el.tagName !== 'BUTTON') {
                addElRole(el, 'button');
                el.addEventListener('keydown', onEnterOrSpaceKey);
            }
            addElLabel(el, message);
        };
        const handlePointerDown = (e) => {
            if (focusTargetSlideEl &&
                focusTargetSlideEl !== e.target &&
                !focusTargetSlideEl.contains(e.target)) {
                preventFocusHandler = true;
            }
            swiper.a11y.clicked = true;
        };
        const handlePointerUp = () => {
            preventFocusHandler = false;
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    if (!swiper.destroyed) {
                        swiper.a11y.clicked = false;
                    }
                });
            });
        };
        const onVisibilityChange = (_e) => {
            visibilityChangedTimestamp = new Date().getTime();
        };
        // Loop keyboard trap (#8181): on Tab out of the last/first real slide, make other slides `inert` for the keypress so focus leaves the wrapper
        let inertSlides = [];
        const releaseInertSlides = () => {
            inertSlides.forEach((slideEl) => slideEl.removeAttribute('inert'));
            inertSlides = [];
        };
        const handleTabKey = (e) => {
            if (e.key !== 'Tab' || !swiper.params.loop || swiper.destroyed)
                return;
            const target = e.target;
            const slideEl = target?.closest?.(`.${swiper.params.slideClass}, swiper-slide`);
            if (!slideEl || !swiper.slides.includes(slideEl))
                return;
            const realIndex = parseInt(slideEl.getAttribute('data-swiper-slide-index') || '', 10);
            if (Number.isNaN(realIndex))
                return;
            const slidesLength = isVirtualEnabled$1(swiper)
                ? swiper.virtual.slides.length
                : swiper.slides.length;
            const isEdge = e.shiftKey ? realIndex === 0 : realIndex === slidesLength - 1;
            if (!isEdge)
                return;
            releaseInertSlides();
            swiper.slides.forEach((el) => {
                if (el === slideEl || el.hasAttribute('inert'))
                    return;
                el.setAttribute('inert', '');
                inertSlides.push(el);
            });
            setTimeout(releaseInertSlides, 0);
        };
        const handleFocus = (e) => {
            const params = getParams();
            if (swiper.a11y.clicked || !params.scrollOnFocus)
                return;
            if (new Date().getTime() - visibilityChangedTimestamp < 100)
                return;
            const target = e.target;
            const slideEl = target.closest(`.${swiper.params.slideClass}, swiper-slide`);
            if (!slideEl || !swiper.slides.includes(slideEl))
                return;
            focusTargetSlideEl = slideEl;
            const isVirtual = isVirtualEnabled$1(swiper);
            const isActive = (isVirtual
                ? parseInt(slideEl.getAttribute('data-swiper-slide-index') || '0', 10)
                : swiper.slides.indexOf(slideEl)) === swiper.activeIndex;
            const isVisible = swiper.params.watchSlidesProgress &&
                swiper.visibleSlides &&
                swiper.visibleSlides.includes(slideEl);
            if (isActive || isVisible)
                return;
            const sourceCapabilities = e.sourceCapabilities;
            if (sourceCapabilities && sourceCapabilities.firesTouchEvents)
                return;
            if (swiper.isHorizontal()) {
                swiper.el.scrollLeft = 0;
            }
            else {
                swiper.el.scrollTop = 0;
            }
            requestAnimationFrame(() => {
                if (preventFocusHandler)
                    return;
                if (swiper.params.loop) {
                    swiper.slideToLoop(swiper.getSlideIndexWhenGrid(parseInt(slideEl.getAttribute('data-swiper-slide-index') || '0', 10)), 0);
                }
                else if (isVirtual) {
                    swiper.slideTo(swiper.getSlideIndexWhenGrid(parseInt(slideEl.getAttribute('data-swiper-slide-index') || '0', 10)), 0);
                }
                else {
                    swiper.slideTo(swiper.getSlideIndexWhenGrid(swiper.slides.indexOf(slideEl)), 0);
                }
                preventFocusHandler = false;
            });
        };
        const initSlides = () => {
            const params = getParams();
            if (params.itemRoleDescriptionMessage) {
                addElRoleDescription(swiper.slides, params.itemRoleDescriptionMessage);
            }
            if (params.slideRole) {
                addElRole(swiper.slides, params.slideRole);
            }
            const slidesLength = swiper.slides.length;
            const slideLabelMessage = params.slideLabelMessage;
            if (slideLabelMessage) {
                swiper.slides.forEach((slideEl, index) => {
                    const slideIndex = swiper.params.loop
                        ? parseInt(slideEl.getAttribute('data-swiper-slide-index') || '0', 10)
                        : index;
                    const ariaLabelMessage = slideLabelMessage
                        .replace(/\{\{index\}\}/, String(slideIndex + 1))
                        .replace(/\{\{slidesLength\}\}/, String(slidesLength));
                    addElLabel(slideEl, ariaLabelMessage);
                });
            }
        };
        const init = () => {
            const params = getParams();
            if (liveRegion)
                swiper.el.append(liveRegion);
            // Container
            const containerEl = swiper.el;
            if (params.containerRoleDescriptionMessage) {
                addElRoleDescription(containerEl, params.containerRoleDescriptionMessage);
            }
            if (params.containerMessage) {
                addElLabel(containerEl, params.containerMessage);
            }
            if (params.containerRole) {
                addElRole(containerEl, params.containerRole);
            }
            // Wrapper
            const wrapperEl = swiper.wrapperEl;
            const wrapperId = String(params.id || wrapperEl.getAttribute('id') || `swiper-wrapper-${getRandomNumber(16)}`);
            addElId(wrapperEl, wrapperId);
            if (params.wrapperLiveRegion) {
                const autoplayParams = swiper.params.autoplay;
                const live = swiper.params.autoplay && autoplayParams?.enabled ? 'off' : 'polite';
                addElLive(wrapperEl, live);
            }
            // Slide
            initSlides();
            // Navigation
            const nav = swiper.navigation
                ? swiper.navigation
                : { nextEl: undefined, prevEl: undefined };
            const nextEls = makeElementsArray(nav.nextEl);
            const prevEls = makeElementsArray(nav.prevEl);
            if (nextEls) {
                nextEls.forEach((el) => initNavEl(el, wrapperId, params.nextSlideMessage));
            }
            if (prevEls) {
                prevEls.forEach((el) => initNavEl(el, wrapperId, params.prevSlideMessage));
            }
            // Pagination
            if (hasClickablePagination()) {
                const paginationEl = makeElementsArray(swiper.pagination.el);
                paginationEl.forEach((el) => {
                    el.addEventListener('keydown', onEnterOrSpaceKey);
                });
            }
            // Tab focus
            document.addEventListener('visibilitychange', onVisibilityChange);
            swiper.el.addEventListener('focus', handleFocus, true);
            swiper.el.addEventListener('keydown', handleTabKey, true);
            swiper.el.addEventListener('pointerdown', handlePointerDown, true);
            swiper.el.addEventListener('pointerup', handlePointerUp, true);
        };
        function destroy() {
            if (liveRegion)
                liveRegion.remove();
            const nav = swiper.navigation
                ? swiper.navigation
                : { nextEl: undefined, prevEl: undefined };
            const nextEls = makeElementsArray(nav.nextEl);
            const prevEls = makeElementsArray(nav.prevEl);
            if (nextEls) {
                nextEls.forEach((el) => el.removeEventListener('keydown', onEnterOrSpaceKey));
            }
            if (prevEls) {
                prevEls.forEach((el) => el.removeEventListener('keydown', onEnterOrSpaceKey));
            }
            // Pagination
            if (hasClickablePagination()) {
                const paginationEl = makeElementsArray(swiper.pagination.el);
                paginationEl.forEach((el) => {
                    el.removeEventListener('keydown', onEnterOrSpaceKey);
                });
            }
            document.removeEventListener('visibilitychange', onVisibilityChange);
            // Tab focus
            if (swiper.el && typeof swiper.el !== 'string') {
                swiper.el.removeEventListener('focus', handleFocus, true);
                swiper.el.removeEventListener('keydown', handleTabKey, true);
                swiper.el.removeEventListener('pointerdown', handlePointerDown, true);
                swiper.el.removeEventListener('pointerup', handlePointerUp, true);
            }
            releaseInertSlides();
        }
        on('beforeInit', () => {
            liveRegion = createElement('span', getParams().notificationClass);
            liveRegion.setAttribute('aria-live', 'assertive');
            liveRegion.setAttribute('aria-atomic', 'true');
        });
        on('afterInit', () => {
            if (!getParams().enabled)
                return;
            init();
        });
        on('slidesLengthChange snapGridLengthChange slidesGridLengthChange', () => {
            if (!getParams().enabled)
                return;
            initSlides();
        });
        on('fromEdge toEdge afterInit lock unlock', () => {
            if (!getParams().enabled)
                return;
            updateNavigation();
        });
        on('paginationUpdate', () => {
            if (!getParams().enabled)
                return;
            updatePagination();
        });
        on('destroy', () => {
            if (!getParams().enabled)
                return;
            destroy();
        });
    };

    const History = ({ swiper, extendParams, on }) => {
        extendParams({
            history: {
                enabled: false,
                root: '',
                replaceState: false,
                key: 'slides',
                keepQuery: false,
            },
        });
        let initialized = false;
        let paths = { key: undefined, value: undefined };
        function getParams() {
            return swiper.params.history;
        }
        const slugify = (text) => {
            return text
                .toString()
                .replace(/\s+/g, '-')
                .replace(/[^\w-]+/g, '')
                .replace(/--+/g, '-')
                .replace(/^-+/, '')
                .replace(/-+$/, '');
        };
        const getPathValues = (urlOverride) => {
            let location;
            if (urlOverride) {
                location = new URL(urlOverride);
            }
            else {
                location = window.location;
            }
            const pathArray = location.pathname
                .slice(1)
                .split('/')
                .filter((part) => part !== '');
            const total = pathArray.length;
            const key = pathArray[total - 2];
            const value = pathArray[total - 1];
            return { key, value };
        };
        const setHistory = (key, index) => {
            const params = getParams();
            if (!initialized || !params.enabled)
                return;
            let location;
            if (swiper.params.url) {
                location = new URL(swiper.params.url);
            }
            else {
                location = window.location;
            }
            const isVirtualEnabled = !!swiper.params.virtual
                ?.enabled;
            const slide = swiper.virtual && isVirtualEnabled
                ? swiper.slidesEl.querySelector(`[data-swiper-slide-index="${index}"]`)
                : swiper.slides[index];
            if (!slide)
                return;
            let value = slugify(slide.getAttribute('data-history') || '');
            const root = params.root;
            if (root.length > 0) {
                const trimmedRoot = root[root.length - 1] === '/' ? root.slice(0, root.length - 1) : root;
                value = `${trimmedRoot}/${key ? `${key}/` : ''}${value}`;
            }
            else if (!location.pathname.includes(key || '')) {
                value = `${key ? `${key}/` : ''}${value}`;
            }
            if (params.keepQuery) {
                value += location.search;
            }
            const currentState = window.history.state;
            if (currentState && currentState.value === value) {
                return;
            }
            if (params.replaceState) {
                window.history.replaceState({ value }, '', value);
            }
            else {
                window.history.pushState({ value }, '', value);
            }
        };
        const scrollToSlide = (speed, value, runCallbacks) => {
            if (value) {
                for (let i = 0, length = swiper.slides.length; i < length; i += 1) {
                    const slide = swiper.slides[i];
                    const slideHistory = slugify(slide.getAttribute('data-history') || '');
                    if (slideHistory === value) {
                        const index = swiper.getSlideIndex(slide);
                        swiper.slideTo(index, speed, runCallbacks);
                    }
                }
            }
            else {
                swiper.slideTo(0, speed, runCallbacks);
            }
        };
        const setHistoryPopState = () => {
            paths = getPathValues(swiper.params.url);
            scrollToSlide(swiper.params.speed, paths.value, false);
        };
        const init = () => {
            const params = swiper.params.history;
            if (!params)
                return;
            if (!window.history || !window.history.pushState) {
                params.enabled = false;
                const hashParams = swiper.params.hashNavigation;
                if (hashParams)
                    hashParams.enabled = true;
                return;
            }
            initialized = true;
            paths = getPathValues(swiper.params.url);
            if (!paths.key && !paths.value) {
                if (!params.replaceState) {
                    window.addEventListener('popstate', setHistoryPopState);
                }
                return;
            }
            scrollToSlide(0, paths.value, swiper.params.runCallbacksOnInit);
            if (!params.replaceState) {
                window.addEventListener('popstate', setHistoryPopState);
            }
        };
        const destroy = () => {
            if (!getParams().replaceState) {
                window.removeEventListener('popstate', setHistoryPopState);
            }
        };
        on('init', () => {
            if (getParams().enabled) {
                init();
            }
        });
        on('destroy', () => {
            if (getParams().enabled) {
                destroy();
            }
        });
        on('transitionEnd _freeModeNoMomentumRelease', () => {
            if (initialized) {
                setHistory(getParams().key, swiper.activeIndex);
            }
        });
        on('slideChange', () => {
            if (initialized && swiper.params.cssMode) {
                setHistory(getParams().key, swiper.activeIndex);
            }
        });
    };

    const isVirtualEnabled = (swiper) => !!swiper.virtual && !!swiper.params.virtual?.enabled;
    const HashNavigation = ({ swiper, extendParams, emit, on }) => {
        let initialized = false;
        extendParams({
            hashNavigation: {
                enabled: false,
                replaceState: false,
                watchState: false,
                getSlideIndex(_s, hash) {
                    if (isVirtualEnabled(swiper)) {
                        const slideWithHash = swiper.slides.find((slideEl) => slideEl.getAttribute('data-hash') === hash);
                        if (!slideWithHash)
                            return 0;
                        const index = parseInt(slideWithHash.getAttribute('data-swiper-slide-index') || '0', 10);
                        return index;
                    }
                    const matched = elementChildren(swiper.slidesEl, `.${swiper.params.slideClass}[data-hash="${hash}"], swiper-slide[data-hash="${hash}"]`)[0];
                    return matched ? swiper.getSlideIndex(matched) : 0;
                },
            },
        });
        function getParams() {
            return swiper.params.hashNavigation;
        }
        const onHashChange = () => {
            emit('hashChange');
            const newHash = document.location.hash.replace('#', '');
            const activeSlideEl = isVirtualEnabled(swiper)
                ? swiper.slidesEl.querySelector(`[data-swiper-slide-index="${swiper.activeIndex}"]`)
                : swiper.slides[swiper.activeIndex];
            const activeSlideHash = activeSlideEl ? activeSlideEl.getAttribute('data-hash') : '';
            if (newHash !== activeSlideHash) {
                const newIndex = getParams().getSlideIndex(swiper, newHash);
                if (typeof newIndex === 'undefined' || Number.isNaN(newIndex))
                    return;
                swiper.slideTo(newIndex);
            }
        };
        const setHash = () => {
            const params = getParams();
            if (!initialized || !params.enabled)
                return;
            const activeSlideEl = isVirtualEnabled(swiper)
                ? swiper.slidesEl.querySelector(`[data-swiper-slide-index="${swiper.activeIndex}"]`)
                : swiper.slides[swiper.activeIndex];
            const activeSlideHash = activeSlideEl
                ? activeSlideEl.getAttribute('data-hash') || activeSlideEl.getAttribute('data-history')
                : '';
            if (params.replaceState && window.history && window.history.replaceState) {
                window.history.replaceState(null, '', `#${activeSlideHash}` || '');
                emit('hashSet');
            }
            else {
                document.location.hash = activeSlideHash || '';
                emit('hashSet');
            }
        };
        const init = () => {
            const params = getParams();
            const historyParams = swiper.params.history;
            if (!params.enabled || (historyParams && historyParams.enabled))
                return;
            initialized = true;
            const hash = document.location.hash.replace('#', '');
            if (hash) {
                const speed = 0;
                const index = params.getSlideIndex(swiper, hash);
                swiper.slideTo(index || 0, speed, swiper.params.runCallbacksOnInit, true);
            }
            if (params.watchState) {
                window.addEventListener('hashchange', onHashChange);
            }
        };
        const destroy = () => {
            if (getParams().watchState) {
                window.removeEventListener('hashchange', onHashChange);
            }
        };
        on('init', () => {
            if (getParams().enabled) {
                init();
            }
        });
        on('destroy', () => {
            if (getParams().enabled) {
                destroy();
            }
        });
        on('transitionEnd _freeModeNoMomentumRelease', () => {
            if (initialized) {
                setHash();
            }
        });
        on('slideChange', () => {
            if (initialized && swiper.params.cssMode) {
                setHash();
            }
        });
    };

    const Autoplay = ({ swiper, extendParams, on, emit, params }) => {
        swiper.autoplay = {
            running: false,
            paused: false,
            timeLeft: 0,
        };
        extendParams({
            autoplay: {
                enabled: false,
                delay: 3000,
                waitForTransition: true,
                disableOnInteraction: false,
                stopOnLastSlide: false,
                reverseDirection: false,
                pauseOnMouseEnter: false,
            },
        });
        function getParams() {
            return swiper.params.autoplay;
        }
        // params here is the user-supplied passedParams; extendParams hasn't yet
        // merged the defaults into swiper.params.autoplay at this point.
        const initialAutoplayDelay = typeof params.autoplay === 'object' &&
            params.autoplay &&
            typeof params.autoplay.delay === 'number'
            ? params.autoplay.delay
            : 3000;
        let timeout;
        let raf;
        let autoplayDelayTotal = initialAutoplayDelay;
        let autoplayDelayCurrent = initialAutoplayDelay;
        let autoplayTimeLeft = 0;
        let autoplayStartTime = new Date().getTime();
        let wasPaused = false;
        let isTouched = false;
        let pausedByTouch = false;
        let touchStartTimeout;
        let pausedByInteraction = false;
        let pausedByPointerEnter = false;
        function onTransitionEnd(e) {
            if (!swiper || swiper.destroyed || !swiper.wrapperEl)
                return;
            if (e.target !== swiper.wrapperEl)
                return;
            swiper.wrapperEl.removeEventListener('transitionend', onTransitionEnd);
            const detail = e.detail;
            if (pausedByPointerEnter || (detail && detail.bySwiperTouchMove)) {
                return;
            }
            resume();
        }
        const calcTimeLeft = () => {
            if (swiper.destroyed || !swiper.autoplay.running)
                return;
            if (swiper.autoplay.paused) {
                wasPaused = true;
            }
            else if (wasPaused) {
                autoplayDelayCurrent = autoplayTimeLeft;
                wasPaused = false;
            }
            const timeLeft = swiper.autoplay.paused
                ? autoplayTimeLeft
                : autoplayStartTime + autoplayDelayCurrent - new Date().getTime();
            swiper.autoplay.timeLeft = timeLeft;
            emit('autoplayTimeLeft', timeLeft, timeLeft / autoplayDelayTotal);
            raf = requestAnimationFrame(() => {
                calcTimeLeft();
            });
        };
        const getSlideDelay = () => {
            let activeSlideEl;
            const virtualEnabled = !!swiper.params.virtual?.enabled;
            if (swiper.virtual && virtualEnabled) {
                activeSlideEl = swiper.slides.find((slideEl) => slideEl.classList.contains('swiper-slide-active'));
            }
            else {
                activeSlideEl = swiper.slides[swiper.activeIndex];
            }
            if (!activeSlideEl)
                return undefined;
            const attr = activeSlideEl.getAttribute('data-swiper-autoplay');
            if (attr == null)
                return undefined;
            return parseInt(attr, 10);
        };
        const getTotalDelay = () => {
            let totalDelay = getParams().delay;
            const currentSlideDelay = getSlideDelay();
            if (typeof currentSlideDelay === 'number' &&
                !Number.isNaN(currentSlideDelay) &&
                currentSlideDelay > 0) {
                totalDelay = currentSlideDelay;
            }
            return totalDelay;
        };
        const run = (delayForce) => {
            if (swiper.destroyed || !swiper.autoplay.running)
                return 0;
            if (raf !== undefined)
                cancelAnimationFrame(raf);
            calcTimeLeft();
            let delay = delayForce;
            if (typeof delay === 'undefined') {
                delay = getTotalDelay();
                autoplayDelayTotal = delay;
                autoplayDelayCurrent = delay;
            }
            autoplayTimeLeft = delay;
            const speed = swiper.params.speed;
            const proceed = () => {
                if (!swiper || swiper.destroyed)
                    return;
                const autoplayParams = getParams();
                if (autoplayParams.reverseDirection) {
                    if (!swiper.isBeginning || swiper.params.loop || swiper.params.rewind) {
                        swiper.slidePrev(speed, true, true);
                        emit('autoplay');
                    }
                    else if (!autoplayParams.stopOnLastSlide) {
                        swiper.slideTo(swiper.slides.length - 1, speed, true, true);
                        emit('autoplay');
                    }
                }
                else {
                    if (!swiper.isEnd || swiper.params.loop || swiper.params.rewind) {
                        swiper.slideNext(speed, true, true);
                        emit('autoplay');
                    }
                    else if (!autoplayParams.stopOnLastSlide) {
                        swiper.slideTo(0, speed, true, true);
                        emit('autoplay');
                    }
                }
                if (swiper.params.cssMode) {
                    autoplayStartTime = new Date().getTime();
                    requestAnimationFrame(() => {
                        run();
                    });
                }
            };
            if (delay > 0) {
                if (timeout !== undefined)
                    clearTimeout(timeout);
                timeout = setTimeout(() => {
                    proceed();
                }, delay);
            }
            else {
                requestAnimationFrame(() => {
                    proceed();
                });
            }
            return delay;
        };
        const start = () => {
            if (swiper.destroyed)
                return false;
            autoplayStartTime = new Date().getTime();
            swiper.autoplay.running = true;
            run();
            emit('autoplayStart');
            return true;
        };
        const stop = () => {
            if (swiper.destroyed)
                return false;
            swiper.autoplay.running = false;
            if (timeout !== undefined)
                clearTimeout(timeout);
            if (raf !== undefined)
                cancelAnimationFrame(raf);
            emit('autoplayStop');
            return true;
        };
        const pause = (internal, reset) => {
            if (swiper.destroyed || !swiper.autoplay.running)
                return;
            if (timeout !== undefined)
                clearTimeout(timeout);
            if (!internal) {
                pausedByInteraction = true;
            }
            const proceed = () => {
                emit('autoplayPause');
                if (getParams().waitForTransition) {
                    swiper.wrapperEl.addEventListener('transitionend', onTransitionEnd);
                }
                else {
                    resume();
                }
            };
            swiper.autoplay.paused = true;
            if (reset) {
                proceed();
                return;
            }
            const delay = autoplayTimeLeft || getParams().delay;
            autoplayTimeLeft = delay - (new Date().getTime() - autoplayStartTime);
            if (swiper.isEnd && autoplayTimeLeft < 0 && !swiper.params.loop)
                return;
            if (autoplayTimeLeft < 0)
                autoplayTimeLeft = 0;
            proceed();
        };
        const resume = () => {
            if ((swiper.isEnd && autoplayTimeLeft < 0 && !swiper.params.loop) ||
                swiper.destroyed ||
                !swiper.autoplay.running)
                return;
            autoplayStartTime = new Date().getTime();
            if (pausedByInteraction) {
                pausedByInteraction = false;
                run(autoplayTimeLeft);
            }
            else {
                run();
            }
            swiper.autoplay.paused = false;
            emit('autoplayResume');
        };
        const onVisibilityChange = () => {
            if (swiper.destroyed || !swiper.autoplay.running)
                return;
            if (document.visibilityState === 'hidden') {
                pausedByInteraction = true;
                pause(true);
            }
            if (document.visibilityState === 'visible') {
                resume();
            }
        };
        const onPointerEnter = (e) => {
            if (e.pointerType !== 'mouse')
                return;
            pausedByInteraction = true;
            pausedByPointerEnter = true;
            if (swiper.animating || swiper.autoplay.paused)
                return;
            pause(true);
        };
        const onPointerLeave = (e) => {
            if (e.pointerType !== 'mouse')
                return;
            pausedByPointerEnter = false;
            if (swiper.autoplay.paused) {
                resume();
            }
        };
        const attachMouseEvents = () => {
            if (getParams().pauseOnMouseEnter) {
                swiper.el.addEventListener('pointerenter', onPointerEnter);
                swiper.el.addEventListener('pointerleave', onPointerLeave);
            }
        };
        const detachMouseEvents = () => {
            if (swiper.el && typeof swiper.el !== 'string') {
                swiper.el.removeEventListener('pointerenter', onPointerEnter);
                swiper.el.removeEventListener('pointerleave', onPointerLeave);
            }
        };
        const attachDocumentEvents = () => {
            document.addEventListener('visibilitychange', onVisibilityChange);
        };
        const detachDocumentEvents = () => {
            document.removeEventListener('visibilitychange', onVisibilityChange);
        };
        on('init', () => {
            if (getParams().enabled) {
                attachMouseEvents();
                attachDocumentEvents();
                start();
            }
        });
        on('destroy', () => {
            detachMouseEvents();
            detachDocumentEvents();
            if (swiper.autoplay.running) {
                stop();
            }
        });
        on('_freeModeStaticRelease', () => {
            if (pausedByTouch || pausedByInteraction) {
                resume();
            }
        });
        on('_freeModeNoMomentumRelease', () => {
            if (!getParams().disableOnInteraction) {
                pause(true, true);
            }
            else {
                stop();
            }
        });
        on('beforeTransitionStart', (_s, _speed, internal) => {
            if (swiper.destroyed || !swiper.autoplay.running)
                return;
            if (internal || !getParams().disableOnInteraction) {
                pause(true, true);
            }
            else {
                stop();
            }
        });
        on('sliderFirstMove', () => {
            if (swiper.destroyed || !swiper.autoplay.running)
                return;
            if (getParams().disableOnInteraction) {
                stop();
                return;
            }
            isTouched = true;
            pausedByTouch = false;
            pausedByInteraction = false;
            touchStartTimeout = setTimeout(() => {
                pausedByInteraction = true;
                pausedByTouch = true;
                pause(true);
            }, 200);
        });
        on('touchEnd', () => {
            if (swiper.destroyed || !swiper.autoplay.running || !isTouched)
                return;
            if (touchStartTimeout !== undefined)
                clearTimeout(touchStartTimeout);
            if (timeout !== undefined)
                clearTimeout(timeout);
            if (getParams().disableOnInteraction) {
                pausedByTouch = false;
                isTouched = false;
                return;
            }
            if (pausedByTouch && swiper.params.cssMode)
                resume();
            pausedByTouch = false;
            isTouched = false;
        });
        on('slideChange', () => {
            if (swiper.destroyed || !swiper.autoplay.running)
                return;
            if (swiper.autoplay.paused) {
                autoplayTimeLeft = getTotalDelay();
                autoplayDelayTotal = getTotalDelay();
            }
        });
        Object.assign(swiper.autoplay, {
            start,
            stop,
            pause,
            resume,
        });
    };

    const Thumb = ({ swiper, extendParams, on }) => {
        extendParams({
            thumbs: {
                swiper: null,
                multipleActiveThumbs: true,
                autoScrollOffset: 0,
                slideThumbActiveClass: 'swiper-slide-thumb-active',
                thumbsContainerClass: 'swiper-thumbs',
            },
        });
        let initialized = false;
        let swiperCreated = false;
        swiper.thumbs = {
            swiper: null,
        };
        function getParams() {
            return swiper.params.thumbs;
        }
        function isVirtualEnabled() {
            const thumbsSwiper = swiper.thumbs.swiper;
            if (!thumbsSwiper || thumbsSwiper.destroyed)
                return false;
            const virtual = thumbsSwiper.params.virtual;
            return !!virtual && !!virtual.enabled;
        }
        function onThumbClick() {
            const thumbsSwiper = swiper.thumbs.swiper;
            if (!thumbsSwiper || thumbsSwiper.destroyed)
                return;
            const clickedIndex = thumbsSwiper.clickedIndex;
            const clickedSlide = thumbsSwiper.clickedSlide;
            const thumbsParams = getParams();
            if (clickedSlide && clickedSlide.classList.contains(thumbsParams.slideThumbActiveClass))
                return;
            if (typeof clickedIndex === 'undefined' || clickedIndex === null)
                return;
            let slideToIndex;
            if (thumbsSwiper.params.loop) {
                const attr = thumbsSwiper.clickedSlide?.getAttribute('data-swiper-slide-index');
                slideToIndex = attr == null ? clickedIndex : parseInt(attr, 10);
            }
            else {
                slideToIndex = clickedIndex;
            }
            if (swiper.params.loop) {
                swiper.slideToLoop(slideToIndex);
            }
            else {
                swiper.slideTo(slideToIndex);
            }
        }
        function init() {
            const thumbsParams = getParams();
            if (initialized)
                return false;
            initialized = true;
            const SwiperClass = swiper.constructor;
            if (thumbsParams.swiper instanceof SwiperClass) {
                if (thumbsParams.swiper.destroyed) {
                    initialized = false;
                    return false;
                }
                const thumbsSwiper = thumbsParams.swiper;
                swiper.thumbs.swiper = thumbsSwiper;
                Object.assign(thumbsSwiper.originalParams, {
                    watchSlidesProgress: true,
                    slideToClickedSlide: false,
                });
                Object.assign(thumbsSwiper.params, {
                    watchSlidesProgress: true,
                    slideToClickedSlide: false,
                });
                thumbsSwiper.update();
            }
            else if (isObject(thumbsParams.swiper)) {
                const thumbsSwiperParams = Object.assign({}, thumbsParams.swiper);
                Object.assign(thumbsSwiperParams, {
                    watchSlidesProgress: true,
                    slideToClickedSlide: false,
                });
                swiper.thumbs.swiper = new SwiperClass(thumbsSwiperParams);
                swiperCreated = true;
            }
            const thumbsSwiper = swiper.thumbs.swiper;
            if (!thumbsSwiper)
                return false;
            thumbsSwiper.el.classList.add(thumbsParams.thumbsContainerClass);
            thumbsSwiper.on('tap', onThumbClick);
            if (isVirtualEnabled()) {
                thumbsSwiper.on('virtualUpdate', () => {
                    update(false, { autoScroll: false });
                });
            }
            return true;
        }
        function update(initial, p) {
            const thumbsSwiper = swiper.thumbs.swiper;
            if (!thumbsSwiper || thumbsSwiper.destroyed)
                return;
            // Activate thumbs
            let thumbsToActivate = 1;
            const thumbsParams = getParams();
            const thumbActiveClass = thumbsParams.slideThumbActiveClass;
            const slidesPerView = swiper.params.slidesPerView;
            if (typeof slidesPerView === 'number' && slidesPerView > 1 && !swiper.params.centeredSlides) {
                thumbsToActivate = slidesPerView;
            }
            if (!thumbsParams.multipleActiveThumbs) {
                thumbsToActivate = 1;
            }
            thumbsToActivate = Math.floor(thumbsToActivate);
            thumbsSwiper.slides.forEach((slideEl) => slideEl.classList.remove(thumbActiveClass));
            if (thumbsSwiper.params.loop || isVirtualEnabled()) {
                for (let i = 0; i < thumbsToActivate; i += 1) {
                    elementChildren(thumbsSwiper.slidesEl, `[data-swiper-slide-index="${swiper.realIndex + i}"]`).forEach((slideEl) => {
                        slideEl.classList.add(thumbActiveClass);
                    });
                }
            }
            else {
                for (let i = 0; i < thumbsToActivate; i += 1) {
                    const slide = thumbsSwiper.slides[swiper.realIndex + i];
                    if (slide) {
                        slide.classList.add(thumbActiveClass);
                    }
                }
            }
            if (p?.autoScroll ?? true) {
                autoScroll(initial ? 0 : undefined);
            }
        }
        function autoScroll(slideSpeed) {
            const thumbsSwiper = swiper.thumbs.swiper;
            if (!thumbsSwiper || thumbsSwiper.destroyed)
                return;
            const thumbsSlidesPerView = thumbsSwiper.params.slidesPerView;
            const slidesPerView = thumbsSlidesPerView === 'auto'
                ? thumbsSwiper.slidesPerViewDynamic()
                : (thumbsSlidesPerView ?? 1);
            const autoScrollOffset = getParams().autoScrollOffset;
            const useOffset = autoScrollOffset && !thumbsSwiper.params.loop;
            if (swiper.realIndex !== thumbsSwiper.realIndex || useOffset) {
                const currentThumbsIndex = thumbsSwiper.activeIndex;
                let newThumbsIndex;
                let direction;
                if (thumbsSwiper.params.loop) {
                    const newThumbsSlide = thumbsSwiper.slides.find((slideEl) => slideEl.getAttribute('data-swiper-slide-index') === `${swiper.realIndex}`);
                    newThumbsIndex = newThumbsSlide ? thumbsSwiper.slides.indexOf(newThumbsSlide) : -1;
                    direction = swiper.activeIndex > swiper.previousIndex ? 'next' : 'prev';
                }
                else {
                    newThumbsIndex = swiper.realIndex;
                    // previousIndex is a DOM index that loopFix shifts when main swiper is looped
                    direction = newThumbsIndex > (swiper.previousRealIndex ?? 0) ? 'next' : 'prev';
                }
                if (useOffset) {
                    newThumbsIndex += direction === 'next' ? autoScrollOffset : -1 * autoScrollOffset;
                }
                if (thumbsSwiper.visibleSlidesIndexes &&
                    thumbsSwiper.visibleSlidesIndexes.indexOf(newThumbsIndex) < 0) {
                    if (thumbsSwiper.params.centeredSlides) {
                        if (newThumbsIndex > currentThumbsIndex) {
                            newThumbsIndex = newThumbsIndex - Math.floor(slidesPerView / 2) + 1;
                        }
                        else {
                            newThumbsIndex = newThumbsIndex + Math.floor(slidesPerView / 2) - 1;
                        }
                    }
                    else if (newThumbsIndex > currentThumbsIndex &&
                        thumbsSwiper.params.slidesPerGroup === 1) ;
                    thumbsSwiper.slideTo(newThumbsIndex, slideSpeed);
                }
            }
        }
        on('beforeInit', () => {
            const thumbs = swiper.params.thumbs;
            if (!thumbs || !thumbs.swiper)
                return;
            if (typeof thumbs.swiper === 'string' || isHTMLElement(thumbs.swiper)) {
                const getThumbsElementAndInit = () => {
                    const thumbsElement = typeof thumbs.swiper === 'string'
                        ? document.querySelector(thumbs.swiper)
                        : thumbs.swiper;
                    if (thumbsElement && thumbsElement.swiper) {
                        thumbs.swiper = thumbsElement.swiper;
                        init();
                        update(true);
                    }
                    else if (thumbsElement) {
                        const eventName = `${swiper.params.eventsPrefix}init`;
                        const onThumbsSwiper = (e) => {
                            const detail = e.detail;
                            thumbs.swiper = detail[0];
                            thumbsElement.removeEventListener(eventName, onThumbsSwiper);
                            init();
                            update(true);
                            thumbs.swiper.update();
                            swiper.update();
                        };
                        thumbsElement.addEventListener(eventName, onThumbsSwiper);
                    }
                    return thumbsElement;
                };
                const watchForThumbsToAppear = () => {
                    if (swiper.destroyed)
                        return;
                    const thumbsElement = getThumbsElementAndInit();
                    if (!thumbsElement) {
                        requestAnimationFrame(watchForThumbsToAppear);
                    }
                };
                requestAnimationFrame(watchForThumbsToAppear);
            }
            else {
                init();
                update(true);
            }
        });
        on('slideChange update resize observerUpdate', () => {
            update();
        });
        on('setTransition', (_s, duration) => {
            const thumbsSwiper = swiper.thumbs.swiper;
            if (!thumbsSwiper || thumbsSwiper.destroyed)
                return;
            thumbsSwiper.setTransition(duration);
        });
        on('beforeDestroy', () => {
            const thumbsSwiper = swiper.thumbs.swiper;
            if (!thumbsSwiper || thumbsSwiper.destroyed)
                return;
            if (swiperCreated) {
                thumbsSwiper.destroy();
            }
        });
        Object.assign(swiper.thumbs, {
            init,
            update,
        });
    };

    const FreeMode = ({ swiper, extendParams, emit, once }) => {
        extendParams({
            freeMode: {
                enabled: false,
                momentum: true,
                momentumRatio: 1,
                momentumBounce: true,
                momentumBounceRatio: 1,
                momentumVelocityRatio: 1,
                sticky: false,
                minimumVelocity: 0.02,
            },
        });
        function getParams() {
            return swiper.params.freeMode;
        }
        function onTouchStart() {
            if (swiper.params.cssMode)
                return;
            const translate = swiper.getTranslate();
            swiper.setTranslate(translate);
            swiper.setTransition(0);
            swiper.touchEventsData.velocities.length = 0;
            swiper.freeMode.onTouchEnd({ currentPos: swiper.rtl ? swiper.translate : -swiper.translate });
        }
        function onTouchMove() {
            if (swiper.params.cssMode)
                return;
            const { touchEventsData: data, touches } = swiper;
            // Velocity
            if (data.velocities.length === 0) {
                data.velocities.push({
                    position: touches[swiper.isHorizontal() ? 'startX' : 'startY'],
                    time: data.touchStartTime ?? now(),
                });
            }
            data.velocities.push({
                position: touches[swiper.isHorizontal() ? 'currentX' : 'currentY'],
                time: now(),
            });
        }
        function onTouchEnd({ currentPos }) {
            if (swiper.params.cssMode)
                return;
            const { wrapperEl, rtlTranslate: rtl, snapGrid, touchEventsData: data } = swiper;
            const params = swiper.params;
            const freeModeParams = getParams();
            // Time diff
            const touchEndTime = now();
            const timeDiff = touchEndTime - (data.touchStartTime ?? touchEndTime);
            if (currentPos < -swiper.minTranslate()) {
                swiper.slideTo(swiper.activeIndex);
                return;
            }
            if (currentPos > -swiper.maxTranslate()) {
                if (swiper.slides.length < snapGrid.length) {
                    swiper.slideTo(snapGrid.length - 1);
                }
                else {
                    swiper.slideTo(swiper.slides.length - 1);
                }
                return;
            }
            if (freeModeParams.momentum) {
                if (data.velocities.length > 1) {
                    const lastMoveEvent = data.velocities.pop();
                    const velocityEvent = data.velocities.pop();
                    const distance = lastMoveEvent.position - velocityEvent.position;
                    const time = lastMoveEvent.time - velocityEvent.time;
                    swiper.velocity = distance / time;
                    swiper.velocity /= 2;
                    if (Math.abs(swiper.velocity) < freeModeParams.minimumVelocity) {
                        swiper.velocity = 0;
                    }
                    // this implies that the user stopped moving a finger then released.
                    // There would be no events with distance zero, so the last event is stale.
                    if (time > 150 || now() - lastMoveEvent.time > 300) {
                        swiper.velocity = 0;
                    }
                }
                else {
                    swiper.velocity = 0;
                }
                swiper.velocity *= freeModeParams.momentumVelocityRatio;
                data.velocities.length = 0;
                let momentumDuration = 1000 * freeModeParams.momentumRatio;
                const momentumDistance = swiper.velocity * momentumDuration;
                let newPosition = swiper.translate + momentumDistance;
                if (rtl)
                    newPosition = -newPosition;
                let doBounce = false;
                let afterBouncePosition;
                const bounceAmount = Math.abs(swiper.velocity) * 20 * freeModeParams.momentumBounceRatio;
                let needsLoopFix = false;
                if (newPosition < swiper.maxTranslate()) {
                    if (freeModeParams.momentumBounce) {
                        if (newPosition + swiper.maxTranslate() < -bounceAmount) {
                            newPosition = swiper.maxTranslate() - bounceAmount;
                        }
                        afterBouncePosition = swiper.maxTranslate();
                        doBounce = true;
                        data.allowMomentumBounce = true;
                    }
                    else {
                        newPosition = swiper.maxTranslate();
                    }
                    if (params.loop && params.centeredSlides)
                        needsLoopFix = true;
                }
                else if (newPosition > swiper.minTranslate()) {
                    if (freeModeParams.momentumBounce) {
                        if (newPosition - swiper.minTranslate() > bounceAmount) {
                            newPosition = swiper.minTranslate() + bounceAmount;
                        }
                        afterBouncePosition = swiper.minTranslate();
                        doBounce = true;
                        data.allowMomentumBounce = true;
                    }
                    else {
                        newPosition = swiper.minTranslate();
                    }
                    if (params.loop && params.centeredSlides)
                        needsLoopFix = true;
                }
                else if (freeModeParams.sticky) {
                    let nextSlide = 0;
                    for (let j = 0; j < snapGrid.length; j += 1) {
                        if (snapGrid[j] > -newPosition) {
                            nextSlide = j;
                            break;
                        }
                    }
                    if (Math.abs(snapGrid[nextSlide] - newPosition) <
                        Math.abs((snapGrid[nextSlide - 1] ?? snapGrid[nextSlide]) - newPosition) ||
                        swiper.swipeDirection === 'next') {
                        newPosition = snapGrid[nextSlide];
                    }
                    else {
                        newPosition = snapGrid[nextSlide - 1];
                    }
                    newPosition = -newPosition;
                }
                if (needsLoopFix) {
                    once('transitionEnd', () => {
                        swiper.loopFix();
                    });
                }
                // Fix duration
                if (swiper.velocity !== 0) {
                    if (rtl) {
                        momentumDuration = Math.abs((-newPosition - swiper.translate) / swiper.velocity);
                    }
                    else {
                        momentumDuration = Math.abs((newPosition - swiper.translate) / swiper.velocity);
                    }
                    if (freeModeParams.sticky) {
                        // If freeMode.sticky is active and the user ends a swipe with a slow-velocity
                        // event, then durations can be 20+ seconds to slide one (or zero!) slides.
                        // It's easy to see this when simulating touch with mouse events. To fix this,
                        // limit single-slide swipes to the default slide duration. This also has the
                        // nice side effect of matching slide speed if the user stopped moving before
                        // lifting finger or mouse vs. moving slowly before lifting the finger/mouse.
                        // For faster swipes, also apply limits (albeit higher ones).
                        const moveDistance = Math.abs((rtl ? -newPosition : newPosition) - swiper.translate);
                        const currentSlideSize = swiper.slidesSizesGrid[swiper.activeIndex];
                        const speed = params.speed;
                        if (moveDistance < currentSlideSize) {
                            momentumDuration = speed;
                        }
                        else if (moveDistance < 2 * currentSlideSize) {
                            momentumDuration = speed * 1.5;
                        }
                        else {
                            momentumDuration = speed * 2.5;
                        }
                    }
                }
                else if (freeModeParams.sticky) {
                    swiper.slideToClosest();
                    return;
                }
                if (freeModeParams.momentumBounce && doBounce && afterBouncePosition !== undefined) {
                    swiper.updateProgress(afterBouncePosition);
                    swiper.setTransition(momentumDuration);
                    swiper.setTranslate(newPosition);
                    swiper.transitionStart(true, swiper.swipeDirection);
                    swiper.animating = true;
                    elementTransitionEnd(wrapperEl, () => {
                        if (!swiper || swiper.destroyed || !data.allowMomentumBounce)
                            return;
                        emit('momentumBounce');
                        swiper.setTransition(params.speed);
                        setTimeout(() => {
                            swiper.setTranslate(afterBouncePosition);
                            elementTransitionEnd(wrapperEl, () => {
                                if (!swiper || swiper.destroyed)
                                    return;
                                swiper.transitionEnd();
                            });
                        }, 0);
                    });
                }
                else if (swiper.velocity) {
                    emit('_freeModeNoMomentumRelease');
                    swiper.updateProgress(newPosition);
                    swiper.setTransition(momentumDuration);
                    swiper.setTranslate(newPosition);
                    swiper.transitionStart(true, swiper.swipeDirection);
                    if (!swiper.animating) {
                        swiper.animating = true;
                        elementTransitionEnd(wrapperEl, () => {
                            if (!swiper || swiper.destroyed)
                                return;
                            swiper.transitionEnd();
                        });
                    }
                }
                else {
                    swiper.updateProgress(newPosition);
                }
                swiper.updateActiveIndex();
                swiper.updateSlidesClasses();
            }
            else if (freeModeParams.sticky) {
                swiper.slideToClosest();
                return;
            }
            else {
                emit('_freeModeNoMomentumRelease');
            }
            if (!freeModeParams.momentum || timeDiff >= params.longSwipesMs) {
                emit('_freeModeStaticRelease');
                swiper.updateProgress();
                swiper.updateActiveIndex();
                swiper.updateSlidesClasses();
            }
        }
        swiper.freeMode = {
            onTouchStart,
            onTouchMove,
            onTouchEnd,
        };
    };

    const Grid = ({ swiper, extendParams, on }) => {
        extendParams({
            grid: {
                rows: 1,
                fill: 'column',
            },
        });
        function getParams() {
            return swiper.params.grid;
        }
        let slidesNumberEvenToRows;
        let slidesPerRow;
        let numFullColumns;
        let wasMultiRow;
        const getSpaceBetween = () => {
            let spaceBetween = swiper.params.spaceBetween ?? 0;
            if (typeof spaceBetween === 'string' && spaceBetween.indexOf('%') >= 0) {
                spaceBetween = (parseFloat(spaceBetween.replace('%', '')) / 100) * swiper.size;
            }
            else if (typeof spaceBetween === 'string') {
                spaceBetween = parseFloat(spaceBetween);
            }
            return spaceBetween;
        };
        const isVirtualEnabled = () => {
            const virtualParams = swiper.params.virtual;
            return (!!swiper.virtual &&
                typeof virtualParams === 'object' &&
                virtualParams !== null &&
                !!virtualParams.enabled);
        };
        const initSlides = (slides) => {
            const { slidesPerView } = swiper.params;
            const { rows, fill } = getParams();
            const slidesLength = isVirtualEnabled() ? swiper.virtual.slides.length : slides.length;
            numFullColumns = Math.floor(slidesLength / rows);
            if (Math.floor(slidesLength / rows) === slidesLength / rows) {
                slidesNumberEvenToRows = slidesLength;
            }
            else {
                slidesNumberEvenToRows = Math.ceil(slidesLength / rows) * rows;
            }
            if (slidesPerView !== 'auto' && fill === 'row') {
                slidesNumberEvenToRows = Math.max(slidesNumberEvenToRows, Math.floor(slidesPerView ?? 1) * rows);
            }
            slidesPerRow = slidesNumberEvenToRows / rows;
        };
        const unsetSlides = () => {
            if (swiper.slides) {
                swiper.slides.forEach((slide) => {
                    const gridSlide = slide;
                    if (gridSlide.swiperSlideGridSet) {
                        slide.style.height = '';
                        slide.style.setProperty(swiper.getDirectionLabel('margin-top'), '');
                    }
                });
            }
        };
        const updateSlide = (i, slide, slides) => {
            const { slidesPerGroup } = swiper.params;
            const spaceBetween = getSpaceBetween();
            const { rows, fill } = getParams();
            const slidesLength = isVirtualEnabled() ? swiper.virtual.slides.length : slides.length;
            // Set slides order
            let newSlideOrderIndex;
            let column;
            let row;
            if (fill === 'row' && (slidesPerGroup ?? 1) > 1) {
                const groupsPer = slidesPerGroup ?? 1;
                const groupIndex = Math.floor(i / (groupsPer * rows));
                const slideIndexInGroup = i - rows * groupsPer * groupIndex;
                const columnsInGroup = groupIndex === 0
                    ? groupsPer
                    : Math.min(Math.ceil((slidesLength - groupIndex * rows * groupsPer) / rows), groupsPer);
                row = Math.floor(slideIndexInGroup / columnsInGroup);
                column = slideIndexInGroup - row * columnsInGroup + groupIndex * groupsPer;
                newSlideOrderIndex = column + (row * slidesNumberEvenToRows) / rows;
                slide.style.order = String(newSlideOrderIndex);
            }
            else if (fill === 'column') {
                column = Math.floor(i / rows);
                row = i - column * rows;
                if (column > numFullColumns || (column === numFullColumns && row === rows - 1)) {
                    row += 1;
                    if (row >= rows) {
                        row = 0;
                        column += 1;
                    }
                }
            }
            else {
                row = Math.floor(i / slidesPerRow);
                column = i - row * slidesPerRow;
            }
            const gridSlide = slide;
            gridSlide.row = row;
            gridSlide.column = column;
            slide.style.height = `calc((100% - ${(rows - 1) * spaceBetween}px) / ${rows})`;
            slide.style.setProperty(swiper.getDirectionLabel('margin-top'), row !== 0 && spaceBetween ? `${spaceBetween}px` : '');
            gridSlide.swiperSlideGridSet = true;
        };
        const updateWrapperSize = (slideSize, snapGrid) => {
            const { centeredSlides, roundLengths } = swiper.params;
            const spaceBetween = getSpaceBetween();
            const { rows } = getParams();
            swiper.virtualSize = (slideSize + spaceBetween) * slidesNumberEvenToRows;
            swiper.virtualSize = Math.ceil(swiper.virtualSize / rows) - spaceBetween;
            if (!swiper.params.cssMode) {
                swiper.wrapperEl.style.setProperty(swiper.getDirectionLabel('width'), `${swiper.virtualSize + spaceBetween}px`);
            }
            if (centeredSlides) {
                const newSlidesGrid = [];
                for (let i = 0; i < snapGrid.length; i += 1) {
                    let slidesGridItem = snapGrid[i];
                    if (roundLengths)
                        slidesGridItem = Math.floor(slidesGridItem);
                    if (snapGrid[i] < swiper.virtualSize + snapGrid[0])
                        newSlidesGrid.push(slidesGridItem);
                }
                snapGrid.splice(0, snapGrid.length);
                snapGrid.push(...newSlidesGrid);
            }
        };
        const onInit = () => {
            const gridParams = swiper.params.grid;
            wasMultiRow = !!(gridParams && (gridParams.rows ?? 1) > 1);
        };
        const onUpdate = () => {
            const { params, el } = swiper;
            const gridParams = params.grid;
            const isMultiRow = !!(gridParams && (gridParams.rows ?? 1) > 1);
            if (wasMultiRow && !isMultiRow) {
                el.classList.remove(`${params.containerModifierClass}grid`, `${params.containerModifierClass}grid-column`);
                numFullColumns = 1;
                swiper.emitContainerClasses();
            }
            else if (!wasMultiRow && isMultiRow) {
                el.classList.add(`${params.containerModifierClass}grid`);
                if (gridParams.fill === 'column') {
                    el.classList.add(`${params.containerModifierClass}grid-column`);
                }
                swiper.emitContainerClasses();
            }
            wasMultiRow = isMultiRow;
        };
        on('init', onInit);
        on('update', onUpdate);
        swiper.grid = {
            initSlides,
            unsetSlides,
            updateSlide,
            updateWrapperSize,
        };
    };

    function addSlide(index, slides) {
        const swiper = this;
        const { params, activeIndex, slidesEl } = swiper;
        let activeIndexBuffer = activeIndex;
        if (params.loop) {
            activeIndexBuffer -= swiper.loopedSlides ?? 0;
            swiper.loopDestroy();
            swiper.recalcSlides();
        }
        const baseLength = swiper.slides.length;
        if (index <= 0) {
            swiper.prependSlide(slides);
            return;
        }
        if (index >= baseLength) {
            swiper.appendSlide(slides);
            return;
        }
        let newActiveIndex = activeIndexBuffer > index ? activeIndexBuffer + 1 : activeIndexBuffer;
        const slidesBuffer = [];
        for (let i = baseLength - 1; i >= index; i -= 1) {
            const currentSlide = swiper.slides[i];
            if (!currentSlide)
                continue;
            currentSlide.remove();
            slidesBuffer.unshift(currentSlide);
        }
        if (Array.isArray(slides)) {
            for (let i = 0; i < slides.length; i += 1) {
                const slide = slides[i];
                if (slide)
                    slidesEl.append(slide);
            }
            newActiveIndex =
                activeIndexBuffer > index ? activeIndexBuffer + slides.length : activeIndexBuffer;
        }
        else {
            slidesEl.append(slides);
        }
        for (let i = 0; i < slidesBuffer.length; i += 1) {
            slidesEl.append(slidesBuffer[i]);
        }
        swiper.recalcSlides();
        if (params.loop) {
            swiper.loopCreate();
        }
        if (!params.observer || swiper.isElement) {
            swiper.update();
        }
        if (params.loop) {
            swiper.slideTo(newActiveIndex + (swiper.loopedSlides ?? 0), 0, false);
        }
        else {
            swiper.slideTo(newActiveIndex, 0, false);
        }
    }

    function appendSlide(slides) {
        const swiper = this;
        const { params, slidesEl } = swiper;
        if (params.loop) {
            swiper.loopDestroy();
        }
        const appendElement = (slideEl) => {
            if (typeof slideEl === 'string') {
                const tempDOM = document.createElement('div');
                setInnerHTML(tempDOM, slideEl);
                const child = tempDOM.children[0];
                if (child)
                    slidesEl.append(child);
                setInnerHTML(tempDOM, '');
            }
            else {
                slidesEl.append(slideEl);
            }
        };
        if (Array.isArray(slides)) {
            for (let i = 0; i < slides.length; i += 1) {
                const slide = slides[i];
                if (slide)
                    appendElement(slide);
            }
        }
        else {
            appendElement(slides);
        }
        swiper.recalcSlides();
        if (params.loop) {
            swiper.loopCreate();
        }
        if (!params.observer || swiper.isElement) {
            swiper.update();
        }
    }

    function prependSlide(slides) {
        const swiper = this;
        const { params, activeIndex, slidesEl } = swiper;
        if (params.loop) {
            swiper.loopDestroy();
        }
        let newActiveIndex = activeIndex + 1;
        const prependElement = (slideEl) => {
            if (typeof slideEl === 'string') {
                const tempDOM = document.createElement('div');
                setInnerHTML(tempDOM, slideEl);
                const child = tempDOM.children[0];
                if (child)
                    slidesEl.prepend(child);
                setInnerHTML(tempDOM, '');
            }
            else {
                slidesEl.prepend(slideEl);
            }
        };
        if (Array.isArray(slides)) {
            for (let i = 0; i < slides.length; i += 1) {
                const slide = slides[i];
                if (slide)
                    prependElement(slide);
            }
            newActiveIndex = activeIndex + slides.length;
        }
        else {
            prependElement(slides);
        }
        swiper.recalcSlides();
        if (params.loop) {
            swiper.loopCreate();
        }
        if (!params.observer || swiper.isElement) {
            swiper.update();
        }
        swiper.slideTo(newActiveIndex, 0, false);
    }

    function removeAllSlides() {
        const swiper = this;
        const slidesIndexes = [];
        for (let i = 0; i < swiper.slides.length; i += 1) {
            slidesIndexes.push(i);
        }
        swiper.removeSlide(slidesIndexes);
    }

    function removeSlide(slidesIndexes) {
        const swiper = this;
        const { params, activeIndex } = swiper;
        let activeIndexBuffer = activeIndex;
        if (params.loop) {
            activeIndexBuffer -= swiper.loopedSlides ?? 0;
            swiper.loopDestroy();
        }
        let newActiveIndex = activeIndexBuffer;
        if (Array.isArray(slidesIndexes)) {
            for (let i = 0; i < slidesIndexes.length; i += 1) {
                const indexToRemove = slidesIndexes[i];
                if (swiper.slides[indexToRemove])
                    swiper.slides[indexToRemove].remove();
                if (indexToRemove < newActiveIndex)
                    newActiveIndex -= 1;
            }
            newActiveIndex = Math.max(newActiveIndex, 0);
        }
        else {
            const indexToRemove = slidesIndexes;
            if (swiper.slides[indexToRemove])
                swiper.slides[indexToRemove].remove();
            if (indexToRemove < newActiveIndex)
                newActiveIndex -= 1;
            newActiveIndex = Math.max(newActiveIndex, 0);
        }
        swiper.recalcSlides();
        if (params.loop) {
            swiper.loopCreate();
        }
        if (!params.observer || swiper.isElement) {
            swiper.update();
        }
        if (params.loop) {
            swiper.slideTo(newActiveIndex + (swiper.loopedSlides ?? 0), 0, false);
        }
        else {
            swiper.slideTo(newActiveIndex, 0, false);
        }
    }

    const Manipulation = ({ swiper }) => {
        Object.assign(swiper, {
            appendSlide: appendSlide.bind(swiper),
            prependSlide: prependSlide.bind(swiper),
            addSlide: addSlide.bind(swiper),
            removeSlide: removeSlide.bind(swiper),
            removeAllSlides: removeAllSlides.bind(swiper),
        });
    };

    function effectInit(params) {
        const { effect, swiper, on, setTranslate, setTransition, overwriteParams, perspective, recreateShadows, getEffectParams, } = params;
        on('beforeInit', () => {
            if (swiper.params.effect !== effect)
                return;
            swiper.classNames.push(`${swiper.params.containerModifierClass}${effect}`);
            if (perspective && perspective()) {
                swiper.classNames.push(`${swiper.params.containerModifierClass}3d`);
            }
            const overwriteParamsResult = overwriteParams ? overwriteParams() : {};
            Object.assign(swiper.params, overwriteParamsResult);
            Object.assign(swiper.originalParams, overwriteParamsResult);
        });
        on('setTranslate _virtualUpdated', () => {
            if (swiper.params.effect !== effect)
                return;
            setTranslate();
        });
        on('setTransition', (_s, duration) => {
            if (swiper.params.effect !== effect)
                return;
            setTransition(duration);
        });
        on('transitionEnd', () => {
            if (swiper.params.effect !== effect)
                return;
            if (recreateShadows) {
                const effectParams = getEffectParams ? getEffectParams() : undefined;
                if (!effectParams || !effectParams.slideShadows)
                    return;
                swiper.slides.forEach((slideEl) => {
                    slideEl
                        .querySelectorAll('.swiper-slide-shadow-top, .swiper-slide-shadow-right, .swiper-slide-shadow-bottom, .swiper-slide-shadow-left')
                        .forEach((shadowEl) => shadowEl.remove());
                });
                recreateShadows();
            }
        });
        let requireUpdateOnVirtual = false;
        on('virtualUpdate', () => {
            if (swiper.params.effect !== effect)
                return;
            if (!swiper.slides.length) {
                requireUpdateOnVirtual = true;
            }
            requestAnimationFrame(() => {
                if (requireUpdateOnVirtual && swiper.slides && swiper.slides.length) {
                    setTranslate();
                    requireUpdateOnVirtual = false;
                }
            });
        });
    }

    function effectTarget(_effectParams, slideEl) {
        const transformEl = getSlideTransformEl(slideEl);
        if (transformEl !== slideEl) {
            transformEl.style.backfaceVisibility = 'hidden';
            transformEl.style.setProperty('-webkit-backface-visibility', 'hidden');
        }
        return transformEl;
    }

    function effectVirtualTransitionEnd({ swiper, duration, transformElements, allSlides, }) {
        const { activeIndex } = swiper;
        const getSlide = (el) => {
            if (!el.parentElement) {
                // assume shadow root
                return swiper.slides.find((slideEl) => slideEl.shadowRoot && slideEl.shadowRoot === el.parentNode);
            }
            if (isHTMLElement(el.parentElement))
                return el.parentElement;
            return undefined;
        };
        if (swiper.params.virtualTranslate && duration !== 0) {
            let eventTriggered = false;
            let transitionEndTarget;
            if (allSlides) {
                transitionEndTarget = transformElements;
            }
            else {
                transitionEndTarget = transformElements.filter((transformEl) => {
                    const el = transformEl.classList.contains('swiper-slide-transform')
                        ? getSlide(transformEl)
                        : transformEl;
                    return !!el && swiper.getSlideIndex(el) === activeIndex;
                });
            }
            transitionEndTarget.forEach((el) => {
                elementTransitionEnd(el, () => {
                    if (eventTriggered)
                        return;
                    if (!swiper || swiper.destroyed)
                        return;
                    eventTriggered = true;
                    swiper.animating = false;
                    const evt = new CustomEvent('transitionend', { bubbles: true, cancelable: true });
                    swiper.wrapperEl.dispatchEvent(evt);
                });
            });
        }
    }

    const EffectFade = ({ swiper, extendParams, on }) => {
        extendParams({
            fadeEffect: {
                crossFade: false,
                mode: 'default',
            },
        });
        // duration of the pending `out-in` transition, passed from setTransition to
        // setTranslate where the incoming slide is known
        let outInDuration = 0;
        function getParams() {
            return swiper.params.fadeEffect;
        }
        function getMode() {
            const params = getParams();
            if (params.mode === 'default' && params.crossFade)
                return 'cross-fade';
            return params.mode;
        }
        const setTranslate = () => {
            const { slides } = swiper;
            const params = getParams();
            const mode = getMode();
            const outInTransition = mode === 'out-in' && outInDuration > 0;
            const duration = outInDuration;
            outInDuration = 0;
            const targetEls = [];
            const incomingEls = [];
            let hasFadingOut = false;
            for (let i = 0; i < slides.length; i += 1) {
                const slideEl = slides[i];
                const offset = slideEl.swiperSlideOffset ?? 0;
                let tx = -offset;
                if (!swiper.params.virtualTranslate)
                    tx -= swiper.translate;
                let ty = 0;
                if (!swiper.isHorizontal()) {
                    ty = tx;
                    tx = 0;
                }
                const slideProgress = slideEl.progress ?? 0;
                let slideOpacity;
                if (mode === 'cross-fade') {
                    slideOpacity = Math.max(1 - Math.abs(slideProgress), 0);
                }
                else if (mode === 'out-in') {
                    slideOpacity = Math.max(1 - 2 * Math.abs(slideProgress), 0);
                }
                else {
                    slideOpacity = 1 + Math.min(Math.max(slideProgress, -1), 0);
                }
                const targetEl = effectTarget(params, slideEl);
                if (outInTransition) {
                    const prevOpacity = parseFloat(targetEl.style.opacity);
                    if (slideOpacity === 0 && prevOpacity > 0)
                        hasFadingOut = true;
                    if (slideOpacity > 0)
                        incomingEls.push(targetEl);
                    targetEls.push(targetEl);
                }
                targetEl.style.opacity = String(slideOpacity);
                targetEl.style.transform = `translate3d(${tx}px, ${ty}px, 0px)`;
            }
            if (outInTransition) {
                targetEls.forEach((el) => {
                    const delayed = hasFadingOut && incomingEls.includes(el);
                    el.style.transitionDuration = `${duration / 2}ms`;
                    el.style.transitionDelay = delayed ? `${duration / 2}ms` : '0ms';
                });
                effectVirtualTransitionEnd({
                    swiper,
                    duration,
                    transformElements: incomingEls,
                    allSlides: true,
                });
            }
        };
        const setTransition = (duration) => {
            const mode = getMode();
            const transformElements = swiper.slides.map((slideEl) => getSlideTransformEl(slideEl));
            transformElements.forEach((el) => {
                el.style.transitionDuration = `${duration}ms`;
                if (mode === 'out-in' && duration === 0)
                    el.style.transitionDelay = '';
            });
            if (mode === 'out-in' && duration > 0 && !swiper.params.cssMode) {
                // sequencing (half durations, delay on the incoming slide) and the
                // transitionend listener are set in setTranslate, which runs right after
                // with up-to-date slides progress. Attaching transitionend here to all
                // slides would end the transition when outgoing slides finish at half time
                outInDuration = duration;
                return;
            }
            effectVirtualTransitionEnd({ swiper, duration, transformElements, allSlides: true });
        };
        effectInit({
            effect: 'fade',
            swiper,
            on,
            setTranslate,
            setTransition,
            overwriteParams: () => ({
                slidesPerView: 1,
                slidesPerGroup: 1,
                watchSlidesProgress: true,
                spaceBetween: 0,
                virtualTranslate: !swiper.params.cssMode,
            }),
        });
    };

    const EffectCube = ({ swiper, extendParams, on }) => {
        extendParams({
            cubeEffect: {
                slideShadows: true,
                shadow: true,
                shadowOffset: 20,
                shadowScale: 0.94,
            },
        });
        function getParams() {
            return swiper.params.cubeEffect;
        }
        const createSlideShadows = (slideEl, progress, isHorizontal) => {
            let shadowBefore = isHorizontal
                ? slideEl.querySelector('.swiper-slide-shadow-left')
                : slideEl.querySelector('.swiper-slide-shadow-top');
            let shadowAfter = isHorizontal
                ? slideEl.querySelector('.swiper-slide-shadow-right')
                : slideEl.querySelector('.swiper-slide-shadow-bottom');
            if (!shadowBefore) {
                shadowBefore = createElement('div', `swiper-slide-shadow-cube swiper-slide-shadow-${isHorizontal ? 'left' : 'top'}`.split(' '));
                slideEl.append(shadowBefore);
            }
            if (!shadowAfter) {
                shadowAfter = createElement('div', `swiper-slide-shadow-cube swiper-slide-shadow-${isHorizontal ? 'right' : 'bottom'}`.split(' '));
                slideEl.append(shadowAfter);
            }
            if (shadowBefore)
                shadowBefore.style.opacity = String(Math.max(-progress, 0));
            if (shadowAfter)
                shadowAfter.style.opacity = String(Math.max(progress, 0));
        };
        const recreateShadows = () => {
            // create new ones
            const isHorizontal = swiper.isHorizontal();
            swiper.slides.forEach((slideEl) => {
                const progress = Math.max(Math.min(slideEl.progress ?? 0, 1), -1);
                createSlideShadows(slideEl, progress, isHorizontal);
            });
        };
        const setTranslate = () => {
            const { el, wrapperEl, slides, width: swiperWidth, height: swiperHeight, rtlTranslate: rtl, size: swiperSize, } = swiper;
            const r = getRotateFix(swiper);
            const params = getParams();
            const isHorizontal = swiper.isHorizontal();
            const isVirtual = !!(swiper.virtual && swiper.params.virtual?.enabled);
            let wrapperRotate = 0;
            let cubeShadowEl = null;
            if (params.shadow) {
                if (isHorizontal) {
                    cubeShadowEl = swiper.wrapperEl.querySelector('.swiper-cube-shadow');
                    if (!cubeShadowEl) {
                        cubeShadowEl = createElement('div', 'swiper-cube-shadow');
                        swiper.wrapperEl.append(cubeShadowEl);
                    }
                    cubeShadowEl.style.height = `${swiperWidth}px`;
                }
                else {
                    cubeShadowEl = el.querySelector('.swiper-cube-shadow');
                    if (!cubeShadowEl) {
                        cubeShadowEl = createElement('div', 'swiper-cube-shadow');
                        el.append(cubeShadowEl);
                    }
                }
            }
            for (let i = 0; i < slides.length; i += 1) {
                const slideEl = slides[i];
                let slideIndex = i;
                if (isVirtual) {
                    slideIndex = parseInt(slideEl.getAttribute('data-swiper-slide-index') ?? '0', 10);
                }
                let slideAngle = slideIndex * 90;
                let round = Math.floor(slideAngle / 360);
                if (rtl) {
                    slideAngle = -slideAngle;
                    round = Math.floor(-slideAngle / 360);
                }
                const progress = Math.max(Math.min(slideEl.progress ?? 0, 1), -1);
                let tx = 0;
                let ty = 0;
                let tz = 0;
                if (slideIndex % 4 === 0) {
                    tx = -round * 4 * swiperSize;
                    tz = 0;
                }
                else if ((slideIndex - 1) % 4 === 0) {
                    tx = 0;
                    tz = -round * 4 * swiperSize;
                }
                else if ((slideIndex - 2) % 4 === 0) {
                    tx = swiperSize + round * 4 * swiperSize;
                    tz = swiperSize;
                }
                else if ((slideIndex - 3) % 4 === 0) {
                    tx = -swiperSize;
                    tz = 3 * swiperSize + swiperSize * 4 * round;
                }
                if (rtl) {
                    tx = -tx;
                }
                if (!isHorizontal) {
                    ty = tx;
                    tx = 0;
                }
                const transform = `rotateX(${r(isHorizontal ? 0 : -slideAngle)}deg) rotateY(${r(isHorizontal ? slideAngle : 0)}deg) translate3d(${tx}px, ${ty}px, ${tz}px)`;
                if (progress <= 1 && progress > -1) {
                    wrapperRotate = slideIndex * 90 + progress * 90;
                    if (rtl)
                        wrapperRotate = -slideIndex * 90 - progress * 90;
                }
                slideEl.style.transform = transform;
                if (params.slideShadows) {
                    createSlideShadows(slideEl, progress, isHorizontal);
                }
            }
            wrapperEl.style.transformOrigin = `50% 50% -${swiperSize / 2}px`;
            wrapperEl.style.setProperty('-webkit-transform-origin', `50% 50% -${swiperSize / 2}px`);
            if (params.shadow && cubeShadowEl) {
                if (isHorizontal) {
                    cubeShadowEl.style.transform = `translate3d(0px, ${swiperWidth / 2 + params.shadowOffset}px, ${-swiperWidth / 2}px) rotateX(89.99deg) rotateZ(0deg) scale(${params.shadowScale})`;
                }
                else {
                    const shadowAngle = Math.abs(wrapperRotate) - Math.floor(Math.abs(wrapperRotate) / 90) * 90;
                    const multiplier = 1.5 -
                        (Math.sin((shadowAngle * 2 * Math.PI) / 360) / 2 +
                            Math.cos((shadowAngle * 2 * Math.PI) / 360) / 2);
                    const scale1 = params.shadowScale;
                    const scale2 = params.shadowScale / multiplier;
                    const offset = params.shadowOffset;
                    cubeShadowEl.style.transform = `scale3d(${scale1}, 1, ${scale2}) translate3d(0px, ${swiperHeight / 2 + offset}px, ${-swiperHeight / 2 / scale2}px) rotateX(-89.99deg)`;
                }
            }
            wrapperEl.style.transform = `translate3d(0px,0,0px) rotateX(${r(swiper.isHorizontal() ? 0 : wrapperRotate)}deg) rotateY(${r(swiper.isHorizontal() ? -wrapperRotate : 0)}deg)`;
            wrapperEl.style.setProperty('--swiper-cube-translate-z', '0px');
        };
        const setTransition = (duration) => {
            const { el, slides } = swiper;
            slides.forEach((slideEl) => {
                slideEl.style.transitionDuration = `${duration}ms`;
                slideEl
                    .querySelectorAll('.swiper-slide-shadow-top, .swiper-slide-shadow-right, .swiper-slide-shadow-bottom, .swiper-slide-shadow-left')
                    .forEach((subEl) => {
                    subEl.style.transitionDuration = `${duration}ms`;
                });
            });
            if (swiper.params.cubeEffect?.shadow && !swiper.isHorizontal()) {
                const shadowEl = el.querySelector('.swiper-cube-shadow');
                if (shadowEl)
                    shadowEl.style.transitionDuration = `${duration}ms`;
            }
        };
        effectInit({
            effect: 'cube',
            swiper,
            on,
            setTranslate,
            setTransition,
            recreateShadows,
            getEffectParams: () => swiper.params.cubeEffect,
            perspective: () => true,
            overwriteParams: () => ({
                slidesPerView: 1,
                slidesPerGroup: 1,
                watchSlidesProgress: true,
                resistanceRatio: 0,
                spaceBetween: 0,
                centeredSlides: false,
                virtualTranslate: true,
            }),
        });
    };

    function createShadow(suffix, slideEl, side) {
        const shadowClass = `swiper-slide-shadow${side ? `-${side}` : ''}${suffix ? ` swiper-slide-shadow-${suffix}` : ''}`;
        const shadowContainer = getSlideTransformEl(slideEl);
        const selector = `.${shadowClass.split(' ').join('.')}`;
        const existing = shadowContainer.querySelector(selector);
        if (existing)
            return existing;
        const created = createElement('div', shadowClass.split(' '));
        shadowContainer.append(created);
        return created;
    }

    const EffectFlip = ({ swiper, extendParams, on }) => {
        extendParams({
            flipEffect: {
                slideShadows: true,
                limitRotation: true,
            },
        });
        function getParams() {
            return swiper.params.flipEffect;
        }
        const createSlideShadows = (slideEl, progress) => {
            let shadowBefore = swiper.isHorizontal()
                ? slideEl.querySelector('.swiper-slide-shadow-left')
                : slideEl.querySelector('.swiper-slide-shadow-top');
            let shadowAfter = swiper.isHorizontal()
                ? slideEl.querySelector('.swiper-slide-shadow-right')
                : slideEl.querySelector('.swiper-slide-shadow-bottom');
            if (!shadowBefore) {
                shadowBefore = createShadow('flip', slideEl, swiper.isHorizontal() ? 'left' : 'top');
            }
            if (!shadowAfter) {
                shadowAfter = createShadow('flip', slideEl, swiper.isHorizontal() ? 'right' : 'bottom');
            }
            if (shadowBefore)
                shadowBefore.style.opacity = String(Math.max(-progress, 0));
            if (shadowAfter)
                shadowAfter.style.opacity = String(Math.max(progress, 0));
        };
        const recreateShadows = () => {
            // Set shadows
            const params = getParams();
            swiper.slides.forEach((slideEl) => {
                let progress = slideEl.progress ?? 0;
                if (params.limitRotation) {
                    progress = Math.max(Math.min(progress, 1), -1);
                }
                createSlideShadows(slideEl, progress);
            });
        };
        const setTranslate = () => {
            const { slides, rtlTranslate: rtl } = swiper;
            const params = getParams();
            const rotateFix = getRotateFix(swiper);
            for (let i = 0; i < slides.length; i += 1) {
                const slideEl = slides[i];
                let progress = slideEl.progress ?? 0;
                if (params.limitRotation) {
                    progress = Math.max(Math.min(progress, 1), -1);
                }
                const offset = slideEl.swiperSlideOffset ?? 0;
                const rotate = -180 * progress;
                let rotateY = rotate;
                let rotateX = 0;
                let tx = swiper.params.cssMode ? -offset - swiper.translate : -offset;
                let ty = 0;
                if (!swiper.isHorizontal()) {
                    ty = tx;
                    tx = 0;
                    rotateX = -rotateY;
                    rotateY = 0;
                }
                else if (rtl) {
                    rotateY = -rotateY;
                }
                slideEl.style.zIndex = String(-Math.abs(Math.round(progress)) + slides.length);
                if (params.slideShadows) {
                    createSlideShadows(slideEl, progress);
                }
                const transform = `translate3d(${tx}px, ${ty}px, 0px) rotateX(${rotateFix(rotateX)}deg) rotateY(${rotateFix(rotateY)}deg)`;
                const targetEl = effectTarget(params, slideEl);
                targetEl.style.transform = transform;
            }
        };
        const setTransition = (duration) => {
            const transformElements = swiper.slides.map((slideEl) => getSlideTransformEl(slideEl));
            transformElements.forEach((el) => {
                el.style.transitionDuration = `${duration}ms`;
                el.querySelectorAll('.swiper-slide-shadow-top, .swiper-slide-shadow-right, .swiper-slide-shadow-bottom, .swiper-slide-shadow-left').forEach((shadowEl) => {
                    shadowEl.style.transitionDuration = `${duration}ms`;
                });
            });
            effectVirtualTransitionEnd({ swiper, duration, transformElements });
        };
        effectInit({
            effect: 'flip',
            swiper,
            on,
            setTranslate,
            setTransition,
            recreateShadows,
            getEffectParams: () => swiper.params.flipEffect,
            perspective: () => true,
            overwriteParams: () => ({
                slidesPerView: 1,
                slidesPerGroup: 1,
                watchSlidesProgress: true,
                spaceBetween: 0,
                virtualTranslate: !swiper.params.cssMode,
            }),
        });
    };

    const EffectCoverflow = ({ swiper, extendParams, on }) => {
        extendParams({
            coverflowEffect: {
                rotate: 50,
                stretch: 0,
                depth: 100,
                scale: 1,
                modifier: 1,
                slideShadows: true,
            },
        });
        function getParams() {
            return swiper.params.coverflowEffect;
        }
        const setTranslate = () => {
            const { width: swiperWidth, height: swiperHeight, slides, slidesSizesGrid } = swiper;
            const params = getParams();
            const isHorizontal = swiper.isHorizontal();
            const transform = swiper.translate;
            const center = isHorizontal ? -transform + swiperWidth / 2 : -transform + swiperHeight / 2;
            const rotate = isHorizontal ? params.rotate : -params.rotate;
            const translate = params.depth;
            const r = getRotateFix(swiper);
            // Each slide offset from center
            for (let i = 0, length = slides.length; i < length; i += 1) {
                const slideEl = slides[i];
                const slideSize = slidesSizesGrid[i];
                const slideOffset = slideEl.swiperSlideOffset ?? 0;
                const centerOffset = (center - slideOffset - slideSize / 2) / slideSize;
                const offsetMultiplier = typeof params.modifier === 'function'
                    ? params.modifier(centerOffset)
                    : centerOffset * params.modifier;
                let rotateY = isHorizontal ? rotate * offsetMultiplier : 0;
                let rotateX = isHorizontal ? 0 : rotate * offsetMultiplier;
                // var rotateZ = 0
                let translateZ = -translate * Math.abs(offsetMultiplier);
                let stretch = typeof params.stretch === 'string' && params.stretch.indexOf('%') !== -1
                    ? (parseFloat(params.stretch) / 100) * slideSize
                    : params.stretch;
                let translateY = isHorizontal ? 0 : stretch * offsetMultiplier;
                let translateX = isHorizontal ? stretch * offsetMultiplier : 0;
                let scale = 1 - (1 - params.scale) * Math.abs(offsetMultiplier);
                // Fix for ultra small values
                if (Math.abs(translateX) < 0.001)
                    translateX = 0;
                if (Math.abs(translateY) < 0.001)
                    translateY = 0;
                if (Math.abs(translateZ) < 0.001)
                    translateZ = 0;
                if (Math.abs(rotateY) < 0.001)
                    rotateY = 0;
                if (Math.abs(rotateX) < 0.001)
                    rotateX = 0;
                if (Math.abs(scale) < 0.001)
                    scale = 0;
                const slideTransform = `translate3d(${translateX}px,${translateY}px,${translateZ}px)  rotateX(${r(rotateX)}deg) rotateY(${r(rotateY)}deg) scale(${scale})`;
                const targetEl = effectTarget(params, slideEl);
                targetEl.style.transform = slideTransform;
                slideEl.style.zIndex = String(-Math.abs(Math.round(offsetMultiplier)) + 1);
                if (params.slideShadows) {
                    // Set shadows
                    let shadowBeforeEl = isHorizontal
                        ? slideEl.querySelector('.swiper-slide-shadow-left')
                        : slideEl.querySelector('.swiper-slide-shadow-top');
                    let shadowAfterEl = isHorizontal
                        ? slideEl.querySelector('.swiper-slide-shadow-right')
                        : slideEl.querySelector('.swiper-slide-shadow-bottom');
                    if (!shadowBeforeEl) {
                        shadowBeforeEl = createShadow('coverflow', slideEl, isHorizontal ? 'left' : 'top');
                    }
                    if (!shadowAfterEl) {
                        shadowAfterEl = createShadow('coverflow', slideEl, isHorizontal ? 'right' : 'bottom');
                    }
                    if (shadowBeforeEl)
                        shadowBeforeEl.style.opacity = String(offsetMultiplier > 0 ? offsetMultiplier : 0);
                    if (shadowAfterEl)
                        shadowAfterEl.style.opacity = String(-offsetMultiplier > 0 ? -offsetMultiplier : 0);
                }
            }
        };
        const setTransition = (duration) => {
            const transformElements = swiper.slides.map((slideEl) => getSlideTransformEl(slideEl));
            transformElements.forEach((el) => {
                el.style.transitionDuration = `${duration}ms`;
                el.querySelectorAll('.swiper-slide-shadow-top, .swiper-slide-shadow-right, .swiper-slide-shadow-bottom, .swiper-slide-shadow-left').forEach((shadowEl) => {
                    shadowEl.style.transitionDuration = `${duration}ms`;
                });
            });
        };
        effectInit({
            effect: 'coverflow',
            swiper,
            on,
            setTranslate,
            setTransition,
            perspective: () => true,
            overwriteParams: () => ({
                watchSlidesProgress: true,
            }),
        });
    };

    const EffectCreative = ({ swiper, extendParams, on }) => {
        extendParams({
            creativeEffect: {
                limitProgress: 1,
                shadowPerProgress: false,
                progressMultiplier: 1,
                perspective: true,
                prev: {
                    translate: [0, 0, 0],
                    rotate: [0, 0, 0],
                    opacity: 1,
                    scale: 1,
                },
                next: {
                    translate: [0, 0, 0],
                    rotate: [0, 0, 0],
                    opacity: 1,
                    scale: 1,
                },
            },
        });
        function getParams() {
            return swiper.params.creativeEffect;
        }
        const getTranslateValue = (value) => {
            if (typeof value === 'string')
                return value;
            return `${value}px`;
        };
        const setTranslate = () => {
            const { slides, wrapperEl, slidesSizesGrid } = swiper;
            const params = getParams();
            const { progressMultiplier: multiplier } = params;
            const isCenteredSlides = swiper.params.centeredSlides;
            const rotateFix = getRotateFix(swiper);
            if (isCenteredSlides) {
                const margin = slidesSizesGrid[0] / 2 - (swiper.params.slidesOffsetBefore ?? 0);
                wrapperEl.style.transform = `translateX(calc(50% - ${margin}px))`;
            }
            for (let i = 0; i < slides.length; i += 1) {
                const slideEl = slides[i];
                const slideProgress = slideEl.progress ?? 0;
                const progress = Math.min(Math.max(slideProgress, -params.limitProgress), params.limitProgress);
                let originalProgress = progress;
                if (!isCenteredSlides) {
                    originalProgress = Math.min(Math.max(slideEl.originalProgress ?? 0, -params.limitProgress), params.limitProgress);
                }
                const offset = slideEl.swiperSlideOffset ?? 0;
                const t = [
                    swiper.params.cssMode ? -offset - swiper.translate : -offset,
                    0,
                    0,
                ];
                const r = [0, 0, 0];
                let custom = false;
                if (!swiper.isHorizontal()) {
                    t[1] = t[0];
                    t[0] = 0;
                }
                let data = {
                    translate: [0, 0, 0],
                    rotate: [0, 0, 0],
                    scale: 1,
                    opacity: 1,
                };
                if (progress < 0) {
                    data = params.next;
                    custom = true;
                }
                else if (progress > 0) {
                    data = params.prev;
                    custom = true;
                }
                // set translate
                t.forEach((value, index) => {
                    t[index] = `calc(${value}px + (${getTranslateValue(data.translate[index])} * ${Math.abs(progress * multiplier)}))`;
                });
                // set rotates
                r.forEach((_value, index) => {
                    r[index] = data.rotate[index] * Math.abs(progress * multiplier);
                });
                slideEl.style.zIndex = String(-Math.abs(Math.round(slideProgress)) + slides.length);
                const translateString = t.join(', ');
                const rotateString = `rotateX(${rotateFix(r[0])}deg) rotateY(${rotateFix(r[1])}deg) rotateZ(${rotateFix(r[2])}deg)`;
                const scaleString = originalProgress < 0
                    ? `scale(${1 + (1 - data.scale) * originalProgress * multiplier})`
                    : `scale(${1 - (1 - data.scale) * originalProgress * multiplier})`;
                const opacityString = originalProgress < 0
                    ? 1 + (1 - data.opacity) * originalProgress * multiplier
                    : 1 - (1 - data.opacity) * originalProgress * multiplier;
                const transform = `translate3d(${translateString}) ${rotateString} ${scaleString}`;
                // Set shadows
                if ((custom && data.shadow) || !custom) {
                    let shadowEl = slideEl.querySelector('.swiper-slide-shadow');
                    if (!shadowEl && data.shadow) {
                        shadowEl = createShadow('creative', slideEl);
                    }
                    if (shadowEl) {
                        const shadowOpacity = params.shadowPerProgress
                            ? progress * (1 / params.limitProgress)
                            : progress;
                        shadowEl.style.opacity = String(Math.min(Math.max(Math.abs(shadowOpacity), 0), 1));
                    }
                }
                const targetEl = effectTarget(params, slideEl);
                targetEl.style.transform = transform;
                targetEl.style.opacity = String(opacityString);
                if (data.origin) {
                    targetEl.style.transformOrigin = data.origin;
                }
            }
        };
        const setTransition = (duration) => {
            const transformElements = swiper.slides.map((slideEl) => getSlideTransformEl(slideEl));
            transformElements.forEach((el) => {
                el.style.transitionDuration = `${duration}ms`;
                el.querySelectorAll('.swiper-slide-shadow').forEach((shadowEl) => {
                    shadowEl.style.transitionDuration = `${duration}ms`;
                });
            });
            effectVirtualTransitionEnd({ swiper, duration, transformElements, allSlides: true });
        };
        effectInit({
            effect: 'creative',
            swiper,
            on,
            setTranslate,
            setTransition,
            perspective: () => getParams().perspective,
            overwriteParams: () => ({
                watchSlidesProgress: true,
                virtualTranslate: !swiper.params.cssMode,
            }),
        });
    };

    const EffectCards = ({ swiper, extendParams, on }) => {
        extendParams({
            cardsEffect: {
                slideShadows: true,
                rotate: true,
                perSlideRotate: 2,
                perSlideOffset: 8,
            },
        });
        function getParams() {
            return swiper.params.cardsEffect;
        }
        const setTranslate = () => {
            const { slides, activeIndex, rtlTranslate: rtl } = swiper;
            const params = getParams();
            const { startTranslate, isTouched } = swiper.touchEventsData;
            const currentTranslate = rtl ? -swiper.translate : swiper.translate;
            for (let i = 0; i < slides.length; i += 1) {
                const slideEl = slides[i];
                const slideProgress = slideEl.progress ?? 0;
                const progress = Math.min(Math.max(slideProgress, -4), 4);
                let offset = slideEl.swiperSlideOffset ?? 0;
                if (swiper.params.centeredSlides && !swiper.params.cssMode) {
                    swiper.wrapperEl.style.transform = `translateX(${swiper.minTranslate()}px)`;
                }
                if (swiper.params.centeredSlides && swiper.params.cssMode) {
                    offset -= slides[0].swiperSlideOffset ?? 0;
                }
                let tX = swiper.params.cssMode ? -offset - swiper.translate : -offset;
                let tY = 0;
                const tZ = -100 * Math.abs(progress);
                let scale = 1;
                let rotate = -params.perSlideRotate * progress;
                let tXAdd = params.perSlideOffset - Math.abs(progress) * 0.75;
                const slideIndex = swiper.virtual && swiper.params.virtual?.enabled ? swiper.virtual.from + i : i;
                const isSwipeToNext = (slideIndex === activeIndex || slideIndex === activeIndex - 1) &&
                    progress > 0 &&
                    progress < 1 &&
                    (isTouched || swiper.params.cssMode) &&
                    (currentTranslate ?? 0) < (startTranslate ?? 0);
                const isSwipeToPrev = (slideIndex === activeIndex || slideIndex === activeIndex + 1) &&
                    progress < 0 &&
                    progress > -1 &&
                    (isTouched || swiper.params.cssMode) &&
                    (currentTranslate ?? 0) > (startTranslate ?? 0);
                if (isSwipeToNext || isSwipeToPrev) {
                    const subProgress = (1 - Math.abs((Math.abs(progress) - 0.5) / 0.5)) ** 0.5;
                    rotate += -28 * progress * subProgress;
                    scale += -0.5 * subProgress;
                    tXAdd += 96 * subProgress;
                    tY = `${(params.rotate || swiper.isHorizontal() ? -25 : 0) * subProgress * Math.abs(progress)}%`;
                }
                if (progress < 0) {
                    // next
                    tX = `calc(${tX}px ${rtl ? '-' : '+'} (${tXAdd * Math.abs(progress)}%))`;
                }
                else if (progress > 0) {
                    // prev
                    // wrap the value in parentheses instead of prepending `-` to the string,
                    // as a negative tXAdd would otherwise produce an invalid `--` in calc()
                    tX = `calc(${tX}px ${rtl ? '-' : '+'} (${-tXAdd * Math.abs(progress)}%))`;
                }
                else {
                    tX = `${tX}px`;
                }
                if (!swiper.isHorizontal()) {
                    const prevY = tY;
                    tY = tX;
                    tX = prevY;
                }
                const scaleString = progress < 0 ? `${1 + (1 - scale) * progress}` : `${1 - (1 - scale) * progress}`;
                const transform = `
        translate3d(${tX}, ${tY}, ${tZ}px)
        rotateZ(${params.rotate ? (rtl ? -rotate : rotate) : 0}deg)
        scale(${scaleString})
      `;
                if (params.slideShadows) {
                    // Set shadows
                    let shadowEl = slideEl.querySelector('.swiper-slide-shadow');
                    if (!shadowEl) {
                        shadowEl = createShadow('cards', slideEl);
                    }
                    if (shadowEl)
                        shadowEl.style.opacity = String(Math.min(Math.max((Math.abs(progress) - 0.5) / 0.5, 0), 1));
                }
                slideEl.style.zIndex = String(-Math.abs(Math.round(slideProgress)) + slides.length);
                const targetEl = effectTarget(params, slideEl);
                targetEl.style.transform = transform;
            }
        };
        const setTransition = (duration) => {
            const transformElements = swiper.slides.map((slideEl) => getSlideTransformEl(slideEl));
            transformElements.forEach((el) => {
                el.style.transitionDuration = `${duration}ms`;
                el.querySelectorAll('.swiper-slide-shadow').forEach((shadowEl) => {
                    shadowEl.style.transitionDuration = `${duration}ms`;
                });
            });
            effectVirtualTransitionEnd({ swiper, duration, transformElements });
        };
        effectInit({
            effect: 'cards',
            swiper,
            on,
            setTranslate,
            setTransition,
            perspective: () => true,
            overwriteParams: () => ({
                _loopSwapReset: false,
                watchSlidesProgress: true,
                loopAdditionalSlides: getParams().rotate ? 3 : 2,
                centeredSlides: true,
                virtualTranslate: !swiper.params.cssMode,
            }),
        });
    };

    /**
     * Swiper 14.4.0
     * Most modern mobile touch slider and framework with hardware accelerated transitions
     * https://swiperjs.com
     *
     * Copyright 2014-2026 Vladimir Kharlampidi
     *
     * Released under the MIT License
     *
     * Released on: October 30, 2026
     */


    // Swiper Class
    const modules = [
    Virtual,
      Keyboard,
      Mousewheel,
      Navigation,
      Pagination,
      Scrollbar,
      Parallax,
      Zoom,
      Controller,
      A11y,
      History,
      HashNavigation,
      Autoplay,
      Thumb,
      FreeMode,
      Grid,
      Manipulation,
      EffectFade,
      EffectCube,
      EffectFlip,
      EffectCoverflow,
      EffectCreative,
      EffectCards
    ];
    Swiper.use(modules);

    return Swiper;

})();
/* END PINNED SWIPER */
// Keep existing theme CSS arrows; v12+ otherwise inserts new SVG icons.
Swiper.extendDefaults({navigation:{addIcons:false}});
// v11 sized slides before subtracting edge offsets. Preserve that theme geometry.
const themeUpdateSlides=Swiper.prototype.updateSlides;
Swiper.prototype.updateSlides=function(){
  const size=this.size;
  const offset=value=>typeof value==="function"?value.call(this):value||0;
  this.size=size+offset(this.params.slidesOffsetBefore)+offset(this.params.slidesOffsetAfter);
  try{return themeUpdateSlides.call(this);}finally{this.size=size;}
};
// v14 loop mode requires enough physical slides for centered fractional views.
// Repeat existing artwork only on the two navigation-only Work Wise hero galleries.
Swiper.use(function themeLoopCapacity({swiper,on}){
  const syncCopies=()=>requestAnimationFrame(()=>{if(swiper.destroyed)return;swiper.slides?.forEach(slide=>{if(slide.dataset.themeLogicalIndex!==undefined)slide.setAttribute("aria-label",`${Number(slide.dataset.themeLogicalIndex)+1} / ${swiper.themeLogicalCount}`);if(slide.hasAttribute("data-theme-loop-copy")){const active=slide.classList.contains(swiper.params.slideActiveClass);slide.style.visibility=active?"":"hidden";slide.setAttribute("aria-hidden",String(!active));}});});
  on("init slideChange loopFix transitionEnd",syncCopies);
  on("beforeInit",()=>{
    if(!swiper.el.closest(".workwise-space-detail-banner-slider,.workwise-location-detail-banner-slider")||!swiper.params.loop)return;
    const originals=[...swiper.slidesEl.children].filter(e=>e.classList.contains("swiper-slide"));
    const views=[swiper.params.slidesPerView,...Object.values(swiper.params.breakpoints||{}).map(p=>p.slidesPerView)].filter(v=>typeof v==="number");
    const required=Math.ceil(Math.max(...views))*2;
    if(originals.length<2||originals.length>=required)return;
    swiper.themeLogicalCount=originals.length;originals.forEach((slide,index)=>slide.dataset.themeLogicalIndex=String(index));let count=originals.length;
    while(count<required){for(const original of originals){const clone=original.cloneNode(true);clone.removeAttribute("id");clone.dataset.themeLoopCopy="";clone.style.visibility="hidden";clone.setAttribute("aria-hidden","true");clone.querySelectorAll("[id]").forEach(e=>e.removeAttribute("id"));clone.querySelectorAll("a,button,input,select,textarea,[tabindex]").forEach(e=>e.tabIndex=-1);swiper.slidesEl.append(clone);count++;}}
  });
});
window.Swiper = Swiper;

/***/ }),

/***/ "./resources/js/app.js":
/*!*****************************!*\
  !*** ./resources/js/app.js ***!
  \*****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _swiper_bundle_min__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./_swiper-bundle.min */ "./resources/js/_swiper-bundle.min.js");
/* harmony import */ var _swiper_bundle_min__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_swiper_bundle_min__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _common_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./common.js */ "./resources/js/common.js");
/* harmony import */ var _common_js__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_common_js__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _searchable_dropdown_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./searchable-dropdown.js */ "./resources/js/searchable-dropdown.js");
/* harmony import */ var _searchable_dropdown_js__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_searchable_dropdown_js__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _trusted_by_counter_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./trusted-by-counter.js */ "./resources/js/trusted-by-counter.js");
/* harmony import */ var _trusted_by_counter_js__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_trusted_by_counter_js__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _our_client_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./our-client.js */ "./resources/js/our-client.js");
/* harmony import */ var _our_client_js__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_our_client_js__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _ceo_testimonial_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./ceo-testimonial.js */ "./resources/js/ceo-testimonial.js");
/* harmony import */ var _ceo_testimonial_js__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(_ceo_testimonial_js__WEBPACK_IMPORTED_MODULE_5__);
/* harmony import */ var _featured_workspace_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./featured-workspace.js */ "./resources/js/featured-workspace.js");
/* harmony import */ var _featured_workspace_js__WEBPACK_IMPORTED_MODULE_6___default = /*#__PURE__*/__webpack_require__.n(_featured_workspace_js__WEBPACK_IMPORTED_MODULE_6__);
/* harmony import */ var _location_detail_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./location-detail.js */ "./resources/js/location-detail.js");
/* harmony import */ var _location_detail_js__WEBPACK_IMPORTED_MODULE_7___default = /*#__PURE__*/__webpack_require__.n(_location_detail_js__WEBPACK_IMPORTED_MODULE_7__);
/* harmony import */ var _banner_slider_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./banner-slider.js */ "./resources/js/banner-slider.js");
/* harmony import */ var _banner_slider_js__WEBPACK_IMPORTED_MODULE_8___default = /*#__PURE__*/__webpack_require__.n(_banner_slider_js__WEBPACK_IMPORTED_MODULE_8__);
/* harmony import */ var _banner_video_js__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ./banner-video.js */ "./resources/js/banner-video.js");
/* harmony import */ var _banner_video_js__WEBPACK_IMPORTED_MODULE_9___default = /*#__PURE__*/__webpack_require__.n(_banner_video_js__WEBPACK_IMPORTED_MODULE_9__);
/* harmony import */ var _banner_location_filter_js__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ./banner-location-filter.js */ "./resources/js/banner-location-filter.js");
/* harmony import */ var _banner_location_filter_js__WEBPACK_IMPORTED_MODULE_10___default = /*#__PURE__*/__webpack_require__.n(_banner_location_filter_js__WEBPACK_IMPORTED_MODULE_10__);
/* harmony import */ var _virtual_tour_matter_port_js__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ./virtual-tour-matter-port.js */ "./resources/js/virtual-tour-matter-port.js");
/* harmony import */ var _virtual_tour_matter_port_js__WEBPACK_IMPORTED_MODULE_11___default = /*#__PURE__*/__webpack_require__.n(_virtual_tour_matter_port_js__WEBPACK_IMPORTED_MODULE_11__);
/* harmony import */ var _faq_js__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ./faq.js */ "./resources/js/faq.js");
/* harmony import */ var _faq_js__WEBPACK_IMPORTED_MODULE_12___default = /*#__PURE__*/__webpack_require__.n(_faq_js__WEBPACK_IMPORTED_MODULE_12__);
/* harmony import */ var _service_text_and_image_js__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ./service-text-and-image.js */ "./resources/js/service-text-and-image.js");
/* harmony import */ var _service_text_and_image_js__WEBPACK_IMPORTED_MODULE_13___default = /*#__PURE__*/__webpack_require__.n(_service_text_and_image_js__WEBPACK_IMPORTED_MODULE_13__);
/* harmony import */ var _partnership_model_slider_js__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ./partnership-model-slider.js */ "./resources/js/partnership-model-slider.js");
/* harmony import */ var _partnership_model_slider_js__WEBPACK_IMPORTED_MODULE_14___default = /*#__PURE__*/__webpack_require__.n(_partnership_model_slider_js__WEBPACK_IMPORTED_MODULE_14__);
/* harmony import */ var _open_position_js__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! ./open-position.js */ "./resources/js/open-position.js");
/* harmony import */ var _open_position_js__WEBPACK_IMPORTED_MODULE_15___default = /*#__PURE__*/__webpack_require__.n(_open_position_js__WEBPACK_IMPORTED_MODULE_15__);
/* harmony import */ var _location_detail_available_services_js__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! ./location-detail-available-services.js */ "./resources/js/location-detail-available-services.js");
/* harmony import */ var _location_detail_available_services_js__WEBPACK_IMPORTED_MODULE_16___default = /*#__PURE__*/__webpack_require__.n(_location_detail_available_services_js__WEBPACK_IMPORTED_MODULE_16__);
/* harmony import */ var _header_js__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! ./header.js */ "./resources/js/header.js");
/* harmony import */ var _header_js__WEBPACK_IMPORTED_MODULE_17___default = /*#__PURE__*/__webpack_require__.n(_header_js__WEBPACK_IMPORTED_MODULE_17__);
/* harmony import */ var _footer_js__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(/*! ./footer.js */ "./resources/js/footer.js");
/* harmony import */ var _footer_js__WEBPACK_IMPORTED_MODULE_18___default = /*#__PURE__*/__webpack_require__.n(_footer_js__WEBPACK_IMPORTED_MODULE_18__);
/* harmony import */ var _wise_image_slider_js__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(/*! ./wise-image-slider.js */ "./resources/js/wise-image-slider.js");
/* harmony import */ var _wise_image_slider_js__WEBPACK_IMPORTED_MODULE_19___default = /*#__PURE__*/__webpack_require__.n(_wise_image_slider_js__WEBPACK_IMPORTED_MODULE_19__);
/* harmony import */ var _office_banner_slider_js__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(/*! ./office-banner-slider.js */ "./resources/js/office-banner-slider.js");
/* harmony import */ var _office_banner_slider_js__WEBPACK_IMPORTED_MODULE_20___default = /*#__PURE__*/__webpack_require__.n(_office_banner_slider_js__WEBPACK_IMPORTED_MODULE_20__);
/* harmony import */ var _02_vanillajs_datepicker_min_js__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(/*! ./02_vanillajs-datepicker.min.js */ "./resources/js/02_vanillajs-datepicker.min.js");
/* harmony import */ var _02_vanillajs_datepicker_min_js__WEBPACK_IMPORTED_MODULE_21___default = /*#__PURE__*/__webpack_require__.n(_02_vanillajs_datepicker_min_js__WEBPACK_IMPORTED_MODULE_21__);
/* harmony import */ var _booking_banner_filter_js__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(/*! ./booking-banner-filter.js */ "./resources/js/booking-banner-filter.js");
/* harmony import */ var _booking_banner_filter_js__WEBPACK_IMPORTED_MODULE_22___default = /*#__PURE__*/__webpack_require__.n(_booking_banner_filter_js__WEBPACK_IMPORTED_MODULE_22__);
/* harmony import */ var _location_listing_js__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(/*! ./location-listing.js */ "./resources/js/location-listing.js");
/* harmony import */ var _location_listing_js__WEBPACK_IMPORTED_MODULE_23___default = /*#__PURE__*/__webpack_require__.n(_location_listing_js__WEBPACK_IMPORTED_MODULE_23__);
/* harmony import */ var _book_tour_popup_js__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(/*! ./book-tour-popup.js */ "./resources/js/book-tour-popup.js");
/* harmony import */ var _book_tour_popup_js__WEBPACK_IMPORTED_MODULE_24___default = /*#__PURE__*/__webpack_require__.n(_book_tour_popup_js__WEBPACK_IMPORTED_MODULE_24__);
/* harmony import */ var _ceo_premium_workspace_js__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(/*! ./ceo-premium-workspace.js */ "./resources/js/ceo-premium-workspace.js");
/* harmony import */ var _ceo_premium_workspace_js__WEBPACK_IMPORTED_MODULE_25___default = /*#__PURE__*/__webpack_require__.n(_ceo_premium_workspace_js__WEBPACK_IMPORTED_MODULE_25__);
/* harmony import */ var _ceo_location_near_you_js__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(/*! ./ceo-location-near-you.js */ "./resources/js/ceo-location-near-you.js");
/* harmony import */ var _ceo_location_near_you_js__WEBPACK_IMPORTED_MODULE_26___default = /*#__PURE__*/__webpack_require__.n(_ceo_location_near_you_js__WEBPACK_IMPORTED_MODULE_26__);
/* harmony import */ var _ceo_explore_building_js__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(/*! ./ceo-explore-building.js */ "./resources/js/ceo-explore-building.js");
/* harmony import */ var _ceo_explore_building_js__WEBPACK_IMPORTED_MODULE_27___default = /*#__PURE__*/__webpack_require__.n(_ceo_explore_building_js__WEBPACK_IMPORTED_MODULE_27__);
/* harmony import */ var _ceo_blog_list_js__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(/*! ./ceo-blog-list.js */ "./resources/js/ceo-blog-list.js");
/* harmony import */ var _ceo_blog_list_js__WEBPACK_IMPORTED_MODULE_28___default = /*#__PURE__*/__webpack_require__.n(_ceo_blog_list_js__WEBPACK_IMPORTED_MODULE_28__);
/* harmony import */ var _enquiry_popup_js__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(/*! ./enquiry-popup.js */ "./resources/js/enquiry-popup.js");
/* harmony import */ var _enquiry_popup_js__WEBPACK_IMPORTED_MODULE_29___default = /*#__PURE__*/__webpack_require__.n(_enquiry_popup_js__WEBPACK_IMPORTED_MODULE_29__);
/* harmony import */ var _landing_banner_js__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(/*! ./landing-banner.js */ "./resources/js/landing-banner.js");
/* harmony import */ var _landing_banner_js__WEBPACK_IMPORTED_MODULE_30___default = /*#__PURE__*/__webpack_require__.n(_landing_banner_js__WEBPACK_IMPORTED_MODULE_30__);
/* harmony import */ var _wise_ready_to_work_js__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(/*! ./wise-ready-to-work.js */ "./resources/js/wise-ready-to-work.js");
/* harmony import */ var _wise_ready_to_work_js__WEBPACK_IMPORTED_MODULE_31___default = /*#__PURE__*/__webpack_require__.n(_wise_ready_to_work_js__WEBPACK_IMPORTED_MODULE_31__);
/* harmony import */ var _workwise_space_detail_banner_slider_js__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(/*! ./workwise-space-detail-banner-slider.js */ "./resources/js/workwise-space-detail-banner-slider.js");
/* harmony import */ var _workwise_space_detail_banner_slider_js__WEBPACK_IMPORTED_MODULE_32___default = /*#__PURE__*/__webpack_require__.n(_workwise_space_detail_banner_slider_js__WEBPACK_IMPORTED_MODULE_32__);
/* harmony import */ var _workwise_location_detail_banner_slider_js__WEBPACK_IMPORTED_MODULE_33__ = __webpack_require__(/*! ./workwise-location-detail-banner-slider.js */ "./resources/js/workwise-location-detail-banner-slider.js");
/* harmony import */ var _workwise_location_detail_banner_slider_js__WEBPACK_IMPORTED_MODULE_33___default = /*#__PURE__*/__webpack_require__.n(_workwise_location_detail_banner_slider_js__WEBPACK_IMPORTED_MODULE_33__);
/* harmony import */ var _workwise_location_map_js__WEBPACK_IMPORTED_MODULE_34__ = __webpack_require__(/*! ./workwise-location-map.js */ "./resources/js/workwise-location-map.js");
/* harmony import */ var _workwise_location_map_js__WEBPACK_IMPORTED_MODULE_34___default = /*#__PURE__*/__webpack_require__.n(_workwise_location_map_js__WEBPACK_IMPORTED_MODULE_34__);
/* harmony import */ var _booking_js__WEBPACK_IMPORTED_MODULE_35__ = __webpack_require__(/*! ./booking.js */ "./resources/js/booking.js");
/* harmony import */ var _booking_js__WEBPACK_IMPORTED_MODULE_35___default = /*#__PURE__*/__webpack_require__.n(_booking_js__WEBPACK_IMPORTED_MODULE_35__);
/* harmony import */ var _ceo_booking_form_and_image_slider_js__WEBPACK_IMPORTED_MODULE_36__ = __webpack_require__(/*! ./ceo-booking-form-and-image-slider.js */ "./resources/js/ceo-booking-form-and-image-slider.js");
/* harmony import */ var _ceo_booking_form_and_image_slider_js__WEBPACK_IMPORTED_MODULE_36___default = /*#__PURE__*/__webpack_require__.n(_ceo_booking_form_and_image_slider_js__WEBPACK_IMPORTED_MODULE_36__);
/* harmony import */ var _intlTelInput_min_js__WEBPACK_IMPORTED_MODULE_37__ = __webpack_require__(/*! ./intlTelInput.min.js */ "./resources/js/intlTelInput.min.js");
/* harmony import */ var _intlTelInput_min_js__WEBPACK_IMPORTED_MODULE_37___default = /*#__PURE__*/__webpack_require__.n(_intlTelInput_min_js__WEBPACK_IMPORTED_MODULE_37__);
/* Third Party Libraries */



/* Import your javascript here! */






































/***/ }),

/***/ "./resources/js/banner-location-filter.js":
/*!************************************************!*\
  !*** ./resources/js/banner-location-filter.js ***!
  \************************************************/
/***/ (() => {

// Homepage banner location filter (blocks/ceo-banner-video/include/ceo-banner-filter.php).
// Kept out of the block markup: WordPress content filters encode && in inline
// scripts (&#038;&#038;), which broke the whole script on UAT.
(function () {
  // The bundle may load after DOMContentLoaded, so start now if the DOM is ready.
  function bootBannerLocationFilter() {
    // The banner prints this filter twice (desktop overlay + mobile), so bind each form only once
    document.querySelectorAll('.js-banner-location-filter-form:not([data-filter-bound])').forEach(function (form) {
      form.dataset.filterBound = '1';
      // Bind the type-ahead first so its submit handler resolves typed text
      // into ceo_loc before the empty check below runs.
      initBannerLocationSearch(form);
      form.addEventListener('submit', function () {
        var input = form.querySelector('input[name="ceo_loc"]');
        if (!input) return;
        input.disabled = String(input.value || '').trim() === '';
      });

      // Allow clicking the selected service pill again to clear it.
      form.querySelectorAll('.js-banner-svc-radio').forEach(function (radio) {
        radio.closest('label').addEventListener('mousedown', function () {
          radio.dataset.wasChecked = radio.checked ? '1' : '';
        });
        radio.addEventListener('click', function () {
          if (radio.dataset.wasChecked === '1') {
            radio.checked = false;
            radio.dataset.wasChecked = '';
          }
        });
      });
    });

    // Type-ahead for the location dropdown: typing a country shows all its
    // locations, typing a location shows it under its country. Selecting still
    // goes through common.js (li click → hidden ceo_loc input + change event).
    function initBannerLocationSearch(form) {
      var dropdown = form.querySelector('.js-banner-location-dropdown');
      var search = dropdown && dropdown.querySelector('.js-banner-location-search');
      if (!search) return;
      var hidden = dropdown.querySelector('input[name="ceo_loc"]');
      var empty = dropdown.querySelector('.js-banner-location-empty');
      var items = Array.prototype.slice.call(dropdown.querySelectorAll('li[data-value]'));
      var selectedLabel = '';
      var highlighted = null;

      // Group each location under the country heading that precedes it.
      var groups = [];
      items.forEach(function (li) {
        if (li.dataset.parent === '1' || !groups.length) {
          groups.push({
            country: li.dataset.parent === '1' ? li : null,
            children: []
          });
        }
        if (li.dataset.parent !== '1') {
          groups[groups.length - 1].children.push(li);
        }
      });
      var normalize = function normalize(text) {
        return String(text || '').trim().toLowerCase();
      };
      var open = function open() {
        document.querySelectorAll('.custom-dropdown.active').forEach(function (el) {
          if (el !== dropdown) el.classList.remove('active');
        });
        dropdown.classList.add('active');
        search.setAttribute('aria-expanded', 'true');
      };
      var close = function close() {
        dropdown.classList.remove('active');
        search.setAttribute('aria-expanded', 'false');
        setHighlight(null);
      };
      var setHighlight = function setHighlight(li) {
        if (highlighted) highlighted.classList.remove('text-red');
        highlighted = li;
        if (li) {
          li.classList.add('text-red');
          li.scrollIntoView({
            block: 'nearest'
          });
        }
      };
      var visibleOptions = function visibleOptions() {
        return items.filter(function (li) {
          return li.dataset.parent !== '1' && !li.classList.contains('hidden');
        });
      };
      var filter = function filter(query) {
        var q = normalize(query);
        var anyVisible = false;
        groups.forEach(function (group) {
          var countryMatch = !q || group.country && normalize(group.country.textContent).indexOf(q) !== -1;
          var groupVisible = false;
          group.children.forEach(function (li) {
            var show = countryMatch || normalize(li.textContent).indexOf(q) !== -1;
            li.classList.toggle('hidden', !show);
            if (show) groupVisible = true;
          });
          if (group.country) {
            group.country.classList.toggle('hidden', !groupVisible && !countryMatch);
          }
          if (groupVisible) anyVisible = true;
        });
        if (empty) empty.classList.toggle('hidden', anyVisible);
        setHighlight(null);
      };

      // Clicking the input must not hit common.js's trigger toggle, which
      // would close the list while the user is about to type.
      search.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!dropdown.classList.contains('active')) filter(currentQuery());
        open();
      });

      // Text still showing the picked location is not a search: list every
      // location so the user can switch to another country without typing.
      var currentQuery = function currentQuery() {
        return hidden.value && search.value === selectedLabel ? '' : search.value;
      };

      // Filter by what the user typed; the text is selected so typing
      // replaces it, and clearing the box shows every location again.
      search.addEventListener('focus', function () {
        search.select();
        filter(currentQuery());
        open();
      });
      search.addEventListener('input', function () {
        // Typed text no longer matches the chosen location — drop the selection.
        if (search.value !== selectedLabel && hidden.value) {
          hidden.value = '';
          selectedLabel = '';
          dropdown.querySelectorAll('li.active').forEach(function (li) {
            li.classList.remove('active');
          });
        }
        filter(search.value);
        open();
      });
      search.addEventListener('keydown', function (e) {
        var options = visibleOptions();
        var index = highlighted ? options.indexOf(highlighted) : -1;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          open();
          if (!options.length) return;
          index = e.key === 'ArrowDown' ? (index + 1) % options.length : index <= 0 ? options.length - 1 : index - 1;
          setHighlight(options[index]);
        } else if (e.key === 'Enter') {
          // Pick the highlighted (or first remaining) location, so typing
          // "kuala" + Enter selects Kuala Lumpur; a second Enter submits.
          var pick = highlighted || (search.value && !hidden.value && options.length ? options[0] : null);
          if (pick && dropdown.classList.contains('active')) {
            e.preventDefault();
            pick.click();
          }
        } else if (e.key === 'Escape') {
          close();
        } else if (e.key === 'Tab') {
          close();
        }
      });

      // Find the option for a ceo_loc value, preferring a location over a
      // country heading.
      var optionForValue = function optionForValue(value) {
        var matches = items.filter(function (li) {
          return li.getAttribute('data-value') === value;
        });
        matches.sort(function (a, b) {
          return (a.dataset.parent === '1') - (b.dataset.parent === '1');
        });
        return matches[0] || null;
      };

      // Show the chosen location in the search box.
      var showSelection = function showSelection(li) {
        selectedLabel = li ? li.textContent.trim() : '';
        search.value = selectedLabel;
        search.setAttribute('aria-expanded', 'false');
        setHighlight(null);
        // Reset to the full list so reopening lets the user pick again.
        filter('');
      };

      // common.js fires this after an option is clicked. It dispatches the
      // event before marking the <li> active, so resolve the label from the
      // value instead of li.active (which emptied the box).
      hidden.addEventListener('change', function () {
        showSelection(optionForValue(hidden.value));
      });

      // Typed a full location name without picking it (e.g. "seoul" then
      // clicking away): select it so the box shows the proper name.
      search.addEventListener('blur', function () {
        var q = normalize(search.value);
        if (!q || hidden.value) return;
        var match = items.filter(function (li) {
          return li.dataset.parent !== '1' && normalize(li.textContent) === q;
        })[0];
        if (match) {
          hidden.value = match.getAttribute('data-value');
          match.classList.add('active');
          showSelection(match);
        }
      });

      // Typed but never picked from the list (e.g. "manila" + search button):
      // resolve the text so the listing is still filtered. An exact location
      // or country name wins, otherwise the first matching location.
      form.addEventListener('submit', function () {
        var q = normalize(search.value);
        if (hidden.value || !q) return;
        var exact = items.filter(function (li) {
          return normalize(li.textContent) === q;
        });
        // Prefer a location over a country of the same name (e.g. Singapore).
        exact.sort(function (a, b) {
          return (a.dataset.parent === '1') - (b.dataset.parent === '1');
        });
        filter(search.value);
        var match = exact[0] || visibleOptions()[0];
        if (match) {
          hidden.value = match.getAttribute('data-value');
          // Show what is being searched while the listing page loads.
          showSelection(match);
        }
      });

      // The browser may restore ceo_loc on back navigation; show its label.
      if (hidden.value) {
        var restored = optionForValue(hidden.value);
        if (restored) {
          selectedLabel = restored.textContent.trim();
          search.value = selectedLabel;
        }
      }
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootBannerLocationFilter);
  } else {
    bootBannerLocationFilter();
  }
})();

/***/ }),

/***/ "./resources/js/banner-slider.js":
/*!***************************************!*\
  !*** ./resources/js/banner-slider.js ***!
  \***************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  if (document.querySelector(".ceo-banner-slider .main-slider.swiper")) {
    var location_div = document.querySelector('.ceo-banner-slider .location-text');
    var swiper = new Swiper(".ceo-banner-slider .main-slider.swiper", {
      loop: true,
      autoplay: {
        delay: 3000,
        disableOnInteraction: false
      },
      effect: 'fade',
      slidesPerView: 1,
      navigation: {
        nextEl: ".ceo-banner-slider .common-swiper-button-next",
        prevEl: ".ceo-banner-slider .common-swiper-button-prev"
      },
      on: {
        slideChange: function slideChange() {
          var activeSlide = this.slides[this.activeIndex];
          var location = activeSlide.getAttribute('data-location');
          var location_cover_text = activeSlide.querySelector('.location-text-cover');
          setTimeout(function () {
            if (location_div) {
              location_div.textContent = location;
              if (window.innerWidth > 570) location_div.style.width = (location_cover_text === null || location_cover_text === void 0 ? void 0 : location_cover_text.clientWidth) + 'px';
            }
          }, 50);
        }
      }
    });
  }
});

/***/ }),

/***/ "./resources/js/banner-video.js":
/*!**************************************!*\
  !*** ./resources/js/banner-video.js ***!
  \**************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll(".ceo-banner-video").forEach(function (block) {
    var sliderEl = block.querySelector(".main-slider.swiper");
    if (!sliderEl) return;
    var slideCount = sliderEl.querySelectorAll(".swiper-slide").length;
    // A single slide is rendered with autoplay/loop attributes, no slider needed
    if (slideCount < 2) return;
    var IMAGE_DELAY = 5000;
    var titles = block.querySelectorAll("[data-slide-title]");
    var showActiveTitle = function showActiveTitle(swiper) {
      titles.forEach(function (title) {
        var isActive = Number(title.dataset.slideTitle) === swiper.realIndex;
        title.classList.toggle("opacity-100", isActive);
        title.classList.toggle("opacity-0", !isActive);
        title.classList.toggle("pointer-events-none", !isActive);
        if (isActive) {
          title.removeAttribute("aria-hidden");
        } else {
          title.setAttribute("aria-hidden", "true");
        }
      });
    };

    // Restart the zoom on the incoming image. The outgoing one keeps its class
    // until the fade ends so it doesn't snap back to full size mid-transition.
    var zoomActiveImage = function zoomActiveImage(swiper) {
      var _swiper$slides$swiper;
      var image = (_swiper$slides$swiper = swiper.slides[swiper.activeIndex]) === null || _swiper$slides$swiper === void 0 ? void 0 : _swiper$slides$swiper.querySelector(".banner-video-image");
      if (!image) return;
      image.classList.remove("is-zooming");
      void image.offsetWidth;
      image.classList.add("is-zooming");
    };
    var resetInactiveImages = function resetInactiveImages(swiper) {
      swiper.slides.forEach(function (slide, index) {
        var _slide$querySelector;
        if (index === swiper.activeIndex) return;
        (_slide$querySelector = slide.querySelector(".banner-video-image")) === null || _slide$querySelector === void 0 || _slide$querySelector.classList.remove("is-zooming");
      });
    };
    var playActiveSlide = function playActiveSlide(swiper) {
      var _swiper$slides$swiper2;
      swiper.el.querySelectorAll("video").forEach(function (video) {
        video.pause();
        video.onended = null;
      });
      var activeVideo = (_swiper$slides$swiper2 = swiper.slides[swiper.activeIndex]) === null || _swiper$slides$swiper2 === void 0 ? void 0 : _swiper$slides$swiper2.querySelector("video");
      if (activeVideo) {
        // Video slides advance when the video finishes instead of on a timer
        swiper.autoplay.stop();
        activeVideo.currentTime = 0;
        activeVideo.onended = function () {
          swiper.slideNext();
        };
        var playPromise = activeVideo.play();
        if (playPromise) {
          playPromise["catch"](function () {
            // Autoplay blocked - fall back to the timer so the slider keeps moving
            swiper.autoplay.start();
          });
        }
      } else {
        swiper.autoplay.start();
      }
    };
    new Swiper(sliderEl, {
      loop: true,
      effect: "fade",
      fadeEffect: {
        crossFade: true
      },
      slidesPerView: 1,
      autoplay: {
        delay: IMAGE_DELAY,
        disableOnInteraction: false
      },
      navigation: {
        // Mobile and desktop each render their own arrow pair
        nextEl: Array.from(block.querySelectorAll(".common-swiper-button-next")),
        prevEl: Array.from(block.querySelectorAll(".common-swiper-button-prev"))
      },
      on: {
        init: function init() {
          showActiveTitle(this);
          zoomActiveImage(this);
          playActiveSlide(this);
        },
        slideChangeTransitionStart: function slideChangeTransitionStart() {
          showActiveTitle(this);
          zoomActiveImage(this);
          playActiveSlide(this);
        },
        slideChangeTransitionEnd: function slideChangeTransitionEnd() {
          resetInactiveImages(this);
        }
      }
    });
  });
});

/***/ }),

/***/ "./resources/js/book-tour-popup.js":
/*!*****************************************!*\
  !*** ./resources/js/book-tour-popup.js ***!
  \*****************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  var select = document.querySelector(".ceo-book-tour-popup .gfield_time_ampm.ginput_container select"); // formID_fieldID
  if (select) {
    select.setAttribute("size", "2");
  }
  var btn = document.getElementById("showTimeBtn");
  var timeField = document.querySelector(".hidden-time");
  var timeFieldOption = document.querySelector(".hidden-time-option");
  if (btn && timeField) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      if (timeField.style.display === "block") {
        timeField.style.display = "none";
        if (timeFieldOption) timeFieldOption.style.display = "none";
      } else {
        timeField.style.display = "block";
        if (timeFieldOption) timeFieldOption.style.display = "block";
      }
    });
  }
  var close_button = document.querySelector(".ceo-book-tour-popup .close-button");
  var popup = document.querySelector(".ceo-book-tour-popup");
  if (close_button) {
    close_button.addEventListener("click", function () {
      if (popup) {
        var _document$querySelect;
        popup.classList.add("hidden");
        (_document$querySelect = document.querySelector("body")) === null || _document$querySelect === void 0 || (_document$querySelect = _document$querySelect.classList) === null || _document$querySelect === void 0 || _document$querySelect.remove("overflow-hidden");
      }
    });
  }
  if (popup) {
    if (window.location.hash === "#gf_2") {
      popup.classList.remove("hidden");
    } else {
      popup.classList.add("hidden");
    }
  }
  document.querySelectorAll(".book-a-tour-button").forEach(function (book_a_tour) {
    book_a_tour.addEventListener("click", function () {
      if (popup) {
        var _document$querySelect2;
        popup.classList.remove("hidden");
        (_document$querySelect2 = document.querySelector("body")) === null || _document$querySelect2 === void 0 || (_document$querySelect2 = _document$querySelect2.classList) === null || _document$querySelect2 === void 0 || _document$querySelect2.add("overflow-hidden");
      }
    });
  });
  document.querySelectorAll(".book-a-tour-button-common a").forEach(function (book_a_tour) {
    book_a_tour.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (popup) {
        var _document$querySelect3;
        popup.classList.remove("hidden");
        (_document$querySelect3 = document.querySelector("body")) === null || _document$querySelect3 === void 0 || (_document$querySelect3 = _document$querySelect3.classList) === null || _document$querySelect3 === void 0 || _document$querySelect3.add("overflow-hidden");
      }
    });
  });
  jQuery(document).on("gform_post_render", function (event, formId, currentPage) {
    gform.addFilter("gform_datepicker_options_pre_init", function (optionsObj, formId, fieldId) {
      optionsObj.minDate = 0;
      return optionsObj;
    });
    var form = document.getElementById("gform_" + formId);
    if (form) {
      var _form$querySelector, _form$querySelector2;
      var amPmRadios = form.querySelectorAll('.hidden-time-option input[type="radio"]');
      var targetTimeSelector = form.querySelector(".gfield_time_ampm select");
      var hour = (_form$querySelector = form.querySelector(".gfield_time_hour input")) === null || _form$querySelector === void 0 ? void 0 : _form$querySelector.value;
      var minute = (_form$querySelector2 = form.querySelector(".gfield_time_minute input")) === null || _form$querySelector2 === void 0 ? void 0 : _form$querySelector2.value;
      if (amPmRadios.length && targetTimeSelector) {
        amPmRadios.forEach(function (radio) {
          radio.addEventListener("change", function () {
            var _this$value,
              _document$querySelect4,
              _document$querySelect5,
              _document$querySelect6,
              _this = this;
            targetTimeSelector.value = (_this$value = this.value) === null || _this$value === void 0 ? void 0 : _this$value.toLowerCase();
            targetTimeSelector.setAttribute("value", this.value);
            targetTimeSelector.dispatchEvent(new Event("change", {
              bubbles: true
            }));
            var existing_hour = (_document$querySelect4 = document.querySelector('.ginput_container_time .gfield_time_hour input')) === null || _document$querySelect4 === void 0 ? void 0 : _document$querySelect4.value;
            var existing_minute = (_document$querySelect5 = document.querySelector('.ginput_container_time .gfield_time_minute input')) === null || _document$querySelect5 === void 0 ? void 0 : _document$querySelect5.value;
            var existing_am_pm = (_document$querySelect6 = document.querySelector('.ginput_container_time .gfield_time_minute select')) === null || _document$querySelect6 === void 0 ? void 0 : _document$querySelect6.value;
            document.querySelectorAll('.ginput_container_time input').forEach(function (input) {
              console.log(input.value);
            });
            setTimeout(function () {
              var _form$querySelector$v, _form$querySelector3, _form$querySelector$v2, _form$querySelector4;
              var hours = (_form$querySelector$v = (_form$querySelector3 = form.querySelector(".gfield_time_hour input")) === null || _form$querySelector3 === void 0 ? void 0 : _form$querySelector3.value) !== null && _form$querySelector$v !== void 0 ? _form$querySelector$v : existing_hour;
              var minutes = (_form$querySelector$v2 = (_form$querySelector4 = form.querySelector(".gfield_time_minute input")) === null || _form$querySelector4 === void 0 ? void 0 : _form$querySelector4.value) !== null && _form$querySelector$v2 !== void 0 ? _form$querySelector$v2 : existing_minute;
              var new_btn = document.getElementById("showTimeBtn");
              var new_timeField = document.querySelector(".hidden-time");
              var new_timeFieldOption = document.querySelector(".hidden-time-option");
              if (new_timeField) new_timeField.style.display = "none";
              if (new_timeFieldOption) new_timeFieldOption.style.display = "none";
              if (new_btn) new_btn.textContent = "".concat(hours === null || hours === void 0 ? void 0 : hours.padStart(2, "0"), ":").concat(minutes === null || minutes === void 0 ? void 0 : minutes.padStart(2, "0"), " ").concat(_this.value);
            }, 300);
          });
        });
      }
    }
  });

  // Tours run on weekdays only, from today. Applied straight to the popup's
  // datepicker because Gravity Forms usually builds it before the
  // gform_datepicker_options_pre_init filter above is registered. Runs on
  // mousedown/touchstart so the rules are in place before the calendar opens.
  var tourBeforeShowDay = function tourBeforeShowDay(date) {
    var day = date.getDay();
    return day === 0 || day === 6 ? [false, "ui-datepicker-weekend-disabled"] : [true, ""];
  };
  jQuery(document).on("mousedown touchstart focusin", ".ceo-book-tour-popup input.datepicker", function () {
    var $input = jQuery(this);
    if ($input.hasClass("hasDatepicker")) {
      $input.datepicker("option", {
        minDate: 0,
        beforeShowDay: tourBeforeShowDay
      });
    }
  });

  // After a successful submit only the confirmation message should show.
  jQuery(document).on("gform_confirmation_loaded", function (event, formId) {
    var _confirmation$closest;
    var confirmation = document.getElementById("gform_confirmation_wrapper_" + formId);
    confirmation === null || confirmation === void 0 || (_confirmation$closest = confirmation.closest(".ceo-book-tour-popup")) === null || _confirmation$closest === void 0 || (_confirmation$closest = _confirmation$closest.querySelector(".book-tour-description")) === null || _confirmation$closest === void 0 || _confirmation$closest.classList.add("hidden");
  });
  jQuery(document).on("click", ".datepicker", function () {
    var $input = jQuery(this);
    setTimeout(function () {
      var datepicker = jQuery("#ui-datepicker-div");
      var offsetTop = document.querySelector(".datepicker").getBoundingClientRect().top;
      var inputOffset = $input.offset();
      datepicker.css({
        top: offsetTop + $input.outerHeight(),
        left: inputOffset.left
      });
    }, 10);
  });
  document.addEventListener("click", function (event) {
    var _event$target, _event$target2, _event$target3;
    if (((_event$target = event.target) === null || _event$target === void 0 ? void 0 : _event$target.id) !== "showTimeBtn") {
      hideTimeOption();
      if (event.target.closest(".hidden-time")) {
        showTimeOption();
      }
    }
    if (((_event$target2 = event.target) === null || _event$target2 === void 0 ? void 0 : _event$target2.id) !== "showTimeBtn" && !event.target.closest(".hidden-time")) {
      if (timeField) {
        var _form$querySelector5, _form$querySelector6, _form$querySelector7;
        var form = timeField.closest("form");
        var hours = (_form$querySelector5 = form.querySelector(".gfield_time_hour input")) === null || _form$querySelector5 === void 0 ? void 0 : _form$querySelector5.value;
        var minutes = (_form$querySelector6 = form.querySelector(".gfield_time_minute input")) === null || _form$querySelector6 === void 0 ? void 0 : _form$querySelector6.value;
        var is_AM_PM = (_form$querySelector7 = form.querySelector('.hidden-time-option input[type="radio"]:checked')) === null || _form$querySelector7 === void 0 ? void 0 : _form$querySelector7.value;
        if (timeField) timeField.style.display = "none";
        if (timeFieldOption) timeFieldOption.style.display = "none";
        if (hours !== 0 || minutes !== 0) {
          btn.textContent = "".concat(hours === null || hours === void 0 ? void 0 : hours.padStart(2, "0"), ":").concat(minutes === null || minutes === void 0 ? void 0 : minutes.padStart(2, "0"), " ").concat(is_AM_PM ? is_AM_PM : "AM");
        }
      }
      hideTimeOption();
    } else if (event.target.closest(".hidden-time")) {
      showTimeOption();
    }
    if (((_event$target3 = event.target) === null || _event$target3 === void 0 ? void 0 : _event$target3.id) === "showTimeBtn") {
      var cust_timeField = document.querySelector(".hidden-time");
      var cust_timeFieldOption = document.querySelector(".hidden-time-option");
      var validation_message = document.querySelector('.hidden-time .gfield_validation_message');
      if (cust_timeField) {
        cust_timeField.style.display = "block";
      }
      if (cust_timeFieldOption) {
        var offset = document.querySelector(".common-gravity-from .hidden-time").offsetTop;
        var height = document.querySelector(".common-gravity-from .hidden-time").clientHeight;
        var total = offset + height - cust_timeFieldOption.clientHeight - 70 - (validation_message ? validation_message.clientHeight : 0);
        cust_timeFieldOption.style.top = total + "px";
        cust_timeFieldOption.style.display = "block";
      }
    }
  });
  var hideTimeOption = function hideTimeOption() {
    var new_timeFieldOption = document.querySelector(".hidden-time-option");
    var new_timeField = document.querySelector(".hidden-time");
    if (new_timeField) {
      new_timeField.style.display = "none";
    }
    if (new_timeFieldOption) {
      new_timeFieldOption.style.display = "none";
    }
  };
  var showTimeOption = function showTimeOption() {
    var new_show_time = document.querySelector(".hidden-time");
    var new_show_time_option = document.querySelector(".hidden-time-option");
    if (timeField) {
      timeField.style.display = "block";
    }
    if (timeFieldOption) {
      timeFieldOption.style.display = "block";
    }
    if (new_show_time_option) {
      new_show_time_option.style.display = "block";
    }
    if (new_show_time) {
      new_show_time.style.display = "block";
    }
  };
  document.addEventListener("gform/post_render", function (event) {
    var form = document.getElementById("gform_" + event.detail.formId);
    if (form) {
      var _form$querySelector$v3, _form$querySelector8, _form$querySelector$v4, _form$querySelector9, _document$querySelect7, _document$querySelect8, _form$querySelector$v5, _form$querySelector10;
      var amPmRadios = form.querySelectorAll('.hidden-time-option input[type="radio"]');
      var targetTimeSelector = form.querySelector(".gfield_time_ampm select");
      var hours = (_form$querySelector$v3 = (_form$querySelector8 = form.querySelector(".gfield_time_hour input")) === null || _form$querySelector8 === void 0 ? void 0 : _form$querySelector8.value) !== null && _form$querySelector$v3 !== void 0 ? _form$querySelector$v3 : existing_hour;
      var minutes = (_form$querySelector$v4 = (_form$querySelector9 = form.querySelector(".gfield_time_minute input")) === null || _form$querySelector9 === void 0 ? void 0 : _form$querySelector9.value) !== null && _form$querySelector$v4 !== void 0 ? _form$querySelector$v4 : existing_minute;
      var existing_hour = (_document$querySelect7 = document.querySelector('.ginput_container_time .gfield_time_hour input')) === null || _document$querySelect7 === void 0 ? void 0 : _document$querySelect7.value;
      var existing_minute = (_document$querySelect8 = document.querySelector('.ginput_container_time .gfield_time_minute input')) === null || _document$querySelect8 === void 0 ? void 0 : _document$querySelect8.value;
      var existing_am_pm = (_form$querySelector$v5 = (_form$querySelector10 = form.querySelector('.hidden-time-option input[type="radio"]:checked')) === null || _form$querySelector10 === void 0 ? void 0 : _form$querySelector10.value) !== null && _form$querySelector$v5 !== void 0 ? _form$querySelector$v5 : 'AM';
      setTimeout(function () {
        var _form$querySelector$v6, _form$querySelector11, _form$querySelector$v7, _form$querySelector12;
        var hours = (_form$querySelector$v6 = (_form$querySelector11 = form.querySelector(".gfield_time_hour input")) === null || _form$querySelector11 === void 0 ? void 0 : _form$querySelector11.value) !== null && _form$querySelector$v6 !== void 0 ? _form$querySelector$v6 : existing_hour;
        var minutes = (_form$querySelector$v7 = (_form$querySelector12 = form.querySelector(".gfield_time_minute input")) === null || _form$querySelector12 === void 0 ? void 0 : _form$querySelector12.value) !== null && _form$querySelector$v7 !== void 0 ? _form$querySelector$v7 : existing_minute;
        var new_btn = document.getElementById("showTimeBtn");
        var new_timeField = document.querySelector(".hidden-time");
        var new_timeFieldOption = document.querySelector(".hidden-time-option");
        if (new_timeField) new_timeField.style.display = "none";
        if (new_timeFieldOption) new_timeFieldOption.style.display = "none";
        if (new_btn) new_btn.textContent = "".concat(hours === null || hours === void 0 ? void 0 : hours.padStart(2, "0"), ":").concat(minutes === null || minutes === void 0 ? void 0 : minutes.padStart(2, "0"), " ").concat(existing_am_pm);
      }, 300);
    }
  });
});

/***/ }),

/***/ "./resources/js/booking-banner-filter.js":
/*!***********************************************!*\
  !*** ./resources/js/booking-banner-filter.js ***!
  \***********************************************/
/***/ (() => {

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) arr2[i] = arr[i]; return arr2; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : String(i); }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
document.addEventListener("DOMContentLoaded", function () {
  var i18n = window.ceoBookingFilterI18n || {};
  var ALL_LOCATIONS_LABEL = i18n.allLocations || "All Locations";
  var ALL_PLACES_LABEL = i18n.allPlaces || "All Places";
  var SERVICE_TYPE_LABEL = i18n.serviceType || "Service Type";
  var SELECT_A_LOCATION_LABEL = i18n.selectALocation || "Select a Location";
  var SHOWING_RESULT_SINGULAR = i18n.showingResultSingular || "Showing %d result";
  var SHOWING_RESULT_PLURAL = i18n.showingResultPlural || "Showing %d results";
  var root = document.querySelector(".ceo-booking-banner-filter");
  var locationCategoryDropdown = root === null || root === void 0 ? void 0 : root.querySelector(".js-booking-location-category-dropdown");
  var locationDropdown = root === null || root === void 0 ? void 0 : root.querySelector(".js-booking-location-dropdown");
  var serviceCategoryDropdown = root === null || root === void 0 ? void 0 : root.querySelector(".js-booking-service-category-dropdown");
  var locationCategoryInput = locationCategoryDropdown === null || locationCategoryDropdown === void 0 ? void 0 : locationCategoryDropdown.querySelector('input[name="location_category"]');
  var locationInput = locationDropdown === null || locationDropdown === void 0 ? void 0 : locationDropdown.querySelector('input[name="location"]');
  var serviceCategoryInput = serviceCategoryDropdown === null || serviceCategoryDropdown === void 0 ? void 0 : serviceCategoryDropdown.querySelector('input[name="service_category"]');
  var locationImage = root === null || root === void 0 ? void 0 : root.querySelector(".js-booking-location-image, .js-booking-venue-image");
  var locationTitle = root === null || root === void 0 ? void 0 : root.querySelector(".js-booking-location-title, .js-booking-venue-title");
  var locationAddressWrap = root === null || root === void 0 ? void 0 : root.querySelector(".js-booking-location-address-wrap, .js-booking-venue-address-wrap");
  var locationAddress = root === null || root === void 0 ? void 0 : root.querySelector(".js-booking-location-address, .js-booking-venue-address");
  var locationTimeWrap = root === null || root === void 0 ? void 0 : root.querySelector(".js-booking-location-time-wrap, .js-booking-venue-time-wrap");
  var locationTime = root === null || root === void 0 ? void 0 : root.querySelector(".js-booking-location-time, .js-booking-venue-time");
  var roomListRoots = Array.from(document.querySelectorAll(".ceo-serivce-room-list, .ceo-meeting-room-list"));

  /**
   * Normalize slug query params on page load to underlying dropdown values.
   */
  var normalizeQueryParams = function normalizeQueryParams() {
    var searchParams = new URLSearchParams(window.location.search);
    var locationCategoryParam = searchParams.get('location_category') || '';
    var locationParam = searchParams.get('location') || '';
    var serviceCategoryParam = searchParams.get('service_category') || '';
    var normalized = false;
    if (locationCategoryInput && locationCategoryParam) {
      var resolved = resolveSelectedValue(locationCategoryDropdown, locationCategoryInput, locationCategoryParam);
      if (resolved) {
        locationCategoryInput.value = resolved;
        normalized = true;
      }
    }
    if (locationInput && locationParam) {
      var _resolved = resolveSelectedValue(locationDropdown, locationInput, locationParam);
      if (_resolved) {
        locationInput.value = _resolved;
        normalized = true;
      }
    }
    if (serviceCategoryInput && serviceCategoryParam) {
      var _resolved2 = resolveSelectedValue(serviceCategoryDropdown, serviceCategoryInput, serviceCategoryParam);
      if (_resolved2) {
        serviceCategoryInput.value = _resolved2;
        normalized = true;
      }
    }
    return normalized;
  };

  /**
   * Update URL query parameters to persist filter selections
   */
  var normalizeSlug = function normalizeSlug(value) {
    if (!value || typeof value !== 'string') {
      return '';
    }
    return value.trim().toLowerCase();
  };
  var getDropdownSlug = function getDropdownSlug(dropdown, input) {
    if (!dropdown || !input) {
      return '';
    }

    // "0" is the empty selection, not a slug — without this it leaks into the
    // URL and the language links as ?location=0.
    if (!input.value || input.value === '0') {
      return '';
    }
    var activeItem = dropdown.querySelector("li[data-value=\"".concat(input.value, "\"]"));
    if (activeItem) {
      return activeItem.getAttribute('data-slug') || input.value;
    }
    var rawValue = input.value;
    var normalizedRaw = normalizeSlug(rawValue);
    return normalizedRaw || '';
  };
  var findDropdownItemBySlug = function findDropdownItemBySlug(dropdown, slug) {
    if (!dropdown || !slug) {
      return null;
    }
    var searchSlug = normalizeSlug(slug);
    var items = Array.from(dropdown.querySelectorAll('li'));
    return items.find(function (item) {
      return normalizeSlug(item.getAttribute('data-slug') || '') === searchSlug;
    }) || null;
  };
  var resolveSelectedValue = function resolveSelectedValue(dropdown, input, rawValue) {
    if (!input || !dropdown || !rawValue) {
      return '';
    }
    if (/^\d+$/.test(rawValue)) {
      return rawValue;
    }
    var matchedItem = findDropdownItemBySlug(dropdown, rawValue);
    if (matchedItem) {
      return matchedItem.getAttribute('data-value') || '';
    }
    var rawValueAsValue = dropdown.querySelector("li[data-value=\"".concat(rawValue, "\"]"));
    return rawValueAsValue ? rawValue : '';
  };

  /**
   * Keep the header's language links in step with the current filter.
   *
   * The filter never round-trips through the server: updateUrlParams() rewrites
   * the address bar with history.replaceState(), so PHP rendered those links
   * before any selection existed. Without this the hrefs stay bare and every
   * language switch throws the filter away.
   */
  var hasBookingDropdowns = !!(locationCategoryDropdown || locationDropdown || serviceCategoryDropdown);

  /**
   * Filters owned by the location listing block, not by this one.
   *
   * The listing keeps them in the address bar (history.replaceState), and PHP
   * renders them into the language links. Rebuilding an href from the bare
   * data-lang-switch-base drops them, so copy whatever the address bar holds now.
   * The booking date picker keeps ?date= there the same way.
   */
  var carryListingFilters = function carryListingFilters(url) {
    var current = new URLSearchParams(window.location.search);
    ["ceo_loc", "ceo_svc", "date"].forEach(function (key) {
      var value = current.get(key);
      if (value) url.searchParams.set(key, value);else url.searchParams["delete"](key);
    });
  };
  var updateLanguageSwitcherLinks = function updateLanguageSwitcherLinks(slugs) {
    // No booking dropdowns on this page means there is no selection of ours to
    // write, and the keys below belong to someone else (the listing block still
    // uses the legacy ?location=). Leave the server-rendered hrefs untouched —
    // clearing them is what made the location filter vanish on a language switch.
    if (!hasBookingDropdowns) return;
    var links = document.querySelectorAll("[data-lang-switch-base]");
    if (!links.length) return;
    links.forEach(function (link) {
      var base = link.getAttribute("data-lang-switch-base");
      if (!base) return;
      var url;
      try {
        url = new URL(base, window.location.origin);
      } catch (error) {
        return;
      }
      carryListingFilters(url);
      Object.keys(slugs).forEach(function (key) {
        if (slugs[key]) {
          url.searchParams.set(key, slugs[key]);
        } else {
          url.searchParams["delete"](key);
        }
      });
      link.setAttribute("href", url.toString());
    });
  };
  var updateUrlParams = function updateUrlParams() {
    var locationCategorySlug = getDropdownSlug(locationCategoryDropdown, locationCategoryInput);
    var locationSlug = getDropdownSlug(locationDropdown, locationInput);
    var serviceCategorySlug = getDropdownSlug(serviceCategoryDropdown, serviceCategoryInput);

    // Ahead of the early return below, so clearing a filter also clears it from
    // the language links.
    updateLanguageSwitcherLinks({
      location_category: locationCategorySlug,
      location: locationSlug,
      service_category: serviceCategorySlug
    });
    var params = new URLSearchParams();
    if (locationCategorySlug) {
      params.append('location_category', locationCategorySlug);
    }
    if (locationSlug) {
      params.append('location', locationSlug);
    }
    if (serviceCategorySlug) {
      params.append('service_category', serviceCategorySlug);
    }
    var queryString = params.toString();
    if (!queryString && window.location.search) {
      return;
    }
    var normalizedQuery = new URLSearchParams(window.location.search);
    if (locationCategorySlug) {
      normalizedQuery.set('location_category', locationCategorySlug);
    }
    if (locationSlug) {
      normalizedQuery.set('location', locationSlug);
    }
    if (serviceCategorySlug) {
      normalizedQuery.set('service_category', serviceCategorySlug);
    }
    var newUrl = normalizedQuery.toString() ? "".concat(window.location.pathname, "?").concat(normalizedQuery.toString()) : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  };
  var setVisibility = function setVisibility(element, shouldShow) {
    if (!element) return;
    element.classList.toggle("hidden", !shouldShow);
  };
  var updateLocationBanner = function updateLocationBanner() {
    if (!locationDropdown || !locationInput) return;
    var activeLocation = locationDropdown.querySelector("li[data-value=\"".concat(locationInput.value, "\"]:not(.is-hidden)"));
    var title = (activeLocation === null || activeLocation === void 0 ? void 0 : activeLocation.getAttribute("data-title")) || (activeLocation === null || activeLocation === void 0 ? void 0 : activeLocation.textContent) || SELECT_A_LOCATION_LABEL;
    var address = (activeLocation === null || activeLocation === void 0 ? void 0 : activeLocation.getAttribute("data-address")) || "";
    var time = (activeLocation === null || activeLocation === void 0 ? void 0 : activeLocation.getAttribute("data-time")) || "";
    // "All Places" has no image of its own, so fall back to the block's default image.
    var image = (activeLocation === null || activeLocation === void 0 ? void 0 : activeLocation.getAttribute("data-image")) || (locationImage === null || locationImage === void 0 ? void 0 : locationImage.getAttribute("data-default-src")) || "";
    var imageAlt = activeLocation !== null && activeLocation !== void 0 && activeLocation.getAttribute("data-image") ? activeLocation.getAttribute("data-image-alt") || title : (locationImage === null || locationImage === void 0 ? void 0 : locationImage.getAttribute("data-default-alt")) || title;
    if (locationTitle) {
      locationTitle.textContent = title;
    }
    if (locationImage && image) {
      locationImage.setAttribute("src", image);
      locationImage.setAttribute("alt", imageAlt);
    }
    if (locationAddress) {
      locationAddress.textContent = address;
    }
    setVisibility(locationAddressWrap, Boolean(address));
    if (locationTime) {
      locationTime.textContent = time;
    }
    setVisibility(locationTimeWrap, Boolean(time));
  };
  var updateRoomList = function updateRoomList() {
    var searchParams = new URLSearchParams(window.location.search);
    var selectedLocation = (locationInput === null || locationInput === void 0 ? void 0 : locationInput.value) || searchParams.get("location_id") || searchParams.get("location") || "";
    var selectedServiceCategory = (serviceCategoryInput === null || serviceCategoryInput === void 0 ? void 0 : serviceCategoryInput.value) || "";
    roomListRoots.forEach(function (roomListRoot) {
      var roomListItems = Array.from(roomListRoot.querySelectorAll(".js-room-list-item"));
      var roomListCount = roomListRoot.querySelector(".js-room-list-count");
      var roomListEmpty = roomListRoot.querySelector(".js-room-list-empty");
      var visibleCount = 0;
      roomListItems.forEach(function (item) {
        var itemLocation = item.getAttribute("data-location-id") || "";
        var itemServiceCategories = (item.getAttribute("data-service-category-ids") || "").split(",").map(function (id) {
          return id.trim();
        }).filter(Boolean);
        var matchesLocation = !selectedLocation || selectedLocation === "0" || !itemLocation || itemLocation === selectedLocation;
        var matchesServiceCategory = !selectedServiceCategory || selectedServiceCategory === "0" || itemServiceCategories.includes(selectedServiceCategory);
        var isVisible = matchesLocation && matchesServiceCategory;
        item.classList.toggle("hidden", !isVisible);
        if (isVisible) {
          visibleCount += 1;
        }
      });
      if (roomListCount) {
        var showingTemplate = visibleCount === 1 ? SHOWING_RESULT_SINGULAR : SHOWING_RESULT_PLURAL;
        roomListCount.textContent = showingTemplate.replace("%d", visibleCount);
      }
      setVisibility(roomListEmpty, visibleCount === 0);
    });
  };
  var setDropdownLabel = function setDropdownLabel(dropdown, input, fallback) {
    if (!dropdown || !input) return;
    var trigger = dropdown.querySelector(".selected-text");
    var activeItem = dropdown.querySelector("li[data-value=\"".concat(input.value, "\"]:not(.is-hidden)"));
    if (trigger) {
      trigger.textContent = activeItem ? activeItem.textContent : fallback;
    }
    dropdown.querySelectorAll("li.active:not(.is-disabled)").forEach(function (item) {
      item.classList.remove("active");
    });
    if (activeItem && !activeItem.classList.contains("is-disabled")) {
      var isLocationCategory = dropdown.classList.contains("js-booking-location-category-dropdown");
      if (!isLocationCategory) {
        activeItem.classList.add("active");
      }
    }
  };
  var filterLocationsByCategory = function filterLocationsByCategory() {
    if (!locationCategoryInput || !locationDropdown || !locationInput) return;
    var selectedCategory = locationCategoryInput.value;
    var firstAvailableLocation = null;
    var selectedLocationIsAvailable = !locationInput.value || locationInput.value === "0";
    locationDropdown.querySelectorAll("li").forEach(function (locationItem) {
      if (locationItem.getAttribute("data-value") === "0") {
        return; // Always show "All Places"
      }
      var locationCategories = (locationItem.getAttribute("data-location-category-ids") || "").split(",").map(function (id) {
        return id.trim();
      }).filter(Boolean);
      var isVisible = !selectedCategory || selectedCategory === "0" || locationCategories.includes(selectedCategory);
      locationItem.classList.toggle("is-hidden", !isVisible);
      locationItem.hidden = !isVisible;
      locationItem.setAttribute("aria-hidden", isVisible ? "false" : "true");
      if (isVisible && firstAvailableLocation === null) {
        firstAvailableLocation = locationItem;
      }
      if (isVisible && locationItem.getAttribute("data-value") === locationInput.value) {
        selectedLocationIsAvailable = true;
      }
    });
    if (!selectedLocationIsAvailable) {
      locationInput.value = "0";
      locationInput.dispatchEvent(new Event("change", {
        bubbles: true
      }));
    }
    setDropdownLabel(locationDropdown, locationInput, ALL_PLACES_LABEL);
    updateLocationBanner();
    updateRoomList();
  };
  var filterServiceCategoriesByLocation = function filterServiceCategoriesByLocation() {
    if (!locationInput || !serviceCategoryDropdown || !serviceCategoryInput) return;
    var selectedLocation = locationInput.value;
    var selectedCategoryIsAvailable = !serviceCategoryInput.value;
    serviceCategoryDropdown.querySelectorAll("li").forEach(function (categoryItem) {
      var categoryLocations = (categoryItem.getAttribute("data-location-ids") || "").split(",").map(function (id) {
        return id.trim();
      }).filter(Boolean);
      var isVisible = !selectedLocation || selectedLocation === "0" || !categoryLocations.length || categoryLocations.includes(selectedLocation);
      categoryItem.classList.toggle("is-hidden", !isVisible);
      categoryItem.hidden = !isVisible;
      categoryItem.setAttribute("aria-hidden", isVisible ? "false" : "true");
      if (isVisible && categoryItem.getAttribute("data-value") === serviceCategoryInput.value) {
        selectedCategoryIsAvailable = true;
      }
    });
    if (!selectedCategoryIsAvailable) {
      serviceCategoryInput.value = "";
      serviceCategoryInput.dispatchEvent(new Event("change", {
        bubbles: true
      }));
    }
    setDropdownLabel(serviceCategoryDropdown, serviceCategoryInput, SERVICE_TYPE_LABEL);
    updateRoomList();
  };
  var appliedFilterParams = normalizeQueryParams();
  setDropdownLabel(locationCategoryDropdown, locationCategoryInput, ALL_LOCATIONS_LABEL);
  filterLocationsByCategory();
  setDropdownLabel(locationDropdown, locationInput, ALL_PLACES_LABEL);
  updateLocationBanner();
  filterServiceCategoriesByLocation();
  var hasFilterQueryParams = function hasFilterQueryParams() {
    var searchParams = new URLSearchParams(window.location.search);
    return searchParams.has('location_category') || searchParams.has('location') || searchParams.has('service_category');
  };
  var hasResolvedSelection = function hasResolvedSelection() {
    return [locationCategoryInput, locationInput, serviceCategoryInput].some(function (input) {
      return input && input.value && input.value !== "0";
    });
  };

  // After a language switch the URL still carries the previous language's slugs
  // (the switcher forwards them as-is and PHP resolves them across languages).
  // Rewrite the URL with this language's slugs so a copied link is canonical.
  if (hasFilterQueryParams() && (appliedFilterParams || hasResolvedSelection())) {
    updateUrlParams();
  } else {
    updateLanguageSwitcherLinks({
      location_category: getDropdownSlug(locationCategoryDropdown, locationCategoryInput),
      location: getDropdownSlug(locationDropdown, locationInput),
      service_category: getDropdownSlug(serviceCategoryDropdown, serviceCategoryInput)
    });
  }
  if (locationCategoryInput) {
    locationCategoryInput.addEventListener("change", function () {
      setDropdownLabel(locationCategoryDropdown, locationCategoryInput, ALL_LOCATIONS_LABEL);
      filterLocationsByCategory();
      filterServiceCategoriesByLocation();
      updateUrlParams();
    });
    locationCategoryInput.addEventListener("input", function () {
      updateUrlParams();
    });
  }
  if (locationInput) {
    locationInput.addEventListener("change", function () {
      setDropdownLabel(locationDropdown, locationInput, ALL_PLACES_LABEL);
      updateLocationBanner();
      filterServiceCategoriesByLocation();
      updateRoomList();
      updateUrlParams();
    });
    locationInput.addEventListener("input", function () {
      updateUrlParams();
    });
  }
  if (serviceCategoryInput) {
    serviceCategoryInput.addEventListener("change", function () {
      setDropdownLabel(serviceCategoryDropdown, serviceCategoryInput, SERVICE_TYPE_LABEL);
      updateRoomList();
      updateUrlParams();
    });
    serviceCategoryInput.addEventListener("input", function () {
      updateUrlParams();
    });
  }
  updateRoomList();
  var date_picker_input = document.querySelector(".custom-date-picker");
  Datepicker.locales.en = _objectSpread(_objectSpread({}, Datepicker.locales.en), {}, {
    daysMin: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    titleFormat: "M y"
  });
  if (date_picker_input) {
    var picker = new Datepicker(date_picker_input, {
      container: '.ceo-booking-banner-filter',
      autohide: true,
      orientation: "bottom left",
      minDate: new Date()
    });

    // Rooms carry no availability data, so the date can't narrow the list;
    // it rides along on each Book Now link and pre-fills the booking form.
    var updateBookingLinksDate = function updateBookingLinksDate() {
      var selectedDate = picker.getDate();
      var dateParam = selectedDate ? Datepicker.formatDate(selectedDate, "yyyy-mm-dd") : "";
      roomListRoots.forEach(function (roomListRoot) {
        roomListRoot.querySelectorAll(".js-room-book-link").forEach(function (link) {
          var url = new URL(link.href, window.location.origin);
          if (dateParam) {
            url.searchParams.set("date", dateParam);
          } else {
            url.searchParams["delete"]("date");
          }
          link.href = url.toString();
        });
      });
    };

    // Keep ?date= in the address bar so a reload or shared link restores it.
    var updateDateUrlParam = function updateDateUrlParam() {
      var selectedDate = picker.getDate();
      var searchParams = new URLSearchParams(window.location.search);
      if (selectedDate) {
        searchParams.set("date", Datepicker.formatDate(selectedDate, "yyyy-mm-dd"));
      } else {
        searchParams["delete"]("date");
      }
      var queryString = searchParams.toString();
      window.history.replaceState({}, "", queryString ? "".concat(window.location.pathname, "?").concat(queryString) : window.location.pathname);
      updateLanguageSwitcherLinks({
        location_category: getDropdownSlug(locationCategoryDropdown, locationCategoryInput),
        location: getDropdownSlug(locationDropdown, locationInput),
        service_category: getDropdownSlug(serviceCategoryDropdown, serviceCategoryInput)
      });
    };
    var onDateChange = function onDateChange() {
      updateBookingLinksDate();
      updateDateUrlParam();
    };
    date_picker_input.addEventListener("changeDate", onDateChange);
    date_picker_input.addEventListener("change", onDateChange);
    var dateParamMatch = (new URLSearchParams(window.location.search).get("date") || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dateParamMatch) {
      var _dateParamMatch = _slicedToArray(dateParamMatch, 4),
        year = _dateParamMatch[1],
        month = _dateParamMatch[2],
        day = _dateParamMatch[3];
      // Out-of-range dates (past, or invalid) are ignored by the picker.
      picker.setDate(new Date(Number(year), Number(month) - 1, Number(day)));
      onDateChange();
    }
  }
});

/***/ }),

/***/ "./resources/js/booking.js":
/*!*********************************!*\
  !*** ./resources/js/booking.js ***!
  \*********************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  function initPhoneInputs() {
    if (typeof window.intlTelInput === "function") {
      var phoneInputs = document.querySelectorAll("#phone, .gfield--type-phone input, .ginput_container_phone input, input[type='tel']");
      var defaultCountry = window.ceoPhoneSettings && window.ceoPhoneSettings.defaultCountry || "hk";
      phoneInputs.forEach(function (input) {
        if (input.dataset.intlTelInputId || input.closest('.iti')) {
          return;
        }
        var iti = window.intlTelInput(input, {
          useFullscreenPopup: false,
          hiddenInput: function hiddenInput(telInputName) {
            return {
              phone: telInputName,
              country: telInputName + "_country"
            };
          }
        });
        iti.setCountry(defaultCountry);
        input.setAttribute('data-countrycode', iti.getSelectedCountryData().dialCode);
        input.addEventListener('countrychange', function () {
          input.setAttribute('data-countrycode', iti.getSelectedCountryData().dialCode);
        });
        input.addEventListener('input', function () {
          this.value = this.value.replace(/[^0-9.]/g, '').replace(/(\..*?)\..*/g, '$1');
          if (this.value.length > 12) {
            this.value = this.value.slice(0, 12);
          }
        });
      });
    }
  }
  initPhoneInputs();
  if (typeof jQuery !== "undefined") {
    jQuery(document).on("gform_post_render", function (event, formId, currentPage) {
      initPhoneInputs();
    });
  }
  document.querySelectorAll('.ceo-booking-form-and-image-slider input[type="date"]').forEach(function (input) {
    input.addEventListener('click', function () {
      try {
        input.showPicker();
      } catch (error) {
        console.log("Native picker not supported or blocked:", error);
      }
    });
  });
  var package_box = document.querySelector('.ceo-booking-form-and-image-slider .quantity-box .selected-value');
  if (package_box) {
    package_box.addEventListener('click', function () {
      var _package_box$closest;
      var parent = (_package_box$closest = package_box.closest('.quantity-box')) === null || _package_box$closest === void 0 ? void 0 : _package_box$closest.querySelector('ul');
      if (parent) {
        parent.classList.toggle('active');
      }
    });
  }
  document.querySelectorAll('.ceo-booking-form-and-image-slider .quantity-box ul li').forEach(function (package_li) {
    package_li.addEventListener('click', function () {
      var _package_text$classLi;
      var package_value = package_li.getAttribute('data-value');
      var parent = package_li.closest('.quantity-box');
      var package_input = parent.querySelector('input');
      var package_text = parent.querySelector('.selected-value');
      package_text === null || package_text === void 0 || (_package_text$classLi = package_text.classList) === null || _package_text$classLi === void 0 || _package_text$classLi.remove('is-placeholder');
      if (package_input) {
        package_input.value = package_value;
        package_input.dispatchEvent(new Event('change', {
          bubbles: true
        }));
      }
      if (package_text) {
        package_text.textContent = package_value;
      }
      if (parent) {
        var _parent$querySelector;
        (_parent$querySelector = parent.querySelector('ul')) === null || _parent$querySelector === void 0 || (_parent$querySelector = _parent$querySelector.classList) === null || _parent$querySelector === void 0 || _parent$querySelector.remove('active');
      }
    });
  });
  document.querySelectorAll('.ceo-booking-form-and-image-slider .date-input ').forEach(function (date_input) {
    if (date_input) {
      var datepicker = new Datepicker(date_input, {});
    }
  });
  var time_input = document.querySelector('.ceo-booking-form-and-image-slider #time');
  if (time_input) {
    time_input.addEventListener('click', function () {
      var _time_input$closest;
      var parent = (_time_input$closest = time_input.closest('.time-input-container')) === null || _time_input$closest === void 0 ? void 0 : _time_input$closest.querySelector('.custom-time-input-box');
      if (parent) {
        parent.classList.toggle('active');
      }
    });
  }
  // for time input
  var state = {
    hours: 6,
    minutes: 10,
    period: 'PM'
  };
  document.querySelectorAll('.hour-column button').forEach(function (hour_button) {
    hour_button.addEventListener('click', function () {
      var action = hour_button.getAttribute("data-action");
      changeValue('hours', Number(action));
    });
  });
  document.querySelectorAll('.minute-column button').forEach(function (hour_button) {
    hour_button.addEventListener('click', function () {
      var action = hour_button.getAttribute("data-action");
      changeValue('minutes', Number(action));
    });
  });
  document.querySelectorAll('.period-column button').forEach(function (hour_button) {
    hour_button.addEventListener('click', function () {
      var action = hour_button.getAttribute("data-action");
      setPeriod(action);
    });
  });
  function changeValue(type, change) {
    if (type === 'hours') {
      state.hours += change;
      if (state.hours > 12) state.hours = 1;
      if (state.hours < 1) state.hours = 12;
      document.getElementById('display-hours').innerText = state.hours;
      document.getElementById('input-hour').value = state.hours;
    } else if (type === 'minutes') {
      state.minutes += change;
      if (state.minutes >= 60) state.minutes = 0;
      if (state.minutes < 0) state.minutes = 59;
      // Pad minutes with a leading zero if under 10
      var displayMin = state.minutes < 10 ? '0' + state.minutes : state.minutes;
      document.getElementById('display-minutes').innerText = displayMin;
      document.getElementById('input-minute').value = displayMin;
    }
  }
  function setPeriod(p) {
    state.period = p;
    document.getElementById('input-period').value = p;
    var amBtn = document.getElementById('btn-am');
    var pmBtn = document.getElementById('btn-pm');
    if (p === 'AM') {
      amBtn.className = "flex-1 py-2 text-center transition-colors text-[#7A1C1C] bg-[#F2DEDE]";
      pmBtn.className = "flex-1 py-2 text-center transition-colors text-[#7A1C1C] bg-white";
    } else {
      amBtn.className = "flex-1 py-2 text-center transition-colors text-[#7A1C1C] bg-white";
      pmBtn.className = "flex-1 py-2 text-center transition-colors text-[#7A1C1C] bg-[#F2DEDE]";
    }
    if (time_input) {
      var _document$querySelect;
      var hour = document.getElementById('display-hours');
      var minute = document.getElementById('display-minutes');
      var time_value = "".concat(state.hours, ":").concat(state.minutes, " ").concat(p);
      time_input.value = time_value;
      time_input.setAttribute('value', time_input);
      (_document$querySelect = document.querySelector('.time-input-container .custom-time-input-box')) === null || _document$querySelect === void 0 || (_document$querySelect = _document$querySelect.classList) === null || _document$querySelect === void 0 || _document$querySelect.remove('active');
    }
  }
  window.addEventListener('click', function (event) {
    var _event$target, _event$target2;
    if (!((_event$target = event.target) !== null && _event$target !== void 0 && _event$target.closest('.time-input-container'))) {
      var _document$querySelect2;
      (_document$querySelect2 = document.querySelector('.time-input-container .custom-time-input-box')) === null || _document$querySelect2 === void 0 || (_document$querySelect2 = _document$querySelect2.classList) === null || _document$querySelect2 === void 0 || _document$querySelect2.remove('active');
    }
    if (!((_event$target2 = event.target) !== null && _event$target2 !== void 0 && _event$target2.closest('.quantity-box'))) {
      var _document$querySelect3;
      (_document$querySelect3 = document.querySelector('.quantity-box ul')) === null || _document$querySelect3 === void 0 || (_document$querySelect3 = _document$querySelect3.classList) === null || _document$querySelect3 === void 0 || _document$querySelect3.remove('active');
    }
  });
});

/***/ }),

/***/ "./resources/js/ceo-blog-list.js":
/*!***************************************!*\
  !*** ./resources/js/ceo-blog-list.js ***!
  \***************************************/
/***/ (() => {

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regeneratorRuntime() { "use strict"; /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/facebook/regenerator/blob/main/LICENSE */ _regeneratorRuntime = function _regeneratorRuntime() { return e; }; var t, e = {}, r = Object.prototype, n = r.hasOwnProperty, o = Object.defineProperty || function (t, e, r) { t[e] = r.value; }, i = "function" == typeof Symbol ? Symbol : {}, a = i.iterator || "@@iterator", c = i.asyncIterator || "@@asyncIterator", u = i.toStringTag || "@@toStringTag"; function define(t, e, r) { return Object.defineProperty(t, e, { value: r, enumerable: !0, configurable: !0, writable: !0 }), t[e]; } try { define({}, ""); } catch (t) { define = function define(t, e, r) { return t[e] = r; }; } function wrap(t, e, r, n) { var i = e && e.prototype instanceof Generator ? e : Generator, a = Object.create(i.prototype), c = new Context(n || []); return o(a, "_invoke", { value: makeInvokeMethod(t, r, c) }), a; } function tryCatch(t, e, r) { try { return { type: "normal", arg: t.call(e, r) }; } catch (t) { return { type: "throw", arg: t }; } } e.wrap = wrap; var h = "suspendedStart", l = "suspendedYield", f = "executing", s = "completed", y = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} var p = {}; define(p, a, function () { return this; }); var d = Object.getPrototypeOf, v = d && d(d(values([]))); v && v !== r && n.call(v, a) && (p = v); var g = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(p); function defineIteratorMethods(t) { ["next", "throw", "return"].forEach(function (e) { define(t, e, function (t) { return this._invoke(e, t); }); }); } function AsyncIterator(t, e) { function invoke(r, o, i, a) { var c = tryCatch(t[r], t, o); if ("throw" !== c.type) { var u = c.arg, h = u.value; return h && "object" == _typeof(h) && n.call(h, "__await") ? e.resolve(h.__await).then(function (t) { invoke("next", t, i, a); }, function (t) { invoke("throw", t, i, a); }) : e.resolve(h).then(function (t) { u.value = t, i(u); }, function (t) { return invoke("throw", t, i, a); }); } a(c.arg); } var r; o(this, "_invoke", { value: function value(t, n) { function callInvokeWithMethodAndArg() { return new e(function (e, r) { invoke(t, n, e, r); }); } return r = r ? r.then(callInvokeWithMethodAndArg, callInvokeWithMethodAndArg) : callInvokeWithMethodAndArg(); } }); } function makeInvokeMethod(e, r, n) { var o = h; return function (i, a) { if (o === f) throw new Error("Generator is already running"); if (o === s) { if ("throw" === i) throw a; return { value: t, done: !0 }; } for (n.method = i, n.arg = a;;) { var c = n.delegate; if (c) { var u = maybeInvokeDelegate(c, n); if (u) { if (u === y) continue; return u; } } if ("next" === n.method) n.sent = n._sent = n.arg;else if ("throw" === n.method) { if (o === h) throw o = s, n.arg; n.dispatchException(n.arg); } else "return" === n.method && n.abrupt("return", n.arg); o = f; var p = tryCatch(e, r, n); if ("normal" === p.type) { if (o = n.done ? s : l, p.arg === y) continue; return { value: p.arg, done: n.done }; } "throw" === p.type && (o = s, n.method = "throw", n.arg = p.arg); } }; } function maybeInvokeDelegate(e, r) { var n = r.method, o = e.iterator[n]; if (o === t) return r.delegate = null, "throw" === n && e.iterator["return"] && (r.method = "return", r.arg = t, maybeInvokeDelegate(e, r), "throw" === r.method) || "return" !== n && (r.method = "throw", r.arg = new TypeError("The iterator does not provide a '" + n + "' method")), y; var i = tryCatch(o, e.iterator, r.arg); if ("throw" === i.type) return r.method = "throw", r.arg = i.arg, r.delegate = null, y; var a = i.arg; return a ? a.done ? (r[e.resultName] = a.value, r.next = e.nextLoc, "return" !== r.method && (r.method = "next", r.arg = t), r.delegate = null, y) : a : (r.method = "throw", r.arg = new TypeError("iterator result is not an object"), r.delegate = null, y); } function pushTryEntry(t) { var e = { tryLoc: t[0] }; 1 in t && (e.catchLoc = t[1]), 2 in t && (e.finallyLoc = t[2], e.afterLoc = t[3]), this.tryEntries.push(e); } function resetTryEntry(t) { var e = t.completion || {}; e.type = "normal", delete e.arg, t.completion = e; } function Context(t) { this.tryEntries = [{ tryLoc: "root" }], t.forEach(pushTryEntry, this), this.reset(!0); } function values(e) { if (e || "" === e) { var r = e[a]; if (r) return r.call(e); if ("function" == typeof e.next) return e; if (!isNaN(e.length)) { var o = -1, i = function next() { for (; ++o < e.length;) if (n.call(e, o)) return next.value = e[o], next.done = !1, next; return next.value = t, next.done = !0, next; }; return i.next = i; } } throw new TypeError(_typeof(e) + " is not iterable"); } return GeneratorFunction.prototype = GeneratorFunctionPrototype, o(g, "constructor", { value: GeneratorFunctionPrototype, configurable: !0 }), o(GeneratorFunctionPrototype, "constructor", { value: GeneratorFunction, configurable: !0 }), GeneratorFunction.displayName = define(GeneratorFunctionPrototype, u, "GeneratorFunction"), e.isGeneratorFunction = function (t) { var e = "function" == typeof t && t.constructor; return !!e && (e === GeneratorFunction || "GeneratorFunction" === (e.displayName || e.name)); }, e.mark = function (t) { return Object.setPrototypeOf ? Object.setPrototypeOf(t, GeneratorFunctionPrototype) : (t.__proto__ = GeneratorFunctionPrototype, define(t, u, "GeneratorFunction")), t.prototype = Object.create(g), t; }, e.awrap = function (t) { return { __await: t }; }, defineIteratorMethods(AsyncIterator.prototype), define(AsyncIterator.prototype, c, function () { return this; }), e.AsyncIterator = AsyncIterator, e.async = function (t, r, n, o, i) { void 0 === i && (i = Promise); var a = new AsyncIterator(wrap(t, r, n, o), i); return e.isGeneratorFunction(r) ? a : a.next().then(function (t) { return t.done ? t.value : a.next(); }); }, defineIteratorMethods(g), define(g, u, "Generator"), define(g, a, function () { return this; }), define(g, "toString", function () { return "[object Generator]"; }), e.keys = function (t) { var e = Object(t), r = []; for (var n in e) r.push(n); return r.reverse(), function next() { for (; r.length;) { var t = r.pop(); if (t in e) return next.value = t, next.done = !1, next; } return next.done = !0, next; }; }, e.values = values, Context.prototype = { constructor: Context, reset: function reset(e) { if (this.prev = 0, this.next = 0, this.sent = this._sent = t, this.done = !1, this.delegate = null, this.method = "next", this.arg = t, this.tryEntries.forEach(resetTryEntry), !e) for (var r in this) "t" === r.charAt(0) && n.call(this, r) && !isNaN(+r.slice(1)) && (this[r] = t); }, stop: function stop() { this.done = !0; var t = this.tryEntries[0].completion; if ("throw" === t.type) throw t.arg; return this.rval; }, dispatchException: function dispatchException(e) { if (this.done) throw e; var r = this; function handle(n, o) { return a.type = "throw", a.arg = e, r.next = n, o && (r.method = "next", r.arg = t), !!o; } for (var o = this.tryEntries.length - 1; o >= 0; --o) { var i = this.tryEntries[o], a = i.completion; if ("root" === i.tryLoc) return handle("end"); if (i.tryLoc <= this.prev) { var c = n.call(i, "catchLoc"), u = n.call(i, "finallyLoc"); if (c && u) { if (this.prev < i.catchLoc) return handle(i.catchLoc, !0); if (this.prev < i.finallyLoc) return handle(i.finallyLoc); } else if (c) { if (this.prev < i.catchLoc) return handle(i.catchLoc, !0); } else { if (!u) throw new Error("try statement without catch or finally"); if (this.prev < i.finallyLoc) return handle(i.finallyLoc); } } } }, abrupt: function abrupt(t, e) { for (var r = this.tryEntries.length - 1; r >= 0; --r) { var o = this.tryEntries[r]; if (o.tryLoc <= this.prev && n.call(o, "finallyLoc") && this.prev < o.finallyLoc) { var i = o; break; } } i && ("break" === t || "continue" === t) && i.tryLoc <= e && e <= i.finallyLoc && (i = null); var a = i ? i.completion : {}; return a.type = t, a.arg = e, i ? (this.method = "next", this.next = i.finallyLoc, y) : this.complete(a); }, complete: function complete(t, e) { if ("throw" === t.type) throw t.arg; return "break" === t.type || "continue" === t.type ? this.next = t.arg : "return" === t.type ? (this.rval = this.arg = t.arg, this.method = "return", this.next = "end") : "normal" === t.type && e && (this.next = e), y; }, finish: function finish(t) { for (var e = this.tryEntries.length - 1; e >= 0; --e) { var r = this.tryEntries[e]; if (r.finallyLoc === t) return this.complete(r.completion, r.afterLoc), resetTryEntry(r), y; } }, "catch": function _catch(t) { for (var e = this.tryEntries.length - 1; e >= 0; --e) { var r = this.tryEntries[e]; if (r.tryLoc === t) { var n = r.completion; if ("throw" === n.type) { var o = n.arg; resetTryEntry(r); } return o; } } throw new Error("illegal catch attempt"); }, delegateYield: function delegateYield(e, r, n) { return this.delegate = { iterator: values(e), resultName: r, nextLoc: n }, "next" === this.method && (this.arg = t), y; } }, e; }
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { Promise.resolve(value).then(_next, _throw); } }
function _asyncToGenerator(fn) { return function () { var self = this, args = arguments; return new Promise(function (resolve, reject) { var gen = fn.apply(self, args); function _next(value) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value); } function _throw(err) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err); } _next(undefined); }); }; }
document.addEventListener("alpine:init", function () {
  Alpine.data("blogList", function () {
    var config = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
    return {
      postsHTML: "",
      paginationHTML: "",
      category: 'all',
      keyword: '',
      page: 1,
      sortBy: 'newest-to-oldest',
      postsPerPage: config.postsPerPage || 9,
      loading: false,
      error: null,
      searchTimer: null,
      init: function init() {
        var _this = this;
        this.$el.addEventListener("click", function (e) {
          var link = e.target.closest(".custom-pagination a");
          if (link && !link.classList.contains("active")) {
            e.preventDefault();
            try {
              var url = new URL(link.href, window.location.origin);
              var paged = url.searchParams.get("paged") || 1;
              _this.fetchPosts(parseInt(paged));
            } catch (err) {
              console.error("Invalid pagination URL:", err);
            }
          }
        });
      },
      getSelectedCategoryName: function getSelectedCategoryName() {
        if (this.category === "all") {
          return "All Categories";
        }
        var activeLi = this.$el.querySelector("li[data-value=\"".concat(this.category, "\"]"));
        return activeLi ? activeLi.innerText : "Categories";
      },
      getSelectedSortName: function getSelectedSortName() {
        var names = {
          "newest-to-oldest": "Newest to Oldest",
          "oldest-to-newest": "Oldest to Newest",
          "a-to-z": "Alphabetical (A-Z)",
          "z-to-a": "Alphabetical (Z-A)"
        };
        return names[this.sortBy] || "Sort By";
      },
      search: function search() {
        var _this2 = this;
        if (this.searchTimer) {
          clearTimeout(this.searchTimer);
        }
        this.searchTimer = setTimeout(function () {
          _this2.fetchPosts(1);
        }, 500);
      },
      fetchPosts: function fetchPosts() {
        var _arguments = arguments,
          _this3 = this;
        return _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee() {
          var paged, formData, response, result;
          return _regeneratorRuntime().wrap(function _callee$(_context) {
            while (1) switch (_context.prev = _context.next) {
              case 0:
                paged = _arguments.length > 0 && _arguments[0] !== undefined ? _arguments[0] : 1;
                if (!(typeof wpApiSettings === "undefined")) {
                  _context.next = 4;
                  break;
                }
                console.error("wpApiSettings is not defined. Please ensure wp_localize_script is called correctly.");
                return _context.abrupt("return");
              case 4:
                _this3.page = paged;
                _this3.loading = true;
                _this3.error = null;
                formData = new FormData();
                formData.append("action", "ceo_filter_blogs");
                formData.append("s", _this3.keyword.trim());
                formData.append('category', _this3.category);
                formData.append('paged', _this3.page);
                formData.append('sort_by', _this3.sortBy);
                formData.append('posts_per_page', _this3.postsPerPage);
                formData.append("nonce", wpApiSettings.blog_nonce);
                _context.prev = 15;
                _context.next = 18;
                return fetch(wpApiSettings.ajax_url, {
                  method: "POST",
                  body: formData
                });
              case 18:
                response = _context.sent;
                if (response.ok) {
                  _context.next = 21;
                  break;
                }
                throw new Error("Network response was not ok (".concat(response.status, ")"));
              case 21:
                _context.next = 23;
                return response.json();
              case 23:
                result = _context.sent;
                if (result.success) {
                  _this3.postsHTML = result.data.items || "";
                  _this3.paginationHTML = result.data.pagination || "";
                } else {
                  _this3.error = result.data || "Failed to load posts. Please try again.";
                }
                _context.next = 31;
                break;
              case 27:
                _context.prev = 27;
                _context.t0 = _context["catch"](15);
                console.error("Error fetching blogs:", _context.t0);
                _this3.error = "A connection error occurred. Please check your internet and try again.";
              case 31:
                _context.prev = 31;
                _this3.loading = false;
                _this3.$nextTick(function () {
                  var container = document.getElementById("blog-list-container");
                  if (container) {
                    var headerOffset = 100;
                    var elementPosition = container.getBoundingClientRect().top;
                    var offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                    window.scrollTo({
                      top: offsetPosition,
                      behavior: "smooth"
                    });
                  }
                });
                return _context.finish(31);
              case 35:
              case "end":
                return _context.stop();
            }
          }, _callee, null, [[15, 27, 31, 35]]);
        }))();
      }
    };
  });
});

/***/ }),

/***/ "./resources/js/ceo-booking-form-and-image-slider.js":
/*!***********************************************************!*\
  !*** ./resources/js/ceo-booking-form-and-image-slider.js ***!
  \***********************************************************/
/***/ (() => {

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _regeneratorRuntime() { "use strict"; /*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/facebook/regenerator/blob/main/LICENSE */ _regeneratorRuntime = function _regeneratorRuntime() { return e; }; var t, e = {}, r = Object.prototype, n = r.hasOwnProperty, o = Object.defineProperty || function (t, e, r) { t[e] = r.value; }, i = "function" == typeof Symbol ? Symbol : {}, a = i.iterator || "@@iterator", c = i.asyncIterator || "@@asyncIterator", u = i.toStringTag || "@@toStringTag"; function define(t, e, r) { return Object.defineProperty(t, e, { value: r, enumerable: !0, configurable: !0, writable: !0 }), t[e]; } try { define({}, ""); } catch (t) { define = function define(t, e, r) { return t[e] = r; }; } function wrap(t, e, r, n) { var i = e && e.prototype instanceof Generator ? e : Generator, a = Object.create(i.prototype), c = new Context(n || []); return o(a, "_invoke", { value: makeInvokeMethod(t, r, c) }), a; } function tryCatch(t, e, r) { try { return { type: "normal", arg: t.call(e, r) }; } catch (t) { return { type: "throw", arg: t }; } } e.wrap = wrap; var h = "suspendedStart", l = "suspendedYield", f = "executing", s = "completed", y = {}; function Generator() {} function GeneratorFunction() {} function GeneratorFunctionPrototype() {} var p = {}; define(p, a, function () { return this; }); var d = Object.getPrototypeOf, v = d && d(d(values([]))); v && v !== r && n.call(v, a) && (p = v); var g = GeneratorFunctionPrototype.prototype = Generator.prototype = Object.create(p); function defineIteratorMethods(t) { ["next", "throw", "return"].forEach(function (e) { define(t, e, function (t) { return this._invoke(e, t); }); }); } function AsyncIterator(t, e) { function invoke(r, o, i, a) { var c = tryCatch(t[r], t, o); if ("throw" !== c.type) { var u = c.arg, h = u.value; return h && "object" == _typeof(h) && n.call(h, "__await") ? e.resolve(h.__await).then(function (t) { invoke("next", t, i, a); }, function (t) { invoke("throw", t, i, a); }) : e.resolve(h).then(function (t) { u.value = t, i(u); }, function (t) { return invoke("throw", t, i, a); }); } a(c.arg); } var r; o(this, "_invoke", { value: function value(t, n) { function callInvokeWithMethodAndArg() { return new e(function (e, r) { invoke(t, n, e, r); }); } return r = r ? r.then(callInvokeWithMethodAndArg, callInvokeWithMethodAndArg) : callInvokeWithMethodAndArg(); } }); } function makeInvokeMethod(e, r, n) { var o = h; return function (i, a) { if (o === f) throw new Error("Generator is already running"); if (o === s) { if ("throw" === i) throw a; return { value: t, done: !0 }; } for (n.method = i, n.arg = a;;) { var c = n.delegate; if (c) { var u = maybeInvokeDelegate(c, n); if (u) { if (u === y) continue; return u; } } if ("next" === n.method) n.sent = n._sent = n.arg;else if ("throw" === n.method) { if (o === h) throw o = s, n.arg; n.dispatchException(n.arg); } else "return" === n.method && n.abrupt("return", n.arg); o = f; var p = tryCatch(e, r, n); if ("normal" === p.type) { if (o = n.done ? s : l, p.arg === y) continue; return { value: p.arg, done: n.done }; } "throw" === p.type && (o = s, n.method = "throw", n.arg = p.arg); } }; } function maybeInvokeDelegate(e, r) { var n = r.method, o = e.iterator[n]; if (o === t) return r.delegate = null, "throw" === n && e.iterator["return"] && (r.method = "return", r.arg = t, maybeInvokeDelegate(e, r), "throw" === r.method) || "return" !== n && (r.method = "throw", r.arg = new TypeError("The iterator does not provide a '" + n + "' method")), y; var i = tryCatch(o, e.iterator, r.arg); if ("throw" === i.type) return r.method = "throw", r.arg = i.arg, r.delegate = null, y; var a = i.arg; return a ? a.done ? (r[e.resultName] = a.value, r.next = e.nextLoc, "return" !== r.method && (r.method = "next", r.arg = t), r.delegate = null, y) : a : (r.method = "throw", r.arg = new TypeError("iterator result is not an object"), r.delegate = null, y); } function pushTryEntry(t) { var e = { tryLoc: t[0] }; 1 in t && (e.catchLoc = t[1]), 2 in t && (e.finallyLoc = t[2], e.afterLoc = t[3]), this.tryEntries.push(e); } function resetTryEntry(t) { var e = t.completion || {}; e.type = "normal", delete e.arg, t.completion = e; } function Context(t) { this.tryEntries = [{ tryLoc: "root" }], t.forEach(pushTryEntry, this), this.reset(!0); } function values(e) { if (e || "" === e) { var r = e[a]; if (r) return r.call(e); if ("function" == typeof e.next) return e; if (!isNaN(e.length)) { var o = -1, i = function next() { for (; ++o < e.length;) if (n.call(e, o)) return next.value = e[o], next.done = !1, next; return next.value = t, next.done = !0, next; }; return i.next = i; } } throw new TypeError(_typeof(e) + " is not iterable"); } return GeneratorFunction.prototype = GeneratorFunctionPrototype, o(g, "constructor", { value: GeneratorFunctionPrototype, configurable: !0 }), o(GeneratorFunctionPrototype, "constructor", { value: GeneratorFunction, configurable: !0 }), GeneratorFunction.displayName = define(GeneratorFunctionPrototype, u, "GeneratorFunction"), e.isGeneratorFunction = function (t) { var e = "function" == typeof t && t.constructor; return !!e && (e === GeneratorFunction || "GeneratorFunction" === (e.displayName || e.name)); }, e.mark = function (t) { return Object.setPrototypeOf ? Object.setPrototypeOf(t, GeneratorFunctionPrototype) : (t.__proto__ = GeneratorFunctionPrototype, define(t, u, "GeneratorFunction")), t.prototype = Object.create(g), t; }, e.awrap = function (t) { return { __await: t }; }, defineIteratorMethods(AsyncIterator.prototype), define(AsyncIterator.prototype, c, function () { return this; }), e.AsyncIterator = AsyncIterator, e.async = function (t, r, n, o, i) { void 0 === i && (i = Promise); var a = new AsyncIterator(wrap(t, r, n, o), i); return e.isGeneratorFunction(r) ? a : a.next().then(function (t) { return t.done ? t.value : a.next(); }); }, defineIteratorMethods(g), define(g, u, "Generator"), define(g, a, function () { return this; }), define(g, "toString", function () { return "[object Generator]"; }), e.keys = function (t) { var e = Object(t), r = []; for (var n in e) r.push(n); return r.reverse(), function next() { for (; r.length;) { var t = r.pop(); if (t in e) return next.value = t, next.done = !1, next; } return next.done = !0, next; }; }, e.values = values, Context.prototype = { constructor: Context, reset: function reset(e) { if (this.prev = 0, this.next = 0, this.sent = this._sent = t, this.done = !1, this.delegate = null, this.method = "next", this.arg = t, this.tryEntries.forEach(resetTryEntry), !e) for (var r in this) "t" === r.charAt(0) && n.call(this, r) && !isNaN(+r.slice(1)) && (this[r] = t); }, stop: function stop() { this.done = !0; var t = this.tryEntries[0].completion; if ("throw" === t.type) throw t.arg; return this.rval; }, dispatchException: function dispatchException(e) { if (this.done) throw e; var r = this; function handle(n, o) { return a.type = "throw", a.arg = e, r.next = n, o && (r.method = "next", r.arg = t), !!o; } for (var o = this.tryEntries.length - 1; o >= 0; --o) { var i = this.tryEntries[o], a = i.completion; if ("root" === i.tryLoc) return handle("end"); if (i.tryLoc <= this.prev) { var c = n.call(i, "catchLoc"), u = n.call(i, "finallyLoc"); if (c && u) { if (this.prev < i.catchLoc) return handle(i.catchLoc, !0); if (this.prev < i.finallyLoc) return handle(i.finallyLoc); } else if (c) { if (this.prev < i.catchLoc) return handle(i.catchLoc, !0); } else { if (!u) throw new Error("try statement without catch or finally"); if (this.prev < i.finallyLoc) return handle(i.finallyLoc); } } } }, abrupt: function abrupt(t, e) { for (var r = this.tryEntries.length - 1; r >= 0; --r) { var o = this.tryEntries[r]; if (o.tryLoc <= this.prev && n.call(o, "finallyLoc") && this.prev < o.finallyLoc) { var i = o; break; } } i && ("break" === t || "continue" === t) && i.tryLoc <= e && e <= i.finallyLoc && (i = null); var a = i ? i.completion : {}; return a.type = t, a.arg = e, i ? (this.method = "next", this.next = i.finallyLoc, y) : this.complete(a); }, complete: function complete(t, e) { if ("throw" === t.type) throw t.arg; return "break" === t.type || "continue" === t.type ? this.next = t.arg : "return" === t.type ? (this.rval = this.arg = t.arg, this.method = "return", this.next = "end") : "normal" === t.type && e && (this.next = e), y; }, finish: function finish(t) { for (var e = this.tryEntries.length - 1; e >= 0; --e) { var r = this.tryEntries[e]; if (r.finallyLoc === t) return this.complete(r.completion, r.afterLoc), resetTryEntry(r), y; } }, "catch": function _catch(t) { for (var e = this.tryEntries.length - 1; e >= 0; --e) { var r = this.tryEntries[e]; if (r.tryLoc === t) { var n = r.completion; if ("throw" === n.type) { var o = n.arg; resetTryEntry(r); } return o; } } throw new Error("illegal catch attempt"); }, delegateYield: function delegateYield(e, r, n) { return this.delegate = { iterator: values(e), resultName: r, nextLoc: n }, "next" === this.method && (this.arg = t), y; } }, e; }
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) { try { var info = gen[key](arg); var value = info.value; } catch (error) { reject(error); return; } if (info.done) { resolve(value); } else { Promise.resolve(value).then(_next, _throw); } }
function _asyncToGenerator(fn) { return function () { var self = this, args = arguments; return new Promise(function (resolve, reject) { var gen = fn.apply(self, args); function _next(value) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value); } function _throw(err) { asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err); } _next(undefined); }); }; }
function _createForOfIteratorHelper(o, allowArrayLike) { var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"]; if (!it) { if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") { if (it) o = it; var i = 0; var F = function F() {}; return { s: F, n: function n() { if (i >= o.length) return { done: true }; return { done: false, value: o[i++] }; }, e: function e(_e) { throw _e; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var normalCompletion = true, didErr = false, err; return { s: function s() { it = it.call(o); }, n: function n() { var step = it.next(); normalCompletion = step.done; return step; }, e: function e(_e2) { didErr = true; err = _e2; }, f: function f() { try { if (!normalCompletion && it["return"] != null) it["return"](); } finally { if (didErr) throw err; } } }; }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) arr2[i] = arr[i]; return arr2; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }
document.addEventListener("DOMContentLoaded", function () {
  if (document.querySelector(".ceo-booking-form-and-image-slider .swiper")) {
    var swiper = new Swiper(".ceo-booking-form-and-image-slider .swiper", {
      loop: true,
      speed: 2000,
      slidesPerView: 1,
      spaceBetween: 12,
      autoplay: false,
      navigation: {
        nextEl: ".ceo-booking-form-and-image-slider .common-swiper-button-next",
        prevEl: ".ceo-booking-form-and-image-slider .common-swiper-button-prev"
      }
    });
  }

  // --- Step Booking Flow Code ---
  var container = document.querySelector(".ceo-booking-form-and-image-slider");
  if (!container) return;
  var ajaxEndpoint = window.wpApiSettings && window.wpApiSettings.ajax_url || window.ajaxurl || "/wp-admin/admin-ajax.php";

  // admin-ajax.php and /wp-json/ carry no language slug, so the current
  // language travels with the request and the server switches WPML to it.
  var currentLanguage = window.wpApiSettings && window.wpApiSettings.lang || document.documentElement.getAttribute("lang") || "";

  // ?lang= lets WPML resolve the language of the request itself, which the
  // /wp-json/ and admin-ajax.php paths cannot convey on their own.
  function withLanguage(url) {
    if (!url || !currentLanguage) return url;
    var separator = url.indexOf("?") === -1 ? "?" : "&";
    return "".concat(url).concat(separator, "lang=").concat(encodeURIComponent(currentLanguage));
  }
  var selectedFormId = container.getAttribute("data-form-id");
  var formSelector = selectedFormId ? "#gform_".concat(selectedFormId) : null;

  // --- "Back" from the confirmation step ---
  // Gravity Forms replaces the form with its confirmation message after the
  // AJAX submit, so going back reloads the page and refills the fields from a
  // short-lived sessionStorage snapshot (removed as soon as it is read). The
  // reload lets GF re-initialise Turnstile, date pickers and the phone field.
  var editStorageKey = "ceoBookingEdit:".concat(window.location.pathname).concat(window.location.search);
  var EDIT_SNAPSHOT_TTL = 30 * 60 * 1000;
  var formSnapshot = null;
  var pendingEdit = null;
  try {
    var stored = JSON.parse(window.sessionStorage.getItem(editStorageKey) || "null");
    window.sessionStorage.removeItem(editStorageKey);
    if (stored && stored.formId === selectedFormId && Date.now() - stored.savedAt < EDIT_SNAPSHOT_TTL) {
      pendingEdit = stored;
    }
  } catch (e) {
    pendingEdit = null;
  }

  // Visible, user-editable controls only (no GF state, tokens or hidden fields).
  function getEditableControls(formEl) {
    return Array.from(formEl.querySelectorAll("input[id], select[id], textarea[id]")).filter(function (el) {
      var type = (el.getAttribute("type") || "").toLowerCase();
      return !["hidden", "submit", "button", "file", "password", "image", "reset"].includes(type) && !el.closest(".ceo-duration-field, .ceo-end-date-field");
    });
  }
  function captureFormSnapshot() {
    var formEl = formSelector ? document.querySelector(formSelector) : null;
    if (!formEl) return;
    var fields = {};
    getEditableControls(formEl).forEach(function (el) {
      fields[el.id] = el.type === "checkbox" || el.type === "radio" ? el.checked : el.value;
    });
    formSnapshot = fields;
  }
  function restoreFormSnapshot() {
    var formEl = formSelector ? document.querySelector(formSelector) : null;
    if (!pendingEdit || !formEl) return;
    Object.keys(pendingEdit.fields || {}).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || !formEl.contains(el)) return;
      var value = pendingEdit.fields[id];
      if (el.type === "checkbox" || el.type === "radio") {
        el.checked = !!value;
      } else {
        el.value = value;
      }
      el.dispatchEvent(new Event("input", {
        bubbles: true
      }));
      el.dispatchEvent(new Event("change", {
        bubbles: true
      }));
    });
    container.scrollIntoView({
      behavior: "auto"
    });
  }
  restoreFormSnapshot();

  // --- Meeting room duration ---
  // The Duration select is injected next to "Preferred Time" so it lives in
  // code rather than in the Gravity Form. Its value is kept here because the
  // form markup is replaced on AJAX validation and on confirmation.
  var durationConfig = null;
  try {
    durationConfig = JSON.parse(container.getAttribute("data-duration-config") || "null");
  } catch (e) {
    durationConfig = null;
  }
  var durationEnabled = !!(durationConfig && Array.isArray(durationConfig.options) && durationConfig.options.length);
  var bookingDurationMinutes = pendingEdit && getDurationOption(pendingEdit.duration) ? Number(pendingEdit.duration) : 0;
  function getDurationOption(minutes) {
    if (!durationEnabled) return null;
    return durationConfig.options.find(function (option) {
      return Number(option.value) === Number(minutes);
    }) || null;
  }
  function findPreferredTimeField(formEl) {
    var fields = Array.from(formEl.querySelectorAll(".gfield"));
    return fields.find(function (field) {
      var select = field.querySelector("select");
      return select && Array.from(select.options).some(function (option) {
        return /^\d{1,2}:\d{2}/.test(option.value || option.text);
      });
    }) || fields.find(function (field) {
      return /time/i.test((field.querySelector(".gfield_label, label") || {}).textContent || "");
    }) || null;
  }
  function setDurationError(field, message) {
    if (!field) return;
    field.classList.toggle("gfield_error", !!message);
    var messageEl = field.querySelector(".ceo-duration-validation");
    if (!message) {
      if (messageEl) messageEl.remove();
      return;
    }
    if (!messageEl) {
      messageEl = document.createElement("div");
      messageEl.className = "gfield_description validation_message gfield_validation_message ceo-duration-validation";
      field.appendChild(messageEl);
    }
    messageEl.textContent = message;
  }

  // Start time from the Preferred Time field, in minutes after midnight.
  // Handles the plain select ("9:30", 24h) and the custom picker (hour,
  // minute + AM/PM radio). Returns null when no time is chosen yet.
  function getStartTime(timeField) {
    if (!timeField) return null;
    var select = timeField.querySelector("select");
    var match = select && String(select.value || "").match(/^(\d{1,2}):(\d{2})$/);
    if (match) return {
      minutes: Number(match[1]) * 60 + Number(match[2]),
      twelveHour: false
    };
    var formEl = timeField.closest("form");
    var hour = formEl && formEl.querySelector('.hidden-time input[name$="[]"]');
    var minute = formEl && formEl.querySelectorAll('.hidden-time input[name$="[]"]')[1];
    var meridiem = formEl && formEl.querySelector('.hidden-time-option input[type="radio"]:checked');
    if (hour && hour.value !== "" && meridiem) {
      var h = Number(hour.value) % 12 + (meridiem.value === "PM" ? 12 : 0);
      return {
        minutes: h * 60 + (Number(minute && minute.value) || 0),
        twelveHour: true
      };
    }
    return null;
  }
  function formatClock(totalMinutes, twelveHour) {
    var minutesInDay = (totalMinutes % 1440 + 1440) % 1440;
    var h = Math.floor(minutesInDay / 60);
    var m = String(minutesInDay % 60).padStart(2, "0");
    if (!twelveHour) return "".concat(h, ":").concat(m);
    return "".concat(h % 12 || 12, ":").concat(m, " ").concat(h < 12 ? "AM" : "PM");
  }

  // Track the chosen duration and show the time range under the pills.
  function wireDurationRadios(formEl, field, radios, timeField) {
    // e.g. "9:00 – 10:30", once both a time and a duration are chosen.
    var rangeText = document.createElement("div");
    rangeText.className = "ceo-duration-range";
    rangeText.setAttribute("aria-live", "polite");
    field.appendChild(rangeText);
    var updateRangeText = function updateRangeText() {
      var start = getStartTime(timeField);
      rangeText.textContent = start && bookingDurationMinutes ? "".concat(formatClock(start.minutes, start.twelveHour), " \u2013 ").concat(formatClock(start.minutes + bookingDurationMinutes, start.twelveHour)) : "";
    };
    radios.forEach(function (radio) {
      radio.addEventListener("change", function () {
        bookingDurationMinutes = getDurationOption(radio.value) ? Number(radio.value) : 0;
        if (bookingDurationMinutes) setDurationError(field, "");
        updateRangeText();
      });
    });
    if (timeField) {
      formEl.addEventListener("change", updateRangeText);
      formEl.addEventListener("input", updateRangeText);
    }
    updateRangeText();
  }

  // Form 9 has a native Gravity Forms radio field with the CSS class
  // "ceo-duration-field" (values = minutes). GF validates it as required and
  // stores it on the entry; we only read it and style it as pills.
  function bindNativeDurationField(formEl, field) {
    if (field.dataset.ceoDurationBound) return;
    field.dataset.ceoDurationBound = "1";
    var radios = Array.from(field.querySelectorAll('input[type="radio"]'));
    if (bookingDurationMinutes) {
      // Restore after "Back" or a GF AJAX re-render.
      radios.forEach(function (radio) {
        radio.checked = Number(radio.value) === bookingDurationMinutes;
      });
    } else {
      var checked = radios.find(function (radio) {
        return radio.checked;
      });
      bookingDurationMinutes = checked && getDurationOption(checked.value) ? Number(checked.value) : 0;
    }
    wireDurationRadios(formEl, field, radios, findPreferredTimeField(formEl));
  }
  function injectDurationField() {
    if (!durationEnabled || !formSelector) return;
    var formEl = document.querySelector(formSelector);
    if (!formEl) return;
    var nativeField = formEl.querySelector('.gfield.ceo-duration-field:not([data-ceo-injected]) input[type="radio"]');
    if (nativeField) {
      bindNativeDurationField(formEl, nativeField.closest(".gfield"));
      return;
    }
    // Fallback when the form has no Duration field: add one ourselves.
    if (formEl.querySelector(".ceo-duration-field")) return;
    var timeField = findPreferredTimeField(formEl);
    var fieldsWrap = formEl.querySelector(".gform_fields");
    if (!timeField && !fieldsWrap) return;
    var timeLabel = timeField ? timeField.querySelector(".gfield_label, label") : null;
    var requiredMark = timeField ? timeField.querySelector(".gfield_required") : null;
    var groupLabelId = "ceo_booking_duration_label_".concat(selectedFormId);

    // Full-width row of duration pills under Preferred Date / Preferred Time.
    var field = document.createElement("div");
    field.className = "gfield gfield--type-radio gfield--width-full field_sublabel_below gfield--no-description field_description_below field_validation_below gfield_visibility_visible ceo-duration-field" + (requiredMark ? " gfield_contains_required" : "");
    field.dataset.ceoInjected = "1";

    // A <label> (no "for") so the theme's label styles apply and its
    // "(Required)" marker stays hidden, like the other fields.
    var label = document.createElement("label");
    label.className = timeLabel ? timeLabel.className : "gfield_label gform-field-label";
    label.id = groupLabelId;
    label.textContent = durationConfig.i18n.label;
    if (requiredMark) label.appendChild(requiredMark.cloneNode(true));
    var pills = document.createElement("div");
    pills.className = "ginput_container ceo-duration-pills";
    pills.setAttribute("role", "radiogroup");
    pills.setAttribute("aria-labelledby", groupLabelId);
    pills.setAttribute("aria-required", "true");
    var radios = durationConfig.options.map(function (option) {
      var pill = document.createElement("label");
      pill.className = "ceo-duration-pill";
      var radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "ceo_booking_duration_".concat(selectedFormId);
      radio.value = String(option.value);
      radio.checked = Number(option.value) === bookingDurationMinutes;
      var text = document.createElement("span");
      text.textContent = option.label;
      pill.appendChild(radio);
      pill.appendChild(text);
      pills.appendChild(pill);
      return radio;
    });
    field.appendChild(label);
    field.appendChild(pills);
    if (timeField) {
      timeField.insertAdjacentElement("afterend", field);
    } else {
      fieldsWrap.appendChild(field);
    }
    wireDurationRadios(formEl, field, radios, timeField);

    // Block Gravity Forms submission until a duration is chosen. Capture phase
    // on the form runs before the submit button's own click handler.
    var blockWithoutDuration = function blockWithoutDuration(event) {
      if (event.type === "click" && !event.target.closest('[type="submit"], .gform_button')) return;
      if (bookingDurationMinutes) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setDurationError(field, durationConfig.i18n.required);
      if (radios[0]) radios[0].focus();
    };
    formEl.addEventListener("click", blockWithoutDuration, true);
    formEl.addEventListener("submit", blockWithoutDuration, true);
  }
  if (durationEnabled && typeof jQuery !== "undefined") {
    jQuery(document).on("gform_post_render", function (event, formId) {
      if (String(formId) === String(selectedFormId)) injectDurationField();
    });
  }
  injectDurationField();

  // UAT's custom time picker (#showTimeBtn + .hidden-time / .hidden-time-option,
  // see book-tour-popup.css) positions its popup with a percentage of the form
  // height, so it drifts over the button whenever the form gets taller (e.g.
  // the Duration row). Pin it 8px below the Preferred Time button instead.
  function positionTimePopup() {
    var formEl = formSelector ? document.querySelector(formSelector) : null;
    var button = formEl && formEl.querySelector("#showTimeBtn");
    var popup = formEl && formEl.querySelector(".hidden-time");
    if (!button || !popup || getComputedStyle(popup).display === "none" || !popup.offsetParent) return;
    var parentRect = popup.offsetParent.getBoundingClientRect();
    var top = Math.round(button.getBoundingClientRect().bottom - parentRect.top + 8);
    popup.style.top = "".concat(top, "px");
    var meridiem = formEl.querySelector(".hidden-time-option");
    var hourInput = popup.querySelector(".ginput_container_time input");
    if (meridiem && hourInput) {
      // AM/PM toggle sits 17px under the hour/minute inputs (original design spacing).
      var inputsBottom = hourInput.getBoundingClientRect().bottom - popup.getBoundingClientRect().top;
      meridiem.style.top = "".concat(Math.round(top + inputsBottom + 17), "px");
    }
  }
  // Runs after book-tour-popup.js has shown the popup on the same click.
  document.addEventListener("click", function (event) {
    if (event.target && event.target.closest && event.target.closest("#showTimeBtn")) {
      requestAnimationFrame(positionTimePopup);
    }
  });
  var positionFrame = 0;
  window.addEventListener("resize", function () {
    cancelAnimationFrame(positionFrame);
    positionFrame = requestAnimationFrame(positionTimePopup);
  });

  // --- Date range (private office, coworking, virtual office) ---
  // "Preferred Date" becomes the start date and an injected "End Date" field
  // follows it. Dates are kept here (as local midnight Date objects) because
  // the form markup is replaced on AJAX validation and on confirmation.
  var dateRangeConfig = null;
  try {
    dateRangeConfig = JSON.parse(container.getAttribute("data-date-range-config") || "null");
  } catch (e) {
    dateRangeConfig = null;
  }
  var dateRangeEnabled = !!dateRangeConfig;
  var rangeState = {
    start: null,
    end: null,
    startText: "",
    endText: ""
  };
  if (pendingEdit && /^\d{4}-\d{2}-\d{2}$/.test(pendingEdit.endDate || "")) {
    var _pendingEdit$endDate$ = pendingEdit.endDate.split("-").map(Number),
      _pendingEdit$endDate$2 = _slicedToArray(_pendingEdit$endDate$, 3),
      y = _pendingEdit$endDate$2[0],
      m = _pendingEdit$endDate$2[1],
      d = _pendingEdit$endDate$2[2];
    rangeState.end = new Date(y, m - 1, d);
  }
  function toIsoDate(date) {
    if (!date) return "";
    var pad = function pad(n) {
      return String(n).padStart(2, "0");
    };
    return "".concat(date.getFullYear(), "-").concat(pad(date.getMonth() + 1), "-").concat(pad(date.getDate()));
  }

  // Parse a Gravity Forms date input value using the format class GF puts on it (mdy, dmy, ymd_dash, ...).
  function parseGfDate(input) {
    if (!input || !input.value) return null;
    if (typeof jQuery !== "undefined" && jQuery(input).hasClass("hasDatepicker")) {
      var picked = jQuery(input).datepicker("getDate");
      if (picked) return new Date(picked.getFullYear(), picked.getMonth(), picked.getDate());
    }
    var parts = input.value.trim().split(/[^\d]+/).map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    var y, m, d;
    if (input.type === "date" || /\bymd/.test(input.className) || String(parts[0]).length === 4) {
      var _parts = _slicedToArray(parts, 3);
      y = _parts[0];
      m = _parts[1];
      d = _parts[2];
    } else if (/\bdmy/.test(input.className)) {
      var _parts2 = _slicedToArray(parts, 3);
      d = _parts2[0];
      m = _parts2[1];
      y = _parts2[2];
    } else {
      // GF default: mdy
      var _parts3 = _slicedToArray(parts, 3);
      m = _parts3[0];
      d = _parts3[1];
      y = _parts3[2];
    }
    var date = new Date(y, m - 1, d);
    return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d ? date : null;
  }

  // Must match ceo_suite_count_date_range_units() in functions.php (end date inclusive, months rounded up).
  function countRangeUnits(start, end) {
    if (!start || !end || end < start) return 0;
    var endExclusive = new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1);
    if (dateRangeConfig.unit === "month") {
      var months = (endExclusive.getFullYear() - start.getFullYear()) * 12 + (endExclusive.getMonth() - start.getMonth());
      if (endExclusive.getDate() > start.getDate()) months++;
      return Math.max(1, months);
    }
    var utc = function utc(date) {
      return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    };
    return Math.max(1, Math.round((utc(endExclusive) - utc(start)) / 86400000));
  }
  function formatRangeUnits(units) {
    var template = units === 1 ? dateRangeConfig.i18n.one : dateRangeConfig.i18n.many;
    return template.replace("%d", units);
  }
  function setFieldError(field, message) {
    if (!field) return;
    field.classList.toggle("gfield_error", !!message);
    var messageEl = field.querySelector(".ceo-range-validation");
    if (!message) {
      if (messageEl) messageEl.remove();
      return;
    }
    if (!messageEl) {
      messageEl = document.createElement("div");
      messageEl.className = "gfield_description validation_message gfield_validation_message ceo-range-validation";
      field.appendChild(messageEl);
    }
    messageEl.textContent = message;
  }
  function hidePackageField(formEl) {
    if (!dateRangeConfig.hidePackage) return;
    formEl.querySelectorAll(".gfield").forEach(function (field) {
      var label = field.querySelector(".gfield_label, label");
      if (label && /package/i.test(label.textContent || "") && field.querySelector("select")) {
        field.style.display = "none";
        field.classList.add("ceo-hidden-package-field");
      }
    });
  }
  function injectEndDateField() {
    if (!dateRangeEnabled || !formSelector) return;
    var formEl = document.querySelector(formSelector);
    if (!formEl) return;
    hidePackageField(formEl);
    if (formEl.querySelector(".ceo-end-date-field")) return;
    var startInput = formEl.querySelector('.ginput_container_date input:not([type="hidden"])');
    var startField = startInput ? startInput.closest(".gfield") : null;
    if (!startField) return;

    // Relabel "Preferred Date" to "Start Date", keeping the required marker.
    var startLabel = startField.querySelector(".gfield_label, label");
    if (startLabel) {
      var textNode = Array.from(startLabel.childNodes).find(function (node) {
        return node.nodeType === 3 && node.textContent.trim();
      });
      if (textNode) textNode.textContent = dateRangeConfig.i18n.startLabel;
    }
    var fieldId = "ceo_booking_end_date_".concat(selectedFormId);
    var field = document.createElement("div");
    field.className = startField.className.replace(/\bgfield_error\b/g, "").trim();
    field.classList.add("ceo-end-date-field");
    var label = document.createElement("label");
    label.className = startLabel ? startLabel.className : "gfield_label gform-field-label";
    label.setAttribute("for", fieldId);
    label.textContent = dateRangeConfig.i18n.endLabel;
    var requiredMark = startField.querySelector(".gfield_required");
    if (requiredMark) label.appendChild(requiredMark.cloneNode(true));
    var inputWrap = document.createElement("div");
    inputWrap.className = startInput.parentElement.className;
    var endInput = document.createElement("input");
    endInput.id = fieldId;
    endInput.type = "text";
    endInput.autocomplete = "off";
    endInput.readOnly = true;
    endInput.setAttribute("aria-required", "true");
    // Same classes as the start input (so the same GF styling applies), minus
    // the markers GF/jQuery UI set once a picker is attached.
    endInput.className = startInput.className.replace(/\b(hasDatepicker|initialized)\b/g, "").replace(/\s+/g, " ").trim();
    endInput.placeholder = startInput.placeholder || "";
    inputWrap.appendChild(endInput);
    field.appendChild(label);
    field.appendChild(inputWrap);
    startField.insertAdjacentElement("afterend", field);
    var $start = typeof jQuery !== "undefined" ? jQuery(startInput) : null;
    // Decide by jQuery UI being loaded, not by whether GF has initialised the
    // start picker yet (it may not have when this runs). The native
    // type="date" fallback drew a second chevron next to the theme's one.
    var usePicker = !!($start && typeof jQuery.fn.datepicker === "function");
    var $end = usePicker ? jQuery(endInput) : null;
    // jQuery UI format matching the GF date format class on the start input.
    var gfFormatClass = (startInput.className.match(/\b(mdy|dmy|dmy_dash|dmy_dot|ymd_slash|ymd_dash|ymd_dot)\b/) || [])[1] || "mdy";
    var pickerFormat = {
      mdy: "mm/dd/yy",
      dmy: "dd/mm/yy",
      dmy_dash: "dd-mm-yy",
      dmy_dot: "dd.mm.yy",
      ymd_slash: "yy/mm/dd",
      ymd_dash: "yy-mm-dd",
      ymd_dot: "yy.mm.dd"
    }[gfFormatClass];
    var readStart = function readStart() {
      rangeState.start = parseGfDate(startInput);
      rangeState.startText = startInput.value.trim();
      if (usePicker) {
        jQuery(endInput).datepicker("option", "minDate", rangeState.start || 0);
      } else {
        endInput.min = toIsoDate(rangeState.start);
      }
      // Drop an end date that is now before the start date.
      if (rangeState.end && rangeState.start && rangeState.end < rangeState.start) {
        rangeState.end = null;
        rangeState.endText = "";
        endInput.value = "";
      }
    };
    var readEnd = function readEnd() {
      rangeState.end = usePicker && $end.hasClass("hasDatepicker") ? $end.datepicker("getDate") : parseGfDate(endInput);
      rangeState.endText = endInput.value.trim();
      if (rangeState.end) setFieldError(field, "");
    };
    if (usePicker && typeof window.gformInitSingleDatepicker === "function") {
      // Let Gravity Forms build the picker so it gets the same format, theme
      // classes and positioning as the start date.
      window.gformInitSingleDatepicker($end);
      if (!$end.hasClass("hasDatepicker")) {
        $end.datepicker({
          dateFormat: pickerFormat,
          minDate: 0
        });
      }
      $end.on("change", readEnd);
    } else if (usePicker) {
      // No GF datepicker helper: plain jQuery UI with the start field's format.
      $end.datepicker({
        dateFormat: pickerFormat,
        firstDay: $start.hasClass("hasDatepicker") ? $start.datepicker("option", "firstDay") : 0,
        minDate: 0,
        showOtherMonths: true,
        selectOtherMonths: true,
        changeMonth: true,
        changeYear: true,
        beforeShow: function beforeShow(input, inst) {
          var startInst = $start.data("datepicker");
          if (startInst && startInst.dpDiv) inst.dpDiv.addClass(startInst.dpDiv.attr("class") || "");
        },
        onSelect: readEnd
      });
    } else {
      endInput.type = "date";
      endInput.readOnly = false;
      endInput.min = toIsoDate(new Date());
      endInput.addEventListener("change", readEnd);
    }

    // Restore after a Gravity Forms AJAX re-render.
    if (rangeState.end) {
      if (usePicker) {
        jQuery(endInput).datepicker("setDate", rangeState.end);
      } else {
        endInput.value = toIsoDate(rangeState.end);
      }
    }
    startInput.addEventListener("change", readStart);
    if ($start) $start.on("change", readStart);
    readStart();

    // Block Gravity Forms submission without a valid end date (capture phase runs
    // before the submit button's own click handler).
    var blockWithoutEndDate = function blockWithoutEndDate(event) {
      if (event.type === "click" && !event.target.closest('[type="submit"], .gform_button')) return;
      readStart();
      if (!rangeState.start) return; // Let Gravity Forms report the missing start date.
      var message = "";
      if (!rangeState.end) {
        message = dateRangeConfig.i18n.required;
      } else if (rangeState.end < rangeState.start) {
        message = dateRangeConfig.i18n.endBeforeStart;
      }
      if (!message) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setFieldError(field, message);
      endInput.focus();
    };
    formEl.addEventListener("click", blockWithoutEndDate, true);
    formEl.addEventListener("submit", blockWithoutEndDate, true);
  }
  if (dateRangeEnabled && typeof jQuery !== "undefined") {
    jQuery(document).on("gform_post_render", function (event, formId) {
      if (String(formId) === String(selectedFormId)) injectEndDateField();
    });
  }
  injectEndDateField();

  // Pre-fill the date picked on the meeting room filter (?date=yyyy-mm-dd).
  var prefillDateMatch = (new URLSearchParams(window.location.search).get("date") || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  function prefillBookingDate() {
    if (!prefillDateMatch || typeof jQuery === "undefined") return;
    var _prefillDateMatch = _slicedToArray(prefillDateMatch, 4),
      year = _prefillDateMatch[1],
      month = _prefillDateMatch[2],
      day = _prefillDateMatch[3];
    var prefillDate = new Date(Number(year), Number(month) - 1, Number(day));
    if (prefillDate.getMonth() !== Number(month) - 1) return;
    jQuery(container).find(".ginput_container_date input:not([type=hidden])").each(function () {
      var $input = jQuery(this);
      if ($input.val()) return;
      if ($input.hasClass("hasDatepicker")) {
        // Lets Gravity Forms format the date in the field's own format.
        $input.datepicker("setDate", prefillDate);
      } else {
        $input.val("".concat(month, "/").concat(day, "/").concat(year));
      }
      $input.trigger("change");
    });
  }
  if (typeof jQuery !== "undefined") {
    jQuery(document).on("gform_post_render", prefillBookingDate);
  }
  prefillBookingDate();
  function getGravityFormValue(form, selectors) {
    var _iterator = _createForOfIteratorHelper(selectors),
      _step;
    try {
      for (_iterator.s(); !(_step = _iterator.n()).done;) {
        var selector = _step.value;
        var field = form.find(selector).first();
        if (field.length) {
          var value = field.val();
          if (value) {
            return String(value).trim();
          }
        }
      }
    } catch (err) {
      _iterator.e(err);
    } finally {
      _iterator.f();
    }
    return "";
  }
  function getControlValue(control) {
    if (!control || !control.length) {
      return "";
    }
    if (control.is("select")) {
      return control.find("option:selected").text().trim() || control.val() || "";
    }
    var value = control.val();
    return value ? String(value).trim() : "";
  }
  function getFieldValueByLabel(form, labelMatcher) {
    var normalizedMatcher = labelMatcher.toLowerCase();
    var value = "";
    form.find("label").each(function () {
      var labelText = jQuery(this).text().trim().toLowerCase();
      if (labelText.indexOf(normalizedMatcher) === -1) {
        return;
      }
      var fieldWrapper = jQuery(this).closest(".gfield");
      var fieldControl = fieldWrapper.find('input:not([type="hidden"]), select, textarea').first();
      if (fieldControl.length) {
        value = getControlValue(fieldControl);
        return false;
      }
    });
    return value;
  }
  function getTimeValue(form) {
    var timeParts = form.find('[name$="[]"]').map(function () {
      var val = jQuery(this).val();
      return val ? String(val).trim() : "";
    }).get().filter(Boolean);
    if (timeParts.length) {
      if (timeParts.length >= 3) {
        return "".concat(timeParts[0], ":").concat(timeParts[1], " ").concat(timeParts[2]);
      }
      if (timeParts.length === 2) {
        return "".concat(timeParts[0], ":").concat(timeParts[1]);
      }
      return timeParts[0];
    }
    return getFieldValueByLabel(form, "Preferred Time") || getFieldValueByLabel(form, "Time") || getGravityFormValue(form, ['.ginput_container_time input', '.gfield_time_hour input', '.gfield_time_minute input', '.gfield_time_ampm select', 'input[name*="time"]', 'select[name*="time"]', '#time']);
  }
  function getFormDetail(form, formId, fallbackQty) {
    if (formId === "9") {
      return {
        label: "Preferred Time",
        value: getTimeValue(form) || "Not Selected"
      };
    }
    if (formId === "7" && dateRangeEnabled && dateRangeConfig.hidePackage) {
      // Private office: the package field is hidden, so there is no package to report.
      return {
        label: "",
        value: ""
      };
    }
    if (formId === "7") {
      var fallbackField = form.find('select[name="input_7"], input[name="input_7"], select[name="input_8"], input[name="input_8"], select[name="input_9"], input[name="input_9"]').filter(function () {
        var val = jQuery(this).val();
        var labelText = jQuery(this).closest('.gfield').find('label').text().toLowerCase();
        return val && labelText.indexOf('quantity') === -1;
      }).first();
      return {
        label: "Virtual Office Package",
        value: getFieldValueByLabel(form, "Virtual Office Package") || getFieldValueByLabel(form, "Package") || getFieldValueByLabel(form, "Virtual Office") || getFieldValueByLabel(form, "Office") || (fallbackField.length ? getControlValue(fallbackField) : "") || "Not Selected"
      };
    }
    return {
      label: "Quantity",
      value: fallbackQty || "1"
    };
  }
  function syncBookingDataFromForm(form) {
    if (!form || !form.length) {
      return {};
    }
    var firstName = getGravityFormValue(form, ['input[name="input_2"][type!="hidden"]', 'input[name="input_1"][type!="hidden"]', '.ginput_container_name input:first', 'input[name*="first"]', 'input[placeholder*="First"]']);
    var lastName = getGravityFormValue(form, ['input[name="input_3"][type!="hidden"]', '.ginput_container_name input:last', 'input[name*="last"]', 'input[placeholder*="Last"]']);
    var email = getGravityFormValue(form, ['input[type="email"]', '.ginput_container_email input', 'input[name*="email"]']);
    var phone = getGravityFormValue(form, ['input[name="input_5"][type="hidden"]', '.ginput_container_phone input', 'input[type="tel"]', 'input[name*="phone"]']);
    var date = getGravityFormValue(form, ['input[name="input_6"][type!="hidden"]', '.ginput_container_date input', 'input.datepicker', 'input[name*="date"]', 'input[id*="date"]']);
    var qty = '1';
    if (selectedFormId === '6') {
      var qtyField = form.find('[name="input_7"]:not([type="hidden"]), input[type="number"], select[name*="quantity"]').filter(function () {
        var labelText = jQuery(this).closest('.gfield').find('label').text().toLowerCase();
        return labelText.indexOf('quantity') !== -1 || this.name.indexOf('quantity') !== -1;
      }).first();
      if (qtyField.length) {
        qty = qtyField.val() || '1';
      }
    }
    var detail = getFormDetail(form, selectedFormId, qty);

    // Store all data at once using batch data() call
    jQuery(container).data({
      "booking-firstname": firstName,
      "booking-lastname": lastName,
      "booking-email": email,
      "booking-phone": phone,
      "booking-date": date,
      "booking-quantity": qty,
      "booking-detail-label": detail.label,
      "booking-detail-value": detail.value
    });
    return {
      firstName: firstName,
      lastName: lastName,
      email: email,
      phone: phone,
      date: date,
      qty: qty,
      detailLabel: detail.label,
      detailValue: detail.value
    };
  }
  function getSelectedPaymentMethod() {
    var checked = container.querySelector('input[name="payment_method"]:checked');
    return checked ? checked.value : "";
  }
  function goToStep(stepNum) {
    var startTime = performance.now();
    var heading = container.querySelector(".js-booking-heading");
    if (heading) {
      heading.textContent = heading.getAttribute(stepNum === 2 ? "data-step2-title" : "data-step1-title") || heading.textContent;
    }

    // Update progress bar - batch DOM operations
    var stepButtons = container.querySelectorAll(".booking-steps button");
    stepButtons.forEach(function (btn) {
      var step = parseInt(btn.getAttribute("data-step"));
      btn.classList.remove("active", "selected");
      if (step === stepNum) {
        btn.classList.add("active");
      } else if (step < stepNum) {
        btn.classList.add("selected");
      }
    });

    // Update step content visibility
    var stepContents = container.querySelectorAll(".booking-step-content");
    stepContents.forEach(function (content) {
      var step = parseInt(content.getAttribute("data-step"));
      if (step === stepNum) {
        content.classList.remove("hidden");
        content.classList.add("block", "active");
      } else {
        content.classList.add("hidden");
        content.classList.remove("block", "active");
      }
    });

    // Scroll to top - use auto instead of smooth to avoid animation delay
    container.scrollIntoView({
      behavior: "auto"
    });
    var endTime = performance.now();
  }

  // Back button - go back to step 1
  var backBtn = container.querySelector(".js-step2-back-btn");
  if (backBtn) {
    backBtn.addEventListener("click", function (e) {
      e.preventDefault();

      // Form still on the page (no GF confirmation yet): just show it again.
      if (formSelector && document.querySelector(formSelector)) {
        goToStep(1);
        return;
      }
      try {
        window.sessionStorage.setItem(editStorageKey, JSON.stringify({
          formId: selectedFormId,
          savedAt: Date.now(),
          fields: formSnapshot || {},
          duration: bookingDurationMinutes || 0,
          endDate: toIsoDate(rangeState.end)
        }));
      } catch (err) {
        // Storage blocked (private mode etc.): reload with an empty form.
      }
      window.location.reload();
    });
  }

  // Final Checkout button
  var finalBtn = container.querySelector(".js-final-book-btn");
  if (finalBtn) {
    finalBtn.addEventListener("click", function (e) {
      var _window$wpApiSettings;
      e.preventDefault();
      var $container = jQuery(container);

      // Get data from stored jQuery data attributes
      var productId = $container.attr("data-product-id") || "";
      var locationId = $container.attr("data-location-id") || "";
      var firstName = $container.data("booking-firstname") || "";
      var lastName = $container.data("booking-lastname") || "";
      var email = $container.data("booking-email") || "";
      var phone = $container.data("booking-phone") || "";
      var bookingDate = $container.data("booking-date") || "";
      var qty = $container.data("booking-quantity") || "1";
      var bookingDetailLabel = $container.data("booking-detail-label") || "";
      var bookingDetailValue = $container.data("booking-detail-value") || "";
      var paymentMethod = getSelectedPaymentMethod();

      // Validate required fields
      if (!firstName || !lastName || !email) {
        alert("Error: Form data not found. Please complete Step 1 first.");
        return;
      }
      if (!productId) {
        alert("Error: Product ID not found. Please refresh and try again.");
        return;
      }
      if (durationEnabled && !bookingDurationMinutes) {
        alert("Error: " + durationConfig.i18n.required);
        goToStep(1);
        return;
      }
      if (dateRangeEnabled && !countRangeUnits(rangeState.start, rangeState.end)) {
        alert("Error: " + dateRangeConfig.i18n.required);
        goToStep(1);
        return;
      }

      // Disable button
      finalBtn.disabled = true;
      finalBtn.innerHTML = '<span class="inline-block transition-all duration-300">Processing...</span>';

      // Create order via REST API when available, otherwise fall back to AJAX.
      var payload = {
        product_id: productId,
        location_id: locationId,
        quantity: qty,
        input_2: firstName,
        input_3: lastName,
        input_4: email,
        input_5: phone,
        input_6: bookingDate,
        input_7: paymentMethod,
        booking_detail_label: bookingDetailLabel,
        booking_detail_value: bookingDetailValue,
        booking_form_id: selectedFormId || "",
        booking_duration: durationEnabled ? bookingDurationMinutes : "",
        booking_start_date: dateRangeEnabled ? toIsoDate(rangeState.start) : "",
        booking_end_date: dateRangeEnabled ? toIsoDate(rangeState.end) : "",
        lang: currentLanguage
      };
      var restEndpoint = window.wpApiSettings && window.wpApiSettings.root ? "".concat(window.wpApiSettings.root.replace(/\/$/, ''), "/ceo/v1/create-booking-order") : '';
      var requestOptions = restEndpoint ? {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-WP-Nonce": ((_window$wpApiSettings = window.wpApiSettings) === null || _window$wpApiSettings === void 0 ? void 0 : _window$wpApiSettings.nonce) || ""
        },
        body: JSON.stringify(payload)
      } : {
        method: "POST",
        body: function () {
          var data = new FormData();
          data.append("action", "create_booking_order");
          data.append("product_id", productId);
          data.append("location_id", locationId);
          data.append("quantity", qty);
          data.append("input_2", firstName);
          data.append("input_3", lastName);
          data.append("input_4", email);
          data.append("input_5", phone);
          data.append("input_6", bookingDate);
          data.append("input_7", paymentMethod);
          data.append("booking_detail_label", bookingDetailLabel);
          data.append("booking_detail_value", bookingDetailValue);
          data.append("booking_form_id", selectedFormId || "");
          data.append("booking_duration", durationEnabled ? bookingDurationMinutes : "");
          data.append("booking_start_date", dateRangeEnabled ? toIsoDate(rangeState.start) : "");
          data.append("booking_end_date", dateRangeEnabled ? toIsoDate(rangeState.end) : "");
          data.append("lang", currentLanguage);
          return data;
        }()
      };
      fetch(withLanguage(restEndpoint || ajaxEndpoint), requestOptions).then( /*#__PURE__*/function () {
        var _ref = _asyncToGenerator( /*#__PURE__*/_regeneratorRuntime().mark(function _callee(response) {
          var result;
          return _regeneratorRuntime().wrap(function _callee$(_context) {
            while (1) switch (_context.prev = _context.next) {
              case 0:
                _context.next = 2;
                return response.json();
              case 2:
                result = _context.sent;
                if (!(!response.ok && result !== null && result !== void 0 && result.code)) {
                  _context.next = 5;
                  break;
                }
                throw new Error(result.message || "Unable to create booking order.");
              case 5:
                return _context.abrupt("return", result);
              case 6:
              case "end":
                return _context.stop();
            }
          }, _callee);
        }));
        return function (_x) {
          return _ref.apply(this, arguments);
        };
      }()).then(function (result) {
        var _result$data, _result$data2, _result$data3;
        var checkoutUrl = result.checkout_url || ((_result$data = result.data) === null || _result$data === void 0 ? void 0 : _result$data.checkout_url) || ((_result$data2 = result.data) === null || _result$data2 === void 0 ? void 0 : _result$data2.redirect) || "";
        var isSuccess = result.success === true || !result.success && !result.code && !!checkoutUrl;
        if (isSuccess && checkoutUrl) {
          window.location.href = checkoutUrl;
          return;
        }
        throw new Error(result.message || ((_result$data3 = result.data) === null || _result$data3 === void 0 ? void 0 : _result$data3.message) || "Unknown error");
      })["catch"](function (error) {
        console.error("Error:", error);
        finalBtn.disabled = false;
        finalBtn.innerHTML = '<span class="inline-block transition-all duration-300">Book Now</span>';
        alert("Error: " + (error.message || "Error processing booking. Please try again."));
      });
    });
  }

  // Debounce function - prevents excessive function calls during rapid input
  function debounce(func, wait) {
    var timeout;
    return function () {
      var _this = this;
      for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
        args[_key] = arguments[_key];
      }
      clearTimeout(timeout);
      timeout = setTimeout(function () {
        return func.apply(_this, args);
      }, wait);
    };
  }

  // Keep the step 2 summary in sync while the user edits Step 1.
  // Attach directly to form (not document) with debouncing for better performance
  var form = formSelector ? jQuery(formSelector) : jQuery();
  if (form.length) {
    var debouncedSync = debounce(function () {
      var syncStart = performance.now();
      var values = syncBookingDataFromForm(form);
      var syncEnd = performance.now();
      // console.log("Gravity Form capture:", values, `(${(syncEnd - syncStart).toFixed(2)}ms)`);
    }, 500); // Wait 500ms after last input before syncing

    form.on("input change", "input, select, textarea", debouncedSync);
  }

  // Snapshot the details on submit so "Back" can refill them. Document-level
  // capture runs before Gravity Forms swaps the form for its confirmation.
  if (formSelector) {
    var snapshotOnSubmit = function snapshotOnSubmit(event) {
      if (!event.target.closest || !event.target.closest(formSelector)) return;
      if (event.type === "click" && !event.target.closest('[type="submit"], .gform_button')) return;
      captureFormSnapshot();
    };
    document.addEventListener("click", snapshotOnSubmit, true);
    document.addEventListener("submit", snapshotOnSubmit, true);
  }
  if (formSelector) {
    jQuery(document).on("submit", formSelector, function () {
      syncBookingDataFromForm(jQuery(this));
    });
  }

  // Transition to step 2 on Gravity Forms AJAX success
  jQuery(document).on("gform_confirmation_loaded", function (event, loadedFormId) {
    if (!selectedFormId || String(loadedFormId) !== selectedFormId) {
      return;
    }
    var startTime = performance.now();
    var $container = jQuery(container);
    var form = formSelector ? jQuery(formSelector) : jQuery();
    var values = syncBookingDataFromForm(form);
    var firstName = $container.data("booking-firstname") || values.firstName || "";
    var lastName = $container.data("booking-lastname") || values.lastName || "";
    var email = $container.data("booking-email") || values.email || "";
    var phone = $container.data("booking-phone") || values.phone || "";
    var date = $container.data("booking-date") || values.date || "";
    var qty = $container.data("booking-quantity") || values.qty || "1";
    var location = $container.attr("data-location") || "";
    var price = parseFloat($container.attr("data-price")) || 0;
    var currency = $container.attr("data-currency") || "RM";

    /**
     * Format a numeric amount using WooCommerce's currency settings passed
     * via data-price-format (symbol, position, separators, decimals).
     * Matches the output of PHP's wc_price() exactly.
     *
     * @param {number} amount
     * @returns {string}
     */
    function wcFormatPrice(amount) {
      var fmt = {};
      try {
        var raw = $container.attr("data-price-format");
        if (raw) fmt = JSON.parse(raw);
      } catch (e) {}
      var symbol = fmt.currency_symbol || currency;
      var pos = fmt.currency_pos || "left";
      var decSep = fmt.decimal_sep || ".";
      var thouSep = fmt.thousand_sep !== undefined ? fmt.thousand_sep : ",";
      var decimals = parseInt(fmt.decimals, 10);
      var dp = isNaN(decimals) ? 2 : decimals;

      // Format number with correct separators
      var fixed = amount.toFixed(dp);
      var parts = fixed.split(".");
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thouSep);
      var number = dp > 0 ? parts[0] + decSep + parts[1] : parts[0];
      switch (pos) {
        case "right":
          return number + symbol;
        case "left_space":
          return symbol + "\xA0" + number;
        case "right_space":
          return number + "\xA0" + symbol;
        default:
          return symbol + number;
        // "left"
      }
    }

    // Batch DOM updates - collect all updates in one array
    var detailLabel = $container.data("booking-detail-label") || values.detailLabel || '';
    var detailValue = $container.data("booking-detail-value") || values.detailValue || '';
    var durationOption = getDurationOption(bookingDurationMinutes);
    var rangeUnits = dateRangeEnabled ? countRangeUnits(rangeState.start, rangeState.end) : 0;
    var rangeLabel = rangeUnits ? formatRangeUnits(rangeUnits) : "";
    var durationLabel = durationOption ? durationOption.label : rangeLabel;
    var durationValue = durationLabel || (selectedFormId === '6' ? qty : 1);
    // Totals are recomputed server-side; these are for display.
    // Meeting rooms: price x (duration / minutes per price unit).
    // Date range: price x days/months in the range x quantity (coworking).
    var priceUnits = parseInt(qty, 10) || 1;
    var priceText = wcFormatPrice(price);
    if (durationOption) {
      priceUnits = bookingDurationMinutes / (Number(durationConfig.unitMinutes) || 60);
      priceText = "".concat(wcFormatPrice(price), " / ").concat(durationConfig.unitLabel);
    } else if (rangeUnits) {
      priceUnits = rangeUnits * (parseInt(qty, 10) || 1);
      if (dateRangeConfig.unitLabel) priceText = "".concat(wcFormatPrice(price), " / ").concat(dateRangeConfig.unitLabel);
    }
    var dateText = rangeUnits && rangeState.startText && rangeState.endText ? "".concat(rangeState.startText, " \u2013 ").concat(rangeState.endText) : date;
    var updates = [{
      selector: ".dynamic-location",
      text: location
    }, {
      selector: ".dynamic-firstname",
      text: firstName
    }, {
      selector: ".dynamic-lastname",
      text: lastName
    }, {
      selector: ".dynamic-email",
      text: email
    }, {
      selector: ".dynamic-phone",
      text: phone
    }, {
      selector: ".dynamic-date",
      text: dateText || 'Not Selected'
    }, {
      selector: ".dynamic-detail-label",
      text: detailLabel
    }, {
      selector: ".dynamic-detail-value",
      text: detailValue
    }, {
      selector: ".dynamic-price",
      text: priceText
    }, {
      selector: ".dynamic-duration",
      text: durationValue || '1'
    }, {
      selector: ".dynamic-booking-duration",
      text: durationLabel
    }, {
      selector: ".dynamic-total",
      text: wcFormatPrice(price * priceUnits)
    }];
    updates.forEach(function (update) {
      $container.find(update.selector).text(update.text);
    });
    $container.find('.dynamic-booking-duration-row').toggle(!!durationLabel);
    var detailRow = $container.find('.dynamic-detail-label').closest('tr');
    if ((selectedFormId === '7' || selectedFormId === '9') && detailLabel) {
      detailRow.show();
    } else {
      detailRow.hide();
    }
    var qtyRow = $container.find('.dynamic-quantity').closest('tr');
    if (selectedFormId === '6') {
      qtyRow.show();
      $container.find('.dynamic-quantity').text(qty);
    } else {
      qtyRow.hide();
    }

    // Transition to Step 2
    goToStep(2);
    var endTime = performance.now();
    // console.log(`Step 2 transition completed in ${(endTime - startTime).toFixed(2)}ms total`);
  });
});

/***/ }),

/***/ "./resources/js/ceo-explore-building.js":
/*!**********************************************!*\
  !*** ./resources/js/ceo-explore-building.js ***!
  \**********************************************/
/***/ (() => {

document.addEventListener('DOMContentLoaded', function () {
  if (document.querySelector('.ceo-explore-building .swiper')) {
    var swiper = new Swiper(".ceo-explore-building .swiper", {
      loop: false,
      slidesPerView: 1.22,
      spaceBetween: 12,
      breakpoints: {
        0: { centeredSlides: true },
        570: {
          centeredSlides: true,
          slidesPerView: 1.2
        },
        767: {
          centeredSlides: false,
          slidesPerView: 3
        },
        1024: {
          centeredSlides: false,
          slidesPerView: 4
        },
        1280: {
          centeredSlides: false,
          spaceBetween: 25,
          slidesPerView: 4
        }
      }
    });
  }
});

/***/ }),

/***/ "./resources/js/ceo-location-near-you.js":
/*!***********************************************!*\
  !*** ./resources/js/ceo-location-near-you.js ***!
  \***********************************************/
/***/ (() => {

document.addEventListener('DOMContentLoaded', function () {
  var swiperInstance = null;
  if (document.querySelector('.ceo-location-near-you .swiper')) {
    swiperInstance = new Swiper(".ceo-location-near-you .swiper", {
      loop: false,
      slidesPerView: 1.22,
      spaceBetween: 12,
      breakpoints: {
        0: { centeredSlides: true },
        570: {
          centeredSlides: true,
          slidesPerView: 1.2
        },
        767: {
          centeredSlides: false,
          slidesPerView: 3
        },
        1024: {
          centeredSlides: false,
          slidesPerView: 4
        },
        1280: {
          centeredSlides: false,
          spaceBetween: 25,
          slidesPerView: 4
        }
      }
    });
  }
  var block = document.querySelector('.ceo-location-near-you');
  if (block) {
    var endpoint = block.dataset.geoEndpoint;
    var grid = block.querySelector('.location-near-you-grid');
    var wrapper = block.querySelector('.swiper-wrapper');
    // Bumped on every request so a slower, older response can't overwrite a newer one.
    var requestId = 0;
    var fetchCards = function fetchCards(slug) {
      var url = new URL(endpoint, window.location.origin);
      if (block.dataset.lang) {
        url.searchParams.set('lang', block.dataset.lang);
      }
      if (slug) {
        url.searchParams.set('slug', slug);
      }
      // Same cache-buster as geo-redirect.js, in case the CDN caches REST responses.
      url.searchParams.set('cb', Date.now() + Math.random().toString(36).slice(2));
      return fetch(url.toString(), {
        credentials: 'same-origin',
        cache: 'no-store'
      }).then(function (r) {
        if (!r.ok) {
          throw new Error('Request failed: ' + r.status);
        }
        return r.json();
      });
    };
    var renderCards = function renderCards(data) {
      if (grid && typeof data.grid === 'string') {
        grid.innerHTML = data.grid;
      }
      if (wrapper && typeof data.slides === 'string') {
        wrapper.innerHTML = data.slides;
        if (swiperInstance) {
          swiperInstance.update();
          swiperInstance.slideTo(0, 0);
        }
      }
    };
    var input = block.querySelector('input[name="location_category"]');
    if (input) {
      input.addEventListener('change', function () {
        var selectedLocation = this.value;
        var url = new URL(window.location.href);

        // Clear any old conflicting WordPress URL parameters
        url.searchParams["delete"]('location');
        url.searchParams["delete"]('location_category');
        if (selectedLocation) {
          url.searchParams.set('loc_filter', selectedLocation);
        } else {
          url.searchParams["delete"]('loc_filter');
        }
        if (!endpoint) {
          window.location.href = url.toString();
          return;
        }

        // Keep the URL shareable without reloading or moving the scroll position.
        window.history.replaceState(window.history.state, '', url.toString());
        var currentRequest = ++requestId;
        block.setAttribute('aria-busy', 'true');
        [grid, wrapper].forEach(function (el) {
          if (el) {
            el.classList.add('opacity-50', 'transition-opacity');
          }
        });
        fetchCards(selectedLocation).then(function (data) {
          if (currentRequest !== requestId) {
            return;
          }
          renderCards(data);
        })["catch"](function () {
          if (currentRequest === requestId) {
            // Fall back to the server-rendered page if the request fails.
            window.location.href = url.toString();
          }
        })["finally"](function () {
          if (currentRequest !== requestId) {
            return;
          }
          block.removeAttribute('aria-busy');
          [grid, wrapper].forEach(function (el) {
            if (el) {
              el.classList.remove('opacity-50');
            }
          });
        });
      });
    }

    // No location chosen from the dropdown and no region in the URL language:
    // show the visitor's own country. Fetched per visitor because the page
    // HTML is CDN-cached and shared.
    var hasFilter = new URL(window.location.href).searchParams.get('loc_filter');
    if (endpoint && !hasFilter && !block.dataset.region) {
      var geoRequest = ++requestId;
      fetchCards('').then(function (data) {
        // Skip if the visitor already picked a location while this was loading.
        if (geoRequest !== requestId || !data || !data.slug) {
          return;
        }
        renderCards(data);
        // Prefer the page's own dropdown text so the label matches the list;
        // the server's label is already translated into the page language.
        var dropdown = block.querySelector('.custom-dropdown');
        var trigger = dropdown === null || dropdown === void 0 ? void 0 : dropdown.querySelector('.selected-text');
        var option = dropdown && Array.from(dropdown.querySelectorAll('li')).find(function (li) {
          return li.dataset.value === data.slug || li.dataset.slug === data.slug;
        });
        var label = option ? option.textContent.trim() : data.label;
        if (trigger && label) {
          trigger.textContent = label;
        }
        if (option) {
          if (option.dataset.value) {
            dropdown.querySelectorAll('li.active').forEach(function (li) {
              li.classList.remove('active');
            });
            option.classList.add('active');
          }
        }
      })["catch"](function () {});
    }
  }
});

/***/ }),

/***/ "./resources/js/ceo-premium-workspace.js":
/*!***********************************************!*\
  !*** ./resources/js/ceo-premium-workspace.js ***!
  \***********************************************/
/***/ (() => {

document.addEventListener('DOMContentLoaded', function () {
  const rail = document.querySelector('.ceo-premium-workspace .swiper');
  if (!rail) return;
  const mobile = matchMedia('(width < 767px)');
  function mount() {
    if (!rail.isConnected) return;
    const index = rail.swiper?.realIndex || 0;
    // Loop rearranges the real slides. Destroy it before changing the desktop layout
    // so the desktop grid restores its original order and the editor keeps its bindings.
    rail.swiper?.destroy(true,true);
    new Swiper(rail, {
      loop: mobile.matches,
      centeredSlides: mobile.matches,
      initialSlide: mobile.matches ? index : 0,
      slidesPerView: mobile.matches ? 1.18 : 3,
      spaceBetween: 12,
      breakpoints: mobile.matches ? {} : {
        1024: { slidesPerView: 4, spaceBetween: 12 },
        1280: { slidesPerView: 4, spaceBetween: 25 }
      }
    });
  }
  mount();
  mobile.addEventListener('change', mount);
});

/***/ }),

/***/ "./resources/js/ceo-testimonial.js":
/*!*****************************************!*\
  !*** ./resources/js/ceo-testimonial.js ***!
  \*****************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  if (document.querySelector(".ceo-testimonial .swiper")) {
    var swiper = new Swiper(".ceo-testimonial .swiper", {
      loop: true,
      slidesPerView: 1,
      spaceBetween: 20,
      breakpoints: {
        570: {
          slidesPerView: 2
        },
        999: {
          slidesPerView: 3
        },
        1280: {
          spaceBetween: 30,
          slidesPerView: 3
        }
      },
      navigation: {
        nextEl: ".ceo-testimonial .common-swiper-button-next",
        prevEl: ".ceo-testimonial .common-swiper-button-prev"
      }
    });
  }
});

/***/ }),

/***/ "./resources/js/common.js":
/*!********************************!*\
  !*** ./resources/js/common.js ***!
  \********************************/
/***/ (() => {

document.addEventListener('DOMContentLoaded', function () {
  var dropdowns = document.querySelectorAll('.custom-dropdown');
  dropdowns.forEach(function (dropdown) {
    var trigger = dropdown.querySelector('.selected-text');
    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      var isActive = dropdown.classList.contains('active');
      dropdowns.forEach(function (item) {
        item.classList.remove('active');
      });
      if (!isActive) {
        dropdown.classList.add('active');
      }
    });
    dropdown.querySelectorAll('li').forEach(function (item) {
      item.addEventListener('click', function () {
        if (item.classList.contains('is-disabled') || item.getAttribute('aria-disabled') === 'true') {
          return;
        }
        var dropdown = item.closest('.custom-dropdown');
        var trigger = dropdown.querySelector('.selected-text');
        var input = dropdown.querySelector('input');
        if (!trigger.classList.contains('no-added')) {
          trigger.textContent = item.textContent;
        }
        dropdown.classList.remove('active');
        dropdown.querySelectorAll('li.active').forEach(function (activeItem) {
          activeItem.classList.remove('active');
        });
        var selected_value = item.getAttribute('data-value');
        if (selected_value) {
          input.value = selected_value;
          input.dispatchEvent(new Event('change', {
            bubbles: true
          }));
        }
        item.classList.add('active');
      });
    });
  });
  document.addEventListener('click', function () {
    dropdowns.forEach(function (el) {
      el.classList.remove('active');
    });
  });
  var initialized_custom_input_value = function initialized_custom_input_value() {
    dropdowns.forEach(function (dropdown) {
      var custom_inputs = dropdown.querySelectorAll('input');
      custom_inputs.forEach(function (input) {
        var value = input.value;
        if (!value) {
          return;
        }
        var dd = input.closest('.custom-dropdown');
        if (!dd) {
          return;
        }
        var trigger = dd.querySelector('.selected-text');
        if (!trigger) {
          return;
        }
        // For taxonomy dropdowns, value is the term ID, so use the <li> label text.
        if (input.name === 'location' || input.name === 'location_category' || input.name === 'service' || input.name === 'service_category' || input.name === 'venue') {
          var matchedLabel = null;
          dd.querySelectorAll('li').forEach(function (item) {
            if (item.getAttribute('data-value') === value) {
              item.classList.add('active');
              if (matchedLabel === null) {
                matchedLabel = item.textContent;
              }
            }
          });
          if (matchedLabel !== null) {
            if (!trigger.classList.contains('no-added')) {
              trigger.textContent = matchedLabel;
            }
          }
        } else {
          if (!trigger.classList.contains('no-added')) {
            trigger.textContent = value;
          }
          dd.querySelectorAll('li').forEach(function (item) {
            if (item.getAttribute('data-value') === value) {
              item.classList.add('active');
            }
          });
        }
      });
    });
  };
  initialized_custom_input_value();
  var elements = document.querySelectorAll(".scroll-up");
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry, index) {
      if (entry.isIntersecting) {
        var items = entry.target.parentElement.querySelectorAll(".scroll-up");
        setTimeout(function () {
          entry.target.classList.add("show");
        }, index * 150);
        // items.forEach((el, index) => {
        //   setTimeout(() => {
        //     el.classList.add("show");
        //   }, index * 150); // adjust speed here
        // });

        observer.unobserve(entry.target); // run once
      }
    });
  }, {
    threshold: 0.2
  });
  elements.forEach(function (el) {
    return observer.observe(el);
  });
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
});

/***/ }),

/***/ "./resources/js/enquiry-popup.js":
/*!***************************************!*\
  !*** ./resources/js/enquiry-popup.js ***!
  \***************************************/
/***/ (() => {

document.addEventListener('DOMContentLoaded', function () {
  var enquriy_popup = document.querySelector('.ceo-enquiry-popup');
  document.querySelectorAll('.enquriy-popup-button').forEach(function (enquiry_popup_btn) {
    enquiry_popup_btn.addEventListener('click', function () {
      if (enquriy_popup) {
        enquriy_popup.classList.remove('hidden');
        document.querySelector('body').classList.add('overflow-hidden');
      }
    });
  });
  if (enquriy_popup) {
    var close_btn = enquriy_popup.querySelector('.close-button');
    if (close_btn) {
      close_btn.addEventListener('click', function () {
        enquriy_popup.classList.add('hidden');
        document.querySelector('body').classList.remove('overflow-hidden');
      });
    }
  }
  var calculate_gravity_form_country_dropdown = function calculate_gravity_form_country_dropdown() {
    var gravity_phone = document.querySelector('.ceo-contact-us .ginput_container.ginput_container_telephone');
    var gravity_country_list = document.querySelector('.ceo-contact-us .iti__country-list');
    if (gravity_phone) {
      if (gravity_country_list) {
        gravity_country_list.style.width = gravity_phone.clientWidth + 'px';
        return true;
        ;
      }
      return false;
    }
  };
  var form_org_width = 0;
  var observer = new MutationObserver(function () {
    var isApplied = calculate_gravity_form_country_dropdown();
    if (isApplied) {
      observer.disconnect();
      window.addEventListener('resize', function () {
        if (window.innerWidth !== form_org_width) {
          form_org_width = window.innerWidth;
          calculate_gravity_form_country_dropdown();
        }
      });
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
});

/***/ }),

/***/ "./resources/js/faq.js":
/*!*****************************!*\
  !*** ./resources/js/faq.js ***!
  \*****************************/
/***/ (() => {

document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.faq-question').forEach(function (question) {
    question.addEventListener('click', function () {
      var faq_content = question.closest('.faq-content');
      var isActive = faq_content.classList.contains('active');
      document.querySelectorAll('.faq-content.active').forEach(function (activeContent) {
        activeContent.classList.remove('active');
      });
      if (faq_content) {
        if (!isActive) {
          faq_content.classList.toggle('active');
        }
      }
    });
  });
  document.querySelectorAll('.faq-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      var tab_name = tab.getAttribute('id');
      document.querySelectorAll('.faq-tab.active').forEach(function (activeTab) {
        activeTab.classList.remove('active');
      });
      tab.classList.add('active');
      document.querySelectorAll('.faq-tab-content').forEach(function (content) {
        var content_id = content.getAttribute('data-id');
        if (content_id === tab_name) {
          content.classList.add('active');
        } else {
          content.classList.remove('active');
        }
      });
    });
  });
  var searchInput = document.getElementById("faqSearch");
  var tabContents = document.querySelectorAll(".faq-tab-content");
  var tabButtons = document.querySelectorAll(".faq-tab");
  var typingTimer;
  var delay = 500;
  function runSearch(search) {
    var keyword = search.toLowerCase().trim();
    var firstMatchTab = null;
    tabContents.forEach(function (tab) {
      var hasMatchInTab = false;
      var items = tab.querySelectorAll(".faq-content");
      items.forEach(function (item) {
        var _item$querySelector, _item$querySelector2;
        var q = ((_item$querySelector = item.querySelector(".faq-question")) === null || _item$querySelector === void 0 ? void 0 : _item$querySelector.innerText.toLowerCase()) || "";
        var a = ((_item$querySelector2 = item.querySelector(".faq-answer")) === null || _item$querySelector2 === void 0 ? void 0 : _item$querySelector2.innerText.toLowerCase()) || "";
        var match = q.includes(keyword) || a.includes(keyword);
        item.style.display = match ? "block" : "none";
        if (match) hasMatchInTab = true;
      });

      // show/hide whole tab
      tab.style.display = hasMatchInTab || keyword === "" ? "block" : "none";
      if (hasMatchInTab && !firstMatchTab) {
        firstMatchTab = tab.getAttribute("data-id");
      }
    });

    // auto switch to first matching tab
    if (firstMatchTab) {
      tabButtons.forEach(function (btn) {
        return btn.classList.remove("active");
      });
      var activeBtn = document.querySelector("[id=\"".concat(firstMatchTab, "\"]"));
      if (activeBtn) activeBtn.classList.add("active");
      tabContents.forEach(function (tab) {
        tab.classList.toggle("active", tab.getAttribute("data-id") === firstMatchTab);
      });
    }
  }
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      var _this = this;
      clearTimeout(typingTimer);
      typingTimer = setTimeout(function () {
        runSearch(_this.value);
      }, delay);
    });
  }
});

/***/ }),

/***/ "./resources/js/featured-workspace.js":
/*!********************************************!*\
  !*** ./resources/js/featured-workspace.js ***!
  \********************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  if (document.querySelector(".ceo-featured-workspace .swiper")) {
    var swiper = new Swiper(".ceo-featured-workspace .swiper", {
      loop: true,
      slidesPerView: 1,
      spaceBetween: 15,
      breakpoints: {
        570: {
          slidesPerView: 2
        },
        999: {
          slidesPerView: 2
        },
        1280: {
          spaceBetween: 15,
          slidesPerView: 2.0693
        }
      },
      navigation: {
        nextEl: ".ceo-featured-workspace .common-swiper-button-next",
        prevEl: ".ceo-featured-workspace .common-swiper-button-prev"
      }
    });
  }
});

/***/ }),

/***/ "./resources/js/footer.js":
/*!********************************!*\
  !*** ./resources/js/footer.js ***!
  \********************************/
/***/ (() => {

document.addEventListener('DOMContentLoaded', function () {
  var back_to_top = document.querySelector('.back-to-top');
  if (back_to_top) {
    back_to_top.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
  document.querySelectorAll('.social-qr-button .social-button').forEach(function (qr_button) {
    qr_button.addEventListener('click', function () {
      var _parent$querySelector;
      var parent = qr_button.closest('.social-qr-button');
      (_parent$querySelector = parent.querySelector('.social-qr-popup')) === null || _parent$querySelector === void 0 || (_parent$querySelector = _parent$querySelector.classList) === null || _parent$querySelector === void 0 || _parent$querySelector.remove('hidden');
    });
  });
  document.querySelectorAll('.social-qr-popup .close-button').forEach(function (close_button) {
    close_button.addEventListener('click', function () {
      var _parent$classList;
      var parent = close_button.closest('.social-qr-popup');
      (_parent$classList = parent.classList) === null || _parent$classList === void 0 || _parent$classList.add('hidden');
    });
  });
  document.querySelectorAll('.footer-line-btn').forEach(function (button) {
    button.addEventListener('click', function () {
      var _button$closest, _parent$classList2;
      var parent = (_button$closest = button.closest('.sidebar-qr-popup-container')) === null || _button$closest === void 0 ? void 0 : _button$closest.querySelector('.sidebar-qr-popup');
      (_parent$classList2 = parent.classList) === null || _parent$classList2 === void 0 || _parent$classList2.remove('hidden');
    });
  });
  document.querySelectorAll('.sidebar-qr-popup .close-button').forEach(function (close_button) {
    close_button.addEventListener('click', function () {
      var _parent$classList3;
      var parent = close_button.closest('.sidebar-qr-popup');
      (_parent$classList3 = parent.classList) === null || _parent$classList3 === void 0 || _parent$classList3.add('hidden');
    });
  });
  // A KakaoTalk ID has no web link, so let users copy it for in-app search
  document.querySelectorAll('.js-copy-kakaotalk-id').forEach(function (copy_button) {
    copy_button.addEventListener('click', function () {
      var value = copy_button.dataset.copy;
      if (!value || !navigator.clipboard) {
        return;
      }
      navigator.clipboard.writeText(value).then(function () {
        copy_button.textContent = copy_button.dataset.copiedLabel || value;
        setTimeout(function () {
          copy_button.textContent = value;
        }, 1500);
      })["catch"](function () {});
    });
  });
  var subscribe_button = document.querySelector('.footer-subscribe-button');
  var subscribe_popup = document.querySelector('.footer-subscribe-popup');
  var subscribe_close_btn = document.querySelector('.footer-subscribe-popup .close-button');
  if (subscribe_button) {
    subscribe_button.addEventListener('click', function () {
      if (subscribe_popup) {
        subscribe_popup.classList.remove('hidden');
        document.querySelector('body').classList.add('overflow-hidden');
      }
    });
  }
  if (subscribe_close_btn) {
    subscribe_close_btn.addEventListener('click', function () {
      if (subscribe_popup) {
        subscribe_popup.classList.add('hidden');
        document.querySelector('body').classList.remove('overflow-hidden');
      }
    });
  }
  var footer = document.querySelector('footer');
  var footer_fix_bar = document.querySelector('.fix-buttons');
  var chatbot_button = document.querySelector('.kommunicate-custom-iframe');
  function initObserver() {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          if (chatbot_button) {
            chatbot_button.style.display = 'none';
          }
          footer_fix_bar === null || footer_fix_bar === void 0 || footer_fix_bar.classList.add('hidden');
        } else {
          footer_fix_bar === null || footer_fix_bar === void 0 || footer_fix_bar.classList.remove('hidden');
          if (chatbot_button) {
            chatbot_button.style.display = 'block';
          }
        }
      });
    }, {
      threshold: 0.1 // trigger when 10% of footer is visible
    });
    observer.observe(footer);
  }
  if (footer_fix_bar) {
    initObserver();
  }
  var check_show_location_bottom_bar = function check_show_location_bottom_bar() {
    var location_bottom_bar = document.querySelector('.location-sticky-bottom-bar');
    var footer = document.querySelector('footer');
    if (window.innerWidth < 999) {
      if (location_bottom_bar) {
        footer.style.marginBottom = (location_bottom_bar === null || location_bottom_bar === void 0 ? void 0 : location_bottom_bar.clientHeight) + 'px';
      }
    } else {
      footer.style.marginBottom = '0px';
    }
  };
  check_show_location_bottom_bar();
  var orgWidth = 0;
  window.addEventListener('resize', function () {
    var cur_width = window.innerWidth;
    if (orgWidth !== cur_width) {
      check_show_location_bottom_bar();
      orgWidth = cur_width;
    }
  });
  var tab_slug = window.location.hash;
  if (tab_slug) {
    var _document$querySelect, _document$querySelect2, _document$querySelect3, _document$querySelect4;
    var header_height = (_document$querySelect = (_document$querySelect2 = document.querySelector('#header')) === null || _document$querySelect2 === void 0 ? void 0 : _document$querySelect2.clientHeight) !== null && _document$querySelect !== void 0 ? _document$querySelect : 0;
    var container = (_document$querySelect3 = (_document$querySelect4 = document.querySelector('.ceo-service-text-and-image')) === null || _document$querySelect4 === void 0 ? void 0 : _document$querySelect4.offsetTop) !== null && _document$querySelect3 !== void 0 ? _document$querySelect3 : 0;
    window.scrollTo({
      top: container - header_height - 100,
      behavior: "smooth"
    });
  }
});

/***/ }),

/***/ "./resources/js/header.js":
/*!********************************!*\
  !*** ./resources/js/header.js ***!
  \********************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll(".header-search-btn").forEach(function (search_btn) {
    search_btn.addEventListener("click", function () {
      search_btn.classList.toggle("active");
      var search_box = document.querySelector(".search-box");
      if (search_box) {
        search_box.classList.toggle("active");
      }
    });
  });
  var remove_all_nav_active = function remove_all_nav_active() {
    document.querySelectorAll("header nav>.nav-menu>li.active").forEach(function (nav_item) {
      nav_item.classList.remove("active");
    });
    document.querySelectorAll("header .mobile-menu .primary-menu>.menu>li.menu-item-has-children").forEach(function (nav_item) {
      nav_item.classList.remove("active");
    });
  };
  document.addEventListener("click", function (event) {
    if (event.target.classList.contains("nav-active")) {
      remove_all_nav_active();
      document.querySelector("body").classList.remove("nav-active");
    }
  });
  document.querySelectorAll("header .mobile-menu .primary-menu>.menu>li.menu-item-has-children>a").forEach(function (nav_item) {
    nav_item.addEventListener("click", function (event) {
      var link = (nav_item.getAttribute("href") || "").trim();
      var has_link = link !== "" && link !== "#";
      // +/- icon is a ::before pseudo-element on the right edge of the <a>,
      // so treat taps within the right-hand icon area as a toggle.
      var icon_area = 48;
      var is_icon_click = event.clientX >= nav_item.getBoundingClientRect().right - icon_area;

      // Text with a real link: let the browser navigate
      if (has_link && !is_icon_click) return;
      event.stopPropagation();
      event.preventDefault();
      var li = nav_item.closest("li");
      var is_active = li.classList.contains("active");
      remove_all_nav_active();
      if (!is_active) li.classList.add("active");
    });
  });
  document.querySelectorAll(".header-menu-btn").forEach(function (menu_btn) {
    if (menu_btn) {
      menu_btn.addEventListener("click", function () {
        var _menu_btn$closest, _document$querySelect, _document$querySelect2;
        (_menu_btn$closest = menu_btn.closest("header")) === null || _menu_btn$closest === void 0 || (_menu_btn$closest = _menu_btn$closest.querySelector(".mobile-menu")) === null || _menu_btn$closest === void 0 || _menu_btn$closest.classList.add("active");
        (_document$querySelect = document.querySelector("body")) === null || _document$querySelect === void 0 || (_document$querySelect = _document$querySelect.classList) === null || _document$querySelect === void 0 || _document$querySelect.add("overflow-hidden");
        (_document$querySelect2 = document.querySelector("html")) === null || _document$querySelect2 === void 0 || (_document$querySelect2 = _document$querySelect2.classList) === null || _document$querySelect2 === void 0 || _document$querySelect2.add("overflow-hidden");
      });
    }
  });
  document.querySelectorAll(".header-close-btn").forEach(function (menu_close_btn) {
    if (menu_close_btn) {
      menu_close_btn.addEventListener("click", function () {
        var _menu_close_btn$close, _document$querySelect3, _document$querySelect4;
        menu_close_btn === null || menu_close_btn === void 0 || (_menu_close_btn$close = menu_close_btn.closest(".mobile-menu")) === null || _menu_close_btn$close === void 0 || _menu_close_btn$close.classList.remove("active");
        (_document$querySelect3 = document.querySelector("body")) === null || _document$querySelect3 === void 0 || (_document$querySelect3 = _document$querySelect3.classList) === null || _document$querySelect3 === void 0 || _document$querySelect3.remove("overflow-hidden");
        (_document$querySelect4 = document.querySelector("html")) === null || _document$querySelect4 === void 0 || (_document$querySelect4 = _document$querySelect4.classList) === null || _document$querySelect4 === void 0 || _document$querySelect4.remove("overflow-hidden");
      });
    }
  });
  var lastScrollTop = 0;
  var header = document.querySelector("header");
  window.addEventListener("scroll", function () {
    var currentScroll = window.pageYOffset || document.documentElement.scrollTop;
    var banner = document.querySelector(".ceo-landing-banner");
    if (header) {
      if (header.classList.contains("custom-header")) {
        if (header.classList.contains("main-header")) {
          if (window.scrollY >= 50) {
            header.classList.add("default-header");
            header.classList.remove("common-header-transparent");
          } else {
            header.classList.add("common-header-transparent");
            header.classList.remove("default-header");
          }
        } else {
          if (banner && window.scrollY > 50) {
            if (window.scrollY <= (banner === null || banner === void 0 ? void 0 : banner.offsetHeight) - 100) {
              header.classList.add("default-header");
              header.classList.remove("common-header-transparent");
            }
          } else {
            header.classList.remove("default-header");
            header.classList.add("common-header-transparent");
          }
        }
      }
      if (currentScroll > lastScrollTop) {
        var is_show_submenu = document.querySelector("body .desktop-menu:has(nav > .nav-menu > li:hover)");
        var is_show_searchbox = document.querySelector(".search-box.active");
        // if (is_show_submenu || is_show_searchbox) {
        //   header.style.transform = "translateY(0)";
        // } else {
        //   header.style.transform = "translateY(-100%)";
        // }
      } else {
        if (document.querySelector(".mobile-menu .active")) {
          header.style.transform = "translateY(0)";
        } else {
          header.style.transform = "none";
        }
      }
      lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
    }
  });
  window.addEventListener("click", function (event) {
    if (!event.target.classList.contains("header-search-btn")) {
      var search_box = document.querySelector(".search-box");
      if (search_box) {
        if (search_box.classList.contains("active") && !event.target.closest(".search-box")) {
          search_box.classList.remove("active");
        }
      }
    }
  });
});

/***/ }),

/***/ "./resources/js/intlTelInput.min.js":
/*!******************************************!*\
  !*** ./resources/js/intlTelInput.min.js ***!
  \******************************************/
/***/ (() => {

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }
function _defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, _toPropertyKey(descriptor.key), descriptor); } }
function _createClass(Constructor, protoProps, staticProps) { if (protoProps) _defineProperties(Constructor.prototype, protoProps); if (staticProps) _defineProperties(Constructor, staticProps); Object.defineProperty(Constructor, "prototype", { writable: false }); return Constructor; }
function _slicedToArray(arr, i) { return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(arr) { if (Array.isArray(arr)) return arr; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(obj, key, value) { key = _toPropertyKey(key); if (key in obj) { Object.defineProperty(obj, key, { value: value, enumerable: true, configurable: true, writable: true }); } else { obj[key] = value; } return obj; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : String(i); }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _createForOfIteratorHelper(o, allowArrayLike) { var it = typeof Symbol !== "undefined" && o[Symbol.iterator] || o["@@iterator"]; if (!it) { if (Array.isArray(o) || (it = _unsupportedIterableToArray(o)) || allowArrayLike && o && typeof o.length === "number") { if (it) o = it; var i = 0; var F = function F() {}; return { s: F, n: function n() { if (i >= o.length) return { done: true }; return { done: false, value: o[i++] }; }, e: function e(_e2) { throw _e2; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var normalCompletion = true, didErr = false, err; return { s: function s() { it = it.call(o); }, n: function n() { var step = it.next(); normalCompletion = step.done; return step; }, e: function e(_e3) { didErr = true; err = _e3; }, f: function f() { try { if (!normalCompletion && it["return"] != null) it["return"](); } finally { if (didErr) throw err; } } }; }
function _unsupportedIterableToArray(o, minLen) { if (!o) return; if (typeof o === "string") return _arrayLikeToArray(o, minLen); var n = Object.prototype.toString.call(o).slice(8, -1); if (n === "Object" && o.constructor) n = o.constructor.name; if (n === "Map" || n === "Set") return Array.from(o); if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen); }
function _arrayLikeToArray(arr, len) { if (len == null || len > arr.length) len = arr.length; for (var i = 0, arr2 = new Array(len); i < len; i++) arr2[i] = arr[i]; return arr2; }
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
/*
 * International Telephone Input v25.3.0
 * https://github.com/jackocnr/intl-tel-input.git
 * Licensed under the MIT license
 */

// UMD
(function (factory) {
  window.intlTelInput = factory();
})(function () {
  var factoryOutput = function () {
    var L = Object.defineProperty;
    var H = Object.getOwnPropertyDescriptor;
    var O = Object.getOwnPropertyNames;
    var R = Object.prototype.hasOwnProperty;
    var F = function F(l, t) {
        for (var e in t) L(l, e, {
          get: t[e],
          enumerable: !0
        });
      },
      B = function B(l, t, e, i) {
        if (t && _typeof(t) == "object" || typeof t == "function") {
          var _iterator = _createForOfIteratorHelper(O(t)),
            _step;
          try {
            var _loop = function _loop() {
              var n = _step.value;
              !R.call(l, n) && n !== e && L(l, n, {
                get: function get() {
                  return t[n];
                },
                enumerable: !(i = H(t, n)) || i.enumerable
              });
            };
            for (_iterator.s(); !(_step = _iterator.n()).done;) {
              _loop();
            }
          } catch (err) {
            _iterator.e(err);
          } finally {
            _iterator.f();
          }
        }
        return l;
      };
    var j = function j(l) {
      return B(L({}, "__esModule", {
        value: !0
      }), l);
    };
    var Y = {};
    F(Y, {
      Iti: function Iti() {
        return w;
      },
      "default": function _default() {
        return q;
      }
    });
    var D = [["af", "93"], ["ax", "358", 1], ["al", "355"], ["dz", "213"], ["as", "1", 5, ["684"]], ["ad", "376"], ["ao", "244"], ["ai", "1", 6, ["264"]], ["ag", "1", 7, ["268"]], ["ar", "54"], ["am", "374"], ["aw", "297"], ["ac", "247"], ["au", "61", 0, null, "0"], ["at", "43"], ["az", "994"], ["bs", "1", 8, ["242"]], ["bh", "973"], ["bd", "880"], ["bb", "1", 9, ["246"]], ["by", "375"], ["be", "32"], ["bz", "501"], ["bj", "229"], ["bm", "1", 10, ["441"]], ["bt", "975"], ["bo", "591"], ["ba", "387"], ["bw", "267"], ["br", "55"], ["io", "246"], ["vg", "1", 11, ["284"]], ["bn", "673"], ["bg", "359"], ["bf", "226"], ["bi", "257"], ["kh", "855"], ["cm", "237"], ["ca", "1", 1, ["204", "226", "236", "249", "250", "263", "289", "306", "343", "354", "365", "367", "368", "382", "387", "403", "416", "418", "428", "431", "437", "438", "450", "584", "468", "474", "506", "514", "519", "548", "579", "581", "584", "587", "604", "613", "639", "647", "672", "683", "705", "709", "742", "753", "778", "780", "782", "807", "819", "825", "867", "873", "879", "902", "905"]], ["cv", "238"], ["bq", "599", 1, ["3", "4", "7"]], ["ky", "1", 12, ["345"]], ["cf", "236"], ["td", "235"], ["cl", "56"], ["cn", "86"], ["cx", "61", 2, ["89164"], "0"], ["cc", "61", 1, ["89162"], "0"], ["co", "57"], ["km", "269"], ["cg", "242"], ["cd", "243"], ["ck", "682"], ["cr", "506"], ["ci", "225"], ["hr", "385"], ["cu", "53"], ["cw", "599", 0], ["cy", "357"], ["cz", "420"], ["dk", "45"], ["dj", "253"], ["dm", "1", 13, ["767"]], ["do", "1", 2, ["809", "829", "849"]], ["ec", "593"], ["eg", "20"], ["sv", "503"], ["gq", "240"], ["er", "291"], ["ee", "372"], ["sz", "268"], ["et", "251"], ["fk", "500"], ["fo", "298"], ["fj", "679"], ["fi", "358", 0], ["fr", "33"], ["gf", "594"], ["pf", "689"], ["ga", "241"], ["gm", "220"], ["ge", "995"], ["de", "49"], ["gh", "233"], ["gi", "350"], ["gr", "30"], ["gl", "299"], ["gd", "1", 14, ["473"]], ["gp", "590", 0], ["gu", "1", 15, ["671"]], ["gt", "502"], ["gg", "44", 1, ["1481", "7781", "7839", "7911"], "0"], ["gn", "224"], ["gw", "245"], ["gy", "592"], ["ht", "509"], ["hn", "504"], ["hk", "852"], ["hu", "36"], ["is", "354"], ["in", "91"], ["id", "62"], ["ir", "98"], ["iq", "964"], ["ie", "353"], ["im", "44", 2, ["1624", "74576", "7524", "7924", "7624"], "0"], ["il", "972"], ["it", "39", 0], ["jm", "1", 4, ["876", "658"]], ["jp", "81"], ["je", "44", 3, ["1534", "7509", "7700", "7797", "7829", "7937"], "0"], ["jo", "962"], ["kz", "7", 1, ["33", "7"], "8"], ["ke", "254"], ["ki", "686"], ["xk", "383"], ["kw", "965"], ["kg", "996"], ["la", "856"], ["lv", "371"], ["lb", "961"], ["ls", "266"], ["lr", "231"], ["ly", "218"], ["li", "423"], ["lt", "370"], ["lu", "352"], ["mo", "853"], ["mg", "261"], ["mw", "265"], ["my", "60"], ["mv", "960"], ["ml", "223"], ["mt", "356"], ["mh", "692"], ["mq", "596"], ["mr", "222"], ["mu", "230"], ["yt", "262", 1, ["269", "639"], "0"], ["mx", "52"], ["fm", "691"], ["md", "373"], ["mc", "377"], ["mn", "976"], ["me", "382"], ["ms", "1", 16, ["664"]], ["ma", "212", 0, null, "0"], ["mz", "258"], ["mm", "95"], ["na", "264"], ["nr", "674"], ["np", "977"], ["nl", "31"], ["nc", "687"], ["nz", "64"], ["ni", "505"], ["ne", "227"], ["ng", "234"], ["nu", "683"], ["nf", "672"], ["kp", "850"], ["mk", "389"], ["mp", "1", 17, ["670"]], ["no", "47", 0], ["om", "968"], ["pk", "92"], ["pw", "680"], ["ps", "970"], ["pa", "507"], ["pg", "675"], ["py", "595"], ["pe", "51"], ["ph", "63"], ["pl", "48"], ["pt", "351"], ["pr", "1", 3, ["787", "939"]], ["qa", "974"], ["re", "262", 0, null, "0"], ["ro", "40"], ["ru", "7", 0, null, "8"], ["rw", "250"], ["ws", "685"], ["sm", "378"], ["st", "239"], ["sa", "966"], ["sn", "221"], ["rs", "381"], ["sc", "248"], ["sl", "232"], ["sg", "65"], ["sx", "1", 21, ["721"]], ["sk", "421"], ["si", "386"], ["sb", "677"], ["so", "252"], ["za", "27"], ["kr", "82"], ["ss", "211"], ["es", "34"], ["lk", "94"], ["bl", "590", 1], ["sh", "290"], ["kn", "1", 18, ["869"]], ["lc", "1", 19, ["758"]], ["mf", "590", 2], ["pm", "508"], ["vc", "1", 20, ["784"]], ["sd", "249"], ["sr", "597"], ["sj", "47", 1, ["79"]], ["se", "46"], ["ch", "41"], ["sy", "963"], ["tw", "886"], ["tj", "992"], ["tz", "255"], ["th", "66"], ["tl", "670"], ["tg", "228"], ["tk", "690"], ["to", "676"], ["tt", "1", 22, ["868"]], ["tn", "216"], ["tr", "90"], ["tm", "993"], ["tc", "1", 23, ["649"]], ["tv", "688"], ["ug", "256"], ["ua", "380"], ["ae", "971"], ["gb", "44", 0, null, "0"], ["us", "1", 0], ["uy", "598"], ["vi", "1", 24, ["340"]], ["uz", "998"], ["vu", "678"], ["va", "39", 1, ["06698"]], ["ve", "58"], ["vn", "84"], ["wf", "681"], ["eh", "212", 1, ["5288", "5289"], "0"], ["ye", "967"], ["zm", "260"], ["zw", "263"]],
      N = [];
    for (var l = 0; l < D.length; l++) {
      var t = D[l];
      N[l] = {
        name: "",
        iso2: t[0],
        dialCode: t[1],
        priority: t[2] || 0,
        areaCodes: t[3] || null,
        nodeById: {},
        nationalPrefix: t[4] || null
      };
    }
    var f = N;
    var U = {
        ad: "Andorra",
        ae: "United Arab Emirates",
        af: "Afghanistan",
        ag: "Antigua & Barbuda",
        ai: "Anguilla",
        al: "Albania",
        am: "Armenia",
        ao: "Angola",
        ar: "Argentina",
        as: "American Samoa",
        at: "Austria",
        au: "Australia",
        aw: "Aruba",
        ax: "\xC5land Islands",
        az: "Azerbaijan",
        ba: "Bosnia & Herzegovina",
        bb: "Barbados",
        bd: "Bangladesh",
        be: "Belgium",
        bf: "Burkina Faso",
        bg: "Bulgaria",
        bh: "Bahrain",
        bi: "Burundi",
        bj: "Benin",
        bl: "St. Barth\xE9lemy",
        bm: "Bermuda",
        bn: "Brunei",
        bo: "Bolivia",
        bq: "Caribbean Netherlands",
        br: "Brazil",
        bs: "Bahamas",
        bt: "Bhutan",
        bw: "Botswana",
        by: "Belarus",
        bz: "Belize",
        ca: "Canada",
        cc: "Cocos (Keeling) Islands",
        cd: "Congo - Kinshasa",
        cf: "Central African Republic",
        cg: "Congo - Brazzaville",
        ch: "Switzerland",
        ci: "C\xF4te d\u2019Ivoire",
        ck: "Cook Islands",
        cl: "Chile",
        cm: "Cameroon",
        cn: "China",
        co: "Colombia",
        cr: "Costa Rica",
        cu: "Cuba",
        cv: "Cape Verde",
        cw: "Cura\xE7ao",
        cx: "Christmas Island",
        cy: "Cyprus",
        cz: "Czechia",
        de: "Germany",
        dj: "Djibouti",
        dk: "Denmark",
        dm: "Dominica",
        "do": "Dominican Republic",
        dz: "Algeria",
        ec: "Ecuador",
        ee: "Estonia",
        eg: "Egypt",
        eh: "Western Sahara",
        er: "Eritrea",
        es: "Spain",
        et: "Ethiopia",
        fi: "Finland",
        fj: "Fiji",
        fk: "Falkland Islands",
        fm: "Micronesia",
        fo: "Faroe Islands",
        fr: "France",
        ga: "Gabon",
        gb: "United Kingdom",
        gd: "Grenada",
        ge: "Georgia",
        gf: "French Guiana",
        gg: "Guernsey",
        gh: "Ghana",
        gi: "Gibraltar",
        gl: "Greenland",
        gm: "Gambia",
        gn: "Guinea",
        gp: "Guadeloupe",
        gq: "Equatorial Guinea",
        gr: "Greece",
        gt: "Guatemala",
        gu: "Guam",
        gw: "Guinea-Bissau",
        gy: "Guyana",
        hk: "Hong Kong SAR China",
        hn: "Honduras",
        hr: "Croatia",
        ht: "Haiti",
        hu: "Hungary",
        id: "Indonesia",
        ie: "Ireland",
        il: "Israel",
        im: "Isle of Man",
        "in": "India",
        io: "British Indian Ocean Territory",
        iq: "Iraq",
        ir: "Iran",
        is: "Iceland",
        it: "Italy",
        je: "Jersey",
        jm: "Jamaica",
        jo: "Jordan",
        jp: "Japan",
        ke: "Kenya",
        kg: "Kyrgyzstan",
        kh: "Cambodia",
        ki: "Kiribati",
        km: "Comoros",
        kn: "St. Kitts & Nevis",
        kp: "North Korea",
        kr: "South Korea",
        kw: "Kuwait",
        ky: "Cayman Islands",
        kz: "Kazakhstan",
        la: "Laos",
        lb: "Lebanon",
        lc: "St. Lucia",
        li: "Liechtenstein",
        lk: "Sri Lanka",
        lr: "Liberia",
        ls: "Lesotho",
        lt: "Lithuania",
        lu: "Luxembourg",
        lv: "Latvia",
        ly: "Libya",
        ma: "Morocco",
        mc: "Monaco",
        md: "Moldova",
        me: "Montenegro",
        mf: "St. Martin",
        mg: "Madagascar",
        mh: "Marshall Islands",
        mk: "North Macedonia",
        ml: "Mali",
        mm: "Myanmar (Burma)",
        mn: "Mongolia",
        mo: "Macao SAR China",
        mp: "Northern Mariana Islands",
        mq: "Martinique",
        mr: "Mauritania",
        ms: "Montserrat",
        mt: "Malta",
        mu: "Mauritius",
        mv: "Maldives",
        mw: "Malawi",
        mx: "Mexico",
        my: "Malaysia",
        mz: "Mozambique",
        na: "Namibia",
        nc: "New Caledonia",
        ne: "Niger",
        nf: "Norfolk Island",
        ng: "Nigeria",
        ni: "Nicaragua",
        nl: "Netherlands",
        no: "Norway",
        np: "Nepal",
        nr: "Nauru",
        nu: "Niue",
        nz: "New Zealand",
        om: "Oman",
        pa: "Panama",
        pe: "Peru",
        pf: "French Polynesia",
        pg: "Papua New Guinea",
        ph: "Philippines",
        pk: "Pakistan",
        pl: "Poland",
        pm: "St. Pierre & Miquelon",
        pr: "Puerto Rico",
        ps: "Palestinian Territories",
        pt: "Portugal",
        pw: "Palau",
        py: "Paraguay",
        qa: "Qatar",
        re: "R\xE9union",
        ro: "Romania",
        rs: "Serbia",
        ru: "Russia",
        rw: "Rwanda",
        sa: "Saudi Arabia",
        sb: "Solomon Islands",
        sc: "Seychelles",
        sd: "Sudan",
        se: "Sweden",
        sg: "Singapore",
        sh: "St. Helena",
        si: "Slovenia",
        sj: "Svalbard & Jan Mayen",
        sk: "Slovakia",
        sl: "Sierra Leone",
        sm: "San Marino",
        sn: "Senegal",
        so: "Somalia",
        sr: "Suriname",
        ss: "South Sudan",
        st: "S\xE3o Tom\xE9 & Pr\xEDncipe",
        sv: "El Salvador",
        sx: "Sint Maarten",
        sy: "Syria",
        sz: "Eswatini",
        tc: "Turks & Caicos Islands",
        td: "Chad",
        tg: "Togo",
        th: "Thailand",
        tj: "Tajikistan",
        tk: "Tokelau",
        tl: "Timor-Leste",
        tm: "Turkmenistan",
        tn: "Tunisia",
        to: "Tonga",
        tr: "Turkey",
        tt: "Trinidad & Tobago",
        tv: "Tuvalu",
        tw: "Taiwan",
        tz: "Tanzania",
        ua: "Ukraine",
        ug: "Uganda",
        us: "United States",
        uy: "Uruguay",
        uz: "Uzbekistan",
        va: "Vatican City",
        vc: "St. Vincent & Grenadines",
        ve: "Venezuela",
        vg: "British Virgin Islands",
        vi: "U.S. Virgin Islands",
        vn: "Vietnam",
        vu: "Vanuatu",
        wf: "Wallis & Futuna",
        ws: "Samoa",
        ye: "Yemen",
        yt: "Mayotte",
        za: "South Africa",
        zm: "Zambia",
        zw: "Zimbabwe"
      },
      A = U;
    var z = {
        selectedCountryAriaLabel: "Selected country",
        noCountrySelected: "No country selected",
        countryListAriaLabel: "List of countries",
        searchPlaceholder: "Search",
        zeroSearchResults: "No results found",
        oneSearchResult: "1 result found",
        multipleSearchResults: "${count} results found",
        ac: "Ascension Island",
        xk: "Kosovo"
      },
      S = z;
    var K = _objectSpread(_objectSpread({}, A), S),
      T = K;
    for (var _l = 0; _l < f.length; _l++) f[_l].name = T[f[_l].iso2];
    var V = 0,
      k = {
        allowDropdown: !0,
        autoPlaceholder: "polite",
        containerClass: "",
        countryOrder: null,
        countrySearch: !0,
        customPlaceholder: null,
        dropdownContainer: null,
        excludeCountries: [],
        fixDropdownWidth: !0,
        formatAsYouType: !0,
        formatOnDisplay: !0,
        geoIpLookup: null,
        hiddenInput: null,
        i18n: {},
        initialCountry: "",
        loadUtils: null,
        nationalMode: !0,
        onlyCountries: [],
        placeholderNumberType: "MOBILE",
        showFlags: !0,
        separateDialCode: !1,
        strictMode: !1,
        useFullscreenPopup: (typeof navigator === "undefined" ? "undefined" : _typeof(navigator)) < "u" && (typeof window === "undefined" ? "undefined" : _typeof(window)) < "u" ? /Android.+Mobile|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 500 : !1,
        validationNumberTypes: ["MOBILE"]
      },
      $ = ["800", "822", "833", "844", "855", "866", "877", "880", "881", "882", "883", "884", "885", "886", "887", "888", "889"],
      I = function I(l) {
        return l.replace(/\D/g, "");
      },
      M = function M() {
        var l = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : "";
        return l.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      },
      P = function P(l) {
        var t = I(l);
        if (t.charAt(0) === "1") {
          var e = t.substr(1, 3);
          return $.includes(e);
        }
        return !1;
      },
      W = function W(l, t, e, i) {
        if (e === 0 && !i) return 0;
        var n = 0;
        for (var s = 0; s < t.length; s++) {
          if (/[+0-9]/.test(t[s]) && n++, n === l && !i) return s + 1;
          if (i && n === l + 1) return s;
        }
        return t.length;
      },
      m = function m(l, t, e) {
        var i = document.createElement(l);
        return t && Object.entries(t).forEach(function (_ref) {
          var _ref2 = _slicedToArray(_ref, 2),
            n = _ref2[0],
            s = _ref2[1];
          return i.setAttribute(n, s);
        }), e && e.appendChild(i), i;
      },
      b = function b(l) {
        for (var _len = arguments.length, t = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
          t[_key - 1] = arguments[_key];
        }
        var e = r.instances;
        Object.values(e).forEach(function (i) {
          return i[l].apply(i, t);
        });
      },
      w = /*#__PURE__*/function () {
        function w(t) {
          var e = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
          _classCallCheck(this, w);
          this.id = V++, this.a = t, this.c = null, this.d = Object.assign({}, k, e), this.e = !!t.getAttribute("placeholder");
        }
        _createClass(w, [{
          key: "_init",
          value: function _init() {
            var _this = this;
            this.d.useFullscreenPopup && (this.d.fixDropdownWidth = !1), this.d.onlyCountries.length === 1 && (this.d.initialCountry = this.d.onlyCountries[0]), this.d.separateDialCode && (this.d.nationalMode = !1), this.d.allowDropdown && !this.d.showFlags && !this.d.separateDialCode && (this.d.nationalMode = !1), this.d.useFullscreenPopup && !this.d.dropdownContainer && (this.d.dropdownContainer = document.body), this.isAndroid = (typeof navigator === "undefined" ? "undefined" : _typeof(navigator)) < "u" ? /Android/i.test(navigator.userAgent) : !1, this.isRTL = !!this.a.closest("[dir=rtl]");
            var t = this.d.allowDropdown || this.d.separateDialCode;
            this.showSelectedCountryOnLeft = this.isRTL ? !t : t, this.d.separateDialCode && (this.isRTL ? this.originalPaddingRight = this.a.style.paddingRight : this.originalPaddingLeft = this.a.style.paddingLeft), this.d.i18n = _objectSpread(_objectSpread({}, T), this.d.i18n);
            var e = new Promise(function (n, s) {
                _this.h = n, _this.i = s;
              }),
              i = new Promise(function (n, s) {
                _this.i0 = n, _this.i1 = s;
              });
            this.promise = Promise.all([e, i]), this.s = {}, this._b(), this._f(), this._h(), this._i(), this._i3();
          }
        }, {
          key: "_b",
          value: function _b() {
            this._d(), this._d2(), this._d0(), this._sortCountries();
          }
        }, {
          key: "_sortCountries",
          value: function _sortCountries() {
            var _this2 = this;
            this.d.countryOrder && (this.d.countryOrder = this.d.countryOrder.map(function (t) {
              return t.toLowerCase();
            })), this.p.sort(function (t, e) {
              var i = _this2.d.countryOrder;
              if (i) {
                var n = i.indexOf(t.iso2),
                  s = i.indexOf(e.iso2),
                  o = n > -1,
                  u = s > -1;
                if (o || u) return o && u ? n - s : o ? -1 : 1;
              }
              return t.name.localeCompare(e.name);
            });
          }
        }, {
          key: "_c",
          value: function _c(t, e, i) {
            e.length > this.dialCodeMaxLen && (this.dialCodeMaxLen = e.length), this.q.hasOwnProperty(e) || (this.q[e] = []);
            for (var s = 0; s < this.q[e].length; s++) if (this.q[e][s] === t) return;
            var n = i !== void 0 ? i : this.q[e].length;
            this.q[e][n] = t;
          }
        }, {
          key: "_d",
          value: function _d() {
            var _this$d = this.d,
              t = _this$d.onlyCountries,
              e = _this$d.excludeCountries;
            if (t.length) {
              var i = t.map(function (n) {
                return n.toLowerCase();
              });
              this.p = f.filter(function (n) {
                return i.includes(n.iso2);
              });
            } else if (e.length) {
              var _i5 = e.map(function (n) {
                return n.toLowerCase();
              });
              this.p = f.filter(function (n) {
                return !_i5.includes(n.iso2);
              });
            } else this.p = f;
          }
        }, {
          key: "_d0",
          value: function _d0() {
            for (var _t = 0; _t < this.p.length; _t++) {
              var e = this.p[_t].iso2.toLowerCase();
              this.d.i18n.hasOwnProperty(e) && (this.p[_t].name = this.d.i18n[e]);
            }
          }
        }, {
          key: "_d2",
          value: function _d2() {
            this.dialCodes = {}, this.dialCodeMaxLen = 0, this.q = {};
            for (var _t2 = 0; _t2 < this.p.length; _t2++) {
              var e = this.p[_t2];
              this.dialCodes[e.dialCode] || (this.dialCodes[e.dialCode] = !0), this._c(e.iso2, e.dialCode, e.priority);
            }
            for (var _t3 = 0; _t3 < this.p.length; _t3++) {
              var _e = this.p[_t3];
              if (_e.areaCodes) {
                var i = this.q[_e.dialCode][0];
                for (var n = 0; n < _e.areaCodes.length; n++) {
                  var s = _e.areaCodes[n];
                  for (var o = 1; o < s.length; o++) {
                    var u = s.substr(0, o),
                      a = _e.dialCode + u;
                    this._c(i, a), this._c(_e.iso2, a);
                  }
                  this._c(_e.iso2, _e.dialCode + s);
                }
              }
            }
          }
        }, {
          key: "_f",
          value: function _f() {
            var _this$a$parentNode;
            this.a.classList.add("iti__tel-input"), !this.a.hasAttribute("autocomplete") && !(this.a.form && this.a.form.hasAttribute("autocomplete")) && this.a.setAttribute("autocomplete", "off");
            var _this$d2 = this.d,
              t = _this$d2.allowDropdown,
              e = _this$d2.separateDialCode,
              i = _this$d2.showFlags,
              n = _this$d2.containerClass,
              s = _this$d2.hiddenInput,
              o = _this$d2.dropdownContainer,
              u = _this$d2.fixDropdownWidth,
              a = _this$d2.useFullscreenPopup,
              h = _this$d2.countrySearch,
              d = _this$d2.i18n,
              p = "iti";
            t && (p += " iti--allow-dropdown"), i && (p += " iti--show-flags"), n && (p += " ".concat(n)), a || (p += " iti--inline-dropdown");
            var c = m("div", {
              "class": p
            });
            if ((_this$a$parentNode = this.a.parentNode) !== null && _this$a$parentNode !== void 0 && _this$a$parentNode.insertBefore(c, this.a), t || i || e) {
              this.k = m("div", {
                "class": "iti__country-container"
              }, c), this.showSelectedCountryOnLeft ? this.k.style.left = "0px" : this.k.style.right = "0px", t ? (this.selectedCountry = m("button", {
                type: "button",
                "class": "iti__selected-country",
                "aria-expanded": "false",
                "aria-label": this.d.i18n.selectedCountryAriaLabel,
                "aria-haspopup": "true",
                "aria-controls": "iti-".concat(this.id, "__dropdown-content"),
                role: "combobox"
              }, this.k), this.a.disabled && this.selectedCountry.setAttribute("disabled", "true")) : this.selectedCountry = m("div", {
                "class": "iti__selected-country"
              }, this.k);
              var g = m("div", {
                "class": "iti__selected-country-primary"
              }, this.selectedCountry);
              if (this.l = m("div", {
                "class": "iti__flag"
              }, g), this.selectedCountryA11yText = m("span", {
                "class": "iti__a11y-text"
              }, this.l), t && (this.u = m("div", {
                "class": "iti__arrow",
                "aria-hidden": "true"
              }, g)), e && (this.t = m("div", {
                "class": "iti__selected-dial-code"
              }, this.selectedCountry)), t) {
                var C = u ? "" : "iti--flexible-dropdown-width";
                if (this.dropdownContent = m("div", {
                  id: "iti-".concat(this.id, "__dropdown-content"),
                  "class": "iti__dropdown-content iti__hide ".concat(C)
                }), h && (this.searchInput = m("input", {
                  type: "text",
                  "class": "iti__search-input",
                  placeholder: d.searchPlaceholder,
                  role: "combobox",
                  "aria-expanded": "true",
                  "aria-label": d.searchPlaceholder,
                  "aria-controls": "iti-".concat(this.id, "__country-listbox"),
                  "aria-autocomplete": "list",
                  autocomplete: "off"
                }, this.dropdownContent), this.searchResultsA11yText = m("span", {
                  "class": "iti__a11y-text"
                }, this.dropdownContent)), this.countryList = m("ul", {
                  "class": "iti__country-list",
                  id: "iti-".concat(this.id, "__country-listbox"),
                  role: "listbox",
                  "aria-label": d.countryListAriaLabel
                }, this.dropdownContent), this._g(), h && this._p4(), o) {
                  var y = "iti iti--container";
                  a ? y += " iti--fullscreen-popup" : y += " iti--inline-dropdown", this.dropdown = m("div", {
                    "class": y
                  }), this.dropdown.appendChild(this.dropdownContent);
                } else this.k.appendChild(this.dropdownContent);
              }
            }
            if (c.appendChild(this.a), this._updateInputPadding(), s) {
              var _g2 = this.a.getAttribute("name") || "",
                _C = s(_g2);
              if (_C.phone) {
                var _this$a$form;
                var _y2 = (_this$a$form = this.a.form) === null || _this$a$form === void 0 ? void 0 : _this$a$form.querySelector("input[name=\"".concat(_C.phone, "\"]"));
                _y2 ? this.hiddenInput = _y2 : (this.hiddenInput = m("input", {
                  type: "hidden",
                  name: _C.phone
                }), c.appendChild(this.hiddenInput));
              }
              if (_C.country) {
                var _this$a$form2;
                var _y3 = (_this$a$form2 = this.a.form) === null || _this$a$form2 === void 0 ? void 0 : _this$a$form2.querySelector("input[name=\"".concat(_C.country, "\"]"));
                _y3 ? this.hiddenInputCountry = _y3 : (this.hiddenInputCountry = m("input", {
                  type: "hidden",
                  name: _C.country
                }), c.appendChild(this.hiddenInputCountry));
              }
            }
          }
        }, {
          key: "_g",
          value: function _g() {
            for (var _t4 = 0; _t4 < this.p.length; _t4++) {
              var e = this.p[_t4],
                i = _t4 === 0 ? "iti__highlight" : "",
                n = m("li", {
                  id: "iti-".concat(this.id, "__item-").concat(e.iso2),
                  "class": "iti__country ".concat(i),
                  tabindex: "-1",
                  role: "option",
                  "data-dial-code": e.dialCode,
                  "data-country-code": e.iso2,
                  "aria-selected": "false"
                }, this.countryList);
              e.nodeById[this.id] = n;
              var s = "";
              this.d.showFlags && (s += "<div class='iti__flag iti__".concat(e.iso2, "'></div>")), s += "<span class='iti__country-name'>".concat(e.name, "</span>"), s += "<span class='iti__dial-code'>+".concat(e.dialCode, "</span>"), n.insertAdjacentHTML("beforeend", s);
            }
          }
        }, {
          key: "_h",
          value: function _h() {
            var t = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : !1;
            var e = this.a.getAttribute("value"),
              i = this.a.value,
              s = e && e.charAt(0) === "+" && (!i || i.charAt(0) !== "+") ? e : i,
              o = this._5(s),
              u = P(s),
              _this$d3 = this.d,
              a = _this$d3.initialCountry,
              h = _this$d3.geoIpLookup,
              d = a === "auto" && h;
            if (o && !u) this._v(s);else if (!d || t) {
              var p = a ? a.toLowerCase() : "";
              p && this._y(p, !0) ? this._z(p) : o && u ? this._z("us") : this._z();
            }
            s && this._u(s);
          }
        }, {
          key: "_i",
          value: function _i() {
            this._j(), this.d.allowDropdown && this._i2(), (this.hiddenInput || this.hiddenInputCountry) && this.a.form && this._i0();
          }
        }, {
          key: "_i0",
          value: function _i0() {
            var _this3 = this,
              _this$a$form3;
            this._a14 = function () {
              _this3.hiddenInput && (_this3.hiddenInput.value = _this3.getNumber()), _this3.hiddenInputCountry && (_this3.hiddenInputCountry.value = _this3.getSelectedCountryData().iso2 || "");
            }, (_this$a$form3 = this.a.form) === null || _this$a$form3 === void 0 ? void 0 : _this$a$form3.addEventListener("submit", this._a14);
          }
        }, {
          key: "_i2",
          value: function _i2() {
            var _this4 = this;
            this._a9 = function (e) {
              _this4.dropdownContent.classList.contains("iti__hide") ? _this4.a.focus() : e.preventDefault();
            };
            var t = this.a.closest("label");
            t && t.addEventListener("click", this._a9), this._a10 = function () {
              _this4.dropdownContent.classList.contains("iti__hide") && !_this4.a.disabled && !_this4.a.readOnly && _this4._n();
            }, this.selectedCountry.addEventListener("click", this._a10), this._a11 = function (e) {
              _this4.dropdownContent.classList.contains("iti__hide") && ["ArrowUp", "ArrowDown", " ", "Enter"].includes(e.key) && (e.preventDefault(), e.stopPropagation(), _this4._n()), e.key === "Tab" && _this4._2();
            }, this.k.addEventListener("keydown", this._a11);
          }
        }, {
          key: "_i3",
          value: function _i3() {
            var _this5 = this;
            var _this$d4 = this.d,
              t = _this$d4.loadUtils,
              e = _this$d4.initialCountry,
              i = _this$d4.geoIpLookup;
            t && !r.utils ? (this._handlePageLoad = function () {
              var _r$attachUtils;
              window.removeEventListener("load", _this5._handlePageLoad), (_r$attachUtils = r.attachUtils(t)) === null || _r$attachUtils === void 0 ? void 0 : _r$attachUtils["catch"](function () {});
            }, r.documentReady() ? this._handlePageLoad() : window.addEventListener("load", this._handlePageLoad)) : this.i0(), e === "auto" && i && !this.s.iso2 ? this._i4() : this.h();
          }
        }, {
          key: "_i4",
          value: function _i4() {
            var _this6 = this;
            r.autoCountry ? this.handleAutoCountry() : r.startedLoadingAutoCountry || (r.startedLoadingAutoCountry = !0, typeof this.d.geoIpLookup == "function" && this.d.geoIpLookup(function () {
              var t = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : "";
              var e = t.toLowerCase();
              e && _this6._y(e, !0) ? (r.autoCountry = e, setTimeout(function () {
                return b("handleAutoCountry");
              })) : (_this6._h(!0), b("rejectAutoCountryPromise"));
            }, function () {
              _this6._h(!0), b("rejectAutoCountryPromise");
            }));
          }
        }, {
          key: "_nWithPlus",
          value: function _nWithPlus() {
            this._n(), this.searchInput.value = "+", this._p3("", !0);
          }
        }, {
          key: "_j",
          value: function _j() {
            var _this7 = this;
            var _this$d5 = this.d,
              t = _this$d5.strictMode,
              e = _this$d5.formatAsYouType,
              i = _this$d5.separateDialCode,
              n = _this$d5.formatOnDisplay,
              s = _this$d5.allowDropdown,
              o = _this$d5.countrySearch,
              u = !1;
            /(?:[A-Za-z\xAA\xB5\xBA\xC0-\xD6\xD8-\xF6\xF8-\u02C1\u02C6-\u02D1\u02E0-\u02E4\u02EC\u02EE\u0370-\u0374\u0376\u0377\u037A-\u037D\u037F\u0386\u0388-\u038A\u038C\u038E-\u03A1\u03A3-\u03F5\u03F7-\u0481\u048A-\u052F\u0531-\u0556\u0559\u0560-\u0588\u05D0-\u05EA\u05EF-\u05F2\u0620-\u064A\u066E\u066F\u0671-\u06D3\u06D5\u06E5\u06E6\u06EE\u06EF\u06FA-\u06FC\u06FF\u0710\u0712-\u072F\u074D-\u07A5\u07B1\u07CA-\u07EA\u07F4\u07F5\u07FA\u0800-\u0815\u081A\u0824\u0828\u0840-\u0858\u0860-\u086A\u0870-\u0887\u0889-\u088E\u08A0-\u08C9\u0904-\u0939\u093D\u0950\u0958-\u0961\u0971-\u0980\u0985-\u098C\u098F\u0990\u0993-\u09A8\u09AA-\u09B0\u09B2\u09B6-\u09B9\u09BD\u09CE\u09DC\u09DD\u09DF-\u09E1\u09F0\u09F1\u09FC\u0A05-\u0A0A\u0A0F\u0A10\u0A13-\u0A28\u0A2A-\u0A30\u0A32\u0A33\u0A35\u0A36\u0A38\u0A39\u0A59-\u0A5C\u0A5E\u0A72-\u0A74\u0A85-\u0A8D\u0A8F-\u0A91\u0A93-\u0AA8\u0AAA-\u0AB0\u0AB2\u0AB3\u0AB5-\u0AB9\u0ABD\u0AD0\u0AE0\u0AE1\u0AF9\u0B05-\u0B0C\u0B0F\u0B10\u0B13-\u0B28\u0B2A-\u0B30\u0B32\u0B33\u0B35-\u0B39\u0B3D\u0B5C\u0B5D\u0B5F-\u0B61\u0B71\u0B83\u0B85-\u0B8A\u0B8E-\u0B90\u0B92-\u0B95\u0B99\u0B9A\u0B9C\u0B9E\u0B9F\u0BA3\u0BA4\u0BA8-\u0BAA\u0BAE-\u0BB9\u0BD0\u0C05-\u0C0C\u0C0E-\u0C10\u0C12-\u0C28\u0C2A-\u0C39\u0C3D\u0C58-\u0C5A\u0C5D\u0C60\u0C61\u0C80\u0C85-\u0C8C\u0C8E-\u0C90\u0C92-\u0CA8\u0CAA-\u0CB3\u0CB5-\u0CB9\u0CBD\u0CDD\u0CDE\u0CE0\u0CE1\u0CF1\u0CF2\u0D04-\u0D0C\u0D0E-\u0D10\u0D12-\u0D3A\u0D3D\u0D4E\u0D54-\u0D56\u0D5F-\u0D61\u0D7A-\u0D7F\u0D85-\u0D96\u0D9A-\u0DB1\u0DB3-\u0DBB\u0DBD\u0DC0-\u0DC6\u0E01-\u0E30\u0E32\u0E33\u0E40-\u0E46\u0E81\u0E82\u0E84\u0E86-\u0E8A\u0E8C-\u0EA3\u0EA5\u0EA7-\u0EB0\u0EB2\u0EB3\u0EBD\u0EC0-\u0EC4\u0EC6\u0EDC-\u0EDF\u0F00\u0F40-\u0F47\u0F49-\u0F6C\u0F88-\u0F8C\u1000-\u102A\u103F\u1050-\u1055\u105A-\u105D\u1061\u1065\u1066\u106E-\u1070\u1075-\u1081\u108E\u10A0-\u10C5\u10C7\u10CD\u10D0-\u10FA\u10FC-\u1248\u124A-\u124D\u1250-\u1256\u1258\u125A-\u125D\u1260-\u1288\u128A-\u128D\u1290-\u12B0\u12B2-\u12B5\u12B8-\u12BE\u12C0\u12C2-\u12C5\u12C8-\u12D6\u12D8-\u1310\u1312-\u1315\u1318-\u135A\u1380-\u138F\u13A0-\u13F5\u13F8-\u13FD\u1401-\u166C\u166F-\u167F\u1681-\u169A\u16A0-\u16EA\u16F1-\u16F8\u1700-\u1711\u171F-\u1731\u1740-\u1751\u1760-\u176C\u176E-\u1770\u1780-\u17B3\u17D7\u17DC\u1820-\u1878\u1880-\u1884\u1887-\u18A8\u18AA\u18B0-\u18F5\u1900-\u191E\u1950-\u196D\u1970-\u1974\u1980-\u19AB\u19B0-\u19C9\u1A00-\u1A16\u1A20-\u1A54\u1AA7\u1B05-\u1B33\u1B45-\u1B4C\u1B83-\u1BA0\u1BAE\u1BAF\u1BBA-\u1BE5\u1C00-\u1C23\u1C4D-\u1C4F\u1C5A-\u1C7D\u1C80-\u1C88\u1C90-\u1CBA\u1CBD-\u1CBF\u1CE9-\u1CEC\u1CEE-\u1CF3\u1CF5\u1CF6\u1CFA\u1D00-\u1DBF\u1E00-\u1F15\u1F18-\u1F1D\u1F20-\u1F45\u1F48-\u1F4D\u1F50-\u1F57\u1F59\u1F5B\u1F5D\u1F5F-\u1F7D\u1F80-\u1FB4\u1FB6-\u1FBC\u1FBE\u1FC2-\u1FC4\u1FC6-\u1FCC\u1FD0-\u1FD3\u1FD6-\u1FDB\u1FE0-\u1FEC\u1FF2-\u1FF4\u1FF6-\u1FFC\u2071\u207F\u2090-\u209C\u2102\u2107\u210A-\u2113\u2115\u2119-\u211D\u2124\u2126\u2128\u212A-\u212D\u212F-\u2139\u213C-\u213F\u2145-\u2149\u214E\u2183\u2184\u2C00-\u2CE4\u2CEB-\u2CEE\u2CF2\u2CF3\u2D00-\u2D25\u2D27\u2D2D\u2D30-\u2D67\u2D6F\u2D80-\u2D96\u2DA0-\u2DA6\u2DA8-\u2DAE\u2DB0-\u2DB6\u2DB8-\u2DBE\u2DC0-\u2DC6\u2DC8-\u2DCE\u2DD0-\u2DD6\u2DD8-\u2DDE\u2E2F\u3005\u3006\u3031-\u3035\u303B\u303C\u3041-\u3096\u309D-\u309F\u30A1-\u30FA\u30FC-\u30FF\u3105-\u312F\u3131-\u318E\u31A0-\u31BF\u31F0-\u31FF\u3400-\u4DBF\u4E00-\uA48C\uA4D0-\uA4FD\uA500-\uA60C\uA610-\uA61F\uA62A\uA62B\uA640-\uA66E\uA67F-\uA69D\uA6A0-\uA6E5\uA717-\uA71F\uA722-\uA788\uA78B-\uA7CA\uA7D0\uA7D1\uA7D3\uA7D5-\uA7D9\uA7F2-\uA801\uA803-\uA805\uA807-\uA80A\uA80C-\uA822\uA840-\uA873\uA882-\uA8B3\uA8F2-\uA8F7\uA8FB\uA8FD\uA8FE\uA90A-\uA925\uA930-\uA946\uA960-\uA97C\uA984-\uA9B2\uA9CF\uA9E0-\uA9E4\uA9E6-\uA9EF\uA9FA-\uA9FE\uAA00-\uAA28\uAA40-\uAA42\uAA44-\uAA4B\uAA60-\uAA76\uAA7A\uAA7E-\uAAAF\uAAB1\uAAB5\uAAB6\uAAB9-\uAABD\uAAC0\uAAC2\uAADB-\uAADD\uAAE0-\uAAEA\uAAF2-\uAAF4\uAB01-\uAB06\uAB09-\uAB0E\uAB11-\uAB16\uAB20-\uAB26\uAB28-\uAB2E\uAB30-\uAB5A\uAB5C-\uAB69\uAB70-\uABE2\uAC00-\uD7A3\uD7B0-\uD7C6\uD7CB-\uD7FB\uF900-\uFA6D\uFA70-\uFAD9\uFB00-\uFB06\uFB13-\uFB17\uFB1D\uFB1F-\uFB28\uFB2A-\uFB36\uFB38-\uFB3C\uFB3E\uFB40\uFB41\uFB43\uFB44\uFB46-\uFBB1\uFBD3-\uFD3D\uFD50-\uFD8F\uFD92-\uFDC7\uFDF0-\uFDFB\uFE70-\uFE74\uFE76-\uFEFC\uFF21-\uFF3A\uFF41-\uFF5A\uFF66-\uFFBE\uFFC2-\uFFC7\uFFCA-\uFFCF\uFFD2-\uFFD7\uFFDA-\uFFDC]|\uD800[\uDC00-\uDC0B\uDC0D-\uDC26\uDC28-\uDC3A\uDC3C\uDC3D\uDC3F-\uDC4D\uDC50-\uDC5D\uDC80-\uDCFA\uDE80-\uDE9C\uDEA0-\uDED0\uDF00-\uDF1F\uDF2D-\uDF40\uDF42-\uDF49\uDF50-\uDF75\uDF80-\uDF9D\uDFA0-\uDFC3\uDFC8-\uDFCF]|\uD801[\uDC00-\uDC9D\uDCB0-\uDCD3\uDCD8-\uDCFB\uDD00-\uDD27\uDD30-\uDD63\uDD70-\uDD7A\uDD7C-\uDD8A\uDD8C-\uDD92\uDD94\uDD95\uDD97-\uDDA1\uDDA3-\uDDB1\uDDB3-\uDDB9\uDDBB\uDDBC\uDE00-\uDF36\uDF40-\uDF55\uDF60-\uDF67\uDF80-\uDF85\uDF87-\uDFB0\uDFB2-\uDFBA]|\uD802[\uDC00-\uDC05\uDC08\uDC0A-\uDC35\uDC37\uDC38\uDC3C\uDC3F-\uDC55\uDC60-\uDC76\uDC80-\uDC9E\uDCE0-\uDCF2\uDCF4\uDCF5\uDD00-\uDD15\uDD20-\uDD39\uDD80-\uDDB7\uDDBE\uDDBF\uDE00\uDE10-\uDE13\uDE15-\uDE17\uDE19-\uDE35\uDE60-\uDE7C\uDE80-\uDE9C\uDEC0-\uDEC7\uDEC9-\uDEE4\uDF00-\uDF35\uDF40-\uDF55\uDF60-\uDF72\uDF80-\uDF91]|\uD803[\uDC00-\uDC48\uDC80-\uDCB2\uDCC0-\uDCF2\uDD00-\uDD23\uDE80-\uDEA9\uDEB0\uDEB1\uDF00-\uDF1C\uDF27\uDF30-\uDF45\uDF70-\uDF81\uDFB0-\uDFC4\uDFE0-\uDFF6]|\uD804[\uDC03-\uDC37\uDC71\uDC72\uDC75\uDC83-\uDCAF\uDCD0-\uDCE8\uDD03-\uDD26\uDD44\uDD47\uDD50-\uDD72\uDD76\uDD83-\uDDB2\uDDC1-\uDDC4\uDDDA\uDDDC\uDE00-\uDE11\uDE13-\uDE2B\uDE3F\uDE40\uDE80-\uDE86\uDE88\uDE8A-\uDE8D\uDE8F-\uDE9D\uDE9F-\uDEA8\uDEB0-\uDEDE\uDF05-\uDF0C\uDF0F\uDF10\uDF13-\uDF28\uDF2A-\uDF30\uDF32\uDF33\uDF35-\uDF39\uDF3D\uDF50\uDF5D-\uDF61]|\uD805[\uDC00-\uDC34\uDC47-\uDC4A\uDC5F-\uDC61\uDC80-\uDCAF\uDCC4\uDCC5\uDCC7\uDD80-\uDDAE\uDDD8-\uDDDB\uDE00-\uDE2F\uDE44\uDE80-\uDEAA\uDEB8\uDF00-\uDF1A\uDF40-\uDF46]|\uD806[\uDC00-\uDC2B\uDCA0-\uDCDF\uDCFF-\uDD06\uDD09\uDD0C-\uDD13\uDD15\uDD16\uDD18-\uDD2F\uDD3F\uDD41\uDDA0-\uDDA7\uDDAA-\uDDD0\uDDE1\uDDE3\uDE00\uDE0B-\uDE32\uDE3A\uDE50\uDE5C-\uDE89\uDE9D\uDEB0-\uDEF8]|\uD807[\uDC00-\uDC08\uDC0A-\uDC2E\uDC40\uDC72-\uDC8F\uDD00-\uDD06\uDD08\uDD09\uDD0B-\uDD30\uDD46\uDD60-\uDD65\uDD67\uDD68\uDD6A-\uDD89\uDD98\uDEE0-\uDEF2\uDF02\uDF04-\uDF10\uDF12-\uDF33\uDFB0]|\uD808[\uDC00-\uDF99]|\uD809[\uDC80-\uDD43]|\uD80B[\uDF90-\uDFF0]|[\uD80C\uD81C-\uD820\uD822\uD840-\uD868\uD86A-\uD86C\uD86F-\uD872\uD874-\uD879\uD880-\uD883\uD885-\uD887][\uDC00-\uDFFF]|\uD80D[\uDC00-\uDC2F\uDC41-\uDC46]|\uD811[\uDC00-\uDE46]|\uD81A[\uDC00-\uDE38\uDE40-\uDE5E\uDE70-\uDEBE\uDED0-\uDEED\uDF00-\uDF2F\uDF40-\uDF43\uDF63-\uDF77\uDF7D-\uDF8F]|\uD81B[\uDE40-\uDE7F\uDF00-\uDF4A\uDF50\uDF93-\uDF9F\uDFE0\uDFE1\uDFE3]|\uD821[\uDC00-\uDFF7]|\uD823[\uDC00-\uDCD5\uDD00-\uDD08]|\uD82B[\uDFF0-\uDFF3\uDFF5-\uDFFB\uDFFD\uDFFE]|\uD82C[\uDC00-\uDD22\uDD32\uDD50-\uDD52\uDD55\uDD64-\uDD67\uDD70-\uDEFB]|\uD82F[\uDC00-\uDC6A\uDC70-\uDC7C\uDC80-\uDC88\uDC90-\uDC99]|\uD835[\uDC00-\uDC54\uDC56-\uDC9C\uDC9E\uDC9F\uDCA2\uDCA5\uDCA6\uDCA9-\uDCAC\uDCAE-\uDCB9\uDCBB\uDCBD-\uDCC3\uDCC5-\uDD05\uDD07-\uDD0A\uDD0D-\uDD14\uDD16-\uDD1C\uDD1E-\uDD39\uDD3B-\uDD3E\uDD40-\uDD44\uDD46\uDD4A-\uDD50\uDD52-\uDEA5\uDEA8-\uDEC0\uDEC2-\uDEDA\uDEDC-\uDEFA\uDEFC-\uDF14\uDF16-\uDF34\uDF36-\uDF4E\uDF50-\uDF6E\uDF70-\uDF88\uDF8A-\uDFA8\uDFAA-\uDFC2\uDFC4-\uDFCB]|\uD837[\uDF00-\uDF1E\uDF25-\uDF2A]|\uD838[\uDC30-\uDC6D\uDD00-\uDD2C\uDD37-\uDD3D\uDD4E\uDE90-\uDEAD\uDEC0-\uDEEB]|\uD839[\uDCD0-\uDCEB\uDFE0-\uDFE6\uDFE8-\uDFEB\uDFED\uDFEE\uDFF0-\uDFFE]|\uD83A[\uDC00-\uDCC4\uDD00-\uDD43\uDD4B]|\uD83B[\uDE00-\uDE03\uDE05-\uDE1F\uDE21\uDE22\uDE24\uDE27\uDE29-\uDE32\uDE34-\uDE37\uDE39\uDE3B\uDE42\uDE47\uDE49\uDE4B\uDE4D-\uDE4F\uDE51\uDE52\uDE54\uDE57\uDE59\uDE5B\uDE5D\uDE5F\uDE61\uDE62\uDE64\uDE67-\uDE6A\uDE6C-\uDE72\uDE74-\uDE77\uDE79-\uDE7C\uDE7E\uDE80-\uDE89\uDE8B-\uDE9B\uDEA1-\uDEA3\uDEA5-\uDEA9\uDEAB-\uDEBB]|\uD869[\uDC00-\uDEDF\uDF00-\uDFFF]|\uD86D[\uDC00-\uDF39\uDF40-\uDFFF]|\uD86E[\uDC00-\uDC1D\uDC20-\uDFFF]|\uD873[\uDC00-\uDEA1\uDEB0-\uDFFF]|\uD87A[\uDC00-\uDFE0\uDFF0-\uDFFF]|\uD87B[\uDC00-\uDE5D]|\uD87E[\uDC00-\uDE1D]|\uD884[\uDC00-\uDF4A\uDF50-\uDFFF]|\uD888[\uDC00-\uDFAF])/.test(this.a.value) && (u = !0), this._a12 = function (a) {
              if (_this7.isAndroid && (a === null || a === void 0 ? void 0 : a.data) === "+" && i && s && o) {
                var c = _this7.a.selectionStart || 0,
                  g = _this7.a.value.substring(0, c - 1),
                  C = _this7.a.value.substring(c);
                _this7.a.value = g + C, _this7._nWithPlus();
                return;
              }
              _this7._v(_this7.a.value) && _this7._8();
              var h = (a === null || a === void 0 ? void 0 : a.data) && /[^+0-9]/.test(a.data),
                d = (a === null || a === void 0 ? void 0 : a.inputType) === "insertFromPaste" && _this7.a.value;
              h || d && !t ? u = !0 : /[^+0-9]/.test(_this7.a.value) || (u = !1);
              var p = (a === null || a === void 0 ? void 0 : a.detail) && a.detail.isSetNumber && !n;
              if (e && !u && !p) {
                var _c2 = _this7.a.selectionStart || 0,
                  _C2 = _this7.a.value.substring(0, _c2).replace(/[^+0-9]/g, "").length,
                  y = (a === null || a === void 0 ? void 0 : a.inputType) === "deleteContentForward",
                  v = _this7._9(),
                  _ = W(_C2, v, _c2, y);
                _this7.a.value = v, _this7.a.setSelectionRange(_, _);
              }
            }, this.a.addEventListener("input", this._a12), (t || i) && (this._handleKeydownEvent = function (a) {
              if (a.key && a.key.length === 1 && !a.altKey && !a.ctrlKey && !a.metaKey) {
                if (i && s && o && a.key === "+") {
                  a.preventDefault(), _this7._nWithPlus();
                  return;
                }
                if (t) {
                  var h = _this7.a.value,
                    d = h.charAt(0) === "+",
                    p = !d && _this7.a.selectionStart === 0 && a.key === "+",
                    c = /^[0-9]$/.test(a.key),
                    g = i ? c : p || c,
                    C = h.slice(0, _this7.a.selectionStart) + a.key + h.slice(_this7.a.selectionEnd),
                    y = _this7._6(C),
                    v = r.utils.getCoreNumber(y, _this7.s.iso2),
                    _ = _this7.maxCoreNumberLength && v.length > _this7.maxCoreNumberLength,
                    E = !1;
                  if (d) {
                    var x = _this7.s.iso2;
                    E = _this7._getCountryFromNumber(y) !== x;
                  }
                  (!g || _ && !E && !p) && a.preventDefault();
                }
              }
            }, this.a.addEventListener("keydown", this._handleKeydownEvent));
          }
        }, {
          key: "_j2",
          value: function _j2(t) {
            var e = parseInt(this.a.getAttribute("maxlength") || "", 10);
            return e && t.length > e ? t.substr(0, e) : t;
          }
        }, {
          key: "_trigger",
          value: function _trigger(t) {
            var e = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
            var i = new CustomEvent(t, {
              bubbles: !0,
              cancelable: !0,
              detail: e
            });
            this.a.dispatchEvent(i);
          }
        }, {
          key: "_n",
          value: function _n() {
            var _this$d6 = this.d,
              t = _this$d6.fixDropdownWidth,
              e = _this$d6.countrySearch;
            if (t && (this.dropdownContent.style.width = "".concat(this.a.offsetWidth, "px")), this.dropdownContent.classList.remove("iti__hide"), this.selectedCountry.setAttribute("aria-expanded", "true"), this._o(), e) {
              var i = this.countryList.firstElementChild;
              i && (this._x(i, !1), this.countryList.scrollTop = 0), this.searchInput.focus();
            }
            this._p(), this.u.classList.add("iti__arrow--up"), this._trigger("open:countrydropdown");
          }
        }, {
          key: "_o",
          value: function _o() {
            var _this8 = this;
            if (this.d.dropdownContainer && this.d.dropdownContainer.appendChild(this.dropdown), !this.d.useFullscreenPopup) {
              var _t5 = this.a.getBoundingClientRect(),
                e = this.a.offsetHeight;
              this.d.dropdownContainer && (this.dropdown.style.top = "".concat(_t5.top + e, "px"), this.dropdown.style.left = "".concat(_t5.left, "px"), this._a4 = function () {
                return _this8._2();
              }, window.addEventListener("scroll", this._a4));
            }
          }
        }, {
          key: "_p",
          value: function _p() {
            var _this9 = this;
            this._a0 = function (n) {
              var _n$target;
              var s = (_n$target = n.target) === null || _n$target === void 0 ? void 0 : _n$target.closest(".iti__country");
              s && _this9._x(s, !1);
            }, this.countryList.addEventListener("mouseover", this._a0), this._a1 = function (n) {
              var _n$target2;
              var s = (_n$target2 = n.target) === null || _n$target2 === void 0 ? void 0 : _n$target2.closest(".iti__country");
              s && _this9._1(s);
            }, this.countryList.addEventListener("click", this._a1);
            var t = !0;
            this._a2 = function () {
              t || _this9._2(), t = !1;
            }, document.documentElement.addEventListener("click", this._a2);
            var e = "",
              i = null;
            if (this._a3 = function (n) {
              ["ArrowUp", "ArrowDown", "Enter", "Escape"].includes(n.key) && (n.preventDefault(), n.stopPropagation(), n.key === "ArrowUp" || n.key === "ArrowDown" ? _this9._q(n.key) : n.key === "Enter" ? _this9._r() : n.key === "Escape" && _this9._2()), !_this9.d.countrySearch && /^[a-zA-ZÀ-ÿа-яА-Я ]$/.test(n.key) && (n.stopPropagation(), i && clearTimeout(i), e += n.key.toLowerCase(), _this9._searchForCountry(e), i = setTimeout(function () {
                e = "";
              }, 1e3));
            }, document.addEventListener("keydown", this._a3), this.d.countrySearch) {
              var n = function n() {
                  var o = _this9.searchInput.value.trim();
                  o ? _this9._p3(o) : _this9._p3("", !0);
                },
                s = null;
              this._a7 = function () {
                s && clearTimeout(s), s = setTimeout(function () {
                  n(), s = null;
                }, 100);
              }, this.searchInput.addEventListener("input", this._a7), this.searchInput.addEventListener("click", function (o) {
                return o.stopPropagation();
              });
            }
          }
        }, {
          key: "_searchForCountry",
          value: function _searchForCountry(t) {
            for (var e = 0; e < this.p.length; e++) {
              var i = this.p[e];
              if (i.name.substr(0, t.length).toLowerCase() === t) {
                var s = i.nodeById[this.id];
                this._x(s, !1), this._3(s);
                break;
              }
            }
          }
        }, {
          key: "_p3",
          value: function _p3(t) {
            var e = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : !1;
            var i = !0;
            this.countryList.innerHTML = "";
            var n = M(t);
            for (var s = 0; s < this.p.length; s++) {
              var o = this.p[s],
                u = M(o.name),
                a = o.name.split(/[^a-zA-ZÀ-ÿа-яА-Я]/).map(function (d) {
                  return d[0];
                }).join("").toLowerCase(),
                h = "+".concat(o.dialCode);
              if (e || u.includes(n) || h.includes(n) || o.iso2.includes(n) || a.includes(n)) {
                var d = o.nodeById[this.id];
                d && this.countryList.appendChild(d), i && (this._x(d, !1), i = !1);
              }
            }
            i && this._x(null, !1), this.countryList.scrollTop = 0, this._p4();
          }
        }, {
          key: "_p4",
          value: function _p4() {
            var t = this.d.i18n,
              e = this.countryList.childElementCount,
              i;
            e === 0 ? i = t.zeroSearchResults : e === 1 ? i = t.oneSearchResult : i = t.multipleSearchResults.replace("${count}", e.toString()), this.searchResultsA11yText.textContent = i;
          }
        }, {
          key: "_q",
          value: function _q(t) {
            var _this$c, _this$c2;
            var e = t === "ArrowUp" ? (_this$c = this.c) === null || _this$c === void 0 ? void 0 : _this$c.previousElementSibling : (_this$c2 = this.c) === null || _this$c2 === void 0 ? void 0 : _this$c2.nextElementSibling;
            !e && this.countryList.childElementCount > 1 && (e = t === "ArrowUp" ? this.countryList.lastElementChild : this.countryList.firstElementChild), e && (this._3(e), this._x(e, !1));
          }
        }, {
          key: "_r",
          value: function _r() {
            this.c && this._1(this.c);
          }
        }, {
          key: "_u",
          value: function _u(t) {
            var e = t;
            if (this.d.formatOnDisplay && r.utils && this.s) {
              var i = this.d.nationalMode || e.charAt(0) !== "+" && !this.d.separateDialCode,
                _r$utils$numberFormat = r.utils.numberFormat,
                n = _r$utils$numberFormat.NATIONAL,
                s = _r$utils$numberFormat.INTERNATIONAL,
                o = i ? n : s;
              e = r.utils.formatNumber(e, this.s.iso2, o);
            }
            e = this._7(e), this.a.value = e;
          }
        }, {
          key: "_v",
          value: function _v(t) {
            var e = this._getCountryFromNumber(t);
            return e !== null ? this._z(e) : !1;
          }
        }, {
          key: "_ensureHasDialCode",
          value: function _ensureHasDialCode(t) {
            var _this$s = this.s,
              e = _this$s.dialCode,
              i = _this$s.nationalPrefix;
            if (t.charAt(0) === "+" || !e) return t;
            var o = i && t.charAt(0) === i && !this.d.separateDialCode ? t.substring(1) : t;
            return "+".concat(e).concat(o);
          }
        }, {
          key: "_getCountryFromNumber",
          value: function _getCountryFromNumber(t) {
            var e = t.indexOf("+"),
              i = e ? t.substring(e) : t,
              n = this.s.iso2,
              s = this.s.dialCode;
            i = this._ensureHasDialCode(i);
            var o = this._5(i, !0),
              u = I(i);
            if (o) {
              var a = I(o),
                h = this.q[a];
              if (!n && this.j && h.includes(this.j)) return this.j;
              var d = n && h.includes(n) && (u.length === a.length || !this.s.areaCodes);
              if (!(s === "1" && P(u)) && !d) {
                for (var c = 0; c < h.length; c++) if (h[c]) return h[c];
              }
            } else {
              if (i.charAt(0) === "+" && u.length) return "";
              if ((!i || i === "+") && !this.s.iso2) return this.j;
            }
            return null;
          }
        }, {
          key: "_x",
          value: function _x(t, e) {
            var i = this.c;
            if (i && (i.classList.remove("iti__highlight"), i.setAttribute("aria-selected", "false")), this.c = t, this.c) {
              this.c.classList.add("iti__highlight"), this.c.setAttribute("aria-selected", "true");
              var n = this.c.getAttribute("id") || "";
              this.selectedCountry.setAttribute("aria-activedescendant", n), this.d.countrySearch && this.searchInput.setAttribute("aria-activedescendant", n);
            }
            e && this.c.focus();
          }
        }, {
          key: "_y",
          value: function _y(t, e) {
            for (var i = 0; i < this.p.length; i++) if (this.p[i].iso2 === t) return this.p[i];
            if (e) return null;
            throw new Error("No country data for '".concat(t, "'"));
          }
        }, {
          key: "_z",
          value: function _z(t) {
            var _this$d7 = this.d,
              e = _this$d7.separateDialCode,
              i = _this$d7.showFlags,
              n = _this$d7.i18n,
              s = this.s.iso2 ? this.s : {};
            if (this.s = t ? this._y(t, !1) || {} : {}, this.s.iso2 && (this.j = this.s.iso2), this.l) {
              var o = "",
                u = "";
              t && i ? (o = "iti__flag iti__".concat(t), u = "".concat(this.s.name, " +").concat(this.s.dialCode)) : (o = "iti__flag iti__globe", u = n.noCountrySelected), this.l.className = o, this.selectedCountryA11yText.textContent = u;
            }
            if (this._z3(t, e), e) {
              var _o2 = this.s.dialCode ? "+".concat(this.s.dialCode) : "";
              this.t.innerHTML = _o2, this._updateInputPadding();
            }
            return this._0(), this._updateMaxLength(), s.iso2 !== t;
          }
        }, {
          key: "_updateInputPadding",
          value: function _updateInputPadding() {
            if (this.selectedCountry) {
              var e = (this.selectedCountry.offsetWidth || this._z2()) + 6;
              this.showSelectedCountryOnLeft ? this.a.style.paddingLeft = "".concat(e, "px") : this.a.style.paddingRight = "".concat(e, "px");
            }
          }
        }, {
          key: "_updateMaxLength",
          value: function _updateMaxLength() {
            var _this$d8 = this.d,
              t = _this$d8.strictMode,
              e = _this$d8.placeholderNumberType,
              i = _this$d8.validationNumberTypes,
              n = this.s.iso2;
            if (t && r.utils) if (n) {
              var s = r.utils.numberType[e],
                o = r.utils.getExampleNumber(n, !1, s, !0),
                u = o;
              for (; r.utils.isPossibleNumber(o, n, i);) u = o, o += "0";
              var a = r.utils.getCoreNumber(u, n);
              this.maxCoreNumberLength = a.length, n === "by" && (this.maxCoreNumberLength = a.length + 1);
            } else this.maxCoreNumberLength = null;
          }
        }, {
          key: "_z3",
          value: function _z3() {
            var t = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : null;
            var e = arguments.length > 1 ? arguments[1] : undefined;
            if (!this.selectedCountry) return;
            var i;
            t && !e ? i = "".concat(this.s.name, ": +").concat(this.s.dialCode) : t ? i = this.s.name : i = "Unknown", this.selectedCountry.setAttribute("title", i);
          }
        }, {
          key: "_z2",
          value: function _z2() {
            if (this.a.parentNode) {
              var _t6 = this.a.parentNode.cloneNode(!1);
              _t6.style.visibility = "hidden", document.body.appendChild(_t6);
              var e = this.k.cloneNode();
              _t6.appendChild(e);
              var i = this.selectedCountry.cloneNode(!0);
              e.appendChild(i);
              var n = i.offsetWidth;
              return document.body.removeChild(_t6), n;
            }
            return 0;
          }
        }, {
          key: "_0",
          value: function _0() {
            var _this$d9 = this.d,
              t = _this$d9.autoPlaceholder,
              e = _this$d9.placeholderNumberType,
              i = _this$d9.nationalMode,
              n = _this$d9.customPlaceholder,
              s = t === "aggressive" || !this.e && t === "polite";
            if (r.utils && s) {
              var o = r.utils.numberType[e],
                u = this.s.iso2 ? r.utils.getExampleNumber(this.s.iso2, i, o) : "";
              u = this._7(u), typeof n == "function" && (u = n(u, this.s)), this.a.setAttribute("placeholder", u);
            }
          }
        }, {
          key: "_1",
          value: function _1(t) {
            var e = this._z(t.getAttribute("data-country-code"));
            this._2(), this._4(t.getAttribute("data-dial-code")), this.a.focus(), e && this._8();
          }
        }, {
          key: "_2",
          value: function _2() {
            this.dropdownContent.classList.add("iti__hide"), this.selectedCountry.setAttribute("aria-expanded", "false"), this.selectedCountry.removeAttribute("aria-activedescendant"), this.c && this.c.setAttribute("aria-selected", "false"), this.d.countrySearch && this.searchInput.removeAttribute("aria-activedescendant"), this.u.classList.remove("iti__arrow--up"), document.removeEventListener("keydown", this._a3), this.d.countrySearch && this.searchInput.removeEventListener("input", this._a7), document.documentElement.removeEventListener("click", this._a2), this.countryList.removeEventListener("mouseover", this._a0), this.countryList.removeEventListener("click", this._a1), this.d.dropdownContainer && (this.d.useFullscreenPopup || window.removeEventListener("scroll", this._a4), this.dropdown.parentNode && this.dropdown.parentNode.removeChild(this.dropdown)), this._handlePageLoad && window.removeEventListener("load", this._handlePageLoad), this._trigger("close:countrydropdown");
          }
        }, {
          key: "_3",
          value: function _3(t) {
            var e = this.countryList,
              i = document.documentElement.scrollTop,
              n = e.offsetHeight,
              s = e.getBoundingClientRect().top + i,
              o = s + n,
              u = t.offsetHeight,
              a = t.getBoundingClientRect().top + i,
              h = a + u,
              d = a - s + e.scrollTop;
            if (a < s) e.scrollTop = d;else if (h > o) {
              var p = n - u;
              e.scrollTop = d - p;
            }
          }
        }, {
          key: "_4",
          value: function _4(t) {
            var e = this.a.value,
              i = "+".concat(t),
              n;
            if (e.charAt(0) === "+") {
              var s = this._5(e);
              s ? n = e.replace(s, i) : n = i, this.a.value = n;
            }
          }
        }, {
          key: "_5",
          value: function _5(t, e) {
            var i = "";
            if (t.charAt(0) === "+") {
              var n = "";
              for (var s = 0; s < t.length; s++) {
                var o = t.charAt(s);
                if (!isNaN(parseInt(o, 10))) {
                  if (n += o, e) this.q[n] && (i = t.substr(0, s + 1));else if (this.dialCodes[n]) {
                    i = t.substr(0, s + 1);
                    break;
                  }
                  if (n.length === this.dialCodeMaxLen) break;
                }
              }
            }
            return i;
          }
        }, {
          key: "_6",
          value: function _6(t) {
            var e = t || this.a.value.trim(),
              i = this.s.dialCode,
              n,
              s = I(e);
            return this.d.separateDialCode && e.charAt(0) !== "+" && i && s ? n = "+".concat(i) : n = "", n + e;
          }
        }, {
          key: "_7",
          value: function _7(t) {
            var e = t;
            if (this.d.separateDialCode) {
              var i = this._5(e);
              if (i) {
                i = "+".concat(this.s.dialCode);
                var n = e[i.length] === " " || e[i.length] === "-" ? i.length + 1 : i.length;
                e = e.substr(n);
              }
            }
            return this._j2(e);
          }
        }, {
          key: "_8",
          value: function _8() {
            this._trigger("countrychange");
          }
        }, {
          key: "_9",
          value: function _9() {
            var t = this._6(),
              e = r.utils ? r.utils.formatNumberAsYouType(t, this.s.iso2) : t,
              i = this.s.dialCode;
            return this.d.separateDialCode && this.a.value.charAt(0) !== "+" && e.includes("+".concat(i)) ? (e.split("+".concat(i))[1] || "").trim() : e;
          }
        }, {
          key: "handleAutoCountry",
          value: function handleAutoCountry() {
            this.d.initialCountry === "auto" && r.autoCountry && (this.j = r.autoCountry, this.s.iso2 || this.l.classList.contains("iti__globe") || this.setCountry(this.j), this.h());
          }
        }, {
          key: "handleUtils",
          value: function handleUtils() {
            r.utils && (this.a.value && this._u(this.a.value), this.s.iso2 && (this._0(), this._updateMaxLength())), this.i0();
          }
        }, {
          key: "destroy",
          value: function destroy() {
            var _n$parentNode, _n$parentNode2;
            var _this$d10 = this.d,
              t = _this$d10.allowDropdown,
              e = _this$d10.separateDialCode;
            if (t) {
              this._2(), this.selectedCountry.removeEventListener("click", this._a10), this.k.removeEventListener("keydown", this._a11);
              var s = this.a.closest("label");
              s && s.removeEventListener("click", this._a9);
            }
            var i = this.a.form;
            this._a14 && i && i.removeEventListener("submit", this._a14), this.a.removeEventListener("input", this._a12), this._handleKeydownEvent && this.a.removeEventListener("keydown", this._handleKeydownEvent), this.a.removeAttribute("data-intl-tel-input-id"), e && (this.isRTL ? this.a.style.paddingRight = this.originalPaddingRight : this.a.style.paddingLeft = this.originalPaddingLeft);
            var n = this.a.parentNode;
            n !== null && n !== void 0 && (_n$parentNode = n.parentNode) !== null && _n$parentNode !== void 0 && _n$parentNode.insertBefore(this.a, n), n !== null && n !== void 0 && (_n$parentNode2 = n.parentNode) !== null && _n$parentNode2 !== void 0 && _n$parentNode2.removeChild(n), delete r.instances[this.id];
          }
        }, {
          key: "getExtension",
          value: function getExtension() {
            return r.utils ? r.utils.getExtension(this._6(), this.s.iso2) : "";
          }
        }, {
          key: "getNumber",
          value: function getNumber(t) {
            if (r.utils) {
              var e = this.s.iso2;
              return r.utils.formatNumber(this._6(), e, t);
            }
            return "";
          }
        }, {
          key: "getNumberType",
          value: function getNumberType() {
            return r.utils ? r.utils.getNumberType(this._6(), this.s.iso2) : -99;
          }
        }, {
          key: "getSelectedCountryData",
          value: function getSelectedCountryData() {
            return this.s;
          }
        }, {
          key: "getValidationError",
          value: function getValidationError() {
            if (r.utils) {
              var _t7 = this.s.iso2;
              return r.utils.getValidationError(this._6(), _t7);
            }
            return -99;
          }
        }, {
          key: "isValidNumber",
          value: function isValidNumber() {
            if (!this.s.iso2) return !1;
            var t = this._6(),
              e = t.search(/(?:[A-Za-z\xAA\xB5\xBA\xC0-\xD6\xD8-\xF6\xF8-\u02C1\u02C6-\u02D1\u02E0-\u02E4\u02EC\u02EE\u0370-\u0374\u0376\u0377\u037A-\u037D\u037F\u0386\u0388-\u038A\u038C\u038E-\u03A1\u03A3-\u03F5\u03F7-\u0481\u048A-\u052F\u0531-\u0556\u0559\u0560-\u0588\u05D0-\u05EA\u05EF-\u05F2\u0620-\u064A\u066E\u066F\u0671-\u06D3\u06D5\u06E5\u06E6\u06EE\u06EF\u06FA-\u06FC\u06FF\u0710\u0712-\u072F\u074D-\u07A5\u07B1\u07CA-\u07EA\u07F4\u07F5\u07FA\u0800-\u0815\u081A\u0824\u0828\u0840-\u0858\u0860-\u086A\u0870-\u0887\u0889-\u088E\u08A0-\u08C9\u0904-\u0939\u093D\u0950\u0958-\u0961\u0971-\u0980\u0985-\u098C\u098F\u0990\u0993-\u09A8\u09AA-\u09B0\u09B2\u09B6-\u09B9\u09BD\u09CE\u09DC\u09DD\u09DF-\u09E1\u09F0\u09F1\u09FC\u0A05-\u0A0A\u0A0F\u0A10\u0A13-\u0A28\u0A2A-\u0A30\u0A32\u0A33\u0A35\u0A36\u0A38\u0A39\u0A59-\u0A5C\u0A5E\u0A72-\u0A74\u0A85-\u0A8D\u0A8F-\u0A91\u0A93-\u0AA8\u0AAA-\u0AB0\u0AB2\u0AB3\u0AB5-\u0AB9\u0ABD\u0AD0\u0AE0\u0AE1\u0AF9\u0B05-\u0B0C\u0B0F\u0B10\u0B13-\u0B28\u0B2A-\u0B30\u0B32\u0B33\u0B35-\u0B39\u0B3D\u0B5C\u0B5D\u0B5F-\u0B61\u0B71\u0B83\u0B85-\u0B8A\u0B8E-\u0B90\u0B92-\u0B95\u0B99\u0B9A\u0B9C\u0B9E\u0B9F\u0BA3\u0BA4\u0BA8-\u0BAA\u0BAE-\u0BB9\u0BD0\u0C05-\u0C0C\u0C0E-\u0C10\u0C12-\u0C28\u0C2A-\u0C39\u0C3D\u0C58-\u0C5A\u0C5D\u0C60\u0C61\u0C80\u0C85-\u0C8C\u0C8E-\u0C90\u0C92-\u0CA8\u0CAA-\u0CB3\u0CB5-\u0CB9\u0CBD\u0CDD\u0CDE\u0CE0\u0CE1\u0CF1\u0CF2\u0D04-\u0D0C\u0D0E-\u0D10\u0D12-\u0D3A\u0D3D\u0D4E\u0D54-\u0D56\u0D5F-\u0D61\u0D7A-\u0D7F\u0D85-\u0D96\u0D9A-\u0DB1\u0DB3-\u0DBB\u0DBD\u0DC0-\u0DC6\u0E01-\u0E30\u0E32\u0E33\u0E40-\u0E46\u0E81\u0E82\u0E84\u0E86-\u0E8A\u0E8C-\u0EA3\u0EA5\u0EA7-\u0EB0\u0EB2\u0EB3\u0EBD\u0EC0-\u0EC4\u0EC6\u0EDC-\u0EDF\u0F00\u0F40-\u0F47\u0F49-\u0F6C\u0F88-\u0F8C\u1000-\u102A\u103F\u1050-\u1055\u105A-\u105D\u1061\u1065\u1066\u106E-\u1070\u1075-\u1081\u108E\u10A0-\u10C5\u10C7\u10CD\u10D0-\u10FA\u10FC-\u1248\u124A-\u124D\u1250-\u1256\u1258\u125A-\u125D\u1260-\u1288\u128A-\u128D\u1290-\u12B0\u12B2-\u12B5\u12B8-\u12BE\u12C0\u12C2-\u12C5\u12C8-\u12D6\u12D8-\u1310\u1312-\u1315\u1318-\u135A\u1380-\u138F\u13A0-\u13F5\u13F8-\u13FD\u1401-\u166C\u166F-\u167F\u1681-\u169A\u16A0-\u16EA\u16F1-\u16F8\u1700-\u1711\u171F-\u1731\u1740-\u1751\u1760-\u176C\u176E-\u1770\u1780-\u17B3\u17D7\u17DC\u1820-\u1878\u1880-\u1884\u1887-\u18A8\u18AA\u18B0-\u18F5\u1900-\u191E\u1950-\u196D\u1970-\u1974\u1980-\u19AB\u19B0-\u19C9\u1A00-\u1A16\u1A20-\u1A54\u1AA7\u1B05-\u1B33\u1B45-\u1B4C\u1B83-\u1BA0\u1BAE\u1BAF\u1BBA-\u1BE5\u1C00-\u1C23\u1C4D-\u1C4F\u1C5A-\u1C7D\u1C80-\u1C88\u1C90-\u1CBA\u1CBD-\u1CBF\u1CE9-\u1CEC\u1CEE-\u1CF3\u1CF5\u1CF6\u1CFA\u1D00-\u1DBF\u1E00-\u1F15\u1F18-\u1F1D\u1F20-\u1F45\u1F48-\u1F4D\u1F50-\u1F57\u1F59\u1F5B\u1F5D\u1F5F-\u1F7D\u1F80-\u1FB4\u1FB6-\u1FBC\u1FBE\u1FC2-\u1FC4\u1FC6-\u1FCC\u1FD0-\u1FD3\u1FD6-\u1FDB\u1FE0-\u1FEC\u1FF2-\u1FF4\u1FF6-\u1FFC\u2071\u207F\u2090-\u209C\u2102\u2107\u210A-\u2113\u2115\u2119-\u211D\u2124\u2126\u2128\u212A-\u212D\u212F-\u2139\u213C-\u213F\u2145-\u2149\u214E\u2183\u2184\u2C00-\u2CE4\u2CEB-\u2CEE\u2CF2\u2CF3\u2D00-\u2D25\u2D27\u2D2D\u2D30-\u2D67\u2D6F\u2D80-\u2D96\u2DA0-\u2DA6\u2DA8-\u2DAE\u2DB0-\u2DB6\u2DB8-\u2DBE\u2DC0-\u2DC6\u2DC8-\u2DCE\u2DD0-\u2DD6\u2DD8-\u2DDE\u2E2F\u3005\u3006\u3031-\u3035\u303B\u303C\u3041-\u3096\u309D-\u309F\u30A1-\u30FA\u30FC-\u30FF\u3105-\u312F\u3131-\u318E\u31A0-\u31BF\u31F0-\u31FF\u3400-\u4DBF\u4E00-\uA48C\uA4D0-\uA4FD\uA500-\uA60C\uA610-\uA61F\uA62A\uA62B\uA640-\uA66E\uA67F-\uA69D\uA6A0-\uA6E5\uA717-\uA71F\uA722-\uA788\uA78B-\uA7CA\uA7D0\uA7D1\uA7D3\uA7D5-\uA7D9\uA7F2-\uA801\uA803-\uA805\uA807-\uA80A\uA80C-\uA822\uA840-\uA873\uA882-\uA8B3\uA8F2-\uA8F7\uA8FB\uA8FD\uA8FE\uA90A-\uA925\uA930-\uA946\uA960-\uA97C\uA984-\uA9B2\uA9CF\uA9E0-\uA9E4\uA9E6-\uA9EF\uA9FA-\uA9FE\uAA00-\uAA28\uAA40-\uAA42\uAA44-\uAA4B\uAA60-\uAA76\uAA7A\uAA7E-\uAAAF\uAAB1\uAAB5\uAAB6\uAAB9-\uAABD\uAAC0\uAAC2\uAADB-\uAADD\uAAE0-\uAAEA\uAAF2-\uAAF4\uAB01-\uAB06\uAB09-\uAB0E\uAB11-\uAB16\uAB20-\uAB26\uAB28-\uAB2E\uAB30-\uAB5A\uAB5C-\uAB69\uAB70-\uABE2\uAC00-\uD7A3\uD7B0-\uD7C6\uD7CB-\uD7FB\uF900-\uFA6D\uFA70-\uFAD9\uFB00-\uFB06\uFB13-\uFB17\uFB1D\uFB1F-\uFB28\uFB2A-\uFB36\uFB38-\uFB3C\uFB3E\uFB40\uFB41\uFB43\uFB44\uFB46-\uFBB1\uFBD3-\uFD3D\uFD50-\uFD8F\uFD92-\uFDC7\uFDF0-\uFDFB\uFE70-\uFE74\uFE76-\uFEFC\uFF21-\uFF3A\uFF41-\uFF5A\uFF66-\uFFBE\uFFC2-\uFFC7\uFFCA-\uFFCF\uFFD2-\uFFD7\uFFDA-\uFFDC]|\uD800[\uDC00-\uDC0B\uDC0D-\uDC26\uDC28-\uDC3A\uDC3C\uDC3D\uDC3F-\uDC4D\uDC50-\uDC5D\uDC80-\uDCFA\uDE80-\uDE9C\uDEA0-\uDED0\uDF00-\uDF1F\uDF2D-\uDF40\uDF42-\uDF49\uDF50-\uDF75\uDF80-\uDF9D\uDFA0-\uDFC3\uDFC8-\uDFCF]|\uD801[\uDC00-\uDC9D\uDCB0-\uDCD3\uDCD8-\uDCFB\uDD00-\uDD27\uDD30-\uDD63\uDD70-\uDD7A\uDD7C-\uDD8A\uDD8C-\uDD92\uDD94\uDD95\uDD97-\uDDA1\uDDA3-\uDDB1\uDDB3-\uDDB9\uDDBB\uDDBC\uDE00-\uDF36\uDF40-\uDF55\uDF60-\uDF67\uDF80-\uDF85\uDF87-\uDFB0\uDFB2-\uDFBA]|\uD802[\uDC00-\uDC05\uDC08\uDC0A-\uDC35\uDC37\uDC38\uDC3C\uDC3F-\uDC55\uDC60-\uDC76\uDC80-\uDC9E\uDCE0-\uDCF2\uDCF4\uDCF5\uDD00-\uDD15\uDD20-\uDD39\uDD80-\uDDB7\uDDBE\uDDBF\uDE00\uDE10-\uDE13\uDE15-\uDE17\uDE19-\uDE35\uDE60-\uDE7C\uDE80-\uDE9C\uDEC0-\uDEC7\uDEC9-\uDEE4\uDF00-\uDF35\uDF40-\uDF55\uDF60-\uDF72\uDF80-\uDF91]|\uD803[\uDC00-\uDC48\uDC80-\uDCB2\uDCC0-\uDCF2\uDD00-\uDD23\uDE80-\uDEA9\uDEB0\uDEB1\uDF00-\uDF1C\uDF27\uDF30-\uDF45\uDF70-\uDF81\uDFB0-\uDFC4\uDFE0-\uDFF6]|\uD804[\uDC03-\uDC37\uDC71\uDC72\uDC75\uDC83-\uDCAF\uDCD0-\uDCE8\uDD03-\uDD26\uDD44\uDD47\uDD50-\uDD72\uDD76\uDD83-\uDDB2\uDDC1-\uDDC4\uDDDA\uDDDC\uDE00-\uDE11\uDE13-\uDE2B\uDE3F\uDE40\uDE80-\uDE86\uDE88\uDE8A-\uDE8D\uDE8F-\uDE9D\uDE9F-\uDEA8\uDEB0-\uDEDE\uDF05-\uDF0C\uDF0F\uDF10\uDF13-\uDF28\uDF2A-\uDF30\uDF32\uDF33\uDF35-\uDF39\uDF3D\uDF50\uDF5D-\uDF61]|\uD805[\uDC00-\uDC34\uDC47-\uDC4A\uDC5F-\uDC61\uDC80-\uDCAF\uDCC4\uDCC5\uDCC7\uDD80-\uDDAE\uDDD8-\uDDDB\uDE00-\uDE2F\uDE44\uDE80-\uDEAA\uDEB8\uDF00-\uDF1A\uDF40-\uDF46]|\uD806[\uDC00-\uDC2B\uDCA0-\uDCDF\uDCFF-\uDD06\uDD09\uDD0C-\uDD13\uDD15\uDD16\uDD18-\uDD2F\uDD3F\uDD41\uDDA0-\uDDA7\uDDAA-\uDDD0\uDDE1\uDDE3\uDE00\uDE0B-\uDE32\uDE3A\uDE50\uDE5C-\uDE89\uDE9D\uDEB0-\uDEF8]|\uD807[\uDC00-\uDC08\uDC0A-\uDC2E\uDC40\uDC72-\uDC8F\uDD00-\uDD06\uDD08\uDD09\uDD0B-\uDD30\uDD46\uDD60-\uDD65\uDD67\uDD68\uDD6A-\uDD89\uDD98\uDEE0-\uDEF2\uDF02\uDF04-\uDF10\uDF12-\uDF33\uDFB0]|\uD808[\uDC00-\uDF99]|\uD809[\uDC80-\uDD43]|\uD80B[\uDF90-\uDFF0]|[\uD80C\uD81C-\uD820\uD822\uD840-\uD868\uD86A-\uD86C\uD86F-\uD872\uD874-\uD879\uD880-\uD883\uD885-\uD887][\uDC00-\uDFFF]|\uD80D[\uDC00-\uDC2F\uDC41-\uDC46]|\uD811[\uDC00-\uDE46]|\uD81A[\uDC00-\uDE38\uDE40-\uDE5E\uDE70-\uDEBE\uDED0-\uDEED\uDF00-\uDF2F\uDF40-\uDF43\uDF63-\uDF77\uDF7D-\uDF8F]|\uD81B[\uDE40-\uDE7F\uDF00-\uDF4A\uDF50\uDF93-\uDF9F\uDFE0\uDFE1\uDFE3]|\uD821[\uDC00-\uDFF7]|\uD823[\uDC00-\uDCD5\uDD00-\uDD08]|\uD82B[\uDFF0-\uDFF3\uDFF5-\uDFFB\uDFFD\uDFFE]|\uD82C[\uDC00-\uDD22\uDD32\uDD50-\uDD52\uDD55\uDD64-\uDD67\uDD70-\uDEFB]|\uD82F[\uDC00-\uDC6A\uDC70-\uDC7C\uDC80-\uDC88\uDC90-\uDC99]|\uD835[\uDC00-\uDC54\uDC56-\uDC9C\uDC9E\uDC9F\uDCA2\uDCA5\uDCA6\uDCA9-\uDCAC\uDCAE-\uDCB9\uDCBB\uDCBD-\uDCC3\uDCC5-\uDD05\uDD07-\uDD0A\uDD0D-\uDD14\uDD16-\uDD1C\uDD1E-\uDD39\uDD3B-\uDD3E\uDD40-\uDD44\uDD46\uDD4A-\uDD50\uDD52-\uDEA5\uDEA8-\uDEC0\uDEC2-\uDEDA\uDEDC-\uDEFA\uDEFC-\uDF14\uDF16-\uDF34\uDF36-\uDF4E\uDF50-\uDF6E\uDF70-\uDF88\uDF8A-\uDFA8\uDFAA-\uDFC2\uDFC4-\uDFCB]|\uD837[\uDF00-\uDF1E\uDF25-\uDF2A]|\uD838[\uDC30-\uDC6D\uDD00-\uDD2C\uDD37-\uDD3D\uDD4E\uDE90-\uDEAD\uDEC0-\uDEEB]|\uD839[\uDCD0-\uDCEB\uDFE0-\uDFE6\uDFE8-\uDFEB\uDFED\uDFEE\uDFF0-\uDFFE]|\uD83A[\uDC00-\uDCC4\uDD00-\uDD43\uDD4B]|\uD83B[\uDE00-\uDE03\uDE05-\uDE1F\uDE21\uDE22\uDE24\uDE27\uDE29-\uDE32\uDE34-\uDE37\uDE39\uDE3B\uDE42\uDE47\uDE49\uDE4B\uDE4D-\uDE4F\uDE51\uDE52\uDE54\uDE57\uDE59\uDE5B\uDE5D\uDE5F\uDE61\uDE62\uDE64\uDE67-\uDE6A\uDE6C-\uDE72\uDE74-\uDE77\uDE79-\uDE7C\uDE7E\uDE80-\uDE89\uDE8B-\uDE9B\uDEA1-\uDEA3\uDEA5-\uDEA9\uDEAB-\uDEBB]|\uD869[\uDC00-\uDEDF\uDF00-\uDFFF]|\uD86D[\uDC00-\uDF39\uDF40-\uDFFF]|\uD86E[\uDC00-\uDC1D\uDC20-\uDFFF]|\uD873[\uDC00-\uDEA1\uDEB0-\uDFFF]|\uD87A[\uDC00-\uDFE0\uDFF0-\uDFFF]|\uD87B[\uDC00-\uDE5D]|\uD87E[\uDC00-\uDE1D]|\uD884[\uDC00-\uDF4A\uDF50-\uDFFF]|\uD888[\uDC00-\uDFAF])/);
            if (e > -1) {
              var i = t.substring(0, e),
                n = this._utilsIsPossibleNumber(i),
                s = this._utilsIsPossibleNumber(t);
              return n && s;
            }
            return this._utilsIsPossibleNumber(t);
          }
        }, {
          key: "_utilsIsPossibleNumber",
          value: function _utilsIsPossibleNumber(t) {
            return r.utils ? r.utils.isPossibleNumber(t, this.s.iso2, this.d.validationNumberTypes) : null;
          }
        }, {
          key: "isValidNumberPrecise",
          value: function isValidNumberPrecise() {
            if (!this.s.iso2) return !1;
            var t = this._6(),
              e = t.search(/(?:[A-Za-z\xAA\xB5\xBA\xC0-\xD6\xD8-\xF6\xF8-\u02C1\u02C6-\u02D1\u02E0-\u02E4\u02EC\u02EE\u0370-\u0374\u0376\u0377\u037A-\u037D\u037F\u0386\u0388-\u038A\u038C\u038E-\u03A1\u03A3-\u03F5\u03F7-\u0481\u048A-\u052F\u0531-\u0556\u0559\u0560-\u0588\u05D0-\u05EA\u05EF-\u05F2\u0620-\u064A\u066E\u066F\u0671-\u06D3\u06D5\u06E5\u06E6\u06EE\u06EF\u06FA-\u06FC\u06FF\u0710\u0712-\u072F\u074D-\u07A5\u07B1\u07CA-\u07EA\u07F4\u07F5\u07FA\u0800-\u0815\u081A\u0824\u0828\u0840-\u0858\u0860-\u086A\u0870-\u0887\u0889-\u088E\u08A0-\u08C9\u0904-\u0939\u093D\u0950\u0958-\u0961\u0971-\u0980\u0985-\u098C\u098F\u0990\u0993-\u09A8\u09AA-\u09B0\u09B2\u09B6-\u09B9\u09BD\u09CE\u09DC\u09DD\u09DF-\u09E1\u09F0\u09F1\u09FC\u0A05-\u0A0A\u0A0F\u0A10\u0A13-\u0A28\u0A2A-\u0A30\u0A32\u0A33\u0A35\u0A36\u0A38\u0A39\u0A59-\u0A5C\u0A5E\u0A72-\u0A74\u0A85-\u0A8D\u0A8F-\u0A91\u0A93-\u0AA8\u0AAA-\u0AB0\u0AB2\u0AB3\u0AB5-\u0AB9\u0ABD\u0AD0\u0AE0\u0AE1\u0AF9\u0B05-\u0B0C\u0B0F\u0B10\u0B13-\u0B28\u0B2A-\u0B30\u0B32\u0B33\u0B35-\u0B39\u0B3D\u0B5C\u0B5D\u0B5F-\u0B61\u0B71\u0B83\u0B85-\u0B8A\u0B8E-\u0B90\u0B92-\u0B95\u0B99\u0B9A\u0B9C\u0B9E\u0B9F\u0BA3\u0BA4\u0BA8-\u0BAA\u0BAE-\u0BB9\u0BD0\u0C05-\u0C0C\u0C0E-\u0C10\u0C12-\u0C28\u0C2A-\u0C39\u0C3D\u0C58-\u0C5A\u0C5D\u0C60\u0C61\u0C80\u0C85-\u0C8C\u0C8E-\u0C90\u0C92-\u0CA8\u0CAA-\u0CB3\u0CB5-\u0CB9\u0CBD\u0CDD\u0CDE\u0CE0\u0CE1\u0CF1\u0CF2\u0D04-\u0D0C\u0D0E-\u0D10\u0D12-\u0D3A\u0D3D\u0D4E\u0D54-\u0D56\u0D5F-\u0D61\u0D7A-\u0D7F\u0D85-\u0D96\u0D9A-\u0DB1\u0DB3-\u0DBB\u0DBD\u0DC0-\u0DC6\u0E01-\u0E30\u0E32\u0E33\u0E40-\u0E46\u0E81\u0E82\u0E84\u0E86-\u0E8A\u0E8C-\u0EA3\u0EA5\u0EA7-\u0EB0\u0EB2\u0EB3\u0EBD\u0EC0-\u0EC4\u0EC6\u0EDC-\u0EDF\u0F00\u0F40-\u0F47\u0F49-\u0F6C\u0F88-\u0F8C\u1000-\u102A\u103F\u1050-\u1055\u105A-\u105D\u1061\u1065\u1066\u106E-\u1070\u1075-\u1081\u108E\u10A0-\u10C5\u10C7\u10CD\u10D0-\u10FA\u10FC-\u1248\u124A-\u124D\u1250-\u1256\u1258\u125A-\u125D\u1260-\u1288\u128A-\u128D\u1290-\u12B0\u12B2-\u12B5\u12B8-\u12BE\u12C0\u12C2-\u12C5\u12C8-\u12D6\u12D8-\u1310\u1312-\u1315\u1318-\u135A\u1380-\u138F\u13A0-\u13F5\u13F8-\u13FD\u1401-\u166C\u166F-\u167F\u1681-\u169A\u16A0-\u16EA\u16F1-\u16F8\u1700-\u1711\u171F-\u1731\u1740-\u1751\u1760-\u176C\u176E-\u1770\u1780-\u17B3\u17D7\u17DC\u1820-\u1878\u1880-\u1884\u1887-\u18A8\u18AA\u18B0-\u18F5\u1900-\u191E\u1950-\u196D\u1970-\u1974\u1980-\u19AB\u19B0-\u19C9\u1A00-\u1A16\u1A20-\u1A54\u1AA7\u1B05-\u1B33\u1B45-\u1B4C\u1B83-\u1BA0\u1BAE\u1BAF\u1BBA-\u1BE5\u1C00-\u1C23\u1C4D-\u1C4F\u1C5A-\u1C7D\u1C80-\u1C88\u1C90-\u1CBA\u1CBD-\u1CBF\u1CE9-\u1CEC\u1CEE-\u1CF3\u1CF5\u1CF6\u1CFA\u1D00-\u1DBF\u1E00-\u1F15\u1F18-\u1F1D\u1F20-\u1F45\u1F48-\u1F4D\u1F50-\u1F57\u1F59\u1F5B\u1F5D\u1F5F-\u1F7D\u1F80-\u1FB4\u1FB6-\u1FBC\u1FBE\u1FC2-\u1FC4\u1FC6-\u1FCC\u1FD0-\u1FD3\u1FD6-\u1FDB\u1FE0-\u1FEC\u1FF2-\u1FF4\u1FF6-\u1FFC\u2071\u207F\u2090-\u209C\u2102\u2107\u210A-\u2113\u2115\u2119-\u211D\u2124\u2126\u2128\u212A-\u212D\u212F-\u2139\u213C-\u213F\u2145-\u2149\u214E\u2183\u2184\u2C00-\u2CE4\u2CEB-\u2CEE\u2CF2\u2CF3\u2D00-\u2D25\u2D27\u2D2D\u2D30-\u2D67\u2D6F\u2D80-\u2D96\u2DA0-\u2DA6\u2DA8-\u2DAE\u2DB0-\u2DB6\u2DB8-\u2DBE\u2DC0-\u2DC6\u2DC8-\u2DCE\u2DD0-\u2DD6\u2DD8-\u2DDE\u2E2F\u3005\u3006\u3031-\u3035\u303B\u303C\u3041-\u3096\u309D-\u309F\u30A1-\u30FA\u30FC-\u30FF\u3105-\u312F\u3131-\u318E\u31A0-\u31BF\u31F0-\u31FF\u3400-\u4DBF\u4E00-\uA48C\uA4D0-\uA4FD\uA500-\uA60C\uA610-\uA61F\uA62A\uA62B\uA640-\uA66E\uA67F-\uA69D\uA6A0-\uA6E5\uA717-\uA71F\uA722-\uA788\uA78B-\uA7CA\uA7D0\uA7D1\uA7D3\uA7D5-\uA7D9\uA7F2-\uA801\uA803-\uA805\uA807-\uA80A\uA80C-\uA822\uA840-\uA873\uA882-\uA8B3\uA8F2-\uA8F7\uA8FB\uA8FD\uA8FE\uA90A-\uA925\uA930-\uA946\uA960-\uA97C\uA984-\uA9B2\uA9CF\uA9E0-\uA9E4\uA9E6-\uA9EF\uA9FA-\uA9FE\uAA00-\uAA28\uAA40-\uAA42\uAA44-\uAA4B\uAA60-\uAA76\uAA7A\uAA7E-\uAAAF\uAAB1\uAAB5\uAAB6\uAAB9-\uAABD\uAAC0\uAAC2\uAADB-\uAADD\uAAE0-\uAAEA\uAAF2-\uAAF4\uAB01-\uAB06\uAB09-\uAB0E\uAB11-\uAB16\uAB20-\uAB26\uAB28-\uAB2E\uAB30-\uAB5A\uAB5C-\uAB69\uAB70-\uABE2\uAC00-\uD7A3\uD7B0-\uD7C6\uD7CB-\uD7FB\uF900-\uFA6D\uFA70-\uFAD9\uFB00-\uFB06\uFB13-\uFB17\uFB1D\uFB1F-\uFB28\uFB2A-\uFB36\uFB38-\uFB3C\uFB3E\uFB40\uFB41\uFB43\uFB44\uFB46-\uFBB1\uFBD3-\uFD3D\uFD50-\uFD8F\uFD92-\uFDC7\uFDF0-\uFDFB\uFE70-\uFE74\uFE76-\uFEFC\uFF21-\uFF3A\uFF41-\uFF5A\uFF66-\uFFBE\uFFC2-\uFFC7\uFFCA-\uFFCF\uFFD2-\uFFD7\uFFDA-\uFFDC]|\uD800[\uDC00-\uDC0B\uDC0D-\uDC26\uDC28-\uDC3A\uDC3C\uDC3D\uDC3F-\uDC4D\uDC50-\uDC5D\uDC80-\uDCFA\uDE80-\uDE9C\uDEA0-\uDED0\uDF00-\uDF1F\uDF2D-\uDF40\uDF42-\uDF49\uDF50-\uDF75\uDF80-\uDF9D\uDFA0-\uDFC3\uDFC8-\uDFCF]|\uD801[\uDC00-\uDC9D\uDCB0-\uDCD3\uDCD8-\uDCFB\uDD00-\uDD27\uDD30-\uDD63\uDD70-\uDD7A\uDD7C-\uDD8A\uDD8C-\uDD92\uDD94\uDD95\uDD97-\uDDA1\uDDA3-\uDDB1\uDDB3-\uDDB9\uDDBB\uDDBC\uDE00-\uDF36\uDF40-\uDF55\uDF60-\uDF67\uDF80-\uDF85\uDF87-\uDFB0\uDFB2-\uDFBA]|\uD802[\uDC00-\uDC05\uDC08\uDC0A-\uDC35\uDC37\uDC38\uDC3C\uDC3F-\uDC55\uDC60-\uDC76\uDC80-\uDC9E\uDCE0-\uDCF2\uDCF4\uDCF5\uDD00-\uDD15\uDD20-\uDD39\uDD80-\uDDB7\uDDBE\uDDBF\uDE00\uDE10-\uDE13\uDE15-\uDE17\uDE19-\uDE35\uDE60-\uDE7C\uDE80-\uDE9C\uDEC0-\uDEC7\uDEC9-\uDEE4\uDF00-\uDF35\uDF40-\uDF55\uDF60-\uDF72\uDF80-\uDF91]|\uD803[\uDC00-\uDC48\uDC80-\uDCB2\uDCC0-\uDCF2\uDD00-\uDD23\uDE80-\uDEA9\uDEB0\uDEB1\uDF00-\uDF1C\uDF27\uDF30-\uDF45\uDF70-\uDF81\uDFB0-\uDFC4\uDFE0-\uDFF6]|\uD804[\uDC03-\uDC37\uDC71\uDC72\uDC75\uDC83-\uDCAF\uDCD0-\uDCE8\uDD03-\uDD26\uDD44\uDD47\uDD50-\uDD72\uDD76\uDD83-\uDDB2\uDDC1-\uDDC4\uDDDA\uDDDC\uDE00-\uDE11\uDE13-\uDE2B\uDE3F\uDE40\uDE80-\uDE86\uDE88\uDE8A-\uDE8D\uDE8F-\uDE9D\uDE9F-\uDEA8\uDEB0-\uDEDE\uDF05-\uDF0C\uDF0F\uDF10\uDF13-\uDF28\uDF2A-\uDF30\uDF32\uDF33\uDF35-\uDF39\uDF3D\uDF50\uDF5D-\uDF61]|\uD805[\uDC00-\uDC34\uDC47-\uDC4A\uDC5F-\uDC61\uDC80-\uDCAF\uDCC4\uDCC5\uDCC7\uDD80-\uDDAE\uDDD8-\uDDDB\uDE00-\uDE2F\uDE44\uDE80-\uDEAA\uDEB8\uDF00-\uDF1A\uDF40-\uDF46]|\uD806[\uDC00-\uDC2B\uDCA0-\uDCDF\uDCFF-\uDD06\uDD09\uDD0C-\uDD13\uDD15\uDD16\uDD18-\uDD2F\uDD3F\uDD41\uDDA0-\uDDA7\uDDAA-\uDDD0\uDDE1\uDDE3\uDE00\uDE0B-\uDE32\uDE3A\uDE50\uDE5C-\uDE89\uDE9D\uDEB0-\uDEF8]|\uD807[\uDC00-\uDC08\uDC0A-\uDC2E\uDC40\uDC72-\uDC8F\uDD00-\uDD06\uDD08\uDD09\uDD0B-\uDD30\uDD46\uDD60-\uDD65\uDD67\uDD68\uDD6A-\uDD89\uDD98\uDEE0-\uDEF2\uDF02\uDF04-\uDF10\uDF12-\uDF33\uDFB0]|\uD808[\uDC00-\uDF99]|\uD809[\uDC80-\uDD43]|\uD80B[\uDF90-\uDFF0]|[\uD80C\uD81C-\uD820\uD822\uD840-\uD868\uD86A-\uD86C\uD86F-\uD872\uD874-\uD879\uD880-\uD883\uD885-\uD887][\uDC00-\uDFFF]|\uD80D[\uDC00-\uDC2F\uDC41-\uDC46]|\uD811[\uDC00-\uDE46]|\uD81A[\uDC00-\uDE38\uDE40-\uDE5E\uDE70-\uDEBE\uDED0-\uDEED\uDF00-\uDF2F\uDF40-\uDF43\uDF63-\uDF77\uDF7D-\uDF8F]|\uD81B[\uDE40-\uDE7F\uDF00-\uDF4A\uDF50\uDF93-\uDF9F\uDFE0\uDFE1\uDFE3]|\uD821[\uDC00-\uDFF7]|\uD823[\uDC00-\uDCD5\uDD00-\uDD08]|\uD82B[\uDFF0-\uDFF3\uDFF5-\uDFFB\uDFFD\uDFFE]|\uD82C[\uDC00-\uDD22\uDD32\uDD50-\uDD52\uDD55\uDD64-\uDD67\uDD70-\uDEFB]|\uD82F[\uDC00-\uDC6A\uDC70-\uDC7C\uDC80-\uDC88\uDC90-\uDC99]|\uD835[\uDC00-\uDC54\uDC56-\uDC9C\uDC9E\uDC9F\uDCA2\uDCA5\uDCA6\uDCA9-\uDCAC\uDCAE-\uDCB9\uDCBB\uDCBD-\uDCC3\uDCC5-\uDD05\uDD07-\uDD0A\uDD0D-\uDD14\uDD16-\uDD1C\uDD1E-\uDD39\uDD3B-\uDD3E\uDD40-\uDD44\uDD46\uDD4A-\uDD50\uDD52-\uDEA5\uDEA8-\uDEC0\uDEC2-\uDEDA\uDEDC-\uDEFA\uDEFC-\uDF14\uDF16-\uDF34\uDF36-\uDF4E\uDF50-\uDF6E\uDF70-\uDF88\uDF8A-\uDFA8\uDFAA-\uDFC2\uDFC4-\uDFCB]|\uD837[\uDF00-\uDF1E\uDF25-\uDF2A]|\uD838[\uDC30-\uDC6D\uDD00-\uDD2C\uDD37-\uDD3D\uDD4E\uDE90-\uDEAD\uDEC0-\uDEEB]|\uD839[\uDCD0-\uDCEB\uDFE0-\uDFE6\uDFE8-\uDFEB\uDFED\uDFEE\uDFF0-\uDFFE]|\uD83A[\uDC00-\uDCC4\uDD00-\uDD43\uDD4B]|\uD83B[\uDE00-\uDE03\uDE05-\uDE1F\uDE21\uDE22\uDE24\uDE27\uDE29-\uDE32\uDE34-\uDE37\uDE39\uDE3B\uDE42\uDE47\uDE49\uDE4B\uDE4D-\uDE4F\uDE51\uDE52\uDE54\uDE57\uDE59\uDE5B\uDE5D\uDE5F\uDE61\uDE62\uDE64\uDE67-\uDE6A\uDE6C-\uDE72\uDE74-\uDE77\uDE79-\uDE7C\uDE7E\uDE80-\uDE89\uDE8B-\uDE9B\uDEA1-\uDEA3\uDEA5-\uDEA9\uDEAB-\uDEBB]|\uD869[\uDC00-\uDEDF\uDF00-\uDFFF]|\uD86D[\uDC00-\uDF39\uDF40-\uDFFF]|\uD86E[\uDC00-\uDC1D\uDC20-\uDFFF]|\uD873[\uDC00-\uDEA1\uDEB0-\uDFFF]|\uD87A[\uDC00-\uDFE0\uDFF0-\uDFFF]|\uD87B[\uDC00-\uDE5D]|\uD87E[\uDC00-\uDE1D]|\uD884[\uDC00-\uDF4A\uDF50-\uDFFF]|\uD888[\uDC00-\uDFAF])/);
            if (e > -1) {
              var i = t.substring(0, e),
                n = this._utilsIsValidNumber(i),
                s = this._utilsIsValidNumber(t);
              return n && s;
            }
            return this._utilsIsValidNumber(t);
          }
        }, {
          key: "_utilsIsValidNumber",
          value: function _utilsIsValidNumber(t) {
            return r.utils ? r.utils.isValidNumber(t, this.s.iso2, this.d.validationNumberTypes) : null;
          }
        }, {
          key: "setCountry",
          value: function setCountry(t) {
            var e = t === null || t === void 0 ? void 0 : t.toLowerCase(),
              i = this.s.iso2;
            (t && e !== i || !t && i) && (this._z(e), this._4(this.s.dialCode), this._8());
          }
        }, {
          key: "setNumber",
          value: function setNumber(t) {
            var e = this._v(t);
            this._u(t), e && this._8(), this._trigger("input", {
              isSetNumber: !0
            });
          }
        }, {
          key: "setPlaceholderNumberType",
          value: function setPlaceholderNumberType(t) {
            this.d.placeholderNumberType = t, this._0();
          }
        }, {
          key: "setDisabled",
          value: function setDisabled(t) {
            this.a.disabled = t, t ? this.selectedCountry.setAttribute("disabled", "true") : this.selectedCountry.removeAttribute("disabled");
          }
        }]);
        return w;
      }(),
      G = function G(l) {
        if (!r.utils && !r.startedLoadingUtilsScript) {
          var _t8;
          if (typeof l == "function") try {
            _t8 = Promise.resolve(l());
          } catch (e) {
            return Promise.reject(e);
          } else return Promise.reject(new TypeError("The argument passed to attachUtils must be a function that returns a promise for the utilities module, not ".concat(_typeof(l))));
          return r.startedLoadingUtilsScript = !0, _t8.then(function (e) {
            var i = e === null || e === void 0 ? void 0 : e["default"];
            if (!i || _typeof(i) != "object") throw new TypeError("The loader function passed to attachUtils did not resolve to a module object with utils as its default export.");
            return r.utils = i, b("handleUtils"), !0;
          })["catch"](function (e) {
            throw b("rejectUtilsScriptPromise", e), e;
          });
        }
        return null;
      },
      r = Object.assign(function (l, t) {
        var e = new w(l, t);
        return e._init(), l.setAttribute("data-intl-tel-input-id", e.id.toString()), r.instances[e.id] = e, e;
      }, {
        defaults: k,
        documentReady: function documentReady() {
          return document.readyState === "complete";
        },
        getCountryData: function getCountryData() {
          return f;
        },
        getInstance: function getInstance(l) {
          var t = l.getAttribute("data-intl-tel-input-id");
          return t ? r.instances[t] : null;
        },
        instances: {},
        attachUtils: G,
        startedLoadingUtilsScript: !1,
        startedLoadingAutoCountry: !1,
        version: "25.3.0"
      }),
      q = r;
    return j(Y);
  }();

  // UMD
  return factoryOutput["default"];
});

/***/ }),

/***/ "./resources/js/landing-banner.js":
/*!****************************************!*\
  !*** ./resources/js/landing-banner.js ***!
  \****************************************/
/***/ (() => {

document.addEventListener('DOMContentLoaded', function () {
  var _document$querySelect;
  var banner_text = (_document$querySelect = document.querySelector('.banner-text code')) === null || _document$querySelect === void 0 ? void 0 : _document$querySelect.textContent;
});

/***/ }),

/***/ "./resources/js/location-detail-available-services.js":
/*!************************************************************!*\
  !*** ./resources/js/location-detail-available-services.js ***!
  \************************************************************/
/***/ (() => {

document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.available-service-button-collpase .button-collpase').forEach(function (button) {
    if (button.parentElement.hasAttribute('data-disclosure')) return;
    button.addEventListener('click', function () {
      button.closest('.available-service-button-collpase').classList.toggle('active');
    });
  });
});

/***/ }),

/***/ "./resources/js/location-detail.js":
/*!*****************************************!*\
  !*** ./resources/js/location-detail.js ***!
  \*****************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  if (document.querySelector(".location-detail-images .swiper")) {
    var swiper = new Swiper(".location-detail-images .swiper", {
      loop: true,
      effect: 'fade',
      autoplay: {
        delay: 3000,
        disableOnInteraction: false
      },
      slidesPerView: 1,
      spaceBetween: 20,
      navigation: {
        nextEl: ".location-detail-images .common-swiper-button-next",
        prevEl: ".location-detail-images .common-swiper-button-prev"
      }
    });
  }
});

/***/ }),

/***/ "./resources/js/location-listing.js":
/*!******************************************!*\
  !*** ./resources/js/location-listing.js ***!
  \******************************************/
/***/ (() => {

document.addEventListener('DOMContentLoaded', function () {
  var compare_popup = document.querySelector('.location-compare-popup');
  document.querySelectorAll('.location-compare-popup .close-btn').forEach(function (close_btn) {
    close_btn.addEventListener('click', function () {
      var _close_btn$closest;
      (_close_btn$closest = close_btn.closest('.location-compare-popup')) === null || _close_btn$closest === void 0 || (_close_btn$closest = _close_btn$closest.classList) === null || _close_btn$closest === void 0 || _close_btn$closest.add('hidden');
      document.querySelector('body').classList.remove('overflow-hidden');
    });
  });
  document.querySelectorAll('.location-compare-btn').forEach(function (location_compare_btn) {
    location_compare_btn.addEventListener('click', function () {
      if (compare_popup) {
        compare_popup.classList.remove('hidden');
        document.querySelector('body').classList.add('overflow-hidden');
      }
    });
  });
  var show_location_button = document.querySelector('.show-location-compare-list');
  var location_listing = document.querySelector('.location-compare-list');
  if (show_location_button) {
    show_location_button.addEventListener('click', function () {
      if (location_listing) {
        location_listing.classList.toggle('active');
        show_location_button.classList.toggle('active');
      }
    });
  }
  if (compare_popup) {
    if (compare_popup.querySelectorAll('.location-compare-popup tr:first-child td').length >= 3) {
      compare_popup.classList.add('compare-three-card');
    } else {
      compare_popup.classList.remove('compare-three-card');
    }
  }
});

/***/ }),

/***/ "./resources/js/office-banner-slider.js":
/*!**********************************************!*\
  !*** ./resources/js/office-banner-slider.js ***!
  \**********************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  if (document.querySelector(".ceo-office-banner-slider .swiper")) {
    var swiper = new Swiper(".ceo-office-banner-slider .swiper", {
      loop: true,
      autoplay: {
        delay: 3000,
        disableOnInteraction: false
      },
      effect: 'fade',
      slidesPerView: 1,
      navigation: {
        nextEl: ".ceo-office-banner-slider .common-swiper-button-next",
        prevEl: ".ceo-office-banner-slider .common-swiper-button-prev"
      }
    });
  }
  document.querySelectorAll('.office-service-tabs').forEach(function (tab) {
    tab.addEventListener('click', function () {
      var tab_name = tab.getAttribute('data-tab');
      document.querySelectorAll('.office-service-tabs.active').forEach(function (active_tab) {
        active_tab.classList.remove('active');
      });
      tab.classList.add('active');
      document.querySelectorAll('.service-tab-content').forEach(function (tab_content) {
        var tab_content_name = tab_content.getAttribute('data-id');
        if (tab_name === tab_content_name) {
          tab_content.classList.add('active');
        } else {
          tab_content.classList.remove('active');
        }
      });
      // keep the mobile pill label in sync with the active tab
      var block = tab.closest('.ceo-office-banner-with-tabs');
      var label = block && block.querySelector('.office-tabs-mobile-label');
      if (label) {
        label.textContent = tab.textContent.trim();
      }
    });
  });
  // mobile prev/next arrows: step through the tabs (wrapping) by clicking the hidden tab buttons
  document.querySelectorAll('.office-tabs-mobile-nav').forEach(function (nav) {
    var block = nav.closest('.ceo-office-banner-with-tabs');
    var tabs = Array.from(block.querySelectorAll('.office-service-tabs'));
    if (!tabs.length) return;
    var step = function step(direction) {
      var current = tabs.findIndex(function (tab) {
        return tab.classList.contains('active');
      });
      var next = (Math.max(current, 0) + direction + tabs.length) % tabs.length;
      tabs[next].click();
    };
    nav.querySelector('.office-tabs-mobile-prev').addEventListener('click', function () {
      step(-1);
    });
    nav.querySelector('.office-tabs-mobile-next').addEventListener('click', function () {
      step(1);
    });
  });
});

/***/ }),

/***/ "./resources/js/open-position.js":
/*!***************************************!*\
  !*** ./resources/js/open-position.js ***!
  \***************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll(".postition-title").forEach(function (button) {
    button.addEventListener("click", function () {
      var position_content = button.closest(".position-list");
      var isActive = position_content.classList.contains("active");
      document.querySelectorAll(".position-list.active").forEach(function (activeContent) {
        activeContent.classList.remove("active");
      });
      if (position_content) {
        if (!isActive) {
          position_content.classList.toggle("active");
        }
      }
    });
  });
  var fileInput = document.querySelector('.career-form input[type="file"]');
  var customButton = document.querySelector(".custom-upload-btn-wrapper");
  var fileName = document.querySelector(".file-name");
  var position = document.querySelector(".career-position-input input");
  var career_form = document.querySelector(".career-form ");
  if (customButton) {
    customButton.addEventListener("click", function () {
      fileInput.click();
    });
  }
  if (fileInput) {
    fileInput.addEventListener("change", function () {
      if (this.files.length) {
        fileName.textContent = this.files[0].name;
      }
    });
  }
  document.addEventListener('click', function (e) {
    var _e$target;
    if ((_e$target = e.target) !== null && _e$target !== void 0 && _e$target.closest('.custom-upload-btn-wrapper')) {
      var _e$target2;
      var parent = (_e$target2 = e.target) === null || _e$target2 === void 0 ? void 0 : _e$target2.closest('.custom-upload-wrapper');
      fileInput.click();
      fileInput.onchange = function () {
        if (this.files.length && fileName) {
          var new_file_name = parent === null || parent === void 0 ? void 0 : parent.querySelector('.file-name');
          if (new_file_name) new_file_name.textContent = this.files[0].name;
        }
      };
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target.matches('input[type="file"]')) {
      var file = e.target.files[0];
      if (file) {
        fileName.textContent = file.name;
      }
    }
  });
  document.querySelectorAll(".apply-btn").forEach(function (apply_btn) {
    apply_btn.addEventListener("click", function (e) {
      var _parent$querySelector;
      e.stopPropagation();
      var parent = apply_btn.closest(".position-list, .career-detail");
      var position_name = parent === null || parent === void 0 || (_parent$querySelector = parent.querySelector(".position-title")) === null || _parent$querySelector === void 0 ? void 0 : _parent$querySelector.textContent.trim();
      if (position) position.value = position_name;
      if (career_form) {
        var label = career_form.querySelector("#career-position");
        var email = career_form.querySelector('[data-template="career"]');
        if (label) label.textContent = position_name;
        if (email) {
          email.dataset.varJob = position_name;
          if (window.Contact && window.Contact.isConfigured('email')) {
            email.href = window.Contact.urlFor('email', 'career', {job: position_name});
          }
        }
        career_form.classList.remove("hidden");
        document.body.classList.add("overflow-hidden");
      }
    });
  });

  // After a successful submit only the title and confirmation message show.
  jQuery(document).on("gform_confirmation_loaded", function (event, formId) {
    var _document$getElementB;
    var popup = (_document$getElementB = document.getElementById("gform_confirmation_wrapper_" + formId)) === null || _document$getElementB === void 0 ? void 0 : _document$getElementB.closest(".career-form");
    popup === null || popup === void 0 || popup.querySelectorAll(".career-form-description, .career-position-field").forEach(function (el) {
      el.classList.add("hidden");
    });
  });
  if (career_form) {
    var _career_form$querySel;
    (_career_form$querySel = career_form.querySelector(".close-button")) === null || _career_form$querySel === void 0 || _career_form$querySel.addEventListener("click", function () {
      career_form.classList.add("hidden");
      document.querySelector("body").classList.remove("overflow-hidden");
    });
  }
});

/***/ }),

/***/ "./resources/js/our-client.js":
/*!************************************!*\
  !*** ./resources/js/our-client.js ***!
  \************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  if (document.querySelector(".ceo-client .swiper")) {
    var swiper = new Swiper(".ceo-client .swiper", {
      loop: true,
      speed: 2000,
      autoplay: {
        delay: 0,
        reverseDirection: false,
        stopOnLastSlide: false
      },
      allowTouchMove: false,
      disableOnInteraction: true,
      slidesPerView: 2,
      spaceBetween: 10,
      breakpoints: {
        570: {
          slidesPerView: 4
        },
        1024: {
          slidesPerView: 3
        },
        1400: {
          slidesPerView: 5.5
        }
      }
    });
  }
});

/***/ }),

/***/ "./resources/js/partnership-model-slider.js":
/*!**************************************************!*\
  !*** ./resources/js/partnership-model-slider.js ***!
  \**************************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  if (document.querySelector(".ceo-partnership-model-slider .swiper")) {
    var swiper = new Swiper(".ceo-partnership-model-slider .swiper", {
      loop: true,
      slidesPerView: 1,
      effect: 'fade',
      navigation: {
        nextEl: ".ceo-partnership-model-slider .common-swiper-button-next",
        prevEl: ".ceo-partnership-model-slider .common-swiper-button-prev"
      }
    });
  }
});

/***/ }),

/***/ "./resources/js/searchable-dropdown.js":
/*!*********************************************!*\
  !*** ./resources/js/searchable-dropdown.js ***!
  \*********************************************/
/***/ (() => {

// Type-ahead search for .custom-dropdown.is-searchable: adds a search box above the
// option list that filters it as you type. Selecting still goes through the <li>
// click handler in common.js, so the hidden input and change events stay the same.
document.addEventListener('DOMContentLoaded', function () {
  var normalize = function normalize(text) {
    return (text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  };
  document.querySelectorAll('.custom-dropdown.is-searchable').forEach(function (dropdown) {
    var trigger = dropdown.querySelector('.selected-text');
    var panel = dropdown.querySelector('.custom-dropdown-option');
    var list = dropdown.querySelector('.custom-dropdown-option-content');
    if (!trigger || !panel || !list) {
      return;
    }
    var search = document.createElement('input');
    search.type = 'text';
    search.className = 'custom-dropdown-search';
    search.placeholder = dropdown.getAttribute('data-search-placeholder') || 'Search';
    search.setAttribute('aria-label', search.placeholder);
    search.autocomplete = 'off';
    panel.insertBefore(search, list);
    var empty = document.createElement('p');
    empty.className = 'custom-dropdown-search-empty';
    empty.textContent = dropdown.getAttribute('data-search-empty') || 'No results found';
    empty.hidden = true;
    panel.appendChild(empty);
    var items = function items() {
      return Array.from(list.querySelectorAll('li'));
    };

    // Other scripts hide options with [hidden] (e.g. booking filter by category);
    // search only adds its own class on top, so it never un-hides those.
    var isSelectable = function isSelectable(item) {
      return !item.hidden && !item.classList.contains('is-search-hidden') && !item.classList.contains('is-disabled') && item.getAttribute('aria-disabled') !== 'true';
    };
    var applyFilter = function applyFilter() {
      var query = normalize(search.value);
      var all = items();
      var labels = {};
      all.forEach(function (item) {
        labels[item.getAttribute('data-value')] = normalize(item.textContent);
      });

      // An option matches on its own label or its parent's (typing "China" lists its cities).
      var matched = {};
      all.forEach(function (item) {
        var parentLabel = labels[item.getAttribute('data-parent-id')] || '';
        var isMatch = !query || normalize(item.textContent).includes(query) || parentLabel.includes(query);
        if (isMatch) {
          matched[item.getAttribute('data-value')] = true;
        }
      });
      // Keep a group heading visible when any of its children matched.
      all.forEach(function (item) {
        var parentId = item.getAttribute('data-parent-id');
        if (matched[item.getAttribute('data-value')] && parentId && parentId !== '0') {
          matched[parentId] = true;
        }
      });
      var visibleCount = 0;
      all.forEach(function (item) {
        var show = !!matched[item.getAttribute('data-value')];
        item.classList.toggle('is-search-hidden', !show);
        if (show && !item.hidden) {
          visibleCount++;
        }
      });
      empty.hidden = visibleCount > 0;
    };
    var reset = function reset() {
      search.value = '';
      applyFilter();
    };
    search.addEventListener('input', applyFilter);
    // Clicks inside the box must not reach the document listener that closes dropdowns.
    search.addEventListener('click', function (e) {
      e.stopPropagation();
    });
    search.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        var first = items().find(isSelectable);
        if (first) {
          first.click();
        }
      } else if (e.key === 'Escape') {
        dropdown.classList.remove('active');
        trigger.focus();
      }
    });

    // common.js toggles .active on the trigger click before this listener runs.
    trigger.addEventListener('click', function () {
      reset();
      if (dropdown.classList.contains('active')) {
        search.focus();
      }
    });
  });
});

/***/ }),

/***/ "./resources/js/service-text-and-image.js":
/*!************************************************!*\
  !*** ./resources/js/service-text-and-image.js ***!
  \************************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  if (document.querySelector(".ceo-service-text-and-image .swiper")) {
    var swiper = new Swiper(".ceo-service-text-and-image .swiper", {
      loop: true,
      slidesPerView: 1,
      navigation: {
        nextEl: ".ceo-service-text-and-image .common-swiper-button-next",
        prevEl: ".ceo-service-text-and-image .common-swiper-button-prev"
      }
    });
  }
});

/***/ }),

/***/ "./resources/js/trusted-by-counter.js":
/*!********************************************!*\
  !*** ./resources/js/trusted-by-counter.js ***!
  \********************************************/
/***/ (() => {

// Counter motion is managed by shared/js/brand-pages.js, including soft navigation.

/***/ }),

/***/ "./resources/js/virtual-tour-matter-port.js":
/*!**************************************************!*\
  !*** ./resources/js/virtual-tour-matter-port.js ***!
  \**************************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll(".ceo-virtual-tour-matter-port").forEach(function (block) {
    var input = block.querySelector('input[name="matter_port_tour"]');
    var iframe = block.querySelector("iframe");
    if (!input || !iframe) return;

    // common.js sets the input to the chosen <li>'s data-value and fires change
    input.addEventListener("change", function () {
      var option = block.querySelector('.custom-dropdown li[data-value="' + this.value + '"]');
      var url = option === null || option === void 0 ? void 0 : option.dataset.url;
      if (!url || iframe.getAttribute("src") === url) return;
      iframe.setAttribute("src", url);
      iframe.setAttribute("title", option.textContent.trim());
    });
  });
});

/***/ }),

/***/ "./resources/js/wise-image-slider.js":
/*!*******************************************!*\
  !*** ./resources/js/wise-image-slider.js ***!
  \*******************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  if (document.querySelector(".wise-image-slider .swiper")) {
    var swiper = new Swiper(".wise-image-slider .swiper", {
      loop: true,
      speed: 4000,
      slidesPerView: 2,
      autoplay: {
        delay: 0,
        reverseDirection: false,
        stopOnLastSlide: false
      },
      breakpoints: {
        570: {
          slidesPerView: 3
        },
        767: {
          slidesPerView: 4
        },
        1200: {
          slidesPerView: 5
        }
      }
    });
  }
  document.querySelectorAll(".go-to-next-section-custom").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var _document$querySelect;
      var currentSection = btn.closest("section");
      var nextSection = currentSection === null || currentSection === void 0 ? void 0 : currentSection.nextElementSibling;
      var headerHeight = ((_document$querySelect = document.querySelector("#header")) === null || _document$querySelect === void 0 ? void 0 : _document$querySelect.clientHeight) + 24;
      if (nextSection) {
        var sectionTop = nextSection.getBoundingClientRect().top + window.pageYOffset;
        window.scrollTo({
          top: sectionTop,
          behavior: "smooth"
        });
      }
    });
  });
});

/***/ }),

/***/ "./resources/js/wise-ready-to-work.js":
/*!********************************************!*\
  !*** ./resources/js/wise-ready-to-work.js ***!
  \********************************************/
/***/ (() => {

document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.work-card').forEach(function (workCard) {
    workCard.addEventListener('mouseover', function () {
      var content = workCard.querySelector('.card-content');
      var content_length = content === null || content === void 0 ? void 0 : content.scrollHeight;
      content.style.maxHeight = content_length + 'px';
    });
    workCard.addEventListener('mouseleave', function () {
      var content = workCard.querySelector('.card-content');
      var content_length = content === null || content === void 0 ? void 0 : content.clientHeight;
      content.style.maxHeight = '0px';
    });
  });
});

/***/ }),

/***/ "./resources/js/workwise-location-detail-banner-slider.js":
/*!****************************************************************!*\
  !*** ./resources/js/workwise-location-detail-banner-slider.js ***!
  \****************************************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  if (document.querySelector(".workwise-location-detail-banner-slider")) {
    var swiper = new Swiper(".workwise-location-detail-banner-slider .swiper", {
      loop: true,
      speed: 2000,
      slidesPerView: 1,
      spaceBetween: 10,
      initializeSlide: 1,
      navigation: {
        nextEl: ".workwise-location-detail-banner-slider .common-swiper-button-next",
        prevEl: ".workwise-location-detail-banner-slider .common-swiper-button-prev"
      }
    });
  }
});

/***/ }),

/***/ "./resources/js/workwise-location-map.js":
/*!***********************************************!*\
  !*** ./resources/js/workwise-location-map.js ***!
  \***********************************************/
/***/ (() => {

document.addEventListener('DOMContentLoaded', function () {
  var location_toggle_btn = document.querySelector('.location-show-toggle-btn');
  if (location_toggle_btn) {
    var parent = location_toggle_btn.closest('.workwise-location-map');
    var accessibility_content = parent.querySelector('.accessibility_content');
    var listItems = accessibility_content.querySelectorAll('li');
    location_toggle_btn.addEventListener('click', function () {
      var _parent$classList;
      var span_text = location_toggle_btn.querySelector('span');
      parent === null || parent === void 0 || (_parent$classList = parent.classList) === null || _parent$classList === void 0 || _parent$classList.toggle('active');
      var showless = location_toggle_btn.getAttribute('data-showless');
      var showmore = location_toggle_btn.getAttribute('data-showmore');
      var collapsedHeight = accessibility_content.clientHeight;
      if (listItems.length > 2) {
        var item1 = listItems[0].getBoundingClientRect().height;
        var item2 = listItems[1].getBoundingClientRect().height;
        var computedStyle = window.getComputedStyle(listItems[0]);
        var marginBottom = 11;
        collapsedHeight = item1 + item2 + marginBottom;
      }
      if (parent.classList.contains('active')) {
        span_text.textContent = showless;
        accessibility_content.style.maxHeight = accessibility_content.scrollHeight + 'px';
      } else {
        span_text.textContent = showmore;
        accessibility_content.style.maxHeight = collapsedHeight + 'px';
      }
    });
    var calculation_location_item = function calculation_location_item() {
      if (listItems.length > 2 && !parent.classList.contains('active')) {
        var item1 = listItems[0].getBoundingClientRect().height;
        var item2 = listItems[1].getBoundingClientRect().height;
        var marginBottom = 24;
        var content_height = item1 + item2 + marginBottom;
        //content_height = accessibility_content.clientHeight;
        accessibility_content.style.maxHeight = content_height + 'px';
      } else if (parent.classList.contains('active')) {
        accessibility_content.style.maxHeight = accessibility_content.scrollHeight + 'px';
      }
    };
    calculation_location_item();
    window.addEventListener('resize', function () {
      calculation_location_item();
    });
  }
});

/***/ }),

/***/ "./resources/js/workwise-space-detail-banner-slider.js":
/*!*************************************************************!*\
  !*** ./resources/js/workwise-space-detail-banner-slider.js ***!
  \*************************************************************/
/***/ (() => {

document.addEventListener("DOMContentLoaded", function () {
  if (document.querySelector(".workwise-space-detail-banner-slider")) {
    var swiper = new Swiper(".workwise-space-detail-banner-slider .swiper", {
      loop: true,
      speed: 2000,
      slidesPerView: 1,
      spaceBetween: 30,
      initializeSlide: 1,
      centeredSlides: true,
      slidesOffsetBefore: 0,
      navigation: {
        nextEl: ".workwise-space-detail-banner-slider .common-swiper-button-next",
        prevEl: ".workwise-space-detail-banner-slider .common-swiper-button-prev"
      },
      breakpoints: {
        767: {
          slidesPerView: 1.22,
          slidesOffsetBefore: 45
        },
        1440: {
          slidesPerView: 1.22,
          slidesOffsetBefore: 50
        },
        1441: {
          slidesPerView: 1.22,
          slidesOffsetBefore: 80
        }
      }
    });
  }
});

/***/ }),

/***/ "./resources/css/app.css":
/*!*******************************!*\
  !*** ./resources/css/app.css ***!
  \*******************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
// extracted by mini-css-extract-plugin


/***/ }),

/***/ "./resources/css/editor-style.css":
/*!****************************************!*\
  !*** ./resources/css/editor-style.css ***!
  \****************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

"use strict";
__webpack_require__.r(__webpack_exports__);
// extracted by mini-css-extract-plugin


/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/******/ 	// expose the modules object (__webpack_modules__)
/******/ 	__webpack_require__.m = __webpack_modules__;
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/chunk loaded */
/******/ 	(() => {
/******/ 		var deferred = [];
/******/ 		__webpack_require__.O = (result, chunkIds, fn, priority) => {
/******/ 			if(chunkIds) {
/******/ 				priority = priority || 0;
/******/ 				for(var i = deferred.length; i > 0 && deferred[i - 1][2] > priority; i--) deferred[i] = deferred[i - 1];
/******/ 				deferred[i] = [chunkIds, fn, priority];
/******/ 				return;
/******/ 			}
/******/ 			var notFulfilled = Infinity;
/******/ 			for (var i = 0; i < deferred.length; i++) {
/******/ 				var [chunkIds, fn, priority] = deferred[i];
/******/ 				var fulfilled = true;
/******/ 				for (var j = 0; j < chunkIds.length; j++) {
/******/ 					if ((priority & 1 === 0 || notFulfilled >= priority) && Object.keys(__webpack_require__.O).every((key) => (__webpack_require__.O[key](chunkIds[j])))) {
/******/ 						chunkIds.splice(j--, 1);
/******/ 					} else {
/******/ 						fulfilled = false;
/******/ 						if(priority < notFulfilled) notFulfilled = priority;
/******/ 					}
/******/ 				}
/******/ 				if(fulfilled) {
/******/ 					deferred.splice(i--, 1)
/******/ 					var r = fn();
/******/ 					if (r !== undefined) result = r;
/******/ 				}
/******/ 			}
/******/ 			return result;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/jsonp chunk loading */
/******/ 	(() => {
/******/ 		// no baseURI
/******/ 		
/******/ 		// object to store loaded and loading chunks
/******/ 		// undefined = chunk not loaded, null = chunk preloaded/prefetched
/******/ 		// [resolve, reject, Promise] = chunk loading, 0 = chunk loaded
/******/ 		var installedChunks = {
/******/ 			"/js/app": 0,
/******/ 			"css/editor-style": 0,
/******/ 			"css/app": 0
/******/ 		};
/******/ 		
/******/ 		// no chunk on demand loading
/******/ 		
/******/ 		// no prefetching
/******/ 		
/******/ 		// no preloaded
/******/ 		
/******/ 		// no HMR
/******/ 		
/******/ 		// no HMR manifest
/******/ 		
/******/ 		__webpack_require__.O.j = (chunkId) => (installedChunks[chunkId] === 0);
/******/ 		
/******/ 		// install a JSONP callback for chunk loading
/******/ 		var webpackJsonpCallback = (parentChunkLoadingFunction, data) => {
/******/ 			var [chunkIds, moreModules, runtime] = data;
/******/ 			// add "moreModules" to the modules object,
/******/ 			// then flag all "chunkIds" as loaded and fire callback
/******/ 			var moduleId, chunkId, i = 0;
/******/ 			if(chunkIds.some((id) => (installedChunks[id] !== 0))) {
/******/ 				for(moduleId in moreModules) {
/******/ 					if(__webpack_require__.o(moreModules, moduleId)) {
/******/ 						__webpack_require__.m[moduleId] = moreModules[moduleId];
/******/ 					}
/******/ 				}
/******/ 				if(runtime) var result = runtime(__webpack_require__);
/******/ 			}
/******/ 			if(parentChunkLoadingFunction) parentChunkLoadingFunction(data);
/******/ 			for(;i < chunkIds.length; i++) {
/******/ 				chunkId = chunkIds[i];
/******/ 				if(__webpack_require__.o(installedChunks, chunkId) && installedChunks[chunkId]) {
/******/ 					installedChunks[chunkId][0]();
/******/ 				}
/******/ 				installedChunks[chunkId] = 0;
/******/ 			}
/******/ 			return __webpack_require__.O(result);
/******/ 		}
/******/ 		
/******/ 		var chunkLoadingGlobal = self["webpackChunktailpress"] = self["webpackChunktailpress"] || [];
/******/ 		chunkLoadingGlobal.forEach(webpackJsonpCallback.bind(null, 0));
/******/ 		chunkLoadingGlobal.push = webpackJsonpCallback.bind(null, chunkLoadingGlobal.push.bind(chunkLoadingGlobal));
/******/ 	})();
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module depends on other loaded chunks and execution need to be delayed
/******/ 	__webpack_require__.O(undefined, ["css/editor-style","css/app"], () => (__webpack_require__("./resources/js/app.js")))
/******/ 	__webpack_require__.O(undefined, ["css/editor-style","css/app"], () => (__webpack_require__("./resources/css/app.css")))
/******/ 	var __webpack_exports__ = __webpack_require__.O(undefined, ["css/editor-style","css/app"], () => (__webpack_require__("./resources/css/editor-style.css")))
/******/ 	__webpack_exports__ = __webpack_require__.O(__webpack_exports__);
/******/ 	
/******/ })()
;
