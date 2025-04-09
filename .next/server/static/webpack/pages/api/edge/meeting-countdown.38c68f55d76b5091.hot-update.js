"use strict";
/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
self["webpackHotUpdate_N_E"]("pages/api/edge/meeting-countdown",{

/***/ "(api-edge)/./pages/api/edge/meeting-countdown.js":
/*!*********************************************!*\
  !*** ./pages/api/edge/meeting-countdown.js ***!
  \*********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   config: () => (/* binding */ config),\n/* harmony export */   \"default\": () => (/* binding */ handler)\n/* harmony export */ });\nconst config = {\n    runtime: 'edge'\n};\nasync function handler() {\n    const meetingDate = new Date('2025-05-03'); // May 3rd, 2025\n    const today = new Date();\n    const diffInDays = Math.ceil((meetingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));\n    return new Response(`Next Committee Meeting: May 3rd, 2025 (${diffInDays} days remaining)`, {\n        status: 200,\n        headers: {\n            'Content-Type': 'text/plain'\n        }\n    });\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKGFwaS1lZGdlKS8uL3BhZ2VzL2FwaS9lZGdlL21lZXRpbmctY291bnRkb3duLmpzIiwibWFwcGluZ3MiOiI7Ozs7O0FBQU8sTUFBTUEsU0FBUztJQUFFQyxTQUFTO0FBQU8sRUFBRTtBQUUzQixlQUFlQztJQUM1QixNQUFNQyxjQUFjLElBQUlDLEtBQUssZUFBZSxnQkFBZ0I7SUFDNUQsTUFBTUMsUUFBUSxJQUFJRDtJQUNsQixNQUFNRSxhQUFhQyxLQUFLQyxJQUFJLENBQzFCLENBQUNMLFlBQVlNLE9BQU8sS0FBS0osTUFBTUksT0FBTyxFQUFDLElBQU0sUUFBTyxLQUFLLEtBQUssRUFBQztJQUdqRSxPQUFPLElBQUlDLFNBQ1QsQ0FBQyx1Q0FBdUMsRUFBRUosV0FBVyxnQkFBZ0IsQ0FBQyxFQUN0RTtRQUNFSyxRQUFRO1FBQ1JDLFNBQVM7WUFBRSxnQkFBZ0I7UUFBYTtJQUMxQztBQUVKIiwic291cmNlcyI6WyJDOlxcVXNlcnNcXEFtYWFkXFxEZXNrdG9wXFxXb3JrXFxVbmlcXFN1YmplY3RzXFxJTkZPMTExMV9Db21wdXRpbmdcXGluZm8xMTExX3N0cmF0YVxccGFnZXNcXGFwaVxcZWRnZVxcbWVldGluZy1jb3VudGRvd24uanMiXSwic291cmNlc0NvbnRlbnQiOlsiZXhwb3J0IGNvbnN0IGNvbmZpZyA9IHsgcnVudGltZTogJ2VkZ2UnIH07XHJcblxyXG5leHBvcnQgZGVmYXVsdCBhc3luYyBmdW5jdGlvbiBoYW5kbGVyKCkge1xyXG4gIGNvbnN0IG1lZXRpbmdEYXRlID0gbmV3IERhdGUoJzIwMjUtMDUtMDMnKTsgLy8gTWF5IDNyZCwgMjAyNVxyXG4gIGNvbnN0IHRvZGF5ID0gbmV3IERhdGUoKTtcclxuICBjb25zdCBkaWZmSW5EYXlzID0gTWF0aC5jZWlsKFxyXG4gICAgKG1lZXRpbmdEYXRlLmdldFRpbWUoKSAtIHRvZGF5LmdldFRpbWUoKSkgLyAoMTAwMCAqIDYwICogNjAgKiAyNClcclxuICApO1xyXG5cclxuICByZXR1cm4gbmV3IFJlc3BvbnNlKFxyXG4gICAgYE5leHQgQ29tbWl0dGVlIE1lZXRpbmc6IE1heSAzcmQsIDIwMjUgKCR7ZGlmZkluRGF5c30gZGF5cyByZW1haW5pbmcpYCxcclxuICAgIHtcclxuICAgICAgc3RhdHVzOiAyMDAsXHJcbiAgICAgIGhlYWRlcnM6IHsgJ0NvbnRlbnQtVHlwZSc6ICd0ZXh0L3BsYWluJyB9LFxyXG4gICAgfVxyXG4gICk7XHJcbn0gIl0sIm5hbWVzIjpbImNvbmZpZyIsInJ1bnRpbWUiLCJoYW5kbGVyIiwibWVldGluZ0RhdGUiLCJEYXRlIiwidG9kYXkiLCJkaWZmSW5EYXlzIiwiTWF0aCIsImNlaWwiLCJnZXRUaW1lIiwiUmVzcG9uc2UiLCJzdGF0dXMiLCJoZWFkZXJzIl0sImlnbm9yZUxpc3QiOltdLCJzb3VyY2VSb290IjoiIn0=\n//# sourceURL=webpack-internal:///(api-edge)/./pages/api/edge/meeting-countdown.js\n");

/***/ })

});