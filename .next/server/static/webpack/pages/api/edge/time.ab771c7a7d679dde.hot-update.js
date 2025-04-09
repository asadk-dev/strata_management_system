"use strict";
/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
self["webpackHotUpdate_N_E"]("pages/api/edge/time",{

/***/ "(api-edge)/./pages/api/edge/time.js":
/*!********************************!*\
  !*** ./pages/api/edge/time.js ***!
  \********************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   config: () => (/* binding */ config),\n/* harmony export */   \"default\": () => (/* binding */ handler)\n/* harmony export */ });\n// Edge function for current time\nconst config = {\n    runtime: 'edge'\n};\nasync function handler() {\n    const now = new Date();\n    const time = now.toLocaleTimeString('en-US', {\n        hour: '2-digit',\n        minute: '2-digit',\n        second: '2-digit',\n        hour12: true\n    });\n    return new Response(time, {\n        status: 200,\n        headers: {\n            'Content-Type': 'text/plain'\n        }\n    });\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKGFwaS1lZGdlKS8uL3BhZ2VzL2FwaS9lZGdlL3RpbWUuanMiLCJtYXBwaW5ncyI6Ijs7Ozs7QUFBQSxpQ0FBaUM7QUFDMUIsTUFBTUEsU0FBUztJQUNwQkMsU0FBUztBQUNYLEVBQUU7QUFFYSxlQUFlQztJQUM1QixNQUFNQyxNQUFNLElBQUlDO0lBQ2hCLE1BQU1DLE9BQU9GLElBQUlHLGtCQUFrQixDQUFDLFNBQVM7UUFDM0NDLE1BQU07UUFDTkMsUUFBUTtRQUNSQyxRQUFRO1FBQ1JDLFFBQVE7SUFDVjtJQUVBLE9BQU8sSUFBSUMsU0FBU04sTUFBTTtRQUN4Qk8sUUFBUTtRQUNSQyxTQUFTO1lBQUUsZ0JBQWdCO1FBQWE7SUFDMUM7QUFDRiIsInNvdXJjZXMiOlsiQzpcXFVzZXJzXFxBbWFhZFxcRGVza3RvcFxcV29ya1xcVW5pXFxTdWJqZWN0c1xcSU5GTzExMTFfQ29tcHV0aW5nXFxpbmZvMTExMV9zdHJhdGFcXHBhZ2VzXFxhcGlcXGVkZ2VcXHRpbWUuanMiXSwic291cmNlc0NvbnRlbnQiOlsiLy8gRWRnZSBmdW5jdGlvbiBmb3IgY3VycmVudCB0aW1lXHJcbmV4cG9ydCBjb25zdCBjb25maWcgPSB7XHJcbiAgcnVudGltZTogJ2VkZ2UnLFxyXG59O1xyXG5cclxuZXhwb3J0IGRlZmF1bHQgYXN5bmMgZnVuY3Rpb24gaGFuZGxlcigpIHtcclxuICBjb25zdCBub3cgPSBuZXcgRGF0ZSgpO1xyXG4gIGNvbnN0IHRpbWUgPSBub3cudG9Mb2NhbGVUaW1lU3RyaW5nKCdlbi1VUycsIHsgXHJcbiAgICBob3VyOiAnMi1kaWdpdCcsIFxyXG4gICAgbWludXRlOiAnMi1kaWdpdCcsXHJcbiAgICBzZWNvbmQ6ICcyLWRpZ2l0JyxcclxuICAgIGhvdXIxMjogdHJ1ZSBcclxuICB9KTtcclxuICBcclxuICByZXR1cm4gbmV3IFJlc3BvbnNlKHRpbWUsIHtcclxuICAgIHN0YXR1czogMjAwLFxyXG4gICAgaGVhZGVyczogeyAnQ29udGVudC1UeXBlJzogJ3RleHQvcGxhaW4nIH0sXHJcbiAgfSk7XHJcbn0gIl0sIm5hbWVzIjpbImNvbmZpZyIsInJ1bnRpbWUiLCJoYW5kbGVyIiwibm93IiwiRGF0ZSIsInRpbWUiLCJ0b0xvY2FsZVRpbWVTdHJpbmciLCJob3VyIiwibWludXRlIiwic2Vjb25kIiwiaG91cjEyIiwiUmVzcG9uc2UiLCJzdGF0dXMiLCJoZWFkZXJzIl0sImlnbm9yZUxpc3QiOltdLCJzb3VyY2VSb290IjoiIn0=\n//# sourceURL=webpack-internal:///(api-edge)/./pages/api/edge/time.js\n");

/***/ })

});