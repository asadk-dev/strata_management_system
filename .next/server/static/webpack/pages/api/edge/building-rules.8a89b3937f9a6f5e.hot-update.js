"use strict";
/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
self["webpackHotUpdate_N_E"]("pages/api/edge/building-rules",{

/***/ "(api-edge)/./pages/api/edge/building-rules.js":
/*!******************************************!*\
  !*** ./pages/api/edge/building-rules.js ***!
  \******************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   config: () => (/* binding */ config),\n/* harmony export */   \"default\": () => (/* binding */ handler)\n/* harmony export */ });\nconst config = {\n    runtime: 'edge'\n};\nasync function handler() {\n    const rules = [\n        'No loud noises after 10 PM.',\n        'Pets must be on leashes in common areas.',\n        'Park vehicles in assigned spots only.'\n    ];\n    const rulesList = rules.map((rule, index)=>`${index + 1}. ${rule}`).join('\\n');\n    return new Response(`Building Rules:\\n${rulesList}`, {\n        status: 200,\n        headers: {\n            'Content-Type': 'text/plain'\n        }\n    });\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKGFwaS1lZGdlKS8uL3BhZ2VzL2FwaS9lZGdlL2J1aWxkaW5nLXJ1bGVzLmpzIiwibWFwcGluZ3MiOiI7Ozs7O0FBQU8sTUFBTUEsU0FBUztJQUFFQyxTQUFTO0FBQU8sRUFBRTtBQUUzQixlQUFlQztJQUM1QixNQUFNQyxRQUFRO1FBQ1o7UUFDQTtRQUNBO0tBQ0Q7SUFFRCxNQUFNQyxZQUFZRCxNQUFNRSxHQUFHLENBQUMsQ0FBQ0MsTUFBTUMsUUFBVSxHQUFHQSxRQUFRLEVBQUUsRUFBRSxFQUFFRCxNQUFNLEVBQUVFLElBQUksQ0FBQztJQUUzRSxPQUFPLElBQUlDLFNBQVMsQ0FBQyxpQkFBaUIsRUFBRUwsV0FBVyxFQUFFO1FBQ25ETSxRQUFRO1FBQ1JDLFNBQVM7WUFBRSxnQkFBZ0I7UUFBYTtJQUMxQztBQUNGIiwic291cmNlcyI6WyJDOlxcVXNlcnNcXEFtYWFkXFxEZXNrdG9wXFxXb3JrXFxVbmlcXFN1YmplY3RzXFxJTkZPMTExMV9Db21wdXRpbmdcXGluZm8xMTExX3N0cmF0YVxccGFnZXNcXGFwaVxcZWRnZVxcYnVpbGRpbmctcnVsZXMuanMiXSwic291cmNlc0NvbnRlbnQiOlsiZXhwb3J0IGNvbnN0IGNvbmZpZyA9IHsgcnVudGltZTogJ2VkZ2UnIH07XHJcblxyXG5leHBvcnQgZGVmYXVsdCBhc3luYyBmdW5jdGlvbiBoYW5kbGVyKCkge1xyXG4gIGNvbnN0IHJ1bGVzID0gW1xyXG4gICAgJ05vIGxvdWQgbm9pc2VzIGFmdGVyIDEwIFBNLicsXHJcbiAgICAnUGV0cyBtdXN0IGJlIG9uIGxlYXNoZXMgaW4gY29tbW9uIGFyZWFzLicsXHJcbiAgICAnUGFyayB2ZWhpY2xlcyBpbiBhc3NpZ25lZCBzcG90cyBvbmx5LidcclxuICBdO1xyXG5cclxuICBjb25zdCBydWxlc0xpc3QgPSBydWxlcy5tYXAoKHJ1bGUsIGluZGV4KSA9PiBgJHtpbmRleCArIDF9LiAke3J1bGV9YCkuam9pbignXFxuJyk7XHJcblxyXG4gIHJldHVybiBuZXcgUmVzcG9uc2UoYEJ1aWxkaW5nIFJ1bGVzOlxcbiR7cnVsZXNMaXN0fWAsIHtcclxuICAgIHN0YXR1czogMjAwLFxyXG4gICAgaGVhZGVyczogeyAnQ29udGVudC1UeXBlJzogJ3RleHQvcGxhaW4nIH0sXHJcbiAgfSk7XHJcbn0gIl0sIm5hbWVzIjpbImNvbmZpZyIsInJ1bnRpbWUiLCJoYW5kbGVyIiwicnVsZXMiLCJydWxlc0xpc3QiLCJtYXAiLCJydWxlIiwiaW5kZXgiLCJqb2luIiwiUmVzcG9uc2UiLCJzdGF0dXMiLCJoZWFkZXJzIl0sImlnbm9yZUxpc3QiOltdLCJzb3VyY2VSb290IjoiIn0=\n//# sourceURL=webpack-internal:///(api-edge)/./pages/api/edge/building-rules.js\n");

/***/ })

});