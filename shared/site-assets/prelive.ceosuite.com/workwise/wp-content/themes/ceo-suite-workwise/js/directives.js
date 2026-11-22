/******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ({

/***/ "./resources/js/directives/header.js":
/*!*******************************************!*\
  !*** ./resources/js/directives/header.js ***!
  \*******************************************/
/***/ (() => {

// Insert x-header to the header to get the height of the header in Alpine store and set it as a CSS variable

document.addEventListener('alpine:init', function () {
  Alpine.store('header', {
    height: 0,
    isScrollDown: false,
    setScrollDown: function setScrollDown(scrollDown) {
      this.isScrollDown = scrollDown;
    },
    setHeight: function setHeight(height) {
      this.height = height;
    }
  });
  Alpine.directive('header', function (el) {
    var header = el;
    var observer = new ResizeObserver(function (entries) {
      // Handle resize event
      var entry = entries[0];
      var height = entry.contentRect.height;
      document.documentElement.style.setProperty("--header-height", "".concat(height, "px"));
      Alpine.store('header').setHeight(height);
    });
    observer.observe(header);
    var prevScroll = window.scrollY;
    window.addEventListener('scroll', function () {
      var currentScroll = window.scrollY;
      if (prevScroll > currentScroll) {
        Alpine.store('header').setScrollDown(false);
      } else {
        Alpine.store('header').setScrollDown(true);
      }
      prevScroll = currentScroll <= 0 ? 0 : currentScroll;
    });
  });
});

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
/************************************************************************/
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
/************************************************************************/
var __webpack_exports__ = {};
// This entry need to be wrapped in an IIFE because it need to be in strict mode.
(() => {
"use strict";
/*!************************************!*\
  !*** ./resources/js/directives.js ***!
  \************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _directives_header__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./directives/header */ "./resources/js/directives/header.js");
/* harmony import */ var _directives_header__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_directives_header__WEBPACK_IMPORTED_MODULE_0__);

})();

/******/ })()
;