"use strict";
/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
self["webpackHotUpdate_N_E"]("pages/api/edge/treasurer-budget",{

/***/ "(api-edge)/./pages/api/edge/treasurer-budget.js":
/*!********************************************!*\
  !*** ./pages/api/edge/treasurer-budget.js ***!
  \********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   config: () => (/* binding */ config),\n/* harmony export */   \"default\": () => (/* binding */ handler)\n/* harmony export */ });\nconst config = {\n    runtime: 'edge'\n};\nasync function handler() {\n    const budget = [\n        {\n            category: 'Maintenance',\n            amount: '$50,000'\n        },\n        {\n            category: 'Utilities',\n            amount: '$30,000'\n        },\n        {\n            category: 'Emergency Fund',\n            amount: '$20,000'\n        }\n    ];\n    const budgetList = budget.map((item)=>`${item.category}: ${item.amount}`).join('\\n');\n    return new Response(`2025 Budget:\\n${budgetList}`, {\n        status: 200,\n        headers: {\n            'Content-Type': 'text/plain'\n        }\n    });\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKGFwaS1lZGdlKS8uL3BhZ2VzL2FwaS9lZGdlL3RyZWFzdXJlci1idWRnZXQuanMiLCJtYXBwaW5ncyI6Ijs7Ozs7QUFBTyxNQUFNQSxTQUFTO0lBQUVDLFNBQVM7QUFBTyxFQUFFO0FBRTNCLGVBQWVDO0lBQzVCLE1BQU1DLFNBQVM7UUFDYjtZQUFFQyxVQUFVO1lBQWVDLFFBQVE7UUFBVTtRQUM3QztZQUFFRCxVQUFVO1lBQWFDLFFBQVE7UUFBVTtRQUMzQztZQUFFRCxVQUFVO1lBQWtCQyxRQUFRO1FBQVU7S0FDakQ7SUFFRCxNQUFNQyxhQUFhSCxPQUNoQkksR0FBRyxDQUFDLENBQUNDLE9BQVMsR0FBR0EsS0FBS0osUUFBUSxDQUFDLEVBQUUsRUFBRUksS0FBS0gsTUFBTSxFQUFFLEVBQ2hESSxJQUFJLENBQUM7SUFFUixPQUFPLElBQUlDLFNBQVMsQ0FBQyxjQUFjLEVBQUVKLFlBQVksRUFBRTtRQUNqREssUUFBUTtRQUNSQyxTQUFTO1lBQUUsZ0JBQWdCO1FBQWE7SUFDMUM7QUFDRiIsInNvdXJjZXMiOlsiQzpcXFVzZXJzXFxBbWFhZFxcRGVza3RvcFxcV29ya1xcVW5pXFxTdWJqZWN0c1xcSU5GTzExMTFfQ29tcHV0aW5nXFxpbmZvMTExMV9zdHJhdGFcXHBhZ2VzXFxhcGlcXGVkZ2VcXHRyZWFzdXJlci1idWRnZXQuanMiXSwic291cmNlc0NvbnRlbnQiOlsiZXhwb3J0IGNvbnN0IGNvbmZpZyA9IHsgcnVudGltZTogJ2VkZ2UnIH07XHJcblxyXG5leHBvcnQgZGVmYXVsdCBhc3luYyBmdW5jdGlvbiBoYW5kbGVyKCkge1xyXG4gIGNvbnN0IGJ1ZGdldCA9IFtcclxuICAgIHsgY2F0ZWdvcnk6ICdNYWludGVuYW5jZScsIGFtb3VudDogJyQ1MCwwMDAnIH0sXHJcbiAgICB7IGNhdGVnb3J5OiAnVXRpbGl0aWVzJywgYW1vdW50OiAnJDMwLDAwMCcgfSxcclxuICAgIHsgY2F0ZWdvcnk6ICdFbWVyZ2VuY3kgRnVuZCcsIGFtb3VudDogJyQyMCwwMDAnIH0sXHJcbiAgXTtcclxuXHJcbiAgY29uc3QgYnVkZ2V0TGlzdCA9IGJ1ZGdldFxyXG4gICAgLm1hcCgoaXRlbSkgPT4gYCR7aXRlbS5jYXRlZ29yeX06ICR7aXRlbS5hbW91bnR9YClcclxuICAgIC5qb2luKCdcXG4nKTtcclxuXHJcbiAgcmV0dXJuIG5ldyBSZXNwb25zZShgMjAyNSBCdWRnZXQ6XFxuJHtidWRnZXRMaXN0fWAsIHtcclxuICAgIHN0YXR1czogMjAwLFxyXG4gICAgaGVhZGVyczogeyAnQ29udGVudC1UeXBlJzogJ3RleHQvcGxhaW4nIH0sXHJcbiAgfSk7XHJcbn0gIl0sIm5hbWVzIjpbImNvbmZpZyIsInJ1bnRpbWUiLCJoYW5kbGVyIiwiYnVkZ2V0IiwiY2F0ZWdvcnkiLCJhbW91bnQiLCJidWRnZXRMaXN0IiwibWFwIiwiaXRlbSIsImpvaW4iLCJSZXNwb25zZSIsInN0YXR1cyIsImhlYWRlcnMiXSwiaWdub3JlTGlzdCI6W10sInNvdXJjZVJvb3QiOiIifQ==\n//# sourceURL=webpack-internal:///(api-edge)/./pages/api/edge/treasurer-budget.js\n");

/***/ })

});